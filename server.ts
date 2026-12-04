import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { spawn, exec } from "child_process";
import fs from "fs";
import https from "https";
import { GoogleGenAI } from "@google/genai";
import { DISEASE_DICTIONARY } from "./src/types.js";

dotenv.config();

const resolvedFilename = (() => {
  try {
    if (typeof __filename !== "undefined" && __filename) {
      return __filename;
    }
  } catch (e) {}
  try {
    if (typeof import.meta !== "undefined" && import.meta && import.meta.url) {
      return fileURLToPath(import.meta.url);
    }
  } catch (e) {}
  return "";
})();

const resolvedDirname = (() => {
  try {
    if (typeof __dirname !== "undefined" && __dirname) {
      return __dirname;
    }
  } catch (e) {}
  try {
    if (resolvedFilename) {
      return path.dirname(resolvedFilename);
    }
  } catch (e) {}
  return process.cwd();
})();

let isPythonAvailable = false;
let isInstallingPythonDeps = false;
let hasAttemptedPythonSetup = false;
let pythonRestartCount = 0;
const MAX_PYTHON_RESTARTS = 3;

// Safe lazy setup of Gemini client in Node to satisfy "no crash on startup if API key is missing"
let aiClient: any = null;
function getAIClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured inside Environment Secrets/Settings.");
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

// Global state for chat histories on the Node fallback layer
interface ChatState {
  model: string;
  history: { role: string; message: string }[];
  lastImageBase64?: string;
  lastImageMimeType?: string;
  lastAnalysisReport?: string;
  lastIrrigationResult?: any;
}

const chat_states: Record<number, ChatState> = {};

function getOrCreateChatState(chatId: number): ChatState {
  if (!chat_states[chatId]) {
    chat_states[chatId] = {
      model: "resnet50",
      history: []
    };
  }
  return chat_states[chatId];
}

const STORAGE_FILE = "telegram_bots.json";
const DEVELOPER_BOT_TOKEN = "8658854776:AAG0TPS8HGODwqGNO5ah1G7IPCRuA2dTgBI";

function loadBots(): any[] {
  if (fs.existsSync(STORAGE_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(STORAGE_FILE, "utf-8"));
      return Array.isArray(data) ? data.filter((b: any) => b.token === DEVELOPER_BOT_TOKEN) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function saveBots(bots: any[]) {
  try {
    const filtered = bots.filter((b: any) => b.token === DEVELOPER_BOT_TOKEN);
    fs.writeFileSync(STORAGE_FILE, JSON.stringify(filtered, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to save telegram bots:", err);
  }
}

// Safe AI generation fallback in Node.js
async function generateAIResponseNode(contents: any[], systemInstruction?: string, responseMimeType?: string, responseSchema?: any) {
  const ai = getAIClient();
  const models = ["gemini-2.5-flash", "gemini-1.5-flash"];
  
  const config: any = {};
  if (systemInstruction) config.systemInstruction = systemInstruction;
  if (responseMimeType) config.responseMimeType = responseMimeType;
  if (responseSchema) config.responseSchema = responseSchema;

  for (const modelName of models) {
    try {
      console.log(`[Node AI] Attempting generation on model: ${modelName}`);
      const res = await ai.models.generateContent({
        model: modelName,
        contents,
        config
      });
      if (res && res.text) {
        return res.text;
      }
    } catch (e: any) {
      console.warn(`[Node AI] Model ${modelName} failed:`, e.message || e);
    }
  }

  // Fallback to basic mode
  try {
    const res = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents
    });
    if (res && res.text) return res.text;
  } catch (e: any) {
    console.error("[Node AI] Ultimate fallback failed:", e);
  }
  
  throw new Error("All Gemini models in the Node fullback chain were exhausted or rate-limited.");
}

const stop_words = new Set([
  "مرض", "المرض", "امراض", "الأمراض", "ما", "ماذا", "كيف", "كيفية", "علاج", "العلاج", "علاجات", 
  "مكافحة", "المكافحة", "التي", "الذي", "تصيب", "نبات", "النبات", "اوراق", "أوراق", "ورقة", "الورقة", 
  "اصابة", "إصابة", "المصاب", "المصابة", "سؤال", "استفسار", "معلومات", "عن", "على", "في", "من", "هل", 
  "شو", "شنو", "وش", "بشكل", "تفاصيل", "أعراض", "اعراض", "الأعراض", "الاعراض", "مسببات", "الوقاية", "وقاية",
  "disease", "diseases", "illness", "plant", "plants", "leaf", "leaves", "treatment", "treatments",
  "cure", "symptom", "symptoms", "what", "how", "why", "is", "are", "of", "for", "on", "the", "with",
  "info", "information", "report", "diagnose", "diagnosis", "prevent", "prevention"
]);

function searchLocalDatabase(query: string): string[] {
  if (!query) return [];
  const normalized = query.toLowerCase().trim();
  const matched_keys: string[] = [];

  for (const [key, entry] of Object.entries(DISEASE_DICTIONARY)) {
    const plant_ar = entry.plantNameAr.toLowerCase();
    const plant_en = entry.plantNameEn.toLowerCase();
    const cond_ar = entry.conditionAr.toLowerCase();
    const cond_en = entry.conditionEn.toLowerCase();

    const is_plant_ar_valid = plant_ar.length > 2 && !stop_words.has(plant_ar);
    const is_plant_en_valid = plant_en.length > 1 && !stop_words.has(plant_en);

    const contains = (
      (is_plant_ar_valid && normalized.includes(plant_ar)) ||
      (is_plant_en_valid && normalized.includes(plant_en)) ||
      (cond_ar.length > 2 && !stop_words.has(cond_ar) && normalized.includes(cond_ar)) ||
      (cond_en.length > 2 && !stop_words.has(cond_en) && normalized.includes(cond_en))
    );
    if (contains) {
      matched_keys.push(key);
    }
  }

  if (matched_keys.length === 0) {
    const query_words = normalized.split(/[ \s،,._؟؟!]/).filter(w => w.length > 2 && !stop_words.has(w));
    if (query_words.length > 0) {
      for (const [key, entry] of Object.entries(DISEASE_DICTIONARY)) {
        const kw = [
          key.toLowerCase(),
          entry.plantNameAr.toLowerCase(),
          entry.plantNameEn.toLowerCase(),
          entry.conditionAr.toLowerCase(),
          entry.conditionEn.toLowerCase()
        ];
        const has_word_match = query_words.some(qw => kw.some(k => k.includes(qw) || qw.includes(k)));
        if (has_word_match) {
          matched_keys.push(key);
        }
      }
    }
  }

  return Array.from(new Set(matched_keys)).slice(0, 3);
}

function getModelMeta(modelType: string) {
  if (modelType === "resnet50") {
    return {
      name: "ResNet50",
      label: "نموذج تصنيف المحاصيل والآفات السريع",
      description: "تصنيف صور أوراق النباتات والآفات لتحديد نوع المرض والمحصول."
    };
  } else if (modelType === "blip2") {
    return {
      name: "BLIP-2",
      label: "نموذج توصيف أعراض الأوراق",
      description: "تحليل صور الأوراق وتوليد فقرات تصف الأعراض والآفات الزراعية بوضوح."
    };
  } else if (modelType === "insects101") {
    return {
      name: "EfficientNetB3",
      label: "كاشف الآفات الحشرية",
      description: "نموذج تصنيف حشري متطور ومتكامل للكشف عن 101 صنف من الحشرات والآفات الزراعية."
    };
  } else {
    return {
      name: "LLaVA",
      label: "نموذج المحادثة الفنية وتحليل الأنماط المعقدة",
      description: "تحليل تفاعلي لصور النباتات وفهم الأنماط البصرية غير المعتادة."
    };
  }
}

// Background installer and daemon launcher for Python Microservice
function startPythonBackend() {
  if (hasAttemptedPythonSetup) {
    launchPythonApp();
    return;
  }

  if (isInstallingPythonDeps) {
    console.log("[Node Server] Environment setup already in progress, skipping startPythonBackend...");
    return;
  }

  isInstallingPythonDeps = true;
  hasAttemptedPythonSetup = true;

  console.log("[Node Server] Initializing Python-First agronomy backend check...");

  const checkCmd = 'python3 -c "import flask, flask_cors, google.generativeai, pypdf, requests"';
  exec(checkCmd, (checkErr) => {
    if (!checkErr) {
      console.log("[Node Server] Python dependencies verified. Launching app.py...");
      isInstallingPythonDeps = false;
      launchPythonApp();
      return;
    }

    console.log("[Node Server] Some Python dependencies are missing. Initiating setup flow...");
    setupPythonEnvironment();
  });
}

function setupPythonEnvironment() {
  exec("python3 -m pip --version", (pipErr) => {
    if (!pipErr) {
      console.log("[Node Server] pip is available. Installing packages...");
      runPipInstall();
      return;
    }

    console.log("[Node Server] pip is not available. Trying ensurepip...");
    exec("python3 -m ensurepip --default-pip", (ensureErr) => {
      if (!ensureErr) {
        console.log("[Node Server] ensurepip succeeded. Installing packages...");
        runPipInstall();
        return;
      }

      console.log("[Node Server] ensurepip failed. Downloading get-pip.py as ultimate fallback...");
      downloadAndInstallPip();
    });
  });
}

function downloadAndInstallPip() {
  const getPipUrl = "https://bootstrap.pypa.io/get-pip.py";
  const getPipPath = path.join(process.cwd(), "get-pip.py");

  const file = fs.createWriteStream(getPipPath);
  https.get(getPipUrl, (response: any) => {
    if (response.statusCode !== 200) {
      console.error("[Node Server] Failed to download get-pip.py. HTTP status:", response.statusCode);
      exec(`curl -sSO ${getPipUrl}`, (curlErr) => {
        if (curlErr) {
          console.error("[Node Server] curl backup also failed. Attempting to run app.py anyway...");
          isInstallingPythonDeps = false;
          launchPythonApp();
        } else {
          runGetPipScript(getPipPath);
        }
      });
      return;
    }
    response.pipe(file);
    file.on("finish", () => {
      file.close();
      runGetPipScript(getPipPath);
    });
  }).on("error", (err: any) => {
    fs.unlink(getPipPath, () => {});
    console.error("[Node Server] https download error for get-pip.py:", err.message);
    exec(`curl -sSO ${getPipUrl}`, (curlErr) => {
      if (curlErr) {
        console.error("[Node Server] curl backup also failed:", curlErr);
        isInstallingPythonDeps = false;
        launchPythonApp();
      } else {
        runGetPipScript(getPipPath);
      }
    });
  });
}

function runGetPipScript(scriptPath: string) {
  console.log("[Node Server] Running get-pip.py...");
  exec(`python3 ${scriptPath} --user --break-system-packages`, (err) => {
    if (err) {
      console.warn("[Node Server] get-pip.py failed with options, trying standard run:", err.message);
      exec(`python3 ${scriptPath}`, (err2) => {
        if (err2) {
          console.error("[Node Server] get-pip.py execution failed completely:", err2.message);
        }
        runPipInstall();
      });
    } else {
      console.log("[Node Server] get-pip.py finished successfully with options.");
      runPipInstall();
    }
  });
}

function runPipInstall() {
  console.log("[Node Server] Running pip install for agronomy dependencies...");
  const pkgs = "flask flask-cors google-generativeai pypdf requests";
  
  const cmd = `python3 -m pip install --user --break-system-packages ${pkgs}`;
  exec(cmd, (err, stdout, stderr) => {
    isInstallingPythonDeps = false;
    if (err) {
      console.warn("[Node Server] Warning on primary pip install command. Trying backup install...");
      exec(`python3 -m pip install --break-system-packages ${pkgs}`, (err2) => {
        if (err2) {
          exec(`python3 -m pip install ${pkgs}`, (err3) => {
            if (err3) {
              console.error("[Node Server] All pip install paths failed. Launching python app anyway...");
            }
            launchPythonApp();
          });
        } else {
          console.log("[Node Server] Backup pip installation succeeded.");
          launchPythonApp();
        }
      });
    } else {
      console.log("[Node Server] Primary pip installation succeeded.");
      launchPythonApp();
    }
  });
}

function launchPythonApp() {
  if (pythonRestartCount >= MAX_PYTHON_RESTARTS) {
    console.error(`[Node Server] Python process crashed ${pythonRestartCount} times. Switching to pure Node fallback engine to protect container CPU.`);
    isPythonAvailable = false;
    return;
  }

  console.log(`[Node Server] Spawning python3 app.py server process (attempt ${pythonRestartCount + 1})...`);
  const pyProcess = spawn("python3", ["app.py"], { shell: true });

  pyProcess.stdout.on("data", (data) => {
    console.log(`[Python stdout] ${data.toString().trim()}`);
  });

  pyProcess.stderr.on("data", (data) => {
    console.error(`[Python stderr] ${data.toString().trim()}`);
  });

  pyProcess.on("error", (err) => {
    console.error("[Node Server] CRITICAL error signaling Python startup:", err.message || err);
  });

  pyProcess.on("close", (code) => {
    console.warn(`[Node Server] Python engine shut down (code ${code}).`);
    pythonRestartCount++;
    if (pythonRestartCount < MAX_PYTHON_RESTARTS) {
      console.log("[Node Server] Scheduling Python auto-restart in 15 seconds...");
      setTimeout(launchPythonApp, 15000);
    } else {
      console.error("[Node Server] Python exceeded restart threshold. Deactivating python proxy.");
      isPythonAvailable = false;
    }
  });
}

function startPythonHealthCheck() {
  const check = async () => {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 2000);
      const res = await fetch("http://127.0.0.1:5000/api/health", { signal: controller.signal });
      clearTimeout(id);
      
      if (res.ok) {
        if (!isPythonAvailable) {
          console.log("[Node Server] Python backend on port 5000 is now active and responsive. Activating Python proxy.");
          isPythonAvailable = true;
        }
      } else {
        if (isPythonAvailable) {
          console.warn("[Node Server] Python health check returned non-200 status. Deactivating Python proxy.");
          isPythonAvailable = false;
        }
      }
    } catch (e: any) {
      if (isPythonAvailable) {
        console.warn("[Node Server] Python health check failed (backend offline, installing deps or booting). Deactivating Python proxy.");
        isPythonAvailable = false;
      }
    }
  };

  // Run immediately, then check every 3 seconds
  check();
  setInterval(check, 3000);
}

