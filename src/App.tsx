import React, { useState, useRef, useEffect, ChangeEvent } from "react";
import { 
  Leaf, 
  Sparkles, 
  Upload, 
  Loader2, 
  BrainCircuit, 
  CheckCircle2, 
  AlertTriangle, 
  Activity, 
  FileCode, 
  ExternalLink, 
  Search, 
  Languages, 
  User, 
  Bot, 
  Copy, 
  Terminal,
  Check, 
  BookOpen, 
  HelpCircle,
  Dna,
  Workflow,
  Droplets,
  CheckCircle2 as HealthyIcon
} from "lucide-react";
import { 
  DISEASE_DICTIONARY, 
  PYTHON_SCRIPTS, 
  type ModelType, 
  type Language, 
  type ChatMessage, 
  type DiseaseInfo 
} from "./types";


const CROP_TRANSLATIONS: Record<string, { ar: string; en: string }> = {
  Wheat: { ar: "قمح (Wheat)", en: "Wheat" },
  Corn: { ar: "ذرة (Corn)", en: "Corn" },
  Tomato: { ar: "طماطم (Tomato)", en: "Tomato" },
  Potato: { ar: "بطاطس (Potato)", en: "Potato" },
  Rice: { ar: "أرز (Rice)", en: "Rice" },
  Sugarcane: { ar: "قصب السكر (Sugarcane)", en: "Sugarcane" },
  Barley: { ar: "شعير (Barley)", en: "Barley" },
  Cotton: { ar: "قطن (Cotton)", en: "Cotton" },
  Soybean: { ar: "فول الصويا (Soybean)", en: "Soybean" },
  Groundnut: { ar: "فول سوداني (Groundnut)", en: "Groundnut" },
  Apple: { ar: "تفاح (Apple)", en: "Apple" },
  Blueberry: { ar: "توت أزرق (Blueberry)", en: "Blueberry" },
  Cherry: { ar: "كرز (Cherry)", en: "Cherry" },
  Grapes: { ar: "عنب (Grapes)", en: "Grapes" },
  Orange: { ar: "برتقال (Orange)", en: "Orange" },
  Peach: { ar: "خوخ (Peach)", en: "Peach" },
  Pepper: { ar: "فلفل (Pepper)", en: "Pepper" },
  Raspberry: { ar: "توت عليق (Raspberry)", en: "Raspberry" },
  Squash: { ar: "قرع (Squash)", en: "Squash" },
  Strawberry: { ar: "فراولة (Strawberry)", en: "Strawberry" },
  Sunflower: { ar: "دوار الشمس (Sunflower)", en: "Sunflower" },
  Lettuce: { ar: "خس (Lettuce)", en: "Lettuce" },
  Cucumber: { ar: "خيار (Cucumber)", en: "Cucumber" },
  Carrot: { ar: "جزر (Carrot)", en: "Carrot" },
  Onion: { ar: "بصل (Onion)", en: "Onion" },
  Alfalfa: { ar: "برسيم حجازي (Alfalfa)", en: "Alfalfa" },
  Sorghum: { ar: "ذرة رفيعة (Sorghum)", en: "Sorghum" },
};

const SOIL_TRANSLATIONS: Record<string, { ar: string; en: string }> = {
  Loamy: { ar: "طينية رملية / لومي (Loamy)", en: "Loamy" },
  Sandy: { ar: "رملية (Sandy)", en: "Sandy" },
  Clayey: { ar: "طينية ثقيلة (Clayey)", en: "Clayey" },
  Silty: { ar: "غرينية / طمي (Silty)", en: "Silty" },
  Chalky: { ar: "طباشيرية / جيرية (Chalky)", en: "Chalky" },
  Peaty: { ar: "خثية / غنية بالعضوية (Peaty)", en: "Peaty" },
};

const STAGE_TRANSLATIONS: Record<string, { ar: string; en: string }> = {
  Vegetative: { ar: "النمو الخضري (Vegetative)", en: "Vegetative" },
  Flowering: { ar: "التزهير (Flowering)", en: "Flowering" },
  Fruiting: { ar: "الإثمار (Fruiting)", en: "Fruiting" },
  Harvesting: { ar: "الحصاد (Harvesting)", en: "Harvesting" },
  Germination: { ar: "الإنبات (Germination)", en: "Germination" },
};

const SEASON_TRANSLATIONS: Record<string, { ar: string; en: string }> = {
  Rabi: { ar: "الشتاء / ربيعي (Rabi)", en: "Rabi" },
  Kharif: { ar: "الخريف / صيفي (Kharif)", en: "Kharif" },
  Summer: { ar: "الصيف (Summer)", en: "Summer" },
  Winter: { ar: "الشتاء (Winter)", en: "Winter" },
  Spring: { ar: "الربيع (Spring)", en: "Spring" },
  Autumn: { ar: "الخريف (Autumn)", en: "Autumn" },
};


// Embedded SVG helper for dynamic diagnostic test simulation


interface FormattedMarkdownProps {
  text: string;
}

const renderInlineBoldAndCode = (text: string): React.ReactNode => {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, pIdx) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      const codeText = part.slice(1, -1);
      return (
        <code key={pIdx} className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10.5px] font-mono text-amber-400 mx-0.5">
          {codeText}
        </code>
      );
    }
    
    // Split piece using comprehensive markdown regex matching bold-italic, bold, and italic in a non-greedy way
    const markdownParts = part.split(/(\*\*\*.*?\*\*\*|\*\*.*?\*\*|\*.*?\*)/g);
    return markdownParts.map((mPart, mIdx) => {
      if (mPart.startsWith("***") && mPart.endsWith("***") && mPart.length > 6) {
        const content = mPart.slice(3, -3).trim();
        return (
          <strong key={`${pIdx}-${mIdx}`} className="font-extrabold text-emerald-400 italic">
            {content}
          </strong>
        );
      }
      if (mPart.startsWith("**") && mPart.endsWith("**") && mPart.length > 4) {
        const content = mPart.slice(2, -2).trim();
        return (
          <strong key={`${pIdx}-${mIdx}`} className="font-extrabold text-emerald-400">
            {content}
          </strong>
        );
      }
      if (mPart.startsWith("*") && mPart.endsWith("*") && mPart.length > 2) {
        const content = mPart.slice(1, -1).trim();
        return (
          <em key={`${pIdx}-${mIdx}`} className="italic text-slate-200">
            {content}
          </em>
        );
      }
      
      // Plain text piece: remove all stray asterisks to prevent raw asterisk leaking
      const cleanedText = mPart.replace(/\*/g, "");
      return <span key={`${pIdx}-${mIdx}`}>{cleanedText}</span>;
    });
  });
};

const FormattedMarkdown: React.FC<FormattedMarkdownProps> = ({ text }) => {
  if (!text) return null;
  const lines = text.split("\n");
  
  return (
    <div className="space-y-1.5 md:space-y-2">
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();
        
        if (trimmed.startsWith(">")) {
          const content = trimmed.substring(1).trim();
          return (
            <blockquote key={lineIdx} className="border-l-4 border-emerald-500 pl-3 py-1 my-2 text-slate-400 italic bg-emerald-950/10 rounded-r-lg">
              {renderInlineBoldAndCode(content)}
            </blockquote>
          );
        }

        if (trimmed.startsWith("### ")) {
          const content = trimmed.substring(4).trim();
          return (
            <h5 key={lineIdx} className="text-sm font-black text-white mt-3 mb-1 tracking-wide">
              {renderInlineBoldAndCode(content)}
            </h5>
          );
        }
        if (trimmed.startsWith("## ")) {
          const content = trimmed.substring(3).trim();
          return (
            <h4 key={lineIdx} className="text-base font-black text-white mt-4 mb-1.5 tracking-wide border-b border-slate-800 pb-1">
              {renderInlineBoldAndCode(content)}
            </h4>
          );
        }
        if (trimmed.startsWith("# ")) {
          const content = trimmed.substring(2).trim();
          return (
            <h3 key={lineIdx} className="text-lg font-extrabold text-emerald-400 mt-4 mb-2 tracking-wide">
              {renderInlineBoldAndCode(content)}
            </h3>
          );
        }

        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          const content = trimmed.substring(2).trim();
          return (
            <div key={lineIdx} className="flex items-start gap-2 ml-2 my-1 text-slate-300">
              <span className="text-emerald-500 font-bold mt-1 text-[10px] shrink-0">•</span>
              <span className="text-xs leading-relaxed">{renderInlineBoldAndCode(content)}</span>
            </div>
          );
        }

        const numberedMatched = trimmed.match(/^(\d+)\.\s(.*)/);
        if (numberedMatched) {
          const num = numberedMatched[1];
          const content = numberedMatched[2];
          return (
            <div key={lineIdx} className="flex items-start gap-1.5 ml-2 my-1 text-slate-300">
              <span className="text-emerald-500 font-mono font-bold text-[11px] shrink-0">{num}.</span>
              <span className="text-xs leading-relaxed">{renderInlineBoldAndCode(content)}</span>
            </div>
          );
        }

        if (trimmed === "") {
          return <div key={lineIdx} className="h-2" />;
        }

        if (trimmed === "---" || trimmed === "***") {
          return <hr key={lineIdx} className="border-slate-800 my-3" />;
        }

        return (
          <p key={lineIdx} className="mb-1 leading-relaxed text-slate-300">
            {renderInlineBoldAndCode(line)}
          </p>
        );
      })}
    </div>
  );
};


const LOCALES = {
  ar: {
    title: "AgroVision AI",
    subtitle: "أداة لتشخيص وتحليل أمراض النباتات وتقديم إرشادات العلاج والمكافحة للمزارعين",
    uploadTitle: "اسحب صورة ورقة النبات هنا أو اضغط لرفعها",
    uploadDesc: "يدعم صيغ PNG, JPG, JPEG حتى 20 ميجابايت",
    selectModel: "النموذج التحليلي وغرض الاستخدام",
    resnetLabel: "تصنيف المحاصيل والآفات السريع (ResNet50)",
    blip2Label: "توصيف وملاحظة الأعراض البصرية للورقة (BLIP-2)",
    llavaLabel: "المحادثة الفنية والتحليل المعقد للأنماط (LLaVA-5-7B)",
    harmfulInsectsLabel: "اكتشاف وتصنيف الآفات الحشرية الضارة (EfficientNetB3)",
    diagnosisBtn: "تشخيص صورة ورقة النبات",
    diagnosing: "جاري المعالجة والتحليل...",
    resultsTitle: "تقرير تشخيص حالة ورقة النبات",
    pleaseUpload: "يرجى رفع صورة لورقة نبات مصابة للحصول على إرشادات العلاج، أو اختر أحد الأمراض من القاموس للفحص مباشرة.",
    confidence: "نسبة موثوقية التصنيف",
    crop: "نوع النبات / المحصول",
    condition: "الحالة المرضية المكتشفة",
    symptoms: "الأعراض المكتشفة على الورقة",
    treatment: "إرشادات العلاج وطرق المكافحة",
    askConsultant: "الاستفسارات وإرشادات المكافحة",
    consultantSubtitle: "تواصل مباشر مع المرشد الزراعي لطرح استفسارات إضافية حول رعاية المحصول وعلاجه.",
    chatPlaceholder: "اكتب سؤالك بخصوص المحصول هنا... (مثال: ما هي الجرعة المناسبة للنبات؟)",
    send: "إرسال",
    presets: "عينات أوراق للتجربة",
    codeTab: "بوابة المطورين (Kaggle API)",
    catalogTab: "قاموس الأمراض والمحاصيل",
    diagnoseTab: "شاشة التشخيص والتحليل",
    telegramTab: "مُساعد (Telegram Bot)",
    searchPlaceholder: "ابحث باسم المحصول أو المرض...",
    filterAll: "جميع النباتات",
    backToDiag: "الرجوع لصفحة التشخيص",
    quickQuestions: "استفسارات مقترحة:",
    organicRemedies: "ما هي طرق العلاج والوقاية العضوية؟",
    preventionSteps: "كيف يمكن إعداد التربة للموسم القادم؟",
    isContagious: "هل المرض معدي وينتشر بقوة للنباتات المجاورة؟",
    chatEmptyState: "اطرح سؤالك هنا لتلقي الإجابة والإرشادات الفورية.",
    modelDescResnet: "نموذج لتصنيف صور الأوراق وتحديد نوع المحصول والمرض تلقائياً من بين 73 فئة مرضية.",
    modelDescBlip2: "نموذج لتوليد نصوص تصف أعراض الآفة بناءً على تحليل صورة الورقة ومطابقتها للتوصيات.",
    modelDescLlava: "نموذج محادثة بصرية لتحليل الأنماط البصرية المعقدة وفهم تفاصيل التلف على الأوراق.",
    modelDescHarmfulInsects: "نموذج متقدم لتحديد واكتشاف الحشرات والآفات الزراعية الضارة على الأوراق من بين 101 صنف حشري متميز وتقديم المكافحة الإرشادية.",
    apiError: "فشل الاتصال بخادم المعالجة الفنية. يرجى التأكد من توفر GEMINI_API_KEY في منصة العمل.",
    copySuccess: "تم نسخ الكود الزراعي!",
    activePreset: "العينة النشطة حالياً",
    viewOnKaggle: "عرض نموذج Kaggle المعتمد",
    noPres: "إلغاء التحديد الحركي"
  },
  en: {
    title: "AgroVision AI",
    subtitle: "A tool to diagnose plant leaf diseases and provide actionable treatment and prevention guidelines",
    uploadTitle: "Drag & drop leaf image, or click to upload",
    uploadDesc: "Supports PNG, JPG, JPEG up to 20MB",
    selectModel: "Select Model & Analysis Purpose",
    resnetLabel: "Crop and Pest Fast Classification (ResNet50)",
    blip2Label: "Leaf Visual Symptom Description (BLIP-2)",
    llavaLabel: "Technical Dialogue & Complex Pattern Analysis (LLaVA-5-7B)",
    harmfulInsectsLabel: "Harmful Insect Detection & Classification (EfficientNetB3)",
    diagnosisBtn: "Diagnose Leaf Image",
    diagnosing: "Analyzing leaf image...",
    resultsTitle: "Leaf Diagnosis Report",
    pleaseUpload: "Please upload a leaf image to receive treatment advice, or select a disease from the catalog to test directly.",
    confidence: "Classification Certainty",
    crop: "Crop Type",
    condition: "Identified Disease",
    symptoms: "Observed Leaf Symptoms",
    treatment: "Treatment & Control Guidelines",
    askConsultant: "Inquiries & Farming Guidelines",
    consultantSubtitle: "Ask our farming assistant further questions regarding soil care, water schedules, and pesticide dosages.",
    chatPlaceholder: "Type your question here... (e.g., What is the recommended spray dose?)",
    send: "Send",
    presets: "Sample Images",
    codeTab: "Kaggle API Integration",
    catalogTab: "Disease Directory",
    diagnoseTab: "Diagnosis Page",
    telegramTab: "Telegram Bot Assistant",
    searchPlaceholder: "Search by crop or disease...",
    filterAll: "All Crops",
    backToDiag: "Back to Diagnosis",
    quickQuestions: "Suggested queries:",
    organicRemedies: "What are some organic treatment pathways?",
    preventionSteps: "How do I clear the soil for the next planting season?",
    isContagious: "Is this disease contagious to neighboring crops?",
    chatEmptyState: "Type your farming questions above to receive instructions.",
    modelDescResnet: "Classifies leaf images into 73 distinct categories highlighting specific crop disease labels.",
    modelDescBlip2: "Generates text sentences describing the visual symptoms on infected foliage directly.",
    modelDescLlava: "VLM optimized to hold interactive discussions and analyze complex structural defects on leaves.",
    modelDescHarmfulInsects: "Advanced model to classify plant pests and foliage insects from 101 distinct species, providing rapid entomology control pathways.",
    apiError: "Failed to communicate with runtime. Please confirm your GEMINI_API_KEY environment configuration.",
    copySuccess: "Farming script copied!",
    activePreset: "Currently selected test preset",
    viewOnKaggle: "Examine Kaggle Workbook Source",
    noPres: "Reset Selection"
  }
};