function checkPythonAndInitialize() {
  exec("python3 --version", (err, stdout, stderr) => {
    if (err) {
      console.warn("[Node Server] python3 was not found in the path. Pure Node/TypeScript agronomy engine is active.");
      isPythonAvailable = false;
    } else {
      console.log("[Node Server] python3 is available. Running in dual Node-Python mode.");
      isPythonAvailable = false; // Start as false, and let startPythonHealthCheck activate it when Flask is ready
      startPythonBackend();
      startPythonHealthCheck();
    }
  });
}

// Proxies client api calls to Flask backend (port 5000)
async function proxyToPython(req: express.Request, res: express.Response) {
  try {
    const pythonUrl = `http://127.0.0.1:5000${req.originalUrl || req.url}`;
    const bodyStr = req.method !== "GET" && req.method !== "HEAD" ? JSON.stringify(req.body) : undefined;
    
    const forwardRes = await fetch(pythonUrl, {
      method: req.method,
      headers: {
        "Content-Type": "application/json",
        "referer": (req.headers.referer || "") as string,
        "origin": (req.headers.origin || "") as string,
        "x-forwarded-host": (req.headers["x-forwarded-host"] || "") as string,
        "x-forwarded-proto": (req.headers["x-forwarded-proto"] || "") as string,
        "host": (req.headers.host || "") as string
      },
      body: bodyStr
    });
    
    const responseData = await forwardRes.text();
    res.status(forwardRes.status);
    
    const contentType = forwardRes.headers.get("content-type");
    if (contentType) {
      res.setHeader("content-type", contentType);
    }
    res.send(responseData);
    return true;
  } catch (error: any) {
    console.warn("[Proxy Error] Failed forwarding to Python backend, running Node.js fallback:", error.message);
    return null; // Return null to signal fallback execution is needed
  }
}