const APIS = [
  {
    id: "resnet50",
    nameAr: "1. تصنيف أمراض النبات السريع (ResNet50)",
    nameEn: "1. Fast Plant Disease Classification (ResNet50)",
    path: "/api/analyze",
    method: "POST",
    type: "multipart",
    descAr: "يقوم بتحليل صورة ورقة النبات لتصنيف المرض ونوع المحصول بدقة وسرعة فائقة.",
    descEn: "Analyzes plant leaf images to classify crop diseases and species with high speed.",
    payloadAr: "صورة في حقل 'image'، وقيمة 'modelType' تساوي 'resnet50' كحقول FormData.",
    payloadEn: "An image file in the 'image' field, and 'modelType' set to 'resnet50' as FormData fields.",
    curl: (origin: string) => `curl -X POST "${origin}/api/analyze" \\
  -F "image=@leaf_image.jpg" \\
  -F "modelType=resnet50"`,
    python: (origin: string) => `import requests

url = "${origin}/api/analyze"
files = {'image': open('leaf_image.jpg', 'rb')}
data = {'modelType': 'resnet50'}

response = requests.post(url, files=files, data=data)
print(response.json())`
  },
  {
    id: "blip2",
    nameAr: "2. توصيف أعراض الأوراق البصرية (BLIP-2)",
    nameEn: "2. Leaf Visual Symptom Description (BLIP-2)",
    path: "/api/analyze",
    method: "POST",
    type: "multipart",
    descAr: "يصف الأعراض البصرية للورقة ويولد فقرات تصف الآفات الزراعية والعيوب بوضوح.",
    descEn: "Describes leaf visual symptoms and generates paragraphs detailing agricultural issues.",
    payloadAr: "صورة في حقل 'image'، وقيمة 'modelType' تساوي 'blip2' كحقول FormData.",
    payloadEn: "An image file in the 'image' field, and 'modelType' set to 'blip2' as FormData fields.",
    curl: (origin: string) => `curl -X POST "${origin}/api/analyze" \\
  -F "image=@leaf_image.jpg" \\
  -F "modelType=blip2"`,
    python: (origin: string) => `import requests

url = "${origin}/api/analyze"
files = {'image': open('leaf_image.jpg', 'rb')}
data = {'modelType': 'blip2'}

response = requests.post(url, files=files, data=data)
print(response.json())`
  },
  {
    id: "llava",
    nameAr: "3. المحادثة الفنية والتحليل التفاعلي (LLaVA)",
    nameEn: "3. Technical Dialogue & Pattern Analysis (LLaVA)",
    path: "/api/analyze",
    method: "POST",
    type: "multipart",
    descAr: "يقدم نقاشاً وحواراً فنياً مع تحليل متقدم للمكافحة والإرشاد وتأكيد المرض.",
    descEn: "Provides technical agronomic discussion and deep analysis of image patterns.",
    payloadAr: "صورة في حقل 'image'، وقيمة 'modelType' تساوي 'llava' كحقول FormData.",
    payloadEn: "An image file in the 'image' field, and 'modelType' set to 'llava' as FormData fields.",
    curl: (origin: string) => `curl -X POST "${origin}/api/analyze" \\
  -F "image=@leaf_image.jpg" \\
  -F "modelType=llava"`,
    python: (origin: string) => `import requests

url = "${origin}/api/analyze"
files = {'image': open('leaf_image.jpg', 'rb')}
data = {'modelType': 'llava'}

response = requests.post(url, files=files, data=data)
print(response.json())`
  },
  {
    id: "efficientnetb3",
    nameAr: "4. كاشف الآفات الحشرية الضارة (EfficientNetB3)",
    nameEn: "4. Harmful Insect Pest Detector (EfficientNetB3)",
    path: "/api/analyze",
    method: "POST",
    type: "multipart",
    descAr: "يكتشف ويصنف الآفات الحشرية والديدان المتواجدة على أوراق النبات من بين 101 صنف حشري.",
    descEn: "Detects and classifies harmful insect pests on plant leaves across 101 classes.",
    payloadAr: "صورة في حقل 'image'، وقيمة 'detect_insects' تساوي 'true' كحقول FormData.",
    payloadEn: "An image file in the 'image' field, and 'detect_insects' set to 'true' as FormData fields.",
    curl: (origin: string) => `curl -X POST "${origin}/api/analyze" \\
  -F "image=@leaf_image.jpg" \\
  -F "detect_insects=true"`,
    python: (origin: string) => `import requests

url = "${origin}/api/analyze"
files = {'image': open('leaf_image.jpg', 'rb')}
data = {'detect_insects': 'true'}

response = requests.post(url, files=files, data=data)
print(response.json())`
  },
  {
    id: "irrigation",
    nameAr: "5. مستشار ومعايير الري الذكي (Smart Irrigation)",
    nameEn: "5. Smart Irrigation & Soil Advisor",
    path: "/api/irrigation/predict",
    method: "POST",
    type: "json",
    descAr: "يحسب الحاجة المائية الدقيقة للمحصول باللتر وتنبؤات رطوبة التربة المستقبلية باستخدام نموذج XGBoost المطور لكاجل.",
    descEn: "Calculates optimal water requirement in liters and soil care advice using XGBoost ML model.",
    payloadAr: "كائن JSON يشتمل على: نوع التربة (soil_type)، رطوبتها (soil_moisture)، درجة الحموضة (soil_ph)، نوع النبات (crop_type)، مرحلة النمو (crop_growth_stage)، درجات الحرارة والرطوبة الحالية.",
    payloadEn: "A JSON object containing: soil_type, soil_moisture, soil_ph, crop_type, crop_growth_stage, temperature, and humidity.",
    curl: (origin: string) => `curl -X POST "${origin}/api/irrigation/predict" \\
  -H "Content-Type: application/json" \\
  -d '{
    "soil_type": "Loamy",
    "soil_ph": 6.5,
    "soil_moisture": 42.0,
    "crop_type": "Tomato",
    "crop_growth_stage": "Vegetative",
    "temperature": 27.5,
    "humidity": 55.0
  }'`,
    python: (origin: string) => `import requests

url = "${origin}/api/irrigation/predict"
payload = {
    "soil_type": "Loamy",
    "soil_ph": 6.5,
    "soil_moisture": 42.0,
    "crop_type": "Tomato",
    "crop_growth_stage": "Vegetative",
    "temperature": 27.5,
    "humidity": 55.0
}

response = requests.post(url, json=payload)
print(response.json())`
  },
  {
    id: "search",
    nameAr: "6. البحث الموحد في المراجع وقاعدة البيانات (Unified Search)",
    nameEn: "6. Reference Database Unified Search",
    path: "/api/search/unified",
    method: "POST",
    type: "json",
    descAr: "يبحث في قواميس الأمراض، البيانات المسجلة، والكتب المرجعية PDF المرفوعة زراعياً.",
    descEn: "Searches disease directories, datasets, and PDF reference files.",
    payloadAr: "كائن JSON يحتوي على نص البحث 'query' والمصادر المستهدفة 'sources'.",
    payloadEn: "A JSON object containing the 'query' string and targeted 'sources' list.",
    curl: (origin: string) => `curl -X POST "${origin}/api/search/unified" \\
  -H "Content-Type: application/json" \\
  -d '{
    "query": "البياض الدقيقي",
    "sources": ["dictionary", "csv", "pdf"]
  }'`,
    python: (origin: string) => `import requests

url = "${origin}/api/search/unified"
payload = {
    "query": "البياض الدقيقي",
    "sources": ["dictionary", "csv", "pdf"]
}

response = requests.post(url, json=payload)
print(response.json())`
  },
  {
    id: "chat",
    nameAr: "7. الدردشة التفاعلية والمستشار الزراعي (Agent Chat)",
    nameEn: "7. Agent Advisory Interactive Chat",
    path: "/api/chat",
    method: "POST",
    type: "json",
    descAr: "يتيح تبادل الحوار ومناقشة التوصيات وسياق التحليلات ومشاكل الأوراق مع المستشار الزراعي المتكامل.",
    descEn: "Allows discussing farming advice and sequence memory context with the AI Agronomist.",
    payloadAr: "كائن JSON يحتوي على الرسالة 'message'، لغة الاستجابة 'lang'، وسجل المحادثات 'history'.",
    payloadEn: "A JSON object containing the 'message', preferred 'lang', and 'history' array.",
    curl: (origin: string) => `curl -X POST "${origin}/api/chat" \\
  -H "Content-Type: application/json" \\
  -d '{
    "message": "كيف أعالج صدأ أوراق الطماطم بطرق طبيعية؟",
    "lang": "ar",
    "history": []
  }'`,
    python: (origin: string) => `import requests

url = "${origin}/api/chat"
payload = {
    "message": "كيف أعالج صدأ أوراق الطماطم بطرق طبيعية؟",
    "lang": "ar",
    "history": []
}

response = requests.post(url, json=payload)
print(response.json())`
  }
];

export default function App() {
  const KAGGLE_APIS = [
    {
      id: "resnet50",
      nameAr: "١. تحليل صورة (ResNet50 – تصنيف الأمراض)",
      nameEn: "1. Image Analysis (ResNet50 – Disease Classification)",
      path: "/api/v1/analyze",
      method: "POST",
      type: "multipart",
      descAr: "يقوم بتحليل صورة ورقة النبات لتصنيف المرض ونوع المحصول بدقة متناهية مع عرض أعلى 3 احتمالات بمستوى ثقة دقيق عبر نموذج ResNet50 الحقيقي.",
      descEn: "Analyzes plant leaf images to classify crop species and disease status across 73 categories with top-3 probability breakdown.",
      payloadAr: "صورة في حقل 'image'، وقيمة 'model' تساوي 'resnet50' كحقول FormData.",
      payloadEn: "An image file in the 'image' field, and 'model' set to 'resnet50' as FormData fields.",
      python: (origin: string) => `import requests

BASE_URL = "https://your-domain.run.app"

url = f"{BASE_URL}/api/v1/analyze"
files = {"image": open("leaf.jpg", "rb")}
data = {
    "model": "resnet50",
    "question": ""
}

response = requests.post(url, files=files, data=data)
result = response.json()

if result["success"]:
    plant = result["results"]["plant_model"]
    print(f"التصنيف: {plant['predicted_label']} (ثقة: {plant['confidence']:.2%})")
    for rank in plant["top3"]:
        print(f"  - {rank['label']}: {rank['confidence']:.2%}")
else:
    print("خطأ:", result["error"])`
    },
    {
      id: "blip2",
      nameAr: "٢. تحليل صورة مع BLIP2 (وصف المرض والعلاج)",
      nameEn: "2. Image Analysis with BLIP-2 (Disease Description & Treatment)",
      path: "/api/v1/analyze",
      method: "POST",
      type: "multipart",
      descAr: "توليد توصيف بصري نصي دقيق لأعراض الورقة المصابة مع الحصول على توجيهات فورية للعلاج والمكافحة.",
      descEn: "Generates leaf-level natural language description and custom symptoms narrative based on visual analysis.",
      payloadAr: "صورة في حقل 'image'، وقيمة 'model' تساوي 'blip2' وسؤال اختياري كحقول FormData.",
      payloadEn: "An image file in the 'image' field, and 'model' set to 'blip2' with an optional question as FormData fields.",
      python: (origin: string) => `import requests

BASE_URL = "https://your-domain.run.app"

url = f"{BASE_URL}/api/v1/analyze"
files = {"image": open("leaf.jpg", "rb")}
data = {
    "model": "blip2",
    "question": "What disease is this and how to treat it?"
}

resp = requests.post(url, files=files, data=data).json()
print(resp["results"]["plant_model"]["output"])`
    },
    {
      id: "llava",
      nameAr: "٣. تحليل صورة مع LLaVA",
      nameEn: "3. Image Analysis with LLaVA",
      path: "/api/v1/analyze",
      method: "POST",
      type: "multipart",
      descAr: "تحليل تفاعلي متقدم وطرح أسئلة تفصيلية حول الأوراق الزراعية والأنماط المعقدة باستخدام نموذج LLaVA-1.5-7B.",
      descEn: "Interactive technical dialogue and reasoning over leaf structures using custom fine-tuned LLaVA-1.5-7B VLM.",
      payloadAr: "صورة في حقل 'image'، وقيمة 'model' تساوي 'llava' وسؤال اختياري كحقول FormData.",
      payloadEn: "An image file in the 'image' field, and 'model' set to 'llava' with a custom question as FormData fields.",
      python: (origin: string) => `import requests

BASE_URL = "https://your-domain.run.app"

url = f"{BASE_URL}/api/v1/analyze"
files = {"image": open("leaf.jpg", "rb")}
data = {
    "model": "llava",
    "question": "Describe the leaf disease in detail."
}

resp = requests.post(url, files=files, data=data).json()
print(resp["results"]["plant_model"]["output"])`
    },
    {
      id: "irrigation",
      nameAr: "٤. تفعيل الري الذكي (أي نموذج + بيانات الحقل)",
      nameEn: "4. Enable Smart Irrigation (Any Model + Field Parameters)",
      path: "/api/v1/analyze",
      method: "POST",
      type: "multipart",
      descAr: "حساب الاحتياجات المائية اليومية المثلى باللتر والتنبؤ الذكي بالرطوبة وظروف الحقل باستخدام نموذج كاجل الحقيقي (XGBoost).",
      descEn: "Calculates precision daily irrigation volume in liters based on weather and soil metrics via XGBoost model.",
      payloadAr: "صورة في حقل 'image'، وقيمة 'model' والمؤشر 'use_irrigation=true'، إضافة لكافة بيانات الحقل والتربة كحقول FormData.",
      payloadEn: "An image file, model name, use_irrigation flag, and comprehensive crop, weather, and soil fields as FormData.",
      python: (origin: string) => `import requests

BASE_URL = "https://your-domain.run.app"

url = f"{BASE_URL}/api/v1/analyze"
files = {"image": open("plant.jpg", "rb")}
data = {
    "model": "resnet50",
    "use_irrigation": "true",
    "crop_type": "Tomato",
    "soil_type": "Loamy",
    "soil_moisture": 45,
    "soil_ph": 6.5,
    "temperature_c": 28,
    "humidity": 55,
    "rainfall_mm": 100,
    "sunlight_hours": 8,
    "wind_speed_kmh": 10,
    "field_area_hectare": 1.5,
    "season": "Kharif",
    "crop_growth_stage": "Fruiting",
    "mulching_used": "No",
    "previous_irrigation_mm": 20,
    "irrigation_type": "Drip",
    "water_source": "River",
    "region": "Egypt",
    "organic_carbon": 1.2,
    "electrical_conductivity": 0.4
}

resp = requests.post(url, files=files, data=data).json()
if resp["success"]:
    irrigation = resp["results"]["irrigation_result"]
    print(f"التنبؤ بالري: {irrigation['prediction']}")
    print(f"كمية المياه التقديرية: {irrigation['total_water_estimate_liters']} لتر")
else:
    print("خطأ:", resp.get("error"))`
    },
    {
      id: "insects",
      nameAr: "٥. كشف الحشرات الضارة",
      nameEn: "5. Harmful Insect Pest Detector",
      path: "/api/v1/analyze",
      method: "POST",
      type: "multipart",
      descAr: "اكتشاف الآفات الزراعية الضارة والحشرات المتواجدة على النبات وتصنيفها من بين 101 صنف حشري متميز.",
      descEn: "Identify and classify agricultural pests and foliage insects across 101 target species using deep networks.",
      payloadAr: "صورة في حقل 'image'، وقيمة 'model'، والمؤشر 'detect_insects=true' كحقول FormData.",
      payloadEn: "An image file in 'image', base model type, and 'detect_insects' set to 'true' as FormData.",
      python: (origin: string) => `import requests

BASE_URL = "https://your-domain.run.app"

url = f"{BASE_URL}/api/v1/analyze"
files = {"image": open("insect.jpg", "rb")}
data = {
    "model": "resnet50",
    "detect_insects": "true"
}

resp = requests.post(url, files=files, data=data).json()
if resp["success"]:
    insect = resp["results"]["insect_analysis"]
    print(f"الحشرة: {insect['predicted_label']} (ثقة: {insect['confidence']:.2%})")`
    },
    {
      id: "combo",
      nameAr: "٦. دمج كل شيء (نموذج، ري، حشرات)",
      nameEn: "6. Consolidate All (Model, Irrigation, Insects)",
      path: "/api/v1/analyze",
      method: "POST",
      type: "multipart",
      descAr: "تشغيل كافة التحليلات والنمذجة في طلب واحد (تصنيف المرض، الري الذكي، كشف الحشرات، ونقاش الـ AI) للحصول على مخرجات متكاملة.",
      descEn: "Fires all model inference layers in one single API request (disease, irrigation, insects, and AI dialogue) for fully consolidated reports.",
      payloadAr: "صورة في حقل 'image'، وقيمة 'model' مع تفعيل مؤشرات 'use_irrigation=true' و 'detect_insects=true' والبيانات الأخرى.",
      payloadEn: "An image, base model, use_irrigation, and detect_insects variables, combined with environmental fields as FormData.",
      python: (origin: string) => `import json
import requests

BASE_URL = "https://your-domain.run.app"

url = f"{BASE_URL}/api/v1/analyze"
files = {"image": open("full.jpg", "rb")}
data = {
    "model": "llava",
    "question": "What is harming my plant?",
    "use_irrigation": "true",
    "detect_insects": "true",
    "crop_type": "Wheat",
    "soil_moisture": 35,
    "temperature_c": 32
}

resp = requests.post(url, files=files, data=data).json()
print(json.dumps(resp, indent=2, ensure_ascii=False))`
    },
    {
      id: "search",
      nameAr: "٧. البحث في المراجع (RAG – PDF و CSV)",
      nameEn: "7. Query Reference Documents (RAG – PDF & CSV)",
      path: "/api/v1/search",
      method: "POST",
      type: "json",
      descAr: "البحث الموحد والذكي في المراجع العلمية والكتب المرفوعة PDF وقواميس الأمراض الزراعية والبيانات المسجلة.",
      descEn: "Information Retrieval (RAG) querying across indexed PDF reference books, CSV files, and disease directories.",
      payloadAr: "كائن JSON يحتوي على نص البحث 'query' والعدد المطلوب 'top_k'.",
      payloadEn: "A JSON object containing the query string and optional top_k value.",
      python: (origin: string) => `import requests

BASE_URL = "https://your-domain.run.app"

url = f"{BASE_URL}/api/v1/search"
payload = {
    "query": "early blight tomato treatment",
    "top_k": 5
}

resp = requests.post(url, json=payload).json()
if resp["success"]:
    pdf = resp["results"]["pdf"]
    csv = resp["results"]["csv"]
    print(f"نتائج PDF: {pdf['count']}")
    for r in pdf["results"]:
        print(f"  صفحة {r['page']}: {r['text'][:100]}...")

    print(f"نتائج CSV: {csv['count']}")
    for r in csv["results"]:
        print(f"  سجل {r['row']}: {r['text'][:100]}")
else:
    print("خطأ:", resp["error"])`
    }
  ];

  const [lang, setLang] = useState<Language>("ar");
  const [activeTab, setActiveTab] = useState<"diagnose" | "catalog" | "code" | "telegram" | "search" | "irrigation">("diagnose");
  const [selectedModel, setSelectedModel] = useState<ModelType>("resnet50");
  const [detectInsects, setDetectInsects] = useState(false);

  // Telegram Integration States
  const [telegramToken, setTelegramToken] = useState("");
  const [telegramBots, setTelegramBots] = useState<any[]>([]);
  const [webhookBaseUrl, setWebhookBaseUrl] = useState("");
  const [isRegisteringBot, setIsRegisteringBot] = useState(false);
  const [telegramSuccessMessage, setTelegramSuccessMessage] = useState<string | null>(null);

  // Fetch Telegram bots on load
  const fetchTelegramStatus = async () => {
    try {
      const res = await fetch("/api/telegram/status");
      if (res.ok) {
        const data = await res.json();
        setTelegramBots(data.bots || []);
        setWebhookBaseUrl(data.webhookBaseUrl || "");
      }
    } catch (e) {
      console.error("Failed to load Telegram bot configuration states.", e);
    }
  };

  useEffect(() => {
    fetchTelegramStatus();
  }, []);

  // Handler to register bot
  const handleRegisterTelegramBot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!telegramToken.trim()) return;

    setIsRegisteringBot(true);
    setErrorMessage(null);
    setTelegramSuccessMessage(null);

    try {
      const res = await fetch("/api/telegram/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: telegramToken.trim() }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setTelegramSuccessMessage(
          lang === "ar"
            ? `🎉 تم تفعيل وربط وبوت تيليجرام ${data.bot.firstName} (${data.bot.username || ""}) بنجاح بمحرك الذكاء الاصطناعي!`
            : `🎉 Activating and linking Telegram bot ${data.bot.firstName} (${data.bot.username || ""}) to AI successfully!`
        );
        setTelegramToken("");
        fetchTelegramStatus();
      } else {
        setErrorMessage(data.error || "خطأ في تسجيل البوت والتحقق من الرمز.");
      }
    } catch (error: any) {
      setErrorMessage(error.message || "حدث خطأ غير متوقع أثناء الاتصال بالخادم.");
    } finally {
      setIsRegisteringBot(false);
    }
  };

  // Handler to unregister bot
  const handleUnregisterTelegramBot = async (token: string) => {
    if (!window.confirm(lang === "ar" ? "هل أنت متأكد من رغبتك في إيقاف وتعطيل هذا البوت؟" : "Are you sure you want to deactivate and shut down this bot?")) return;

    setErrorMessage(null);
    setTelegramSuccessMessage(null);

    try {
      const res = await fetch("/api/telegram/unregister", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setTelegramSuccessMessage(
          lang === "ar"
            ? "تم تعطيل البوت المختار وإلغاء وبط المزامنة بنجاح."
            : "Successfully deactivated and unlinked the selected bot."
        );
        fetchTelegramStatus();
      } else {
        setErrorMessage(data.error || "Failed to unregister bot.");
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Unexpected network error.");
    }
  };
  
  // Image handling
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedMimeType, setUploadedMimeType] = useState<string | null>(null);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  
  // States for diagnosis
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [isCopied, setIsCopied] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [diagnosisResult, setDiagnosisResult] = useState<any | null>(null);
  
  // Chat States
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isChatSending, setIsChatSending] = useState(false);
  
  // Search state for dictionary
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCropFilter, setSelectedCropFilter] = useState("all");

  // Database & References Unified Search States
  const [unifiedQuery, setUnifiedQuery] = useState("");
  const [pdfPath, setPdfPath] = useState("/kaggle/input/datasets/mohamedabdalmgyd/plant-diseases-database/Plant_Disease_Handbook.pdf");
  const [csvPath, setCsvPath] = useState("/kaggle/input/datasets/mohamedabdalmgyd/plant-diseases-database/plant_diseases_database.csv");
  const [searchLoading, setSearchLoading] = useState(false);
  const [unifiedResults, setUnifiedResults] = useState<any[]>([]);
  const [searchExecuted, setSearchExecuted] = useState(false);
  const [searchSources, setSearchSources] = useState<string[]>(["dictionary", "csv", "pdf"]);

  // Implement unified reference search
  const handleUnifiedSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!unifiedQuery.trim()) return;

    setSearchLoading(true);
    setSearchExecuted(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/search/unified", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: unifiedQuery.trim(),
          pdfPath: pdfPath.trim(),
          csvPath: csvPath.trim(),
          sources: searchSources,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setUnifiedResults(data.results || []);
      } else {
        const data = await res.json();
        setErrorMessage(data.error || "Search failed.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred during search.");
    } finally {
      setSearchLoading(false);
    }
  };

  // Smart Irrigation Model Inputs
  const [showIrrigation, setShowIrrigation] = useState(false);
  const [irrSoilType, setIrrSoilType] = useState("Loamy");
  const [irrSoilPh, setIrrSoilPh] = useState("6.5");
  const [irrSoilMoisture, setIrrSoilMoisture] = useState("45.0");
  const [irrOrganicCarbon, setIrrOrganicCarbon] = useState("1.0");
  const [irrElectricalCond, setIrrElectricalCond] = useState("1.8");
  const [irrTemp, setIrrTemp] = useState("28.0");
  const [irrHumidity, setIrrHumidity] = useState("55.0");
  const [irrRainfall, setIrrRainfall] = useState("100.0");
  const [irrSunlight, setIrrSunlight] = useState("8.0");
  const [irrWindSpeed, setIrrWindSpeed] = useState("12.0");
  const [irrCropType, setIrrCropType] = useState("Wheat");
  const [irrGrowthStage, setIrrGrowthStage] = useState("Vegetative");
  const [irrSeason, setIrrSeason] = useState("Rabi");
  const [irrType, setIrrType] = useState("Drip");
  const [irrWaterSource, setIrrWaterSource] = useState("Groundwater");
  const [irrFieldArea, setIrrFieldArea] = useState("1.0");
  const [irrMulching, setIrrMulching] = useState("No");
  const [irrPrevIrr, setIrrPrevIrr] = useState("20.0");
  const [irrRegion, setIrrRegion] = useState("South");

  const [irrigationLoading, setIrrigationLoading] = useState(false);
  const [irrigationResult, setIrrigationResult] = useState<any | null>(null);

  const handleIrrigationPredict = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIrrigationLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/irrigation/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          soil_type: irrSoilType,
          soil_ph: parseFloat(irrSoilPh),
          soil_moisture: parseFloat(irrSoilMoisture),
          organic_carbon: parseFloat(irrOrganicCarbon),
          electrical_conductivity: parseFloat(irrElectricalCond),
          temperature_c: parseFloat(irrTemp),
          humidity: parseFloat(irrHumidity),
          rainfall_mm: parseFloat(irrRainfall),
          sunlight_hours: parseFloat(irrSunlight),
          wind_speed_kmh: parseFloat(irrWindSpeed),
          crop_type: irrCropType,
          crop_growth_stage: irrGrowthStage,
          season: irrSeason,
          irrigation_type: irrType,
          water_source: irrWaterSource,
          field_area_hectare: parseFloat(irrFieldArea),
          mulching_used: irrMulching,
          previous_irrigation_mm: parseFloat(irrPrevIrr),
          region: irrRegion
        })
      });
      if (res.ok) {
        const data = await res.json();
        setIrrigationResult(data);
      } else {
        const errData = await res.json();
        setErrorMessage(errData.error || "Irrigation prediction failed");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to communicate with prediction endpoint");
    } finally {
      setIrrigationLoading(false);
    }
  };

  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = LOCALES[lang];

  // Auto scroll to chat bot endings
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  // Convert SVG presets to Base64 to seamlessly pass down inside the POST body 
  const convertSvgToBase64 = (svgString: string): string => {
    const cleanSvg = svgString.replace(/[\t\s\r\n]+/g, ' ').trim();
    const encoded = btoa(unescape(encodeURIComponent(cleanSvg)));
    return encoded;
  };

  // File Upload Handler
  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = reader.result as string;
      const base64Data = resultStr.split(",")[1];
      setUploadedImage(base64Data);
      setUploadedMimeType(file.type);
      setSelectedPresetId(null);
      setDiagnosisResult(null);
      setChatHistory([]);
      setErrorMessage(null);
    };
    reader.readAsDataURL(file);
  };

  // Run Leaf Diagnostician
  const handleDiagnose = async () => {
    if (!uploadedImage || !uploadedMimeType) return;

    setIsDiagnosing(true);
    setErrorMessage(null);
    setDiagnosisResult(null);
    setChatHistory([]);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: uploadedImage,
          mimeType: uploadedMimeType,
          modelType: selectedModel,
          lang: lang,
          detect_insects: detectInsects,
          use_irrigation: showIrrigation,
          ...(showIrrigation && {
            soil_type: irrSoilType,
            soil_ph: parseFloat(irrSoilPh),
            soil_moisture: parseFloat(irrSoilMoisture),
            organic_carbon: parseFloat(irrOrganicCarbon),
            electrical_conductivity: parseFloat(irrElectricalCond),
            temperature_c: parseFloat(irrTemp),
            humidity: parseFloat(irrHumidity),
            rainfall_mm: parseFloat(irrRainfall),
            sunlight_hours: parseFloat(irrSunlight),
            wind_speed_kmh: parseFloat(irrWindSpeed),
            crop_type: irrCropType,
            crop_growth_stage: irrGrowthStage,
            season: irrSeason,
            irrigation_type: irrType,
            water_source: irrWaterSource,
            field_area_hectare: parseFloat(irrFieldArea),
            mulching_used: irrMulching,
            previous_irrigation_mm: parseFloat(irrPrevIrr),
            region: irrRegion
          })
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Pathology analysis was interrupted.");
      }

      setDiagnosisResult(data);
      if (data.irrigation_result) {
        setIrrigationResult(data.irrigation_result);
      }

      // Pre-populate some guiding assistant welcome message based on diagnosis
      let welcomeMsg = "";
      let insectPart = "";
      if (data.insect_analysis?.predicted_label) {
        insectPart = lang === "ar"
          ? `\n\nكما تم رصد وجود آفة حشرية تندرج تحت مسمى **${data.insect_analysis.predicted_label}** بمعدل ثقة **${((data.insect_analysis.confidence || 0.85) * 100).toFixed(1)}%**.`
          : `\n\nAdditionally, detected insect pest: **${data.insect_analysis.predicted_label}** with a confidence score of **${((data.insect_analysis.confidence || 0.85) * 100).toFixed(1)}%**.`;
      }

      if (selectedModel === "resnet50" && data.result?.className) {
        const cls = data.result.className;
        const info = DISEASE_DICTIONARY[cls];
        if (info) {
          welcomeMsg = lang === "ar"
            ? `مرحباً بك! لقد قمت بتحليل هذه الورقة باستخدام نموذج التصنيف السريع. لقد رصدت إصابة تندرج تحت مسمى **${info.conditionAr}** في أوراق زراعة **${info.plantNameAr}** بمعدل ثقة **${(data.result.confidence * 100).toFixed(1)}%**.${insectPart}\n\nأنا جاهز الآن لمساعدتك في وضع استراتيجيات مكافحة متقدمة وتوصيات لحماية حديقتك أو حقلك. ما الذي تود السؤال عنه؟`
            : `Hello! I have completed analyzing your leaf specimen. I detected **${info.conditionEn}** on your **${info.plantNameEn}** leaf, with a model confidence score of **${(data.result.confidence * 100).toFixed(1)}%**.${insectPart}\n\nI am fully initialized with the biological context of this pathogen. Feel free to ask me specifics regarding fertilizer tweaks, local containment, or organic pesticides!`;
        }
      } else {
        // Generative text returned by pipeline
        const textResult = typeof data.result === "string" ? data.result : JSON.stringify(data.result);
        welcomeMsg = lang === "ar"
          ? `مرحباً! تم فحص الصورة بنجاح بواسطة النموذج التوليدي المختار (${selectedModel}). إليك المخرجات الأولية المسترجعة من النماذج المدمجة بكاجل:\n\n> ${textResult}${insectPart}\n\nكيف يمكنني مساعدتك الآن بخصوص التسميد أو الري أو مكافحة هذا الداء؟`
          : `Hello there! The generative Kaggle model (${selectedModel}) successfully parsed your agricultural sample. Here are the raw predictions retrieved:\n\n> ${textResult}${insectPart}\n\nHow can I advise you further on treating your crops?`;
      }

      setChatHistory([
        {
          id: "welcome-system",
          role: "model",
          message: welcomeMsg,
          timestamp: new Date().toLocaleTimeString(lang === "ar" ? "ar-EG" : "en-US", { hour: '2-digit', minute: '2-digit' })
        }
      ]);

    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || t.apiError);
    } finally {
      setIsDiagnosing(false);
    }
  };

  // Submit Farming consultation query
  const handleSendChat = async (presetText?: string) => {
    const textToSend = presetText || inputMessage;
    if (!textToSend.trim() || isChatSending) return;

    if (!presetText) {
      setInputMessage("");
    }

    const userMsgId = "user-" + Date.now();
    const newUserMessage: ChatMessage = {
      id: userMsgId,
      role: "user",
      message: textToSend,
      timestamp: new Date().toLocaleTimeString(lang === "ar" ? "ar-EG" : "en-US", { hour: '2-digit', minute: '2-digit' })
    };

    setChatHistory(prev => [...prev, newUserMessage]);
    setIsChatSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: chatHistory,
          analysisContext: diagnosisResult,
          irrigationContext: showIrrigation ? irrigationResult : null,
          lang: lang
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Consultant connection lost.");
      }

      const botMsgId = "bot-" + Date.now();
      const newBotMessage: ChatMessage = {
        id: botMsgId,
        role: "model",
        message: data.reply,
        timestamp: new Date().toLocaleTimeString(lang === "ar" ? "ar-EG" : "en-US", { hour: '2-digit', minute: '2-digit' })
      };

      setChatHistory(prev => [...prev, newBotMessage]);

    } catch (err: any) {
      console.error(err);
      const errMsg = err.message || (lang === "ar" 
        ? "المستشار منشغل حالياً. يرجى مراجعة التهيئة أو الاتصال بالنظام." 
        : "The consultant is currently unreachable. Check your Gemini API configurations.");
      const errBotMessage: ChatMessage = {
        id: "err-" + Date.now(),
        role: "model",
        message: errMsg,
        timestamp: new Date().toLocaleTimeString(lang === "ar" ? "ar-EG" : "en-US", { hour: '2-digit', minute: '2-digit' })
      };
      setChatHistory(prev => [...prev, errBotMessage]);
    } finally {
      setIsChatSending(false);
    }
  };

  // Copy code helper
  const handleCopyCode = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(key);
    setTimeout(() => setIsCopied(null), 2000);
  };

  // Extract unique crop categories in Arabic and English for filtering
  const cropList = Array.from(
    new Set(Object.values(DISEASE_DICTIONARY).map(item => item.plantNameEn))
  );

  // Filter dictionary based on search & crop type
  const filteredCatalog = Object.entries(DISEASE_DICTIONARY).filter(([key, item]) => {
    const matchesCrop = selectedCropFilter === "all" || item.plantNameEn === selectedCropFilter;
    const normalizedSearch = searchQuery.toLowerCase();
    const matchesSearch = 
      item.plantNameEn.toLowerCase().includes(normalizedSearch) ||
      item.plantNameAr.includes(normalizedSearch) ||
      item.conditionEn.toLowerCase().includes(normalizedSearch) ||
      item.conditionAr.includes(normalizedSearch) ||
      key.toLowerCase().includes(normalizedSearch);

    return matchesCrop && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#0b0f14] text-slate-100 flex flex-col font-sans antialiased selection:bg-emerald-500/30 selection:text-emerald-400">
      
      {/* Dynamic Earth & Agriculture Theme Header */}
      <header className="border-b border-emerald-900/30 bg-[#0c1219]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-900/20">
              <Leaf className="w-5.5 h-5.5 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400 font-mono">
                  AGRI-PATHOLOGY STACK
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              </div>
              <h1 id="app-title" className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-1.5">
                AgroVision AI
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Custom Multi-Language toggle */}
            <button
              id="lang-toggle"
              onClick={() => setLang(l => l === "ar" ? "en" : "ar")}
              className="px-3 py-1.5 rounded-lg border border-slate-800 bg-[#121921] hover:bg-[#18222d] text-xs font-semibold text-slate-300 transition duration-150 flex items-center gap-2 cursor-pointer"
              title="تغيير اللغة / Toggle Language"
            >
              <Languages className="w-4 h-4 text-emerald-400" />
              <span>{lang === "ar" ? "English" : "العربية"}</span>
            </button>

            {/* Quick Repository Links */}
            <a
              href="https://www.kaggle.com/code/mohamedabdalmgyd/api-models"
              target="_blank"
              rel="noreferrer"
              className="hidden md:flex px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white bg-slate-900 border border-slate-800 items-center gap-1.5 transition"
            >
              <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
              <span>Kaggle API Models</span>
            </a>
          </div>
        </div>
      </header>

      {/* Hero Header Presentation */}
      <section className="bg-gradient-to-b from-[#0c1219] to-[#0b0f14] py-8 border-b border-slate-900 text-center px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.06),transparent_60%)]"></div>
        <div className="max-w-4xl mx-auto relative z-10">
          <p className="text-emerald-400 font-mono text-xs sm:text-sm font-semibold mb-2 uppercase tracking-widest">
            {lang === "ar" ? "حل زراعي مبسط يعمل بالخوادم المتقدمة" : "Automated Vision Hub for Smart Farming"}
          </p>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            {t.title}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            {t.subtitle}
          </p>

          {/* Navigation Tabs bar */}
          <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2 mt-8 p-1 bg-[#121921] rounded-xl border border-slate-800 max-w-lg sm:max-w-2xl mx-auto">
            <button
              id="tab-diagnose"
              onClick={() => setActiveTab("diagnose")}
              className={`flex-1 min-w-[90px] py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === "diagnose" 
                  ? "bg-gradient-to-r from-emerald-600/90 to-emerald-700/95 text-white shadow-md" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Workflow className="w-3.5 h-3.5" />
              {t.diagnoseTab}
            </button>
            <button
              id="tab-catalog"
              onClick={() => setActiveTab("catalog")}
              className={`flex-1 min-w-[90px] py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === "catalog" 
                  ? "bg-gradient-to-r from-emerald-600/90 to-emerald-700/95 text-white shadow-md" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              {t.catalogTab}
            </button>
            <button
              id="tab-telegram"
              onClick={() => setActiveTab("telegram")}
              className={`flex-1 min-w-[90px] py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === "telegram" 
                  ? "bg-gradient-to-r from-emerald-600/90 to-emerald-700/95 text-sky-200 shadow-md border border-emerald-800/40" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-sky-400 animate-bounce" />
              {t.telegramTab}
            </button>
            <button
              id="tab-code"
              onClick={() => setActiveTab("code")}
              className={`flex-1 min-w-[90px] py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === "code" 
                  ? "bg-gradient-to-r from-emerald-600/90 to-emerald-700/95 text-white shadow-md" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              {t.codeTab}
            </button>
            <button
              id="tab-search"
              onClick={() => setActiveTab("search")}
              className={`flex-1 min-w-[115px] py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === "search" 
                  ? "bg-gradient-to-r from-emerald-600/90 to-emerald-700/95 text-white shadow-md" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              {lang === "ar" ? "البحث في المراجع" : "Reference Search"}
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Error Alert Box */}
        {errorMessage && (
          <div className="mb-6 p-4 bg-red-950/40 border border-red-900/60 rounded-xl text-red-200 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="text-sm">
              <span className="font-bold">{lang === "ar" ? "تنبيه بالنظام" : "System Notification"}: </span>
              {errorMessage}
            </div>
          </div>
        )}

        {/* Diagnose tab panel */}
        {activeTab === "diagnose" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Control Board (Upload, Model Selection & Presets) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Box 1: Select Model Arch */}
              <div className="bg-[#121921] rounded-2xl border border-slate-800/80 p-5 shadow-xl">
                <div className="flex items-center gap-2 mb-3.5">
                  <BrainCircuit className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white tracking-wide">
                    {t.selectModel}
                  </h3>
                </div>

                <div className="space-y-3">
                  <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-800/80 bg-[#0e141a] hover:bg-slate-800/30 cursor-pointer transition">
                    <input 
                      type="radio" 
                      name="modelChoice" 
                      checked={selectedModel === "resnet50"}
                      onChange={() => {
                        setSelectedModel("resnet50");
                        setDiagnosisResult(null);
                        setChatHistory([]);
                      }}
                      className="mt-1 accent-emerald-500 w-4 h-4"
                    />
                    <div>
                      <div className="text-xs font-bold text-slate-200">{t.resnetLabel}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{t.modelDescResnet}</div>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-800/80 bg-[#0e141a] hover:bg-slate-800/30 cursor-pointer transition">
                    <input 
                      type="radio" 
                      name="modelChoice" 
                      checked={selectedModel === "blip2"}
                      onChange={() => {
                        setSelectedModel("blip2");
                        setDiagnosisResult(null);
                        setChatHistory([]);
                      }}
                      className="mt-1 accent-emerald-500 w-4 h-4"
                    />
                    <div>
                      <div className="text-xs font-bold text-slate-200">{t.blip2Label}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{t.modelDescBlip2}</div>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-800/80 bg-[#0e141a] hover:bg-slate-800/30 cursor-pointer transition">
                    <input 
                      type="radio" 
                      name="modelChoice" 
                      checked={selectedModel === "llava"}
                      onChange={() => {
                        setSelectedModel("llava");
                        setDiagnosisResult(null);
                        setChatHistory([]);
                      }}
                      className="mt-1 accent-emerald-500 w-4 h-4"
                    />
                    <div>
                      <div className="text-xs font-bold text-slate-200">{t.llavaLabel}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{t.modelDescLlava}</div>
                    </div>
                  </label>


                </div>
              </div>

              {/* Box 2: Dropzone & Image Selection */}
              <div className="bg-[#121921] rounded-2xl border border-slate-800/80 p-5 shadow-xl space-y-4">
                <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
                  <Upload className="w-4 h-4 text-emerald-400" />
                  {lang === "ar" ? "تحميل عينة الورقة" : "Upload Leaf Specimen"}
                </h3>

                {/* Drag / Upload Container */}
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-850 hover:border-emerald-500/40 bg-[#0e141a] rounded-2xl p-6 text-center cursor-pointer hover:bg-slate-800/10 transition group"
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleFileUpload} 
                  />

                  {uploadedImage ? (
                    <div className="space-y-3">
                      {/* Live preview */}
                      <div className="w-full max-h-56 overflow-hidden rounded-xl bg-slate-950 flex items-center justify-center p-2 relative border border-slate-800">
                        {uploadedMimeType === "image/svg+xml" ? (
                          <div 
                            className="w-36 h-36"
                            dangerouslySetInnerHTML={{ 
                              __html: atob(uploadedImage)
                            }} 
                          />
                        ) : (
                          <img 
                            src={`data:${uploadedMimeType};base64,${uploadedImage}`} 
                            alt="Leaf input specimen" 
                            className="max-h-48 object-contain rounded-lg"
                          />
                        )}
                        <span className="absolute top-2 right-2 px-2 py-0.5 bg-emerald-950 text-emerald-400 text-[10px] rounded border border-emerald-900/60 font-mono">
                          {selectedPresetId ? "DEMO PRESET" : "LOCAL SPECIMEN"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">
                        {lang === "ar" ? "تم تحميل الصورة بنجاح!" : "Image successfully loaded!"}
                      </p>
                    </div>
                  ) : (
                    <div className="py-4 space-y-2">
                      <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center mx-auto group-hover:scale-105 transition-transform">
                        <Upload className="w-5 h-5 text-slate-400 group-hover:text-emerald-400" />
                      </div>
                      <div className="text-xs font-semibold text-slate-300">
                        {t.uploadTitle}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {t.uploadDesc}
                      </div>
                    </div>
                  )}
                </div>

                {uploadedImage && (
                  <div className="pt-1 flex justify-end">
                    <button
                      onClick={() => {
                        setUploadedImage(null);
                        setUploadedMimeType(null);
                        setSelectedPresetId(null);
                        setDiagnosisResult(null);
                        setChatHistory([]);
                      }}
                      className="text-[11px] text-red-400 hover:text-red-300 transition flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      {lang === "ar" ? "مسح الصورة المدخلة" : "Clear Specimen Image"}
                    </button>
                  </div>
                )}

                {/* Action submit button */}
                <button
                  onClick={handleDiagnose}
                  disabled={!uploadedImage || isDiagnosing}
                  className="w-full py-3 px-4 rounded-xl font-bold text-xs tracking-wide transition duration-150 flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white shadow-emerald-950/20"
                >
                  {isDiagnosing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>{t.diagnosing}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-white" />
                      <span>{t.diagnosisBtn}</span>
                    </>
                  )}
                </button>

                {/* Checkbox to show Smart Irrigation inputs */}
                <div className="mt-4 pt-4 border-t border-slate-850/60 flex items-center justify-between">
                  <span className="text-xs text-slate-300 font-bold flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-sky-400" />
                    {lang === "ar" ? "تضمين حسابات الري الذكي" : "Include Smart Irrigation calculations"}
                  </span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={showIrrigation}
                      onChange={(e) => {
                        setShowIrrigation(e.target.checked);
                        if (!e.target.checked) {
                          setIrrigationResult(null);
                        }
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-500 after:border-slate-500 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-sky-500"></div>
                  </label>
                </div>

                {/* Checkbox for EfficientNetB3 parallel detection */}
                <div className="mt-3 pt-3 border-t border-slate-850/40 flex items-center justify-between">
                  <span className="text-xs text-slate-300 font-bold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                    {lang === "ar" ? "تفعيل كاشف الآفات الحشرية (EfficientNetB3)" : "Enable Insect Pest Detector (EfficientNetB3)"}
                  </span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={detectInsects}
                      onChange={(e) => setDetectInsects(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-500 after:border-slate-500 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-red-500"></div>
                  </label>
                </div>
              </div>

              {/* Box 3: Collapsible Smart Irrigation & Soil Panel */}
              {showIrrigation && (
                <div className="bg-[#121921] rounded-2xl border border-slate-850 p-5 shadow-xl space-y-4 animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-slate-850 pb-3">
                    <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
                      <Droplets className="w-4 h-4 text-sky-400 animate-pulse" />
                      {lang === "ar" ? "مدخلات الري الذكي والتربة" : "Smart Irrigation & Soil Parameters"}
                    </h3>
                    <span className="text-[9px] font-mono uppercase bg-sky-950/60 text-sky-400 border border-sky-900/60 px-2 py-0.5 rounded font-bold">
                      XGBoost Model
                    </span>
                  </div>

                  <div className="space-y-3.5 text-xs text-slate-300">
                    <div className="grid grid-cols-2 gap-3">
                      {/* Crop Type */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider">
                          {lang === "ar" ? "🌾 المحصول:" : "🌾 Crop:"}
                        </label>
                        <select
                          value={irrCropType}
                          onChange={e => setIrrCropType(e.target.value)}
                          className="w-full bg-[#0e141a] text-xs text-slate-200 border border-slate-800 rounded-lg p-2 outline-none focus:border-sky-500"
                        >
                          {Object.keys(CROP_TRANSLATIONS).map(c => (
                            <option key={c} value={c}>
                              {lang === "ar" ? CROP_TRANSLATIONS[c].ar : CROP_TRANSLATIONS[c].en}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Soil Type */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider">
                          {lang === "ar" ? "🧱 التربة:" : "🧱 Soil:"}
                        </label>
                        <select
                          value={irrSoilType}
                          onChange={e => setIrrSoilType(e.target.value)}
                          className="w-full bg-[#0e141a] text-xs text-slate-200 border border-slate-800 rounded-lg p-2 outline-none focus:border-sky-500"
                        >
                          {Object.keys(SOIL_TRANSLATIONS).map(s => (
                            <option key={s} value={s}>
                              {lang === "ar" ? SOIL_TRANSLATIONS[s].ar : SOIL_TRANSLATIONS[s].en}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {/* Soil Moisture */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider">
                          {lang === "ar" ? "💧 الرطوبة (%):" : "💧 Moisture (%):"}
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={irrSoilMoisture}
                          onChange={e => setIrrSoilMoisture(e.target.value)}
                          className="w-full bg-[#0e141a] text-xs text-slate-200 border border-slate-800 rounded-lg p-1.5 outline-none focus:border-sky-500"
                        />
                      </div>

                      {/* Soil pH */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider">
                          {lang === "ar" ? "🧪 الحموضة (pH):" : "🧪 pH level:"}
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={irrSoilPh}
                          onChange={e => setIrrSoilPh(e.target.value)}
                          className="w-full bg-[#0e141a] text-xs text-slate-200 border border-slate-800 rounded-lg p-1.5 outline-none focus:border-sky-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {/* Temperature */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider">
                          {lang === "ar" ? "🌡️ الحرارة (°C):" : "🌡️ Temp (°C):"}
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={irrTemp}
                          onChange={e => setIrrTemp(e.target.value)}
                          className="w-full bg-[#0e141a] text-xs text-slate-200 border border-slate-800 rounded-lg p-1.5 outline-none focus:border-sky-500"
                        />
                      </div>

                      {/* Humidity */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider">
                          {lang === "ar" ? "💨 رطوبة الجو:" : "💨 Humidity (%):"}
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={irrHumidity}
                          onChange={e => setIrrHumidity(e.target.value)}
                          className="w-full bg-[#0e141a] text-xs text-slate-200 border border-slate-800 rounded-lg p-1.5 outline-none focus:border-sky-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {/* Growth Stage */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider">
                          {lang === "ar" ? "🌱 النمو:" : "🌱 Stage:"}
                        </label>
                        <select
                          value={irrGrowthStage}
                          onChange={e => setIrrGrowthStage(e.target.value)}
                          className="w-full bg-[#0e141a] text-xs text-slate-200 border border-slate-800 rounded-lg p-2 outline-none focus:border-sky-500"
                        >
                          {Object.keys(STAGE_TRANSLATIONS).map(g => (
                            <option key={g} value={g}>
                              {lang === "ar" ? STAGE_TRANSLATIONS[g].ar : STAGE_TRANSLATIONS[g].en}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Mulching */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider">
                          {lang === "ar" ? "🍂 التغطية العضوية:" : "🍂 Mulching:"}
                        </label>
                        <select
                          value={irrMulching}
                          onChange={e => setIrrMulching(e.target.value)}
                          className="w-full bg-[#0e141a] text-xs text-slate-200 border border-slate-800 rounded-lg p-2 outline-none focus:border-sky-500"
                        >
                          <option value="Yes">{lang === "ar" ? "نعم" : "Yes"}</option>
                          <option value="No">{lang === "ar" ? "لا" : "No"}</option>
                        </select>
                      </div>
                    </div>

                    {/* Quick collapsible for advanced options */}
                    <details className="group border-t border-slate-850/60 pt-3">
                      <summary className="list-none flex items-center justify-between text-[11px] text-slate-400 cursor-pointer hover:text-white select-none">
                        <span>{lang === "ar" ? "⚙️ معايير الحقل المتقدمة" : "⚙️ Advanced Field Parameters"}</span>
                        <span className="font-mono text-[9px] text-[#4d6a80] group-open:rotate-180 transition-transform">▼</span>
                      </summary>
                      <div className="space-y-3 pt-3.5">
                        <div className="grid grid-cols-2 gap-3">
                          {/* Field Area */}
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">
                              {lang === "ar" ? "📐 المساحة (هكتار):" : "📐 Area (ha):"}
                            </label>
                            <input
                              type="number"
                              step="0.1"
                              value={irrFieldArea}
                              onChange={e => setIrrFieldArea(e.target.value)}
                              className="w-full bg-[#0e141a] text-xs text-slate-200 border border-slate-800 rounded-lg p-1.5 outline-none"
                            />
                          </div>

                          {/* Rainfall */}
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">
                              {lang === "ar" ? "🌧️ الأمطار (ملم):" : "🌧️ Rainfall (mm):"}
                            </label>
                            <input
                              type="number"
                              step="1"
                              value={irrRainfall}
                              onChange={e => setIrrRainfall(e.target.value)}
                              className="w-full bg-[#0e141a] text-xs text-slate-200 border border-slate-800 rounded-lg p-1.5 outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          {/* Season */}
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">
                              {lang === "ar" ? "📅 الموسم:" : "📅 Season:"}
                            </label>
                            <select
                              value={irrSeason}
                              onChange={e => setIrrSeason(e.target.value)}
                              className="w-full bg-[#0e141a] text-xs text-slate-200 border border-slate-800 rounded-lg p-2 outline-none"
                            >
                              {Object.keys(SEASON_TRANSLATIONS).map(s => (
                                <option key={s} value={s}>
                                  {lang === "ar" ? SEASON_TRANSLATIONS[s].ar : SEASON_TRANSLATIONS[s].en}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Previous Irrigation */}
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">
                              {lang === "ar" ? "💧 الري السابق (ملم):" : "💧 Prev Irr (mm):"}
                            </label>
                            <input
                              type="number"
                              step="1"
                              value={irrPrevIrr}
                              onChange={e => setIrrPrevIrr(e.target.value)}
                              className="w-full bg-[#0e141a] text-xs text-slate-200 border border-slate-800 rounded-lg p-1.5 outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    </details>

                    {/* Action button */}
                    <button
                      type="button"
                      onClick={() => handleIrrigationPredict()}
                      disabled={irrigationLoading}
                      className="w-full bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-500 hover:to-sky-600 font-bold text-white text-xs py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {irrigationLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                      ) : (
                        <Droplets className="w-4 h-4 text-white" />
                      )}
                      <span>{lang === "ar" ? "حساب الاحتياجات المائية والتربة" : "Calculate Field Requirements"}</span>
                    </button>
                  </div>

                  {/* Results preview inside the card itself */}
                  {irrigationResult && (
                    <div className="bg-[#0e141a] rounded-xl border border-sky-950 p-4 space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-850/60 pb-2">
                        <span className="text-[10px] text-sky-400 uppercase tracking-wider font-bold">
                          {lang === "ar" ? "📊 نتائج التقدير الذكي" : "📊 Smart Pred Output"}
                        </span>
                        <span className="text-[9px] bg-sky-950 text-sky-300 font-mono font-bold px-1.5 py-0.5 rounded border border-sky-900/40">
                          Match: {irrigationResult.score}%
                        </span>
                      </div>

                      {/* Real Model execution indicator badge */}
                      <div className="my-1 text-right">
                        {irrigationResult.realModelUsed === true ? (
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold text-sky-400 bg-sky-950/30 border border-sky-900/40 rounded px-2 py-0.5">
                            ⚡ {lang === "ar" ? "نموذج XGBoost حقيقي (Sandbox بيئة العمل)" : "Real XGBoost Model active (Kaggle Sandbox)"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold text-slate-400 bg-slate-900 border border-slate-800 rounded px-2 py-0.5">
                            🤖 {lang === "ar" ? "آلية المحاكاة والتقدير الفني المدمج" : "Dynamic agronomy heuristics active (Preview fallback)"}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-center text-xs">
                        <div className="p-2.5 rounded-lg bg-[#121921] border border-slate-800/60">
                          <span className="text-[9px] text-slate-400 block mb-0.5">
                            {lang === "ar" ? "الحاجة للري" : "Irrigation Need"}
                          </span>
                          <span className={`text-xs font-black uppercase ${
                            irrigationResult.prediction === "High" ? "text-red-400" :
                            irrigationResult.prediction === "Medium" ? "text-yellow-400" : "text-emerald-400"
                          }`}>
                            {lang === "ar" ? irrigationResult.predictionAr : irrigationResult.prediction}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#121921] border border-slate-800/60">
                          <span className="text-[9px] text-slate-400 block mb-0.5">
                            {lang === "ar" ? "معدل التدفق الموصى به" : "Flow Recommend"}
                          </span>
                          <span className="text-xs font-black text-sky-400">
                            ~{irrigationResult.totalWaterEstimate.toLocaleString()} {lang === "ar" ? "لتر" : "L"}/{lang === "ar" ? "يوم" : "d"}
                          </span>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-300 leading-relaxed bg-[#121921]/60 border border-slate-800 p-2.5 rounded-lg">
                        <span className="text-[10px] text-sky-400 font-black block mb-1">
                          {lang === "ar" ? "💡 الإرشاد الفني:" : "💡 Feedback:"}
                        </span>
                        {lang === "ar" ? irrigationResult.reasoningAr : irrigationResult.reasoningEn}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Output Panel (Diagnosis result & Smart Chat room) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Diagnosis outcome card */}
              <div 
                dir={lang === "ar" ? "rtl" : "ltr"}
                className={`bg-[#121921] rounded-2xl border border-slate-800/80 p-5 shadow-xl min-h-[300px] flex flex-col justify-between ${
                  lang === "ar" ? "text-right" : "text-left"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between border-b border-slate-800/60 pb-3 mb-4">
                    <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
                      <Activity className="w-4.5 h-4.5 text-emerald-400" />
                      {t.resultsTitle}
                    </h3>
                    {diagnosisResult && (
                      <span className="text-[10px] font-mono uppercase bg-emerald-950/60 text-emerald-400 border border-emerald-900/60 px-2 py-0.5 rounded font-bold">
                        {diagnosisResult.modelType} response active
                      </span>
                    )}
                  </div>

                  {diagnosisResult && (
                    <div className={`mb-4 ${lang === "ar" ? "text-right" : "text-left"}`}>
                      {(diagnosisResult.realModelUsed === true || diagnosisResult.result?.realModelUsed === true) ? (
                        <span className="inline-flex items-center gap-1.5 text-[9px] font-black text-sky-400 bg-sky-950/40 border border-sky-900/60 px-2.5 py-1 rounded-full shadow-sm">
                          <span>🪐</span>
                          {lang === "ar" ? "بيئة كاجل النشطة: تشغيل النموذج الحقيقي (Deep Learning Mode)" : "Active Kaggle ENV: Real Deep Learning model execution"}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[9px] font-bold text-slate-400 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-full">
                          <span>🤖</span>
                          {lang === "ar" ? "محاكاة النموذج عبر Gemini (وضع متاح للمعاينة والتقييم الفوري)" : "Model emulated using Gemini (Sandbox fallback block)"}
                        </span>
                      )}
                    </div>
                  )}

                  {!diagnosisResult ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center text-slate-500 px-6">
                      <HelpCircle className="w-12 h-12 text-slate-700 mb-3" />
                      <p className="text-xs leading-relaxed max-w-sm">
                        {t.pleaseUpload}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      
                      {/* Handlers based on main model response */}
                      {diagnosisResult.modelType === "resnet50" ? (
                        (() => {
                          const clsName = diagnosisResult.result?.className;
                          const confidenceVal = diagnosisResult.result?.confidence || 0.95;
                          const info: DiseaseInfo | undefined = DISEASE_DICTIONARY[clsName];

                          const isHealthy = clsName && clsName.toLowerCase().includes("healthy");

                          if (!info) {
                            return (
                              <div className="p-3 bg-slate-900 rounded-xl text-xs text-slate-400">
                                {lang === "ar" 
                                  ? `تم تصنيف الفئة كالتالي: ${clsName} (لم يتم العثور على ترجمة محلية فنية لها بالقاموس).` 
                                  : `Model classified as: ${clsName} (Local disease information maps currently missing).`}
                              </div>
                            );
                          }

                          return (
                            <div className="space-y-4">
                              {/* Top Banner Mapped to Health status */}
                              <div className={`p-4 rounded-xl flex items-start gap-3.5 border ${
                                isHealthy 
                                  ? "bg-emerald-950/20 border-emerald-800/40 text-emerald-200" 
                                  : "bg-amber-950/25 border-amber-900/50 text-amber-200"
                              }`}>
                                <div className="shrink-0 mt-0.5">
                                  {isHealthy ? (
                                    <div className="w-10 h-10 rounded-full bg-emerald-900/40 flex items-center justify-center">
                                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                                    </div>
                                  ) : (
                                    <div className="w-10 h-10 rounded-full bg-amber-900/40 flex items-center justify-center">
                                      <AlertTriangle className="w-5 h-5 text-amber-400 animate-bounce" />
                                    </div>
                                  )}
                                </div>
                                <div className="flex-grow">
                                  <div className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 opacity-80">
                                    {t.condition}
                                  </div>
                                  <h4 className="text-base font-extrabold text-white mt-0.5">
                                    {lang === "ar" ? info.conditionAr : info.conditionEn}
                                  </h4>
                                  <div className="flex items-center gap-4 mt-2">
                                    <div>
                                      <span className="text-[10px] text-slate-400">{t.crop}: </span>
                                      <span className="text-[11px] font-bold text-white bg-slate-800/80 px-2 py-0.5 rounded ml-0.5">
                                        {lang === "ar" ? info.plantNameAr : info.plantNameEn}
                                      </span>
                                    </div>
                                    <div>
                                      <span className="text-[10px] text-slate-400">{t.confidence}: </span>
                                      <span className="text-[11px] font-mono font-bold text-emerald-400">
                                        {(confidenceVal * 100).toFixed(1)}%
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Symptoms Box */}
                              <div className="bg-[#0e141a] p-4 rounded-xl border border-slate-850">
                                <div className="text-xs font-bold text-slate-300 mb-1 flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                  {t.symptoms}
                                </div>
                                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                                  {lang === "ar" ? info.symptomsAr : info.symptomsEn}
                                </p>
                              </div>

                              {/* Treatment Box */}
                              <div className="bg-emerald-950/10 p-4 rounded-xl border border-emerald-900/40">
                                <div className="text-xs font-bold text-emerald-400 mb-1 flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                                  {t.treatment}
                                </div>
                                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                                  {lang === "ar" ? info.treatmentAr : info.treatmentEn}
                                </p>
                              </div>
                            </div>
                          );
                        })()
                      ) : (
                        /* Generative VLM Text Analysis */
                        <div className="space-y-4">
                          <div className="bg-[#121921]/40 p-4 rounded-xl border border-slate-800/60">
                            <span className="text-[10px] font-mono text-emerald-400 block mb-1">
                              {diagnosisResult.modelType?.toUpperCase() || "VLM"} ADAPTER INTERPRETATION:
                            </span>
                            <div className="text-xs text-slate-100 leading-relaxed">
                              <FormattedMarkdown text={typeof diagnosisResult.result === "string" ? diagnosisResult.result : JSON.stringify(diagnosisResult.result)} />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Parallel Insect Detection Analysis Card if present */}
                      {diagnosisResult.insect_analysis && (
                        (() => {
                          const analysis = diagnosisResult.insect_analysis;
                          const label = analysis?.predicted_label || "Unknown Insect";
                          const conf = analysis?.confidence || 0.85;
                          const top3 = analysis?.top3 || [];
                          
                          return (
                            <div className="space-y-4 mt-4 pt-4 border-t border-slate-850/60">
                              <div className="p-4 rounded-xl flex items-start gap-3.5 border bg-red-950/20 border-red-900/50 text-red-200 animate-fadeIn">
                                <div className="shrink-0 mt-0.5">
                                  <div className="w-10 h-10 rounded-full bg-red-900/40 flex items-center justify-center">
                                    <AlertTriangle className="w-5 h-5 text-red-400 animate-pulse" />
                                  </div>
                                </div>
                                <div className="flex-grow">
                                  <div className="text-[10px] uppercase font-mono tracking-wider font-bold text-red-400/80">
                                    {lang === "ar" ? "الآفة الحشرية المكتشفة (EfficientNetB3)" : "Detected Insect Pest (EfficientNetB3)"}
                                  </div>
                                  <h4 className="text-base font-extrabold text-white mt-0.5">
                                    {label}
                                  </h4>
                                  <div className="flex items-center gap-4 mt-2">
                                    <div>
                                      <span className="text-[10px] text-slate-400">{t.confidence}: </span>
                                      <span className="text-[11px] font-mono font-bold text-red-400">
                                        {(conf * 100).toFixed(1)}%
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {top3.length > 0 && (
                                <div className="bg-[#0e141a] p-4 rounded-xl border border-slate-850">
                                  <div className="text-xs font-bold text-slate-300 mb-2 flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                                    {lang === "ar" ? "أعلى ٣ احتمالات حشرية مكتشفة:" : "Top 3 Insect Predictions:"}
                                  </div>
                                  <div className="space-y-1.5">
                                    {top3.map((item: any, idx: number) => (
                                      <div key={idx} className="flex items-center justify-between text-xs">
                                        <span className="text-slate-300 font-mono">{idx + 1}. {item.label || item.className}</span>
                                        <span className="text-slate-400 font-mono">{((item.confidence || 0) * 100).toFixed(1)}%</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              <div className="bg-emerald-950/10 p-4 rounded-xl border border-emerald-900/40">
                                <div className="text-xs font-bold text-emerald-400 mb-1 flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                                  {lang === "ar" ? "إرشادات مكافحة الآفات الزراعية العضوية والكيميائية" : "Organic & Chemical Pest Control Guidelines"}
                                </div>
                                <div className="text-xs text-slate-300 leading-relaxed font-sans space-y-2">
                                  {lang === "ar" ? (
                                    <>
                                      <p>• **المكافحة البيولوجية**: أدخل الأعداء الطبيعيين مثل الخنافس المنقطة (Ladybugs) أو حشرات أسد المن لمهاجمة اليرقات وصغار الحشرات.</p>
                                      <p>• **المكافحة العضوية**: رش محلول زيت النيم (Neem Oil) المخفف أو صابون البوتاسيوم الزراعي بانتظام كل ٧-١٠ أيام للتخلص من مستعمرات الحشرات على أسطح الأوراق السفلى.</p>
                                      <p>• **الإجراء الوقائي**: تخلص من الأوراق الشديدة المصابة واجمع المخلفات النباتية حول السيقان لمنع تفشي اليرقات تحت التربة.</p>
                                    </>
                                  ) : (
                                    <>
                                      <p>• **Biological Control**: Introduce natural predators like ladybugs or lacewings to naturally combat the localized pest colonies.</p>
                                      <p>• **Organic Sprays**: Apply diluted Neem Oil or insecticidal soap spray every 7-10 days, concentrating on the undersides of the foliage.</p>
                                      <p>• **Physical Exclusion**: Prune and safely incinerate heavily infested shoots and clean organic leaf litter around stem bases to break the larval cycles.</p>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })()
                      )}

                    </div>
                  )}
                </div>

                {/* Developer view Kaggle script snippet footer */}
                <div className={`pt-4 border-t border-slate-850 mt-6 ${lang === "ar" ? "text-right" : "text-left"}`}>
                  <button 
                    onClick={() => setActiveTab("code")}
                    className="text-[11px] text-emerald-400 hover:text-emerald-300 hover:underline inline-flex items-center gap-1"
                  >
                    <FileCode className="w-3.5 h-3.5" />
                    <span>{t.viewOnKaggle}</span>
                  </button>
                </div>
              </div>

              {/* Box 4: Interactive Smart AI Consultant Chat (المرشد الزراعي المطور) */}
              {diagnosisResult && (
                <div className="bg-[#121921] rounded-2xl border border-slate-800/80 p-5 shadow-xl flex flex-col h-[520px]">
                  
                  {/* Chat header area */}
                  <div className="border-b border-slate-800/80 pb-3 mb-4 shrink-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
                        <h4 className="text-sm font-bold text-white tracking-wide">
                          {t.askConsultant}
                        </h4>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">
                        GENAI 3.5 ADVANCED PIPELINE
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">
                      {t.consultantSubtitle}
                    </p>
                  </div>

                  {/* Chat message logs block */}
                  <div className="flex-grow overflow-y-auto space-y-3.5 pr-1.5 py-1 scrollbar-thin scrollbar-thumb-slate-800">
                    {chatHistory.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 px-6 py-12">
                        <Bot className="w-10 h-10 text-emerald-500/20 mb-2" />
                        <span className="text-xs max-w-xs leading-normal">
                          {t.chatEmptyState}
                        </span>
                      </div>
                    ) : (
                      chatHistory.map(msg => {
                        const isUser = msg.role === "user";
                        
                        // Robust directionality detection for multilingual/Arabic support
                        const cleanText = msg.message.replace(/^[\s\>\#\-\*\d\.\(\)\[\]\!]+/g, "").trim();
                        const containsArabic = /[\u0600-\u06FF]/.test(cleanText.slice(0, 50));
                        const layoutDir = containsArabic ? "rtl" : "ltr";
                        const textAlignClass = containsArabic ? "text-right" : "text-left";

                        return (
                          <div 
                            key={msg.id}
                            className={`flex gap-2.5 items-start ${isUser ? "justify-end" : "justify-start"}`}
                          >
                            {!isUser && (
                              <div className="w-7 h-7 rounded-lg bg-emerald-950/80 border border-emerald-900/60 flex items-center justify-center shrink-0">
                                <Bot className="w-4 h-4 text-emerald-400" />
                              </div>
                            )}

                            <div className="max-w-[85%] flex flex-col">
                              <div 
                                style={{ direction: layoutDir }}
                                className={`p-3.5 rounded-2xl text-xs leading-relaxed font-sans shadow-inner ${textAlignClass} ${
                                  isUser 
                                    ? "bg-slate-800 text-slate-100 rounded-tr-none" 
                                    : "bg-slate-900/90 border border-slate-850 text-slate-300 rounded-tl-none"
                                }`}
                              >
                                <FormattedMarkdown text={msg.message} />
                              </div>
                              <span className={`text-[9px] text-slate-500 mt-1 px-1 ${isUser ? "text-right" : "text-left"}`}>
                                {msg.timestamp}
                              </span>
                            </div>

                            {isUser && (
                              <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center shrink-0">
                                <User className="w-4 h-4 text-emerald-300" />
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                    {isChatSending && (
                      <div className="flex gap-2.5 items-start justify-start">
                        <div className="w-7 h-7 rounded-lg bg-emerald-950/80 border border-emerald-900/60 flex items-center justify-center shrink-0">
                          <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
                        </div>
                        <div className="bg-slate-900/90 p-3 rounded-2xl text-xs text-slate-400 border border-slate-850 italic">
                          {lang === "ar" ? "جاري صياغة الاستشارة المأمونة..." : "Consultant is thinking..."}
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Prepopulated chips */}
                  <div className="overflow-x-auto py-2 flex items-center gap-1.5 shrink-0 border-t border-slate-800/80 mt-1.5 scrollbar-none">
                    <button
                      onClick={() => handleSendChat(lang === "ar" ? "ما هي الحلول العضوية الطبيعية لمكافحة هذا الداء؟" : "What organic crop techniques help treat this issue?")}
                      className="px-2.5 py-1.5 rounded-lg bg-[#0e141a] hover:bg-slate-800 text-[10px] font-bold text-emerald-400 shrink-0 border border-slate-850"
                    >
                      🌱 {t.organicRemedies}
                    </button>
                    <button
                      onClick={() => handleSendChat(lang === "ar" ? "كيف استعد للزراعة الموسم القادم لتجنب العدوى في التربة؟" : "How should I cleanse the soil next season to avoid reinfection?")}
                      className="px-2.5 py-1.5 rounded-lg bg-[#0e141a] hover:bg-slate-800 text-[10px] font-bold text-emerald-400 shrink-0 border border-slate-850"
                    >
                      🍂 {t.preventionSteps}
                    </button>
                    <button
                      onClick={() => handleSendChat(lang === "ar" ? "هل يمكن أن ينتقل هذا المرض للمحاصيل الأخرى المجاورة؟" : "Is this pathogen highly contagious to other plant families?")}
                      className="px-2.5 py-1.5 rounded-lg bg-[#0e141a] hover:bg-slate-800 text-[10px] font-bold text-emerald-400 shrink-0 border border-slate-850"
                    >
                      ⚠️ {t.isContagious}
                    </button>
                  </div>

                  {/* Send Input box */}
                  <div className="flex gap-2 pt-2 shrink-0">
                    <input
                      type="text"
                      value={inputMessage}
                      onChange={e => setInputMessage(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && handleSendChat()}
                      placeholder={t.chatPlaceholder}
                      className="flex-grow bg-[#0e141a] text-slate-200 border border-slate-800 text-xs rounded-xl px-3 py-2.5 outline-none focus:border-emerald-500 transition font-sans"
                    />
                    <button
                      onClick={() => handleSendChat()}
                      disabled={!inputMessage.trim() || isChatSending}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-bold transition disabled:opacity-40 shadow-md shadow-emerald-950/20 shrink-0"
                    >
                      {t.send}
                    </button>
                  </div>

                </div>
              )}

            </div>

          </div>
        )}

        {/* Database catalog glossary tab */}
        {activeTab === "catalog" && (
          <div className="bg-[#121921] rounded-2xl border border-slate-800 p-6 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/60 pb-5 mb-6">
              <div>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Dna className="w-5 h-5 text-emerald-500" />
                  {lang === "ar" ? "موسوعة فرز أمراض النباتات الـ 73" : "Pathological Plant Glossary (73 Categories)"}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {lang === "ar" ? "استعرض الخواص والأعراض وطرق العلاج لجميع الفئات المدعومة بالنموذج" : "Inspect symptoms, biology, and chemistry of all supported target crops"}
                </p>
              </div>

              {/* Interactive search and filter panel */}
              <div className="flex flex-wrap sm:flex-nowrap gap-3 items-center">
                <div className="relative w-full sm:w-56 overflow-hidden">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full bg-[#0e141a] text-xs font-medium text-slate-200 border border-slate-800 rounded-xl py-2.5 pl-9 pr-3 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/10 transition"
                  />
                </div>

                <select
                  value={selectedCropFilter}
                  onChange={e => setSelectedCropFilter(e.target.value)}
                  className="bg-[#0e141a] text-xs font-medium text-slate-200 border border-slate-800 rounded-xl py-2.5 px-3 outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="all">{t.filterAll}</option>
                  {cropList.map(crop => (
                    <option key={crop} value={crop}>{crop}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Bento Grid catalog */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredCatalog.map(([key, value]) => {
                const isHealthy = key.toLowerCase().includes("healthy");
                return (
                  <div key={key} className="bg-[#0e141a] p-4 rounded-xl border border-slate-850 flex flex-col justify-between hover:border-emerald-500/30 transition shadow-inner">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] font-mono tracking-wider bg-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded">
                          {key}
                        </span>
                        {isHealthy ? (
                          <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {lang === "ar" ? "قوي سليم" : "Healthy"}
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-amber-500 flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {lang === "ar" ? "اصابة معالجة" : "Pathogenic"}
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm font-bold text-white">
                        {lang === "ar" ? value.conditionAr : value.conditionEn}
                      </h4>
                      <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                        <span>{lang === "ar" ? "المحصول المستهدف:" : "Crop Host:"}</span>
                        <span className="font-bold text-emerald-400">
                          {lang === "ar" ? value.plantNameAr : value.plantNameEn}
                        </span>
                      </div>

                      <div className="mt-3.5 space-y-2">
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold block">
                            {t.symptoms}
                          </span>
                          <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                            {lang === "ar" ? value.symptomsAr : value.symptomsEn}
                          </p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold block">
                            {t.treatment}
                          </span>
                          <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                            {lang === "ar" ? value.treatmentAr : value.treatmentEn}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-850/60 pt-3 mt-4 text-right">
                      <button
                        onClick={() => {
                          const cropName = key.split("___")[0].replace(/_/g, ' ');
                          const b64Data = convertSvgToBase64(
                            `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
                              <rect width="120" height="120" fill="#0f172a" rx="12"/>
                              <path d="M60 20 C25 45, 25 85, 60 105 C95 85, 95 45, 60 20 Z" fill="#38a169"/>
                              <path d="M60 20 L60 105" stroke="#1c4832" stroke-width="2" fill="none"/>
                              <path d="M60 40 Q35 50, 30 45" stroke="#1c4832" stroke-width="1.5" fill="none"/>
                              <path d="M60 60 Q85 70, 90 65" stroke="#1c4832" stroke-width="1.5" fill="none"/>
                              <path d="M60 80 Q35 90, 32 85" stroke="#1c4832" stroke-width="1.5" fill="none"/>
                              <rect x="10" y="88" width="100" height="20" fill="#1e293b" rx="4" opacity="0.9"/>
                              <text x="60" y="102" text-anchor="middle" fill="#10b981" font-size="9" font-weight="bold">${cropName}</text>
                            </svg>`
                          );
                          setUploadedImage(b64Data);
                          setUploadedMimeType("image/svg+xml");
                          setSelectedPresetId(key);
                          setDiagnosisResult({
                            modelType: "resnet50",
                            result: { className: key, confidence: 0.98 }
                          });
                          setChatHistory([
                            {
                              id: "welcome-system",
                              role: "model",
                              message: lang === "ar"
                                ? `تم تحميل عينة افتراضية لـ **${value.conditionAr}** بموثوقية 98% في غرفة التحاليل والفرز النشطة.`
                                : `Initialized dynamic analysis of **${value.conditionEn}** with 98% confidence. Speak to our plant advisor below to discuss treatment.`,
                              timestamp: new Date().toLocaleTimeString()
                            }
                          ]);
                          setActiveTab("diagnose");
                          setErrorMessage(null);
                        }}
                        className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>{lang === "ar" ? "اضغط لاختبار تشخيص هذه الحالة المحددة فوراً" : "Deploy in Diagnostic Room for test"}</span>
                        <span>&rarr;</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredCatalog.length === 0 && (
              <div className="text-center py-16 text-slate-500 text-xs">
                {lang === "ar" ? "لم يتم العثور على أمراض مطابقة للبحث." : "No disease classifications matched your search query."}
              </div>
            )}
          </div>
        )}

        {/* Telegram Bot Management & API integration panel */}
        {activeTab === "telegram" && (
          <div className="space-y-8 animate-fade-in">
            
            {/* Top Info Alert */}
            <div className="p-4 bg-emerald-950/30 border border-emerald-500/20 rounded-xl text-emerald-200 text-xs flex gap-2.5 items-center">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                {lang === "ar" 
                  ? "تم ربط المزامنة البرمجية المباشرة مع البوت الرسمي المطور في خوادم البرنامج بنجاح بنسبة 100%!" 
                  : "Direct programmatic integration with our official developer bot is automatically synced & active!"}
              </div>
            </div>

            {/* Split layout: Bot Showcase Card & Interactive Visual Guide */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Official Bot Profile Card with Direct Link */}
              <div className="lg:col-span-5 space-y-6">
                
                <div className="bg-[#121921] rounded-2xl border border-slate-800 p-6 shadow-xl relative overflow-hidden group">
                  {/* Subtle decorative background glow */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-2xl group-hover:bg-sky-500/20 transition duration-500"></div>
                  
                  <div className="space-y-6 relative z-10">
                    
                    {/* Bot Title & Verified Badge */}
                    <div className="flex flex-col items-center text-center space-y-3">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-sky-400 to-sky-600 p-0.5 shadow-lg relative">
                        <div className="w-full h-full rounded-full bg-[#0c1219] flex items-center justify-center border border-sky-500/20">
                          <Bot className="w-8 h-8 text-sky-400 animate-pulse" />
                        </div>
                        <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-sky-500 border-2 border-[#121921] flex items-center justify-center text-[10px] text-white font-bold animate-tick" title="Verified Bot">✓</span>
                      </div>
                      
                      <div>
                        <h3 className="text-base font-extrabold text-white tracking-tight">
                          AgroVision AI
                        </h3>
                        <p className="text-xs font-mono font-bold text-sky-400 mt-1">
                          @Plant_DD_bot
                        </p>
                      </div>
                    </div>

                    <hr className="border-slate-800/80" />

                    {/* Features list bullet points */}
                    <div className="space-y-3 text-xs text-slate-300">
                      <div className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0"></span>
                        <p className="leading-relaxed">
                          {lang === "ar"
                            ? "مستشعر تشخيص بصري ذكي متصل مباشرة على أجهزة تيليجرام لمكافحة أمراض النبات."
                            : "AI-powered vision assistant running natively inside Telegram for disease diagnosis."}
                        </p>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0"></span>
                        <p className="leading-relaxed">
                          {lang === "ar"
                            ? "متاح مجاناً لكافة المزارعين والمهندسين الزراعيين دون حاجة لأي ضبط فني."
                            : "Freely accessible to all farmers & botanists with no setup required."}
                        </p>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0"></span>
                        <p className="leading-relaxed">
                          {lang === "ar"
                            ? "تحليل فوري مع اختيار النموذج (ResNet50, BLIP-2, LLaVA) ومتابعة النقاش."
                            : "Instant detection with dynamic model switching & dialogue memory."}
                        </p>
                      </div>
                    </div>

                    {/* Call to Action Direct Link */}
                    <a
                      href="https://t.me/Plant_DD_bot"
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-3.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-500 hover:to-sky-600 shadow-lg shadow-sky-950/50 flex items-center justify-center gap-2.5 transition duration-150 transform hover:-translate-y-0.5 cursor-pointer"
                    >
                      <Bot className="w-4 h-4 text-white animate-bounce" />
                      <span>
                        {lang === "ar" ? "افتح محادثة البوت المباشرة الآن" : "Launch Tele-Bot Conversation"}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                    </a>

                    <p className="text-[10px] text-center text-slate-500 leading-tight">
                      {lang === "ar" 
                        ? "سيفتح الرابط تطبيق تيليجرام مباشرة على تليفونك أو الكمبيوتر" 
                        : "Link redirects directly to standard Telegram App on Mobile or Desktop"}
                    </p>

                  </div>
                </div>

                {/* Simulated Chat bubble graphic to visually display model switching */}
                <div className="bg-[#121921]/60 rounded-2xl border border-slate-800/80 p-5 space-y-3.5">
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                    {lang === "ar" ? "معاينة تجربة المحادثة والبث" : "Simulated Chat Preview"}
                  </h4>
                  
                  <div className="space-y-3 text-xs">
                    {/* User selects model */}
                    <div className="flex justify-end">
                      <div className="bg-sky-600/20 text-sky-200 border border-sky-600/30 rounded-xl px-3.5 py-2 max-w-[85%] font-mono">
                        <span>ResNet50 ⚡</span>
                      </div>
                    </div>
                    {/* Bot acknowledges */}
                    <div className="flex justify-start">
                      <div className="bg-[#0e141a] text-slate-300 border border-slate-800 rounded-xl px-3.5 py-2 max-w-[85%] space-y-1">
                        <div className="text-[10px] text-sky-400 font-bold">PLDD Expert Bot ✓</div>
                        <p>{lang === "ar" ? "⚡ تم التحويل لنموذج: [ResNet50] (تصنيف سريع كلاسيكي). يرجى رفع صورة ورقة المحصول المصابة!" : "⚡ Switched to model [ResNet50] (Fast Classic Classifier). Send a picture of the target leaf!"}</p>
                      </div>
                    </div>
                    {/* User asks question after analyzing leaf */}
                    <div className="flex justify-end">
                      <div className="bg-[#1b2532] text-slate-200 border border-slate-800 rounded-xl px-3.5 py-2 max-w-[85%]">
                        <p>{lang === "ar" ? "كيف يمكنني حظر انتشار هذا المرض في المحاصيل المجاورة؟" : "How can I block this infection from spreading to nearby crops?"}</p>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
              
              {/* Right Column: Complete Interactive Guide & Instructions */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Visual Step-by-Step Box */}
                <div className="bg-[#121921] rounded-2xl border border-slate-800 p-6 shadow-xl space-y-5">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    {lang === "ar" ? "تعليمات استخدام وحوار البوت المطور" : "Usage Protocol & Live Commands"}
                  </h3>

                  <div className="space-y-5">
                    
                    {/* Step 1 */}
                    <div className="flex gap-4 items-start pb-4 border-b border-slate-800/60">
                      <div className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-850 text-emerald-400 font-bold flex items-center justify-center shrink-0">
                        1
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-slate-200 text-xs">
                          {lang === "ar" ? "بدء التشغيل والتعريف (/start)" : "Initialize Conversation (/start)"}
                        </h4>
                        <p className="text-slate-400 leading-relaxed text-[11px]">
                          {lang === "ar"
                            ? "اكتب الأمر /start للترحيب وتجهيز قائمة التحكم البرمجية السريعة بالأسفل."
                            : "Send the command /start to awaken your assistant and show reply keyboard triggers."}
                        </p>
                      </div>
                    </div>

                    {/* Step 2 */}
                    <div className="flex gap-4 items-start pb-4 border-b border-slate-800/60">
                      <div className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-850 text-emerald-400 font-bold flex items-center justify-center shrink-0">
                        2
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="font-bold text-slate-200 text-xs text-left">
                          {lang === "ar" ? "اختر النموذج التحليلي المناسب لتشخيص العينة" : "Select Your Diagnosis Brain Model"}
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-left">
                          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                            <span className="text-[10px] font-bold text-emerald-400 block">ResNet50 ⚡</span>
                            <span className="text-[9px] text-slate-500 block leading-tight">
                              {lang === "ar" ? "تصنيف سريع كلاسيكي وفوري (38 مرض)" : "Zero-latency, rapid neural classifier"}
                            </span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                            <span className="text-[10px] font-bold text-sky-400 block">BLIP-2 📝</span>
                            <span className="text-[9px] text-slate-500 block leading-tight">
                              {lang === "ar" ? "مع تجميع شرح بسيط وتوجيه عام" : "Visual QA with basic remedies list"}
                            </span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                            <span className="text-[10px] font-bold text-purple-400 block">LLaVA 🔬</span>
                            <span className="text-[9px] text-slate-500 block leading-tight">
                              {lang === "ar" ? "تحليل وحوار مخبري معمق وعلاجات مكثفة" : "Comprehensive labs path report"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Step 3 */}
                    <div className="flex gap-4 items-start pb-4 border-b border-slate-800/60">
                      <div className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-850 text-emerald-400 font-bold flex items-center justify-center shrink-0">
                        3
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-slate-200 text-xs">
                          {lang === "ar" ? "ارفع صورة الورقة المصابة واستعرض التقرير" : "Upload Injured Leaf & View Report"}
                        </h4>
                        <p className="text-slate-400 leading-relaxed text-[11px]">
                          {lang === "ar"
                            ? "أرسل لقطة مباشرة واضحة لورقة النبات. سيتعرف البوت عليها مستشهداً بكاجل وجيميني ويصدر تقريراً متكاملاً."
                            : "Send standard picture files directly. The bot processes pixels and produces a contextual farm report instantly."}
                        </p>
                      </div>
                    </div>

                    {/* Step 4 */}
                    <div className="flex gap-4 items-start">
                      <div className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-850 text-emerald-400 font-bold flex items-center justify-center shrink-0">
                        4
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-slate-200 text-xs">
                          {lang === "ar" ? "واصل الحوار الاستشاري أو أعد التعيين (/reset)" : "Continue Dialogue or Clear (/reset)"}
                        </h4>
                        <p className="text-slate-400 leading-relaxed text-[11px]">
                          {lang === "ar"
                            ? "اطرح أي سؤال زراعي متتابع حول الري، الرش، أو العلاج. لتشخيص عينة أخرى، اضغط على زر 'إعادة تعيين المحادثة' لمسح السجل."
                            : "Ask any agronomic follow-ups. For new leaf diagnoses, issue /reset to wipe sequence memory."}
                        </p>
                      </div>
                    </div>

                  </div>
                </div>

                {/* API Integration Guide for programmatic applications */}
                <div className="bg-[#121921] rounded-2xl border border-slate-800 p-6 shadow-xl space-y-4">
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <FileCode className="w-4 h-4 text-emerald-400" />
                      {lang === "ar" ? "بوابة الربط البرمجي للمزارع الذكية" : "Developer Programmable REST API Gateway"}
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      {lang === "ar"
                        ? "يمكنك استخدام بوابة REST API الآمنة لربط خوارزمية التشخيص مع أي أنظمة ري ذكي أو أجهزة استشعار زراعية مخصصة أو لوحات تحكم خارجية."
                        : "Connect soil IoT components, remote custom machinery, or automation dashboard tools directly to our cloud intelligence engine."}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-xl bg-[#0e141a] border border-slate-850 p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                        <span>SUGGESTED PAYLOAD (POST)</span>
                        <span className="text-sky-400 font-bold">/api/v1/chat</span>
                      </div>
                      <pre className="text-[10px] text-slate-300 font-mono bg-slate-950 p-2 rounded max-h-32 overflow-y-auto whitespace-pre-wrap">
{`{
  "message": "كيف أعالج صدأ أوراق الطماطم بطرق طبيعية؟"
}`}
                      </pre>
                    </div>

                    <div className="rounded-xl bg-[#0e141a] border border-slate-850 p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                        <span>INTEGRATION: PYTHON (REQUESTS)</span>
                        <button
                          onClick={() => {
                            const pythonSnippet = `import requests\n\nAPP_URL = "${webhookBaseUrl || "https://your-domain.run.app"}"\n\nresponse = requests.post(\n    f"{APP_URL}/api/v1/chat",\n    json={"message": "كيف أعالج صدأ أوراق الطماطم بطرق طبيعية؟"}\n)\n\nprint("AI Response:", response.json().get("reply"))`;
                            navigator.clipboard.writeText(pythonSnippet);
                            setIsCopied("python-api");
                            setTimeout(() => setIsCopied(null), 2000);
                          }}
                          className="text-emerald-400 hover:text-emerald-300 font-bold text-[10px] flex items-center gap-1 cursor-pointer"
                        >
                          {isCopied === "python-api" ? "Copied!" : "Copy Python Code"}
                        </button>
                      </div>
                      <pre className="text-[10px] text-slate-400 font-mono bg-slate-950 p-2 rounded overflow-x-auto whitespace-pre leading-normal">
{`import requests

APP_URL = "${webhookBaseUrl || "https://your-domain.run.app"}"

response = requests.post(
    f"{APP_URL}/api/v1/chat",
    json={"message": "كيف أعالج صدأ أوراق الطماطم بطرق طبيعية؟"}
)

print("AI Response:", response.json().get("reply"))`}
                      </pre>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* Smart Reference Database Unified Search Tab */}
        {activeTab === "search" && (
          <div className="bg-[#121921] rounded-2xl border border-slate-800 p-6 shadow-xl space-y-6">
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <Search className="w-5 h-5 text-emerald-500 animate-pulse" />
                {lang === "ar" ? "محرك البحث الذكي في المراجع وقواعد بيانات كاجل" : "Kaggle Database & Publications Search Engine"}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {lang === "ar" 
                  ? "قم بالبحث المباشر عن أي أعراض أو علاجات أو مسبب باثولوجي داخل كتاب أمراض النبات المعياري وجدول بيانات Kaggle" 
                  : "Perform real-time full-text indexing and queries inside the Plant Pathology Reference Handbook PDF & Kaggle CSV"}
              </p>
            </div>

            {/* Path Settings Form */}
            <div className="bg-[#0e141a] p-4 rounded-xl border border-slate-850 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1.5 uppercase font-mono tracking-wider">
                  {lang === "ar" ? "📖 مسار كتيب أمراض النبات (PDF):" : "📖 Plant Disease Handbook PDF Path:"}
                </label>
                <input
                  type="text"
                  value={pdfPath}
                  onChange={e => setPdfPath(e.target.value)}
                  className="w-full bg-[#121921] text-xs font-medium text-slate-300 border border-slate-800 rounded-lg p-2 outline-none focus:border-emerald-500 transition"
                />
                <span className="text-[10px] text-slate-500 block mt-1">
                  * {lang === "ar" ? "مسار الكتيب المرفق في بيئة Kaggle" : "Mounted Kaggle dataset handbook location"}
                </span>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1.5 uppercase font-mono tracking-wider">
                  {lang === "ar" ? "📊 مسار جدول بيانات الأمراض (CSV):" : "📊 Diseases CSV Database Path:"}
                </label>
                <input
                  type="text"
                  value={csvPath}
                  onChange={e => setCsvPath(e.target.value)}
                  className="w-full bg-[#121921] text-xs font-medium text-slate-300 border border-slate-800 rounded-lg p-2 outline-none focus:border-emerald-500 transition"
                />
                <span className="text-[10px] text-slate-500 block mt-1">
                  * {lang === "ar" ? "مسار جدول البيانات المعتمد بمشروع كاجل" : "Base path for mohamedabdalmgyd/plant-diseases-database"}
                </span>
              </div>
            </div>

            {/* Source Selection & Warnings configuration */}
            <div className="bg-[#0e141a] p-4 rounded-xl border border-slate-850 space-y-3">
              <span className="block text-[11px] font-bold text-slate-400 uppercase font-mono tracking-wider">
                {lang === "ar" ? "🔍 تحديد مصادر البحث المستهدفة:" : "🔍 Target Search Sources:"}
              </span>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (searchSources.length === 3) {
                      setSearchSources([]);
                    } else {
                      setSearchSources(["dictionary", "csv", "pdf"]);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                    searchSources.length === 3
                      ? "bg-emerald-950/40 text-emerald-400 border-emerald-500/30"
                      : "bg-[#121921] text-slate-400 border-slate-800 hover:text-slate-300"
                  }`}
                >
                  {lang === "ar" ? "الكل (All)" : "All"}
                </button>
                <label className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition ${
                  searchSources.includes("dictionary")
                    ? "bg-emerald-950/40 text-emerald-400 border-emerald-500/30"
                    : "bg-[#121921] text-slate-400 border-slate-800 hover:text-slate-300"
                }`}>
                  <input
                    type="checkbox"
                    checked={searchSources.includes("dictionary")}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSearchSources([...searchSources, "dictionary"]);
                      } else {
                        setSearchSources(searchSources.filter(s => s !== "dictionary"));
                      }
                    }}
                    className="accent-emerald-500 w-3.5 h-3.5 rounded"
                  />
                  <span>{lang === "ar" ? "القاموس المدمج (Offline Dictionary)" : "Embedded Dictionary"}</span>
                </label>

                <label className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition ${
                  searchSources.includes("csv")
                    ? "bg-emerald-950/40 text-emerald-400 border-emerald-500/30"
                    : "bg-[#121921] text-slate-400 border-slate-800 hover:text-slate-300"
                }`}>
                  <input
                    type="checkbox"
                    checked={searchSources.includes("csv")}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSearchSources([...searchSources, "csv"]);
                      } else {
                        setSearchSources(searchSources.filter(s => s !== "csv"));
                      }
                    }}
                    className="accent-emerald-500 w-3.5 h-3.5 rounded"
                  />
                  <span>{lang === "ar" ? "قاعدة بيانات كاجل (Kaggle CSV)" : "Kaggle CSV"}</span>
                </label>

                <label className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition ${
                  searchSources.includes("pdf")
                    ? "bg-emerald-950/40 text-emerald-400 border-emerald-500/30"
                    : "bg-[#121921] text-slate-400 border-slate-800 hover:text-slate-300"
                }`}>
                  <input
                    type="checkbox"
                    checked={searchSources.includes("pdf")}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSearchSources([...searchSources, "pdf"]);
                      } else {
                        setSearchSources(searchSources.filter(s => s !== "pdf"));
                      }
                    }}
                    className="accent-emerald-500 w-3.5 h-3.5 rounded"
                  />
                  <span>{lang === "ar" ? "كتيب أمراض النبات (PDF)" : "PDF Handbook"}</span>
                </label>
              </div>
            </div>

            {/* Query Search Form */}
            <form onSubmit={handleUnifiedSearch} className="flex gap-2">
              <input
                type="text"
                value={unifiedQuery}
                onChange={e => setUnifiedQuery(e.target.value)}
                placeholder={lang === "ar" ? "أدخل كلمة البحث (مثال: Early blight أو Tomato أو جرب التفاح)..." : "Enter research keyword (e.g., Early blight, Tomato, Apple)..."}
                className="flex-grow bg-[#0e141a] text-xs font-semibold text-white border border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/15 transition placeholder-slate-500"
              />
              <button
                type="submit"
                disabled={searchLoading || !unifiedQuery.trim() || searchSources.length === 0}
                className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 font-bold text-white text-xs px-5 py-3 rounded-xl transition flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {searchLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                <span>{lang === "ar" ? "ابحث الآن" : "Search"}</span>
              </button>
            </form>

            {/* Results Output area */}
            <div className="space-y-4">
              {searchLoading && (
                <div className="flex flex-col items-center justify-center py-12 text-slate-400 gap-2">
                  <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                  <span className="text-xs font-medium font-mono">{lang === "ar" ? "جاري فرز وقراءة الملفات واستخلاص الفهارس الكاجلية..." : "Indexing Kaggle references, reading buffers..."}</span>
                </div>
              )}

              {!searchLoading && searchExecuted && unifiedResults.length === 0 && (
                <div className="bg-[#0e141a] rounded-xl border border-slate-850 p-6 text-center">
                  <HelpCircle className="w-10 h-10 text-slate-500 mx-auto mb-2" />
                  <p className="text-sm font-bold text-white mb-1">
                    {lang === "ar" ? "لا توجد نتائج مطابقة مباشرة في الملفات" : "No Direct Matches Found"}
                  </p>
                  <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                    {lang === "ar" 
                      ? "لم نجد وفاقاً مباشراً في ملفات PDF أو CSV على هذا المسار. لكن يمكنك استعراض القاموس الشامل للحصول على إرشادات فورية بديلة." 
                      : "We couldn't scan direct string agreements inside the designated files. The localized fallback dictionary covers 73 target disease states."}
                  </p>
                </div>
              )}

              {!searchLoading && unifiedResults.length > 0 && (
                <div className="space-y-4">
                  <div className="text-xs text-slate-400 font-bold mb-1 flex items-center justify-between">
                    <span>
                      {lang === "ar" ? `تم العثور على ${unifiedResults.length} نتيجة للتساؤل الحالي (غير محدود)` : `Found ${unifiedResults.length} matching entries (unlimited)`}
                    </span>
                    <span className="text-[10px] bg-emerald-900/40 text-emerald-400 px-2.5 py-0.5 rounded font-mono">
                      {lang === "ar" ? "الاسترداد فائق السرعة" : "High-speed retrieval"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {unifiedResults.map((result, idx) => (
                      <div key={idx} className="bg-[#0e141a] rounded-xl border border-slate-850 p-4 hover:border-emerald-500/20 transition flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-3 border-b border-slate-850 pb-2">
                            <h4 className="text-xs font-extrabold text-emerald-400 flex items-center gap-1.5">
                              <BookOpen className="w-3.5 h-3.5" />
                              {result.title}
                            </h4>
                            <span className="text-[9px] font-mono font-bold uppercase tracking-wider bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                              {result.source === "pdf" && "PDF Handbook"}
                              {result.source === "csv" && "Kaggle CSV Dataset"}
                              {result.source === "dictionary" && "Embedded Reference Dictionary"}
                            </span>
                          </div>
                          
                          <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap font-sans">
                            {result.content}
                          </div>

                          {/* Beautiful Source Warning */}
                          <div className="mt-2.5 p-2 rounded bg-amber-500/5 border border-amber-500/10 text-[11px] text-amber-400 flex items-start gap-1.5 leading-relaxed">
                            <span className="font-bold flex-shrink-0">⚠️ {lang === "ar" ? "تنبيه المصدر:" : "Source Notice:"}</span>
                            <span>
                              {result.source === "dictionary" && (lang === "ar" ? "هذه المعلومات مستقاة من القاموس المدمج المحضّر مسبقاً والمستند إلى أدلة وقاية النبات المعتمدة." : "This data is sourced from our pre-compiled offline directory of verified plant diseases.")}
                              {result.source === "csv" && (lang === "ar" ? "تم استخراج هذه المعلومة من قاعدة بيانات كاجل المفتوحة؛ يرجى مراجعة تراكيز العلاجات بدقة قبل التطبيق العملي." : "Extracted from open-source Kaggle CSV dataset; double check application dosages and formulations.")}
                              {result.source === "pdf" && (lang === "ar" ? "هذه الفقرة مقتبسة آلياً من كتاب أمراض النبات المرجعي؛ يرجى مراعاة دقة صياغة الحروف والمصطلحات الإنجليزية." : "Automatically matched text segment from the Reference Handbook; note possible character scanning artifacts.")}
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-slate-850/60 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                          <span>{lang === "ar" ? "مصدر الاستخراج:" : "Extracted From:"} {result.filePath}</span>
                          {result.metadata?.pageEstimation && (
                            <span>Page ~{result.metadata.pageEstimation}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Python script Kaggle execution tab content */}
        {activeTab === "code" && (
          <div className="bg-[#121921] rounded-2xl border border-slate-800 p-6 shadow-xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-850">
              <div>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-emerald-500" />
                  {lang === "ar" ? "بوابة الربط البرمجي لنماذج كاجل والذكاء الاصطناعي (Kaggle REST API)" : "Kaggle REST API Integration Gateway"}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {lang === "ar" 
                    ? "بوابة المطورين والمهندسين لربط تحليلات الأوراق، كاشف الحشرات، الري الذكي، والبحث الملقائي بأنظمتكم ولورحاتكم."
                    : "The unified programmable API interface to connect model inference, insect detectors, smart irrigation, and reference search."}
                </p>
              </div>
              
              {/* Python Badge */}
              <div className="flex items-center gap-2 bg-[#0e141a] px-3 py-1.5 rounded-lg border border-slate-800 text-[10px] sm:text-xs text-emerald-400 font-mono font-bold self-start">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Python 3 (requests)</span>
              </div>
            </div>

            <div className="space-y-6">
              {KAGGLE_APIS.map((api) => {
                const origin = typeof window !== "undefined" ? window.location.origin : "https://your-domain.run.app";
                const codeSnippet = api.python(origin);
                
                return (
                  <div key={api.id} className="bg-[#0e141a] rounded-xl border border-slate-850 overflow-hidden shadow-lg hover:border-slate-800 transition">
                    <div className="bg-[#121921] px-4 py-3 border-b border-slate-850 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[9px] font-extrabold font-mono bg-emerald-500/15 text-emerald-400 uppercase tracking-wider border border-emerald-500/10">
                          {api.method}
                        </span>
                        <span className="text-[11px] font-mono text-slate-300 font-semibold bg-slate-950 px-2 py-0.5 rounded border border-slate-900">
                          {api.path}
                        </span>
                      </div>
                      
                      <button
                        onClick={() => handleCopyCode(`api-${api.id}`, codeSnippet)}
                        className="self-start sm:self-auto px-2.5 py-1 text-[10px] font-bold text-emerald-400 hover:text-emerald-300 border border-slate-850 hover:bg-slate-800 rounded transition flex items-center gap-1.5 cursor-pointer"
                      >
                        {isCopied === `api-${api.id}` ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" />
                            <span>{lang === "ar" ? "تم النسخ!" : "Copied!"}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>{lang === "ar" ? "نسخ الكود" : "Copy Example"}</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="p-4 space-y-3">
                      <div>
                        <h4 className="text-xs font-extrabold text-white">
                          {lang === "ar" ? api.nameAr : api.nameEn}
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                          {lang === "ar" ? api.descAr : api.descEn}
                        </p>
                      </div>

                      <div className="text-[10px] bg-slate-950/40 p-2.5 rounded-lg border border-slate-900/60 flex flex-col gap-1.5">
                        <span className="font-bold text-slate-500 tracking-wider uppercase text-[9px]">
                          {lang === "ar" ? "الحمل المتوقع للطلب (Payload Requirement):" : "Expected Request Payload:"}
                        </span>
                        <div className="text-slate-300 font-medium">
                          {lang === "ar" ? api.payloadAr : api.payloadEn}
                        </div>
                      </div>

                      <div className="relative mt-2 rounded-lg bg-slate-950 p-3.5 border border-slate-900 overflow-x-auto whitespace-pre font-mono text-[10.5px] text-slate-300 leading-relaxed scrollbar-thin scrollbar-thumb-slate-800">
                        <code>{codeSnippet}</code>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </main>

      {/* Humble Footer in line with our design philosophy */}
      <footer className="border-t border-slate-900 bg-[#0c1219] py-8 text-center text-xs text-slate-500 mt-auto">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-bold tracking-widest text-[#10b981] font-mono text-[10px]">
            AGROVISION AI PLATFORM
          </p>
          <p className="max-w-md mx-auto leading-relaxed">
            {lang === "ar" 
              ? "مساعد زارعي مطور متكامل مبني لخدمة مرشدي الزراعة الذكية ومقاومة الأضرار الفطرية والبكتيرية." 
              : "An robust full-stack agronomic assistant designed to contain spread, optimize harvests, and accelerate farm guidance."}
          </p>
          <div className="pt-4 text-[10px] text-slate-600 font-mono">
            V1.0.0 &bull; Running on Google Cloud Node Engine &bull; {new Date().getFullYear()}
          </div>
        </div>
      </footer>

    </div>
  );
}