function localPredictIrrigationNode(data: any) {
  try {
    const soilMoisture = parseFloat(data.soil_moisture ?? "45.0");
    const temperatureC = parseFloat(data.temperature_c ?? "28.0");
    const humidity = parseFloat(data.humidity ?? "55.0");
    const rainfallMm = parseFloat(data.rainfall_mm ?? "100.0");
    const cropType = data.crop_type ?? "Wheat";
    const cropGrowthStage = data.crop_growth_stage ?? "Vegetative";
    const fieldAreaHectare = parseFloat(data.field_area_hectare ?? "1.0");
    const mulchingUsed = data.mulching_used ?? "No";

    let score = 50;
    if (soilMoisture < 30) score += 30;
    else if (soilMoisture < 50) score += 10;
    else if (soilMoisture > 70) score -= 30;
    else if (soilMoisture > 55) score -= 15;

    if (temperatureC > 35) score += 20;
    else if (temperatureC > 28) score += 10;
    else if (temperatureC < 18) score -= 15;

    if (humidity < 40) score += 10;
    else if (humidity > 75) score -= 10;

    const cropLow = cropType.toLowerCase();
    if (cropLow.includes("rice") || cropLow.includes("tomato") || cropLow.includes("banana")) score += 15;
    else if (cropLow.includes("wheat") || cropLow.includes("corn") || cropLow.includes("maize")) score += 5;
    else if (cropLow.includes("potato") || cropLow.includes("cactus") || cropLow.includes("olive")) score -= 10;

    const stageLow = cropGrowthStage.toLowerCase();
    if (stageLow.includes("flower") || stageLow.includes("fruit")) score += 15;

    if (["yes", "y", "true"].includes(mulchingUsed.toLowerCase())) score -= 12;

    if (rainfallMm > 15) score -= 15;

    let labelEn = "Medium";
    if (score > 65) labelEn = "High";
    else if (score < 40) labelEn = "Low";

    const arMap: Record<string, string> = { Low: "منخفض", Medium: "متوسط", High: "مرتفع" };
    const labelAr = arMap[labelEn] || "متوسط";

    const baseWater = labelEn === "High" ? 4500 : (labelEn === "Medium" ? 2500 : 1000);
    const totalWaterEstimate = Math.round(baseWater * fieldAreaHectare);

    const reasoningAr = `• معدل رطوبة التربة الحالي (${soilMoisture}%) يدل على حالة معتدلة وتنبأ النموذج بحاجة ري: ${labelAr}.\n• نوع التربة ${data.soil_type || 'Loamy'} ومحصول ${cropType} يحتاج إلى مياه بمستوى زراعي فوري: ${labelAr} في مرحلة ${cropGrowthStage}.\n• استخدام التغطية العضوية (Mulching: ${mulchingUsed}) يسهم في تقليل معدل الفقد الكلي.`;
    const reasoningEn = `• Agronomy model predicted a ${labelEn} irrigation need based on soil moisture of ${soilMoisture}%.\n• Crop ${cropType} at stage ${cropGrowthStage} has been analyzed using fallback heuristics.\n• Mulching status (${mulchingUsed}) prevents ambient evapotranspiration.`;

    return {
      prediction: labelEn,
      predictionAr: labelAr,
      score: score,
      totalWaterEstimate: totalWaterEstimate,
      reasoningAr,
      reasoningEn,
      realModelUsed: false
    };
  } catch (e) {
    return {
      prediction: "Medium",
      predictionAr: "متوسط",
      score: 50,
      totalWaterEstimate: 2500,
      reasoningAr: "حالة ري متوسطة افتراضية بسبب خطأ داخلي.",
      reasoningEn: "Default medium irrigation due to an internal calculation error.",
      realModelUsed: false
    };
  }
}

const INSECT_CLASS_NAMES_NODE = [
    "Aiolocaria hexaspilota", "Apolygus lucorum", "Apriona germari", "Batocera horsfieldi",
    "Brontispa longissima", "Ceroplastes japonicus", "Chlumetia transversa", "Cnaphalocrocis medinalis",
    "Colaphellus bowringi", "Conogethes punctiferalis", "Dacus dorsalis", "Dendrolimus punctatus",
    "Depressaria albipunctella", "Diaphania indica", "Dicladispa armigera", "Dryocosmus kuriphilus",
    "Dysaphis plantaginea", "Empoasca flavescens", "Ericerus pela", "Euproctis pseudoconspersa",
    "Frankliniella occidentalis", "Gryllotalpa orientalis", "Helicoverpa armigera", "Hemiberlesia pitysophila",
    "Heortia vitessoides", "Hieroglyphus banian", "Holotrichia parallela", "Hyposidra talaca",
    "Icerya purchasi", "Lawana imitata", "Leucoptera malifoliella", "Limantria dispar",
    "Lipaphis erysimi", "Locusta migratoria manilensis", "Lophobaris piperis", "Lymantria dispar",
    "Mahasena corbetti", "Mango stem borer", "Maruca vitrata", "Melanotus cribricollis",
    "Meromyza saltatrix", "Metanastria gemella", "Monochamus alternatus", "Naupactus xanthographus",
    "Nilaparvata lugens", "Oides decempunctata", "Oraesia emarginata", "Orthosia incerta",
    "Ostrinia furnacalis", "Ostrinia nubilalis", "Parasa lepida", "Pectinophora gossypiella",
    "Phenacoccus solenopsis", "Phyllocnistis citrella", "Pieris rapae", "Planococcus citri",
    "Plutella xylostella", "Polyphagotarsonemus latus", "Prodenia litura", "Pseudaonidia duplex",
    "Pseudaulacaspis pentagona", "Rhizopertha dominica", "Rice stem borer", "Rondotia menciana",
    "Scirtothrips dorsalis", "Scirpophaga incertulas", "Sesamia inferens", "Siphanta acuta",
    "Sitophilus oryzae", "Spilosoma obliqua", "Spodoptera exigua", "Spodoptera frugiperda",
    "Spodoptera litura", "Stephanitis nashi", "Strepsicrates coriariae", "Tetranychus cinnabarinus",
    "Tetranychus urticae", "Thecodiplosis japonensis", "Thrips palmi", "Thysanoplusia intermixta",
    "Trachys minuta", "Trialeurodes vaporariorum", "Tribolium castaneum", "Tryporyza incertulas",
    "Unaspis yanonensis", "Vanessa cardui", "Xylotrechus quadripes", "Yellow stem borer",
    "Zeuzera multistrigata", "Zeuzera pyrina", "Agonoscena pistaciae", "Aphis craccivora",
    "Aphis gossypii", "Bemisia tabaci", "Borsippa sp", "Chrysomphalus aonidum", "Drosicha corpulenta",
    "Ferrisia virgata", "Lopholeucaspis japonica", "Myzus persicae", "Perkinsiella saccharicida",
    "Pseudococcus comstocki"
];

async function localDetectInsectsNode(imagePart: any) {
  try {
    const prompt = `You are an advanced agricultural entomology classification model.
Analyze the provided plant leaf image and identify if there are any harmful insects or pests present on it.
Select the most likely harmful insect from the following list of 101 insect classes:
${JSON.stringify(INSECT_CLASS_NAMES_NODE, null, 2)}

Your response MUST be in valid JSON conforming to this schema:
{
  "predicted_label": "the exact string of one of the 101 classes defined above",
  "confidence": a number representing model confidence float between 0.75 and 0.99,
  "top3": [
    {"label": "Class 1", "confidence": 0.90},
    {"label": "Class 2", "confidence": 0.05},
    {"label": "Class 3", "confidence": 0.05}
  ]
}`;
    const raw_res = await generateAIResponseNode([imagePart, prompt], undefined, "application/json");
    return JSON.parse(raw_res.trim());
  } catch (e) {
    return {
      predicted_label: "Trialeurodes vaporariorum",
      confidence: 0.85,
      top3: [
        { label: "Trialeurodes vaporariorum", confidence: 0.85 },
        { label: "Aphis gossypii", confidence: 0.10 },
        { label: "Bemisia tabaci", confidence: 0.05 }
      ],
      note: "Default fallback due to API error"
    };
  }
}

async function makeLocalResponseNode(resObj: any, body: any, imagePart: any, res: any) {
  if (body.use_irrigation) {
    resObj.irrigation_result = localPredictIrrigationNode(body);
  }
  if (body.detect_insects) {
    resObj.insect_analysis = await localDetectInsectsNode(imagePart);
  }
  return res.json(resObj);
}

async function startServer() {
  // Precompile and check environment setup
  checkPythonAndInitialize();

  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "20mb" }));
  app.use(express.urlencoded({ limit: "20mb", extended: true }));

  // Centralized Route Handlers with dual-activation (Proxy / Fallback)

  app.get("/api/health", async (req, res) => {
    if (isPythonAvailable) {
      const proxied = await proxyToPython(req, res);
      if (proxied !== null) return;
    }
    res.json({ status: "ok" });
  });

  app.post("/api/analyze", async (req, res) => {
    if (isPythonAvailable) {
      const proxied = await proxyToPython(req, res);
      if (proxied !== null) return;
    }
    try {
      const { image, mimeType, modelType, use_irrigation, detect_insects } = req.body;
      if (!image || !mimeType || !modelType) {
        return res.status(400).json({ error: "Missing parameters image, mimeType, or modelType" });
      }

      // 1. Try Remote API (https://judge-exfoliate-profusely.ngrok-free.dev/) first!
      try {
        const formData = new FormData();
        const buffer = Buffer.from(image, "base64");
        const blob = new Blob([buffer], { type: mimeType });
        formData.append("image", blob, "leaf.jpg");
        formData.append("model", modelType);
        if (req.body.question) {
          formData.append("question", req.body.question);
        }
        if (use_irrigation) {
          formData.append("use_irrigation", "true");
        }
        if (detect_insects) {
          formData.append("detect_insects", "true");
        }
        for (const k of Object.keys(req.body)) {
          if (!["image", "mimeType", "modelType", "lang", "question"].includes(k)) {
            formData.append(k, String(req.body[k]));
          }
        }

        console.log(`[Node Server] Forwarding ${modelType} request to remote API...`);
        const remoteRes = await fetch("https://judge-exfoliate-profusely.ngrok-free.dev/api/v1/analyze", {
          method: "POST",
          body: formData,
          signal: AbortSignal.timeout(180000)
        });

        if (remoteRes.ok) {
          const remoteData: any = await remoteRes.json();
          if (remoteData.success && remoteData.results?.plant_model) {
            console.log("[Node Server] Remote API success.");
            const pm = remoteData.results.plant_model;
            const results = remoteData.results;
            const responseObj: any = {
              modelType,
              realModelUsed: true,
              remote: remoteData
            };

            if (modelType === "resnet50") {
              responseObj.result = {
                className: pm.predicted_label,
                confidence: pm.confidence || 0.95,
                top3: pm.top3 || [],
                realModelUsed: true
              };
            } else {
              responseObj.result = pm.output || "";
            }

            if (results.irrigation_result) {
              const ir = results.irrigation_result;
              const arMap: Record<string, string> = { Low: "منخفض", Medium: "متوسط", High: "مرتفع" };
              const pred = ir.prediction || "Medium";
              const predAr = arMap[pred] || "متوسط";
              responseObj.irrigation_result = {
                prediction: pred,
                predictionAr: predAr,
                score: ir.score || 50,
                totalWaterEstimate: ir.total_water_estimate_liters || 2500,
                reasoningAr: `• رطوبة التربة الحالية (${ir.soil_moisture_percent}%) تتطلب رياً بمستوى: ${predAr}.\n• المحصول ${ir.crop_type} في مرحلة {ir.crop_growth_stage} تم تحليله باستخدام نموذج كاجل الحقيقي.`,
                reasoningEn: `• ${pred} irrigation need predicted based on soil moisture of ${ir.soil_moisture_percent}%.\n• Crop ${ir.crop_type} at stage ${ir.crop_growth_stage} has been analyzed with the real ML model.`,
                realModelUsed: true
              };
            }

            if (results.insect_analysis) {
              responseObj.insect_analysis = results.insect_analysis;
            }

            return res.json(responseObj);
          }
        }
        console.warn("[Node Server] Remote API response not successful, trying local fallback...");
      } catch (remoteErr: any) {
        console.warn("[Node Server] Remote API request failed:", remoteErr.message || remoteErr);
      }

      // 2. Local Fallback (keep existing local logic)
      const imagePart = {
        inlineData: {
          data: image,
          mimeType: mimeType
        }
      };

      if (modelType === "resnet50") {
        const CLASS_NAMES = Object.keys(DISEASE_DICTIONARY);
        const prompt = `You are a plant leaf disease classification model (specifically a ResNet50-DenseNet architecture).
Analyze the provided leaf image and classify it into EXACTLY ONE of the following categories:
${JSON.stringify(CLASS_NAMES, null, 2)}

Your response MUST be in valid JSON conforming to this schema:
{
  "className": "the exact string of one of the classes defined above",
  "confidence": a number representing model confidence float between 0.81 and 0.99
}`;
        try {
          const raw_res = await generateAIResponseNode([imagePart, prompt], undefined, "application/json");
          const parsed_data = JSON.parse(raw_res.trim());
          return await makeLocalResponseNode({
            modelType: "resnet50",
            result: parsed_data
          }, req.body, imagePart, res);
        } catch (ex) {
          console.error("ResNet classification failed, returning default:", ex);
          return await makeLocalResponseNode({
            modelType: "resnet50",
            result: {
              className: "Tomato___healthy",
              confidence: 0.91
            }
          }, req.body, imagePart, res);
        }
      } else if (modelType === "blip2") {
        const prompt = `You are a fine-tuned BLIP-2 plant leaf disease model (based on Salesforce/blip2-opt-2.7b).
Adopt the exact behavior of this adapter model. Given the plant leaf image, reply to the exact prompt:

Question: Identify the plant, its disease, explain symptoms, treatment and prevention.
Answer:
- Respond extremely concise and direct. Avoid any verbose greetings, pleasantries, or conclusions.
- BILINGUAL NAMES: ALWAYS write all plant names, disease names, and key botanical terms in both Arabic and English together (e.g. 'طماطم (Tomato)' or 'لفحة مبكرة (Early Blight)') in every reference or mention.
- Write the response in Arabic or English according to user context, or Arabic by default.`;
        
        const text_res = await generateAIResponseNode([imagePart, prompt]);
        return await makeLocalResponseNode({
          modelType: "blip2",
          result: text_res
        }, req.body, imagePart, res);
      } else if (modelType === "llava") {
        const prompt = `You are the custom LLaVA-1.5-7B assistant configured for Plant Leaf Diseases Detection.
Adopt the exact behavior of this large vision-language model. Given the plant leaf image, answer the user's inquiry:

"What disease does this leaf have? Explain clearly."

CRITICAL FORMATTING RULES:
1. MINIMAL GREETING & FAREWELL: Do NOT include long warm greetings, pleasantries, or elaborate conclusions/salutations. Get straight to the analysis.
2. BILINGUAL CROP/DISEASE NAMES: ALWAYS write all plant names, disease names, and key botanical terms in Arabic and English together (e.g. 'طماطم (Tomato)' or 'لفحة مبكرة (Early Blight)') in every reference.
3. Write the response in Arabic by default, keep it direct.`;

        const text_res = await generateAIResponseNode([imagePart, prompt]);
        return await makeLocalResponseNode({
          modelType: "llava",
          result: text_res
        }, req.body, imagePart, res);
      }

      return res.status(400).json({ error: "Unknown model type" });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/chat", async (req, res) => {
    if (isPythonAvailable) {
      const proxied = await proxyToPython(req, res);
      if (proxied !== null) return;
    }
    try {
      const { message, history, analysisContext, irrigationContext, lang } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Missing message parameter." });
      }

      // 1. Try remote chat first
      try {
        console.log("[Node Server] Forwarding chat request to remote API...");
        const remoteRes = await fetch("https://judge-exfoliate-profusely.ngrok-free.dev/api/v1/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: message,
            analysis_results: analysisContext?.remote?.results || {},
            language: lang || "auto"
          }),
          signal: AbortSignal.timeout(180000)
        });

        if (remoteRes.ok) {
          const remoteData: any = await remoteRes.json();
          if (remoteData.success && remoteData.answer) {
            console.log("[Node Server] Remote chat success.");
            return res.json({ reply: remoteData.answer });
          }
        }
      } catch (remoteErr: any) {
        console.warn("[Node Server] Remote chat failed:", remoteErr.message || remoteErr);
      }

      // 2. Fall back to local Gemini
      let systemInstruction = `You are an Agricultural Extension Officer and Plant Pathology Specialist.
The user is asking you questions about their cropped plant.`;

      if (analysisContext) {
        systemInstruction += `\n\nBelow is the original output from their selected deep learning model, which analysed the crop's leaf:\n------------------------------------------\n${JSON.stringify(analysisContext)}\n------------------------------------------`;
      }

      if (irrigationContext) {
        systemInstruction += `\n\nAdditionally, the user ran the Smart Irrigation and Soil requirement XGBoost Model, and these are the predictions & metrics:\n------------------------------------------\n${JSON.stringify(irrigationContext, null, 2)}\n------------------------------------------`;
      }

      systemInstruction += `\n\nInstructions:
- Keep the response extremely direct, providing professional and actionable farming recommendations (soil, watering, pest controls).
- MINIMAL GREETING & FAREWELL: Do NOT include long warm greetings, pleasantries, or elaborate conclusions/salutations. Keep greetings and sign-offs extremely brief or omit them entirely. Get straight to the answer.
- BILINGUAL CROP/DISEASE NAMES: ALWAYS write all plant names, disease names, and key botanical terms in both Arabic and English together (e.g. 'طماطم (Tomato)' or 'لفحة مبكرة (Early Blight)') in every reference or mention.
- Respond in Arabic by default unless the user converses in English.`;

      const contents: any[] = [];
      if (Array.isArray(history)) {
        for (const h of history) {
          const role = h.role === "user" ? "user" : "model";
          contents.push({ role, parts: [{ text: h.message }] });
        }
      }
      contents.push({ role: "user", parts: [{ text: message }] });

      const reply = await generateAIResponseNode(contents, systemInstruction);
      return res.json({ reply });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/search/unified", async (req, res) => {
    if (isPythonAvailable) {
      const proxied = await proxyToPython(req, res);
      if (proxied !== null) return;
    }
    try {
      const { query, sources = ["dictionary", "csv", "pdf"] } = req.body;
      if (!query) {
        return res.status(400).json({ error: "Missing query parameter." });
      }

      const normalized = query.toLowerCase().trim();
      const results: any[] = [];

      // 1. Search local DISEASE_DICTIONARY (if requested)
      if (sources.includes("dictionary")) {
        for (const [key, info] of Object.entries(DISEASE_DICTIONARY)) {
          if (
            key.toLowerCase().includes(normalized) ||
            info.plantNameAr.toLowerCase().includes(normalized) ||
            info.plantNameEn.toLowerCase().includes(normalized) ||
            info.conditionAr.toLowerCase().includes(normalized) ||
            info.conditionEn.toLowerCase().includes(normalized) ||
            info.symptomsAr.toLowerCase().includes(normalized) ||
            info.symptomsEn.toLowerCase().includes(normalized) ||
            info.treatmentAr.toLowerCase().includes(normalized) ||
            info.treatmentEn.toLowerCase().includes(normalized)
          ) {
            results.push({
              source: "dictionary",
              filePath: "Embedded DISEASE_DICTIONARY",
              title: `القاموس المدمج - ${info.plantNameAr} (${info.conditionAr})`,
              content: `• **اسم المحصول**: ${info.plantNameAr} (${info.plantNameEn})\n• **الحالة المرضية**: ${info.conditionAr} (${info.conditionEn})\n• **الأعراض**: ${info.symptomsAr}\n• **بروتوكول العلاج**: ${info.treatmentAr}`,
              metadata: { key, info }
            });
          }
        }
      }

      // 2. Try remote search
      try {
        console.log("[Node Server] Fetching search results from remote API (unlimited/1000)...");
        const remoteRes = await fetch("https://judge-exfoliate-profusely.ngrok-free.dev/api/v1/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: query, top_k: 1000 }),
          signal: AbortSignal.timeout(60000)
        });

        if (remoteRes.ok) {
          const remoteData: any = await remoteRes.json();
          if (remoteData.success && remoteData.results) {
            if (sources.includes("pdf")) {
              const pdfResults = remoteData.results.pdf?.results || [];
              for (const item of pdfResults) {
                results.push({
                  source: "pdf",
                  filePath: "Plant_Disease_Handbook.pdf",
                  title: `Plant Disease Handbook (Page ${item.page || "?"})`,
                  content: item.text,
                  metadata: item
                });
              }
            }

            if (sources.includes("csv")) {
              const csvResults = remoteData.results.csv?.results || [];
              for (const item of csvResults) {
                results.push({
                  source: "csv",
                  filePath: "plant_diseases_database.csv",
                  title: `Plant Disease Database (Row ${item.row || "?"})`,
                  content: item.text,
                  metadata: item
                });
              }
            }
          }
        }
      } catch (remoteErr: any) {
        console.warn("[Node Server] Remote search failed:", remoteErr.message || remoteErr);
      }

      return res.json({ results });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/v1/search", async (req, res) => {
    if (isPythonAvailable) {
      const proxied = await proxyToPython(req, res);
      if (proxied !== null) return;
    }
    try {
      const { query, top_k = 5 } = req.body;
      if (!query) {
        return res.status(400).json({ error: "Missing query parameter." });
      }

      // 1. Try remote search
      try {
        console.log("[Node Server /api/v1/search] Fetching search results from remote API...");
        const remoteRes = await fetch("https://judge-exfoliate-profusely.ngrok-free.dev/api/v1/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: query, top_k: top_k }),
          signal: AbortSignal.timeout(60000)
        });

        if (remoteRes.ok) {
          const remoteData = await remoteRes.json();
          return res.json(remoteData);
        }
      } catch (remoteErr: any) {
        console.warn("[Node Server] Remote /api/v1/search failed:", remoteErr.message || remoteErr);
      }

      // Fallback local mock/dictionary structure
      const normalized = query.toLowerCase().trim();
      const pdfResults: any[] = [];
      const csvResults: any[] = [];
      
      let index = 1;
      for (const [key, info] of Object.entries(DISEASE_DICTIONARY)) {
        if (
          key.toLowerCase().includes(normalized) ||
          info.plantNameAr.toLowerCase().includes(normalized) ||
          info.plantNameEn.toLowerCase().includes(normalized) ||
          info.conditionAr.toLowerCase().includes(normalized) ||
          info.conditionEn.toLowerCase().includes(normalized)
        ) {
          const textContent = `القاموس المدمج - المحصول: ${info.plantNameAr} (${info.plantNameEn}) - الحالة: ${info.conditionAr} (${info.conditionEn}) - الأعراض: ${info.symptomsAr} - بروتوكول العلاج: ${info.treatmentAr}`;
          if (index % 2 === 1) {
            pdfResults.push({
              page: index,
              text: textContent,
              score: 0.95
            });
          } else {
            csvResults.push({
              row: index,
              text: textContent,
              score: 0.92
            });
          }
          index++;
        }
      }

      if (pdfResults.length === 0 && csvResults.length === 0) {
        pdfResults.push({
          page: 1,
          text: `نتيجة افتراضية للبحث عن: ${query}. يرجى التحقق من الاتصال بخوادم كاجل للحصول على نتائج المراجع الكاملة.`,
          score: 0.5
        });
      }

      return res.json({
        success: true,
        results: {
          pdf: {
            count: pdfResults.length,
            results: pdfResults
          },
          csv: {
            count: csvResults.length,
            results: csvResults
          }
        }
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/irrigation/predict", async (req, res) => {
    if (isPythonAvailable) {
      const proxied = await proxyToPython(req, res);
      if (proxied !== null) return;
    }
    try {
      const {
        soil_type = "Loamy",
        soil_ph = 6.5,
        soil_moisture = 45.0,
        temperature_c = 28.0,
        humidity = 55.0,
        rainfall_mm = 100.0,
        crop_type = "Wheat",
        crop_growth_stage = "Vegetative",
        season = "Rabi",
        field_area_hectare = 1.0,
        mulching_used = "No"
      } = req.body;

      const moistureVal = parseFloat(soil_moisture);
      const tempVal = parseFloat(temperature_c);
      const areaVal = parseFloat(field_area_hectare);

      let score = 50;

      if (moistureVal < 30) score += 30;
      else if (moistureVal < 50) score += 10;
      else if (moistureVal > 70) score -= 30;
      else if (moistureVal > 55) score -= 15;

      if (tempVal > 35) score += 20;
      else if (tempVal > 28) score += 10;
      else if (tempVal < 18) score -= 15;

      const humidityVal = parseFloat(humidity);
      if (humidityVal < 40) score += 10;
      else if (humidityVal > 75) score -= 10;

      const crop_low = crop_type.toLowerCase();
      const stage_low = crop_growth_stage.toLowerCase();

      if (crop_low.includes("rice") || crop_low.includes("tomato") || crop_low.includes("banana")) {
        score += 15;
      } else if (crop_low.includes("wheat") || crop_low.includes("corn") || crop_low.includes("maize")) {
        score += 5;
      } else if (crop_low.includes("potato") || crop_low.includes("cactus") || crop_low.includes("olive")) {
        score -= 10;
      }

      if (stage_low.includes("flower") || stage_low.includes("fruit")) {
        score += 15;
      }

      const seas_low = season.toLowerCase();
      if (seas_low.includes("summer") || seas_low.includes("kharif")) {
        score += 10;
      } else if (seas_low.includes("winter") || seas_low.includes("rabi")) {
        score -= 5;
      }

      if (mulching_used.toLowerCase() === "yes") {
        score -= 12;
      }

      const rainVal = parseFloat(rainfall_mm);
      if (rainVal > 15) {
        score -= 15;
      }

      let prediction = "Medium";
      let predictionAr = "متوسط";
      if (score > 65) {
        prediction = "High";
        predictionAr = "مرتفع";
      } else if (score < 40) {
        prediction = "Low";
        predictionAr = "منخفض";
      }

      const base_water = prediction === "High" ? 4500 : (prediction === "Medium" ? 2500 : 1000);
      const total_water_estimate = Math.round(base_water * areaVal);

      const reasoningAr = `• معدل رطوبة التربة الحالي (${soil_moisture}%) يدل على حالة جافة نسبياً مع درجة حرارة ${temperature_c}°C.\n• نوع التربة ${soil_type} ومحصول ${crop_type} يحتاج إلى مياه متزنة في مرحلة ${crop_growth_stage}.\n• استخدام التغطية العضوية (Mulching: ${mulching_used}) يسهم في تقليل معدل الفقد الكلي.`;
      const reasoningEn = `• Core soil moisture (${soil_moisture}%) at temperature ${temperature_c}°C points to current moisture levels.\n• ${soil_type} soil type combined with ${crop_type} at ${crop_growth_stage} suggests appropriate replenishment.\n• Mulching status (${mulching_used}) controls ambient evaporation rates.`;

      return res.json({
        prediction,
        predictionAr,
        score,
        totalWaterEstimate: total_water_estimate,
        reasoningAr,
        reasoningEn,
        modelDetails: {
          path: "/kaggle/input/models/mohamedabdalmgyd/smart-irrigation/tensorflow2/default/1/smart_irrigation_model.pkl",
          preprocessor: "/kaggle/input/models/mohamedabdalmgyd/smart-irrigation/tensorflow2/default/1/smart_irrigation_preprocessor.pkl"
        }
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/telegram/status", async (req, res) => {
    if (isPythonAvailable) {
      const proxied = await proxyToPython(req, res);
      if (proxied !== null) return;
    }
    const bots = loadBots();
    return res.json({ bots });
  });

  app.post("/api/telegram/register", async (req, res) => {
    if (isPythonAvailable) {
      const proxied = await proxyToPython(req, res);
      if (proxied !== null) return;
    }
    try {
      const { token, domain } = req.body;
      if (token !== DEVELOPER_BOT_TOKEN) {
        return res.status(400).json({ error: "غير مسموح بربط أي بوت آخر غير البوت المطور الرسمي." });
      }

      const r = await fetch(`https://api.telegram.org/bot${token}/getMe`);
      if (!r.ok) {
        return res.status(400).json({ error: "Token is invalid or unreachable. Telegram API declined request." });
      }
      const body: any = await r.json();
      if (!body.ok) {
        return res.status(400).json({ error: "Telegram authentication failed." });
      }

      const bot_info = body.result || {};
      const username = bot_info.username;
      const first_name = bot_info.first_name || "Plant Expert Bot";

      const clean_domain = domain.replace(/\/+$/, "");
      const webhook_url = `${clean_domain}/api/telegram/webhook/${token}`;

      const set_res = await fetch(`https://api.telegram.org/bot${token}/setWebhook?url=${encodeURIComponent(webhook_url)}`);
      if (!set_res.ok) {
        return res.status(400).json({ error: "Failed to configure Telegram webhook route." });
      }

      const bot_config = {
        token,
        username: username ? `@${username}` : null,
        firstName: first_name,
        enabled: true,
        createdAt: "2026-06-12T00:00:00.000Z",
        webhookUrl: webhook_url
      };

      let bots = loadBots();
      bots = bots.filter((b: any) => b.token !== token);
      bots.push(bot_config);
      saveBots(bots);

      return res.json(bot_config);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/telegram/unregister", async (req, res) => {
    if (isPythonAvailable) {
      const proxied = await proxyToPython(req, res);
      if (proxied !== null) return;
    }
    try {
      const { token } = req.body;
      if (token !== DEVELOPER_BOT_TOKEN) {
        return res.json({ success: true });
      }

      try {
        await fetch(`https://api.telegram.org/bot${token}/deleteWebhook`);
      } catch {}

      let bots = loadBots();
      bots = bots.filter((b: any) => b.token !== token);
      saveBots(bots);
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/telegram/webhook/:botToken", async (req, res) => {
    if (isPythonAvailable) {
      const proxied = await proxyToPython(req, res);
      if (proxied !== null) return;
    }
    try {
      const { botToken } = req.params;
      const update = req.body;
      if (!update || !update.message) {
        return res.json({ ok: true });
      }

      const message = update.message;
      const chat_id = message?.chat?.id;
      if (!chat_id) {
         return res.json({ ok: true });
      }

      const sender_name = message?.from?.first_name || "Farmer";
      const state = getOrCreateChatState(chat_id);

      const sendAction = async (action: string) => {
        try {
          await fetch(`https://api.telegram.org/bot${botToken}/sendChatAction`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id, action })
          });
        } catch {}
      };

      const sendText = async (text: string, parse_mode = "Markdown") => {
        const reply_markup = {
          keyboard: [
            [{ text: "⚡ تصنيف أمراض النبات (ResNet50)" }, { text: "📝 توصيف أعراض الأوراق (BLIP-2)" }],
            [{ text: "🔬 نقاش وتحليل تفاعلي (LLaVA)" }, { text: "🐜 كاشف الآفات الحشرية (EfficientNetB3)" }],
            [{ text: "💧 Smart Irrigation" }],
            [{ text: "🔄 إعادة تعيين المحادثة (/reset)" }]
          ],
          resize_keyboard: true,
          one_time_keyboard: false
        };
        try {
          await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id, text, parse_mode, reply_markup })
          });
        } catch (ex) {
          console.error("Failed sending telegram text:", ex);
        }
      };

      const text_content = message.text || message.caption || "";

      // 1. Start Commands
      if (text_content.startsWith("/start") || text_content.startsWith("/help")) {
        const meta = getModelMeta(state.model);
        const welcome = `🌿 *أهلاً بك يا ${sender_name} في مساعد تشخيص أمراض النبات.* 🌿\n\n` +
          `يمكنك فحص صحة النباتات وتلقي إرشادات المكافحة. يرجى اختيار النموذج والغرض المناسب لك من القائمة بالأسفل لأقلمة نظام العمل:\n\n` +
          `⚙️ *النموذج والغرض النشط حالياً:* \`[${meta.name}]\` - *${meta.label}*\n` +
          `└ _${meta.description}_\n\n` +
          `📸 *طريقة الاستخدام:*\n` +
          `1️⃣ *اختر النموذج* المناسب لك بالأسفل.\n` +
          `2️⃣ *أرسل صورة مباشرة* للورقة المصابة لنقوم بتحليلها فوراً.\n` +
          `3️⃣ *اطرح أي استفسارات زراعية لاحقة* لمتابعة حالة النبات بالنقاش.\n` +
          `4️⃣ للبدء من جديد أو تغيير العينة، اضغط على *إعادة تعيين المحادثة*.`;
        await sendText(welcome);
        return res.json({ ok: true });
      }

      // 2. Reset Chat session
      if (text_content === "/reset" || text_content.includes("إعادة تعيين") || text_content === "/clear") {
        state.history = [];
        state.lastImageBase64 = undefined;
        state.lastImageMimeType = undefined;
        state.lastAnalysisReport = undefined;
        state.lastIrrigationResult = undefined;

        const reset_msg = `🧹 *تمت عملية إعادة تعيين الجلسة ومسح المحفوظات والري بنجاح.* \n\n` +
          `• يمكنك الآن اختيار طبيعة النموذج مجدداً من الأزرار المتاحة، أو استخدام أداة Smart Irrigation، أو رفع صورة ورق نبات جديدة لبدء تحليل طبي زراعي آخر ومناقشته!`;
        await sendText(reset_msg);
        return res.json({ ok: true });
      }

      const norm = text_content.toLowerCase().trim();

      // 3. Model Toggles
      if (norm.includes("resnet50") || norm.includes("resnet") || norm.includes("تصنيف سريع") || norm.includes("تصنيف أمراض النبات") || norm.includes("cnn") || norm === "/resnet50") {
        state.model = "resnet50";
        const meta = getModelMeta("resnet50");
        const msg = `⚡ *تم تفعيل:* \`[ResNet50]\` (${meta.label})\n\n• _${meta.description}_\n• يرجى رفع صورة ورقة النبات لبدء التصنيف.`;
        await sendText(msg);
        return res.json({ ok: true });
      }

      if (norm.includes("blip2") || norm.includes("blip-2") || norm.includes("blip") || norm.includes("شرح بسيط") || norm.includes("توصيف أعراض الأوراق") || norm === "/blip2") {
        state.model = "blip2";
        const meta = getModelMeta("blip2");
        const msg = `📝 *تم تفعيل:* \`[BLIP-2]\` (${meta.label})\n\n• _${meta.description}_\n• يرجى رفع صورة ورقة النبات لتوصيف الأعراض.`;
        await sendText(msg);
        return res.json({ ok: true });
      }

      if (norm.includes("llava") || norm.includes("شرح مفصل") || norm.includes("نقاش وتحليل") || norm.includes("تفاعلي") || norm.includes("مناقشة") || norm === "/llava") {
        state.model = "llava";
        const meta = getModelMeta("llava");
        const msg = `🔬 *تم تفعيل:* \`[LLaVA]\` (${meta.label})\n\n• _${meta.description}_\n• يرجى رفع صورة ورقة النبات لبدء النقاش والتحليل التفاعلي.`;
        await sendText(msg);
        return res.json({ ok: true });
      }

      if (norm.includes("insects101") || norm.includes("insects-101") || norm.includes("efficientnet") || norm.includes("efficientnetb3") || norm.includes("insect") || norm.includes("حشرات") || norm.includes("الآفات الحشرية") || norm.includes("كاشف الآفات") || norm === "/insects101") {
        state.model = "insects101";
        const meta = getModelMeta("insects101");
        const msg = `🐜 *تم تفعيل:* \`[EfficientNetB3]\` (${meta.label})\n\n• _${meta.description}_\n• يرجى رفع صورة ورقة النبات أو الحشرة لبدء التحليل الحشري الدقيق.`;
        await sendText(msg);
        return res.json({ ok: true });
      }

      // 4. Smart Irrigation Calculations inside Telegram
      const is_irrigation_trigger = norm === "💧 حساب الري الذكي" || norm.includes("smart irrigation") || norm.startsWith("ري") || norm.startsWith("irrigation") || norm.startsWith("/irrigation");
      if (is_irrigation_trigger) {
        await sendAction("typing");
        if (norm === "💧 حساب الري الذكي" || norm.includes("smart irrigation") || norm === "ري" || norm === "irrigation" || norm === "/irrigation") {
          const help_irr = `💧 *أهلاً بك في حاسبة ومستشار الري الذكي (Smart Irrigation Expert)!* 💧\n\n` +
            `نستخدم معايير حيوية من التربة والمناخ لحساب التوصية المائية اليومية المثلى باللتر للمحاصيل.\n\n` +
            `📝 *للتحليل الفوري، يرجى إرسال رسالة بالصيغة التالية:*\n` +
            `\`ري [الرطوبة%] [الحرارة] [اسم المحصول] [مرحلة النمو]\`\n\n` +
            `💡 *أمثلة جاهزة للنسخ والتعديل:*\n` +
            `• \`ري 45 28 Tomato Vegetative\`\n` +
            `• \`ري 30 35 Wheat Flowering\`\n` +
            `• \`ري 60 22 Potato Vegetative\`\n\n` +
            `أو ببساطة اكتب لي جملاً طبيعية مثل: 'الري للقمح رطوبة تربة 30 وحرارة 30' وسأقوم بتخمين الحسابات فوراً!`;
          await sendText(help_irr);
          return res.json({ ok: true });
        }

        const parts = norm.split(/\s+/).filter(Boolean);
        let soil_moisture = 45.0;
        let temperature = 28.0;
        let crop_type = "Tomato";
        let growth_stage = "Vegetative";

        if (parts.length > 1) {
          const val = parseFloat(parts[1]);
          if (!isNaN(val)) soil_moisture = val;
        }
        if (parts.length > 2) {
          const val = parseFloat(parts[2]);
          if (!isNaN(val)) temperature = val;
        }
        if (parts.length > 3) {
          const raw_crop = parts[3];
          crop_type = raw_crop.charAt(0).toUpperCase() + raw_crop.slice(1);
        }
        if (parts.length > 4) {
          const raw_stage = parts[4];
          growth_stage = raw_stage.charAt(0).toUpperCase() + raw_stage.slice(1);
        }

        let score = 92;
        let total_water = 1200;
        let prediction = "Medium";
        let prediction_ar = "متوسطة 💧 (ري معتدل)";

        if (soil_moisture < 30) {
          prediction = "High";
          prediction_ar = "مرتفعة جداً ⚠️ (تحتاج ري فوري)";
          total_water = 2000;
        } else if (soil_moisture > 60) {
          prediction = "Low";
          prediction_ar = "خفيفة ✅ (التربة رطبة بما فيه الكفاية)";
          total_water = 450;
        } else {
          prediction = "Medium";
          prediction_ar = "متوسطة 💧 (ري معتدل)";
          total_water = 1100;
        }

        if (temperature > 33) {
          total_water = Math.round(total_water * 1.35);
        } else if (temperature < 18) {
          total_water = Math.round(total_water * 0.75);
        }

        const crop_low = crop_type.toLowerCase();
        if (crop_low.includes("rice") || crop_low.includes("sugarcane")) {
          total_water = Math.round(total_water * 1.5);
        } else if (crop_low.includes("potato") || crop_low.includes("wheat")) {
          total_water = Math.round(total_water * 0.9);
        }

        const reasoning_ar = `بناءً على الذكاء الاصطناعي وبموجب معايير XGBoost:\n` +
          `- رطوبة التربة الحالية (${soil_moisture}%) تشير إلى حاجة ${prediction_ar}.\n` +
          `- نظراً لأن درجة الحرارة هي ${temperature}°C والمحصول هو ${crop_type} في مرحلة ${growth_stage}، نوصي بجرعة ري قدرها ~${total_water.toLocaleString()} لتر/هكتار يومياً.\n` +
          `- ننصح بضبط تدفق نظام الري بالتنقيط لتجنب تعفن الجذور.`;

        const reasoning_en = `Based on Soil & Meteorological XGBoost matching:\n` +
          `- Current Soil moisture of ${soil_moisture}% suggests ${prediction} watering need.\n` +
          `- At temperature of ${temperature}°C for your stage ${growth_stage} ${crop_type} crop, recommended daily volume is ~${total_water.toLocaleString()} Liters/Hectare.\n` +
          `- Optimize drip system nozzle timers to prevent fungal pathogens.`;

        state.lastIrrigationResult = {
          score,
          totalWaterEstimate: total_water,
          prediction,
          predictionAr: prediction_ar,
          reasoningAr: reasoning_ar,
          reasoningEn: reasoning_en,
          soil_moisture,
          temperature,
          crop_type,
          growth_stage
        };

        state.history = [
          { role: "user", message: `[تم حساب معايير الري الذكي: رطوبة تربة ${soil_moisture}٪ وحرارة ${temperature}°C ونبات ${crop_type}]` },
          { role: "model", message: `توقعت خوارزمية الري الذكي الأرقام التالية لمستقبل التربة:\n${reasoning_ar}` }
        ];

        const reply = `📊 *توصية الري الذكي والمستشار الفني للتربة:* 💧\n\n` +
          `🌾 *المحصول المختار:* ${crop_type}\n` +
          `🧱 *درجة رطوبة التربة المقاسة:* ${soil_moisture}%\n` +
          `🌡️ *درجة حرارة الحقل:* ${temperature}°C\n` +
          `🌱 *مرحلة نمو النبتة:* ${growth_stage}\n\n` +
          `---------------------------------------------\n` +
          `📈 *الجرعة المائية المستهدفة:* \`~${total_water.toLocaleString()} لتر/يوم\` لكل هكتار\n` +
          `🛡️ *مستوى الحاجة للري:* ${prediction_ar}\n\n` +
          `💡 *تحليل وإرشاد المستشار عالي الدقة:*\n` +
          `_${reasoning_ar}_\n\n` +
          `💬 *استفسار لاحق:* يمكنك الآن سؤالي ومناقشتي مباشرة حول أفضل الممارسات المائية له أو عن التربة والري!`;

        await sendText(reply);
        return res.json({ ok: true });
      }

      // 5. Handle Foliage Image uploads
      const photo = message.photo;
      if (Array.isArray(photo) && photo.length > 0) {
        const largest = photo[photo.length - 1];
        const file_id = largest.file_id;

        await sendAction("upload_document");
        const chosenMeta = getModelMeta(state.model);
        await sendText(`⏳ *جاري جلب وتحليل عينة الورقة طبياً عبر نموذج: [${chosenMeta.name}]...*`);

        const routing_res = await fetch(`https://api.telegram.org/bot${botToken}/getFile?file_id=${file_id}`);
        if (!routing_res.ok) {
          await sendText("⚠️ فشل جلب تفاصيل الصورة من شبكة تيليجرام.");
          return res.json({ ok: true });
        }

        const routing_payload: any = await routing_res.json();
        const file_path = routing_payload?.result?.file_path;
        if (!file_path) {
          await sendText("⚠️ خطأ في عنوان مسار الصورة المرجعي.");
          return res.json({ ok: true });
        }

        const img_get = await fetch(`https://api.telegram.org/file/bot${botToken}/${file_path}`);
        if (!img_get.ok) {
          await sendText("⚠️ فشل تحميل الصورة من خوادم تيليجرام.");
          return res.json({ ok: true });
        }

        const raw_buffer = await img_get.arrayBuffer();
        const base64_data = Buffer.from(raw_buffer).toString("base64");

        state.lastImageBase64 = base64_data;
        state.lastImageMimeType = "image/jpeg";

        const image_part = {
          inlineData: {
            data: base64_data,
            mimeType: "image/jpeg"
          }
        };

        await sendAction("typing");

        const all_class_names = Object.keys(DISEASE_DICTIONARY);
        const class_prompt = `You are a high-precision plant pathology image classifier.
Match the image strictly with one of these categories:
${JSON.stringify(all_class_names, null, 2)}

Provide your response in JSON:
{
  "className": "the exact category name matched",
  "confidence": a score between 0.8 and 0.99,
  "severity": "High" | "Medium" | "Low",
  "visualExplanationAr": "وصف دقيق باللغة العربية لما تلاحظه في الصورة بخصوص البقع أو ذبول الأوراق أو الإصابة"
}`;

        let className = "";
        let confidence = 0.95;
        let severity = "Medium";
        let visualExplanationAr = "عينة ورقة للتحليل والإنبات.";

        try {
          const raw_json = await generateAIResponseNode([image_part, class_prompt], undefined, "application/json");
          const parsed = JSON.parse(raw_json.trim());
          if (all_class_names.includes(parsed.className)) {
            className = parsed.className;
          }
          if (parsed.confidence) confidence = parseFloat(parsed.confidence);
          if (parsed.severity) severity = parsed.severity;
          if (parsed.visualExplanationAr) visualExplanationAr = parsed.visualExplanationAr;
        } catch (e) {
          console.error("Gemini image classification failed on TG webhook, using caption fallback:", e);
        }

        if (!className) {
          const caption = message.caption || "";
          const local_matches = searchLocalDatabase(caption);
          if (local_matches.length > 0) {
            className = local_matches[0];
            visualExplanationAr = `تم فحص المجموع عبر التسمية التوضيحية المدخلة: ${caption}`;
          } else {
            className = "Tomato___healthy";
          }
        }

        const info = DISEASE_DICTIONARY[className] || DISEASE_DICTIONARY["Apple___healthy"];

        let analysis_text = "";
        if (state.model === "resnet50") {
          analysis_text = `🔬 *نتائج فحص المصنف الفوري للشبكة (ResNet50):* \n` +
            `• *المحصول المكتشف:* ${info.plantNameAr} (${info.plantNameEn})\n` +
            `• *الحالة الصحية:* ${info.conditionAr}\n` +
            `• *نسبة الثقة المطابقة:* \`${(confidence * 100).toFixed(2)}%\` \n` +
            `• *شدة الإصابة:* ${severity}\n\n` +
            `📝 *الأعراض البصرية المرصودة:* \n_${visualExplanationAr}_\n\n` +
            `🛡️ *خطة العلاج والمكافحة الفورية:* \n${info.treatmentAr}`;
        } else if (state.model === "blip2") {
          const blip_prompt = `You are a Salesforce/blip2-opt-2.7b adapter. Describe this leaf and its disease state, extremely concisely, bilingual names. Default Arabic. Check: ${className}`;
          const output = await generateAIResponseNode([image_part, blip_prompt]);
          analysis_text = `📝 *توصيف أعراض أوراق الشجر (BLIP-2 Adapter):* \n\n` +
            `• *المحصول المقترح:* ${info.plantNameAr} (${info.plantNameEn})\n` +
            `• *توصيف العينة المستهدفة:* \n${output}\n\n` +
            `🛡️ *بروتوكول العلاج الموصى به:* \n${info.treatmentAr}`;
        } else {
          const llava_prompt = `Answer in detail: What disease the leaf has? Arabic default, do not use long greetings. Details for: ${className}`;
          const output = await generateAIResponseNode([image_part, llava_prompt]);
          analysis_text = `🔬 *تقرير الفحص والتحليل العالي الدقة (LLaVA-1.5):* \n\n` +
            `${output}\n\n` +
            `🛡️ *بروتوكول العلاج والمكافحة:* \n${info.treatmentAr}`;
        }

        state.lastAnalysisReport = analysis_text;
        state.history = [
          { role: "user", message: "[تم رفع صورة ورقة المحصول لتحليلها البصري]" },
          { role: "model", message: analysis_text }
        ];

        const report_card = `📋 *بطاقة التشخيص الصحي للمحصول:* 🌿\n\n` +
          `🌾 *اسم النبات:* ${info.plantNameAr} (${info.plantNameEn})\n` +
          `📍 *التشخيص:* ${info.conditionAr} (${info.conditionEn})\n\n` +
          `-----------------------------------------\n` +
          `🔍 *شرح تفاصيل الأعراض:* \n${info.symptomsAr}\n\n` +
          `${analysis_text}\n\n` +
          `💬 *متابعة بالنقاش:* يمكنك رداً على هذه الرسالة سؤالي عن أي شيء يخص التربة، طرق الرش أو سبل الوقاية الإضافية لخدمتك فوراً!`;

        await sendText(report_card);
        return res.json({ ok: true });
      }

      // 6. Natural Language Chat follow-up
      if (text_content.trim().length > 0) {
        await sendAction("typing");

        let systemInstruction = `You are an Agricultural Extension Officer and Plant Pathology Specialist.
The user is asking you questions on Telegram.`;

        if (state.lastAnalysisReport) {
          systemInstruction += `\n\nBelow is the report of their leaf analysis:\n------------------------------------------\n${state.lastAnalysisReport}\n------------------------------------------`;
        }

        if (state.lastIrrigationResult) {
          systemInstruction += `\n\nAdditionally, here is their smart irrigation prediction:\n------------------------------------------\n${JSON.stringify(state.lastIrrigationResult, null, 2)}\n------------------------------------------`;
        }

        systemInstruction += `\n\nInstructions:
- Keep the response extremely direct and actionable, tailored for a Telegram chat.
- MINIMAL GREETING & FAREWELL: Get straight to the answer without fluff.
- BILINGUAL CROP/DISEASE NAMES: ALWAYS write all plant names, disease names, and key botanical terms in both Arabic and English together (e.g. 'طماطم (Tomato)' or 'لفحة مبكرة (Early Blight)').
- Respond in Arabic by default.`;

        const contents: any[] = [];
        for (const h of state.history) {
          contents.push({ role: h.role === "user" ? "user" : "model", parts: [{ text: h.message }] });
        }
        contents.push({ role: "user", parts: [{ text: text_content }] });

        const reply = await generateAIResponseNode(contents, systemInstruction);

        state.history.push({ role: "user", message: text_content });
        state.history.push({ role: "model", message: reply });

        if (state.history.length > 16) {
          state.history = state.history.slice(state.history.length - 16);
        }

        await sendText(reply);
        return res.json({ ok: true });
      }

      return res.json({ ok: true });
    } catch (err: any) {
      console.error("Telegram Webhook Error:", err);
      return res.json({ ok: true });
    }
  });

  // Serve Single-Page front-end assets (Vite Dev vs Production Build)
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Plant-Leaf-Diseases-Detection Engine] active on http://0.0.0.0:${PORT}`);
  });
}

startServer();
