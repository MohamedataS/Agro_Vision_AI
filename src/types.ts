export type ModelType = "resnet50" | "blip2" | "llava";
export type Language = "ar" | "en";

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  message: string;
  timestamp: string;
}

export interface ResNetResult {
  className: string;
  confidence: number;
}

export interface AnalysisResponse {
  modelType: ModelType;
  result: ResNetResult | string;
}

// Disease details dictionary (Arabic/English translations & details)
export interface DiseaseInfo {
  plantNameAr: string;
  plantNameEn: string;
  conditionAr: string;
  conditionEn: string;
  symptomsAr: string;
  symptomsEn: string;
  treatmentAr: string;
  treatmentEn: string;
}

export const DISEASE_DICTIONARY: Record<string, DiseaseInfo> = {
  Apple___Apple_scab: {
    plantNameAr: "تفاح",
    plantNameEn: "Apple",
    conditionAr: "جرب التفاح (Apple Scab)",
    conditionEn: "Apple Scab",
    symptomsAr: "بقع سوداء أو بنية زيتونية على الأوراق والثمار، وتجعد الأوراق وتساقطها المبكر.",
    symptomsEn: "Olive green to black spots on leaves and fruit, leaf curling and premature drop.",
    treatmentAr: "رش مبيدات فطرية محتوية على الكبريت أو النحاس، والتخلص من الأوراق المصابة المتساقطة.",
    treatmentEn: "Apply sulfur or copper fungicides, and clean up fallen infected leaves immediately."
  },
  Apple___Black_rot: {
    plantNameAr: "تفاح",
    plantNameEn: "Apple",
    conditionAr: "العفن الأسود (Black Rot)",
    conditionEn: "Black Rot",
    symptomsAr: "نخر فجائي بالثمار مع حلقات مركزية بنية، وظهور بقع دائرية حمراء/بنفسجية على الأوراق.",
    symptomsEn: "Frogeye spots on leaves (purple rim with brown center), rotten fruit with concentric bands.",
    treatmentAr: "تقليم الفروع المصابة خلال الخريف، ورش مبيدات فطرية مناسبة وإزالة الفواكه المتعفنة.",
    treatmentEn: "Prune dead wood during dormancy, remove mummified fruit, and apply protectant fungicides."
  },
  Apple___Cedar_apple_rust: {
    plantNameAr: "تفاح",
    plantNameEn: "Apple",
    conditionAr: "صدأ تفاح الأرز (Cedar Apple Rust)",
    conditionEn: "Cedar Apple Rust",
    symptomsAr: "بقع برتقالية أو صفراء زاهية على السطح السفلي للأوراق مع هياكل شبيهة بالأنابيب الصغيرة.",
    symptomsEn: "Bright orange or yellow spots on foliage with tiny tube-like projections on underside.",
    treatmentAr: "تجنب زراعة أشجار عرعر الأرز بالقرب من التفاح، واستخدام مبيدات فطرية وقائية مصرحة.",
    treatmentEn: "Avoid planting susceptible juniper/cedar species nearby, and spray appropriate fungicides."
  },
  Apple___healthy: {
    plantNameAr: "تفاح",
    plantNameEn: "Apple",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy foliage",
    symptomsAr: "أوراق خضراء يانعة خالية من البقع أو الثقوب، ونمو طبيعي صحي.",
    symptomsEn: "Vibrant green leaves, uniform growth, with zero visible lesions or fungal spores.",
    treatmentAr: "تابع الري المنتظم، والتسميد العضوي الدوري للحفاظ على قوة ونظام مناعة الشجرة.",
    treatmentEn: "Maintain uniform irrigation, timely organic pruning, and routine nutritional feeding."
  },
  Blueberry___healthy: {
    plantNameAr: "عنب بري (بلوبري)",
    plantNameEn: "Blueberry",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy blueberry",
    symptomsAr: "لا تظهر أي أعراض مرضية. الأوراق خضراء وناعمة.",
    symptomsEn: "Leaves are smooth, deep green, and free from any discoloration or active lesions.",
    treatmentAr: "الاستمرار في الحفاظ على حموضة التربة المناسبة (pH 4.5 - 5.5) والري الجيد.",
    treatmentEn: "Maintain acid soil balance (optimal pH between 4.5 and 5.5) and deep root watering."
  },
  "Cherry_(including_sour)___Powdery_mildew": {
    plantNameAr: "كرز",
    plantNameEn: "Cherry",
    conditionAr: "البياض الدقيقي (Powdery Mildew)",
    conditionEn: "Powdery Mildew",
    symptomsAr: "بقع مسحوقية بيضاء ناعمة على الأوراق والسيقان النامية حديثاً، مما يسبب التواءها.",
    symptomsEn: "Powdery white, flour-like fungal coating on tender young leaves and twigs, inducing curling.",
    treatmentAr: "التقليم لزيادة حركة الهواء والشمس، ورش مركب البوتاسيوم بيكربونات أو الكبريت الميكروني.",
    treatmentEn: "Prune dense branches to bolster airflow, and apply potassium bicarbonate or wettable sulfur."
  },
  "Cherry_(including_sour)___healthy": {
    plantNameAr: "كرز",
    plantNameEn: "Cherry",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy cherry",
    symptomsAr: "أوراق خضراء داكنة وسليمة بلمعان طبيعي خالية من أي طبقة قطنية أو مسحوقية.",
    symptomsEn: "Vibrant dark green appearance with zero powdery coatings or visual defects.",
    treatmentAr: "استمر في توفير العناصر الصغرى وتحفيز الجذور دون زيادة مفرطة في النيتروجين.",
    treatmentEn: "Ensure balanced nitrogen intake and keep proper mulch cover around tree driplines."
  },
  "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot": {
    plantNameAr: "ذرة",
    plantNameEn: "Corn (Maize)",
    conditionAr: "تبقع الأوراق الرمادي (Gray Leaf Spot)",
    conditionEn: "Gray Leaf Spot",
    symptomsAr: "آفات مستطيلة رمادية إلى بنية موازية لعروق الورقة على شكل شرائط شبيهة بالصناديق.",
    symptomsEn: "Pale brown to gray rectangular lesions running parallel to crop leaf veins.",
    treatmentAr: "استخدام هجن مقاومة، تناوب المحاصيل لسنوات، وتطبيق مبيدات الفطر التريازولية عند التفشي.",
    treatmentEn: "Plant resilient hybrids, pursue field rotation, and apply systemic triazole fungicides."
  },
  "Corn_(maize)___Common_rust_": {
    plantNameAr: "ذرة",
    plantNameEn: "Corn (Maize)",
    conditionAr: "الصدأ الشائع (Common Rust)",
    conditionEn: "Common Rust",
    symptomsAr: "بثرات مسحوقية دائرية بارزة ذات لون بني ذهبي أو أحمر صدئي على كلا سطحي الورقة.",
    symptomsEn: "Powdery golden to reddish-brown raised pustules on both upper and lower leaf surfaces.",
    treatmentAr: "الحرث العميق لمخلفات النبات، ورش مبيد ستروبيلورين لعلاج التفشي السريع.",
    treatmentEn: "Deep till old crop residues, and treat high-risk acreage with protective strobilurins."
  },
  "Corn_(maize)___Northern_Leaf_Blight": {
    plantNameAr: "ذرة",
    plantNameEn: "Corn (Maize)",
    conditionAr: "لفحة الأوراق الشمالية (Northern Leaf Blight)",
    conditionEn: "Northern Leaf Blight",
    symptomsAr: "آفات مغزلية عريضة ممتدة بلون رمادي أو زيتوني، تبدأ عادة من الأوراق السفلية المتأرجحة.",
    symptomsEn: "Elongated, elliptical grayish-green cigar-shaped lesions progressing from lower leaves.",
    treatmentAr: "التخلص التام من البقايا النباتية المصابة وتناوب زراعة الذرة مع البقوليات.",
    treatmentEn: "Incorporate crop residues, rotate out of corn, and spray systemic chemical cures."
  },
  "Corn_(maize)___healthy": {
    plantNameAr: "ذرة",
    plantNameEn: "Corn (Maize)",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy corn",
    symptomsAr: "أوراق مستقيمة طويلة بلون أخضر قوي ونظيف، دون علامات آفات أو بقع بنية.",
    symptomsEn: "Broad, robust and deep-green leaves with upright development and clean stems.",
    treatmentAr: "توفير النيتروجين والزنك الكافي مع انتظام تدفق الري لضمان نمو الحبوب بشكل ممتاز.",
    treatmentEn: "Maintain nitrogen and zinc soil levels and assure steady irrigation during silking."
  },
  Grape___Black_rot: {
    plantNameAr: "عنب",
    plantNameEn: "Grape",
    conditionAr: "العفن الأسود (Black Rot)",
    conditionEn: "Black Rot",
    symptomsAr: "حلقات دائرية حمراء بنية على الأوراق وثمار العنب المتجعدة واليابسة كالممياوات السوداء.",
    symptomsEn: "Small circular brown spots on leaves; shriveled, hard, mummified black grapes on vines.",
    treatmentAr: "إزالة الثمار المحنطة والأغصان المصابة أثناء التقليم بقوة، وتطبيق الرش بالنحاس المعدني.",
    treatmentEn: "Prune and destroy infected canes and mummies; protect early growth with copper sprays."
  },
  "Grape___Esca_(Black_Measles)": {
    plantNameAr: "عنب",
    plantNameEn: "Grape",
    conditionAr: "إسكا / الحصبة السوداء (Esca)",
    conditionEn: "Esca (Black Measles)",
    symptomsAr: "خطوط صفراء أو حمراء على الأوراق (شكل جلد النمر)، ورشحات بقعية داكنة خفيفة على الثمار.",
    symptomsEn: "Tiger-stripe leaf discoloration (chlorosis and necrosis) accompanied by dark fruit spots.",
    treatmentAr: "تجنب جروح التقليم الضخمة خلال الرطوبة، ودهن الجروح بمضاد فطري معقم.",
    treatmentEn: "Protect pruning wounds with wood sealant or wound dressings, and remove dead vine wood."
  },
  "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)": {
    plantNameAr: "عنب",
    plantNameEn: "Grape",
    conditionAr: "لفحة الأوراق (Isariopsis Spot)",
    conditionEn: "Leaf Blight",
    symptomsAr: "بقع بنية غير منتظمة تنتشر بدءاً من حواف الأوراق وتؤدي إلى جفافها وتفتتها.",
    symptomsEn: "Irregular, dark brown leaf spots advancing from edges inward, causing drying.",
    treatmentAr: "إزالة الأوراق القديمة المتساقطة ورش مغلي ذيل الحصان الوقائي أو النحاس.",
    treatmentEn: "Gather and clear late season debris, and spray organic sulfur or preventive botanical compounds."
  },
  Grape___healthy: {
    plantNameAr: "عنب",
    plantNameEn: "Grape",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy grapevine",
    symptomsAr: "أوراق عريضة كفية خضراء سليمة وعناقيد ثمار ناعمة تنمو بشكل جيد ومتزن.",
    symptomsEn: "Lush lobed leaves showing standard rich color, firm vines, and healthy fruit sets.",
    treatmentAr: "تقليم الفروع لزيادة تهوية قلب الشجرة وتحسين نفاذ أشعة الشمس للثمار.",
    treatmentEn: "Prune to let solar light penetrate optimal zones, and support proper vine trellis structure."
  },
  "Orange___Haunglongbing_(Citrus_greening)": {
    plantNameAr: "برتقال / حمضيات",
    plantNameEn: "Orange",
    conditionAr: "اخضرار الحمضيات / التدهور السريع (HLB)",
    conditionEn: "Citrus Greening",
    symptomsAr: "اصفرار متبقع غير متماثل على الأوراق، ثمار مشوهة صغيرة ومرة الطعم تحوي بذوراً ميتة.",
    symptomsEn: "Asymmetric yellow mottling of leaves, lopsided green bitter fruit with abortive seeds.",
    treatmentAr: "مكافحة حشرة بسيلا الحمضيات الناقلة بالزيوت المعدنية ومبيدات نيوميكوتينويد، واقتلاع الأشجار المصابة بشدة.",
    treatmentEn: "Control the Asian Citrus Psyllid vector with insecticide soaps/oils, and eliminate heavy infected hosts."
  },
  Peach___Bacterial_spot: {
    plantNameAr: "خوخ",
    plantNameEn: "Peach",
    conditionAr: "التبقع البكتيري (Bacterial Spot)",
    conditionEn: "Bacterial Spot",
    symptomsAr: "ثقوب صغيرة دائرية كطلقات الخرطوش على الأوراق، مع جروح غائرة مفرزة للصمغ على الثمار.",
    symptomsEn: "Small shot-hole necrotizing spots on leaves, and deep gummy lesions on peach skins.",
    treatmentAr: "تجنب زيادة السماد النيتروجيني، ورش أوكسي كلوريد النحاس في أواخر الخريف والشتاء.",
    treatmentEn: "Avoid nitrogen overuse, and apply preventive copper treatments at leaf drop."
  },
  Peach___healthy: {
    plantNameAr: "خوخ",
    plantNameEn: "Peach",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy peach",
    symptomsAr: "أوراق رمحية نظيفة ناعمة السطح بلون أخضر برّاق ونمو فروع قوي وخالٍ من الصمغ.",
    symptomsEn: "Clean lanceolate leaves, vibrant pink spring blooms, and lack of sticky canker gums.",
    treatmentAr: "الحفاظ على حوض ري دائري نظيف، ورش الكبريت الوقائي قبل تفتح البراعم.",
    treatmentEn: "Keep a clear root basin, mulch properly, and support with balanced macro-fertilizers."
  },
  "Pepper,_bell___Bacterial_spot": {
    plantNameAr: "فلفل حلو (رومي)",
    plantNameEn: "Bell Pepper",
    conditionAr: "التبقع البكتيري (Bacterial Spot)",
    conditionEn: "Bacterial Spot",
    symptomsAr: "بقع دائرية صغيرة داكنة مرتفعة قليلاً على السطح السفلي للأوراق وثقوب خشنة على الفلفل.",
    symptomsEn: "Raised wart-like oily spots on leaf undersides, resulting in general defoliation.",
    treatmentAr: "رش هيدروكسيد النحاس المخلوط بمانكوزيب، واستخدام بذور وخلفات شتلية خالية من الممرض.",
    treatmentEn: "Spray copper hydroxide combined with mancozeb, and source certified clean seeds."
  },
  "Pepper,_bell___healthy": {
    plantNameAr: "فلفل حلو (رومي)",
    plantNameEn: "Bell Pepper",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy bell pepper",
    symptomsAr: "أوراق سميكة داكنة وسيقان قوية تحمل ثمار فلفل متماسكة ولامعة.",
    symptomsEn: "Firm, rich green foliage, strong supporting stems, and shiny peppers with zero dots.",
    treatmentAr: "الري المنتظم لتجنب تعفن نهاية الزهرة، مع توفير الكالسيوم بالتساوي في التربة.",
    treatmentEn: "Ensure consistent deep watering to mitigate blossom end rot, and reinforce soil calcium."
  },
  Potato___Early_blight: {
    plantNameAr: "بطاطس",
    plantNameEn: "Potato",
    conditionAr: "اللفحة المبكرة (Early Blight)",
    conditionEn: "Early Blight",
    symptomsAr: "بقع بنية داكنة تحوي حلقات دائرية متداخلة كلوحة الهدف للرماية، تبدأ بالأوراق المسنة.",
    symptomsEn: "Concentric 'target board' dark rings on mature lower foliage, moving upward.",
    treatmentAr: "تطبيق دورة زراعية ثلاثية السنوات، وتوفير تهوية مثالية، ورش الكلوروثالونيل.",
    treatmentEn: "Enact a 3-year crop rotation, spacing for leaf aeration, and apply chlorothalonil sprays."
  },
  Potato___Late_blight: {
    plantNameAr: "بطاطس",
    plantNameEn: "Potato",
    conditionAr: "اللفحة المتأخرة (Late Blight)",
    conditionEn: "Late Blight",
    symptomsAr: "بقع مائية شاحبة رطبة سريعة الانتشار على الأوراق يرافقها نمو صوفي أبيض خفيف تحت الورقة.",
    symptomsEn: "Rapidly expanding water-soaked greasy gray lesions with powdery white mold underneath.",
    treatmentAr: "مدمر للمحصول؛ يجب التخلص الفوري من الأوراق والدرنات المصابة بالكامل وتجنب الري بالرشاشات العلوية.",
    treatmentEn: "Highly destructive; burn infected residue, and apply protectant metalaxyl or copper."
  },
  Potato___healthy: {
    plantNameAr: "بطاطس",
    plantNameEn: "Potato",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy potato",
    symptomsAr: "مجموع خضري كثيف، أوراق مركبة خضراء خالية من القروح أو البقع الصفراء الزيتية.",
    symptomsEn: "Vigorous dense bushy green canopy with healthy compound leaves and robust tubers.",
    treatmentAr: "قم بعملية العزيق للتغطية الترابية حول الدرنات بشكل مستمر لمنع لفحة الشمس.",
    treatmentEn: "Hill soil around potato vine bases consistently to prevent sun exposure on tubers."
  },
  Raspberry___healthy: {
    plantNameAr: "توت العليق (راسبيري)",
    plantNameEn: "Raspberry",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy raspberry",
    symptomsAr: "أوراق خضراء مخملية المس، سيقان قوية خالية من تقرحات اللحاء الفطرية.",
    symptomsEn: "Plump cane leaves, clean grey-brown canes with active healthy summer berry clusters.",
    treatmentAr: "استمر في التقليم السنوي لإزالة فروع السنتين القدامى وتوفير دعامات مناسبة.",
    treatmentEn: "Prune biennials regularly to maximize growth and stack mulch around the cane rows."
  },
  Soybean___healthy: {
    plantNameAr: "فول الصويا",
    plantNameEn: "Soybean",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy soybean",
    symptomsAr: "طبيعي، الأوراق خضراء مرتبة في مجموعات ثلاثية سليمة وقرون ناضجة قوية.",
    symptomsEn: "Proper trifoliate leaves, uniform deep green coloring, and healthy pod-filling stages.",
    treatmentAr: "التحقق من تثبيت النيتروجين الجذري عبر فحص العقد الجذرية والمحافظة على رطوبة معتدلة.",
    treatmentEn: "Verify root nodulation for nitrogen fixation, and maintain soil moisture through seeding."
  },
  Squash___Powdery_mildew: {
    plantNameAr: "كوسة / قرع",
    plantNameEn: "Squash",
    conditionAr: "البياض الدقيقي (Powdery Mildew)",
    conditionEn: "Powdery Mildew",
    symptomsAr: "بقع كالدقيق الأبيض على كامل أسطح الأوراق تؤدي لجفافها وموت النبات المبكر.",
    symptomsEn: "Extensive white, powdery patches covering leaf surfaces, leading to papery drying.",
    treatmentAr: "رش مستحلب الحليب النباتي المخفف، أو استهلاك زيت النيم العضوي بانتظام.",
    treatmentEn: "Utilize preventative neem oil sweeps, or direct application of dilute milk-whey sprays."
  },
  Strawberry___Leaf_scorch: {
    plantNameAr: "فراولة",
    plantNameEn: "Strawberry",
    conditionAr: "لفحة / حرق الأوراق (Leaf Scorch)",
    conditionEn: "Leaf Scorch",
    symptomsAr: "بقع أرجوانية داكنة متعددة، تجف الأوراق من حوافها وتتحول للون البني كالمحروقة.",
    symptomsEn: "Purplish blotches on upper leaf surfaces that expand and dry into scorched paper-like margins.",
    treatmentAr: "زراعة شتلات معقمة ومقاومة، وتطهير الموقع من القش القديم ورش ثيوفانات الميثيل.",
    treatmentEn: "Remove old foliage during renovation, plant resistant strains, and use copper in early spring."
  },
  Strawberry___healthy: {
    plantNameAr: "فراولة",
    plantNameEn: "Strawberry",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy strawberry",
    symptomsAr: "أوراق خضراء ثلاثية زاهية ذات حواف مسننة منتظمة وممرات تيجان نظيفة مبهجة.",
    symptomsEn: "Symmetrical serrated leaflets, solid green, strong runner roots, and sweet red harvests.",
    treatmentAr: "الحرص على بقاء القش لحمايتها من رطوبة التربة المباشرة والأمراض الفطرية الأرضية.",
    treatmentEn: "Maintain a layer of clean straw mulch under berries to insulate them from direct wet soil."
  },
  Tomato___Bacterial_spot: {
    plantNameAr: "طماطم",
    plantNameEn: "Tomato",
    conditionAr: "التبقع البكتيري (Bacterial Spot)",
    conditionEn: "Bacterial Spot",
    symptomsAr: "بقع دائرية صغيرة محاطة بهالة صفراء على الأوراق، وبقع مرتفعة داكنة كالبرص على الطماطم.",
    symptomsEn: "Small chlorotic-haloed leaf spots, combined with scabby raised lesions on tomatoes.",
    treatmentAr: "رش خليط النحاس مع المانكوزيب، وإزالة الأوراق السفلية القريبة من رذاذ التربة عند الري.",
    treatmentEn: "Treat initially with protective copper bactericides; mulch bases to avoid soil splashing."
  },
  Tomato___Early_blight: {
    plantNameAr: "طماطم",
    plantNameEn: "Tomato",
    conditionAr: "اللفحة المبكرة (Early Blight)",
    conditionEn: "Early Blight",
    symptomsAr: "بقع سوداء ذات حلقات دائرية متطابقة مثل البصمة تبدأ بالأوراق السفلى وتؤدي لاصفرار المجموع الحركي.",
    symptomsEn: "Concentric target-board spots starting on oldest lower crop leaves, prompting yellowing.",
    treatmentAr: "التقليم الدوري للأغصان الميتة لضمان التهوئة، وتطبيق مبيدات تفحم النحاس الوقائية.",
    treatmentEn: "Prune lower branches to 12 inches off soil, maximize sun gaps, and utilize chlorothalonil."
  },
  Tomato___Late_blight: {
    plantNameAr: "طماطم",
    plantNameEn: "Tomato",
    conditionAr: "اللفحة المتأخرة (Late Blight)",
    conditionEn: "Late Blight",
    symptomsAr: "بقع رمادية مسودة زيتية رطبة سريعة التمدد والفتك، وتلف كامل متفحم مأساوي للثمار.",
    symptomsEn: "Large, greasy olive to dark gray patches on foliage drying up swiftly, rotting whole fruit.",
    treatmentAr: "مرض خطير جداً يتطلب عزل النبات وحرقه فوراً، والرش الفطري الوقائي بالنحاس أو الكلوروثالونيل.",
    treatmentEn: "Act instantly: discard infected tomatoes, don't compost them, and apply copper preemptively."
  },
  Tomato___Leaf_Mold: {
    plantNameAr: "طماطم",
    plantNameEn: "Tomato",
    conditionAr: "عفن الأوراق (Leaf Mold)",
    conditionEn: "Leaf Mold",
    symptomsAr: "بقع صفراء شاحبة على السطح العلوي للورقة يقابلها نمو مخملي رمادي/زيتوني على السطح السفلي.",
    symptomsEn: "Pale yellow leaf-top spots matching olive-green velvety mold blankets on undersides.",
    treatmentAr: "تقليل معدلات الرطوبة العالية داخل البيت البلاستيكي، وزيادة التهوية وتجنب الرش الورقي بالماء.",
    treatmentEn: "Accelerate greenhouse ventilation, minimize relative humidity levels, and apply organic sulfur."
  },
  Tomato___Septoria_leaf_spot: {
    plantNameAr: "طماطم",
    plantNameEn: "Tomato",
    conditionAr: "تبقع جاف سبتوريا (Septoria Leaf Spot)",
    conditionEn: "Septoria Leaf Spot",
    symptomsAr: "بقع دائرية صغيرة عديدة بحواف داكنة ومركز رمادي منقط باللون الأسود الدقيق.",
    symptomsEn: "Numerous tiny circular spots with dark brown margins and small black speck centers.",
    treatmentAr: "المكافحة بمبيدات مانكوزيب، وإزالة الأعشاب البرية الضارة المحتملة للمرض.",
    treatmentEn: "Adopt strict weed control to prevent vector nesting, and apply copper or mancozeb sprays."
  },
  "Tomato___Spider_mites Two-spotted_spider_mite": {
    plantNameAr: "طماطم",
    plantNameEn: "Tomato",
    conditionAr: "العنكبوت الأحمر ذو البقعتين (Spider Mites)",
    conditionEn: "Spider Mites Infestation",
    symptomsAr: "تنقيط أصفر دقيق مبعثر على الأوراق العليا، مع وجود نسيج حريري عنكبوتي خفيف جداً يغطي القمم النامية.",
    symptomsEn: "Tiny yellowish speckling on foliage accompanied by fine webbing on branch tips.",
    treatmentAr: "غسل النبات بتيار مائي قوي لقطع النسيج، ورش الصابون البوتاسي الزراعي أو زيت النيم أو مبيدات حلم متخصصة.",
    treatmentEn: "Blast plants with sharp water spray, then apply potassium insecticidal soap or neem oil."
  },
  Tomato___Target_Spot: {
    plantNameAr: "طماطم",
    plantNameEn: "Tomato",
    conditionAr: "تبقع الهدف الدائري (Target Spot)",
    conditionEn: "Target Spot",
    symptomsAr: "بقع بنية تحوي حلقات غامقة متقاطعة تنتشر على الثمار وأعناق الأوراق مما يسبب تشقق الجلد والموت.",
    symptomsEn: "Deep brown spots featuring concentric banding on both leaves and rotting tomatoes.",
    treatmentAr: "تناوب زراعي دقيق، توفير المسافات البينية الكافية للتهوية والرش بالنحاس المخلبي.",
    treatmentEn: "Space out plantings, apply protectant fungicides, and practice flawless crop rotation."
  },
  Tomato___Tomato_Yellow_Leaf_Curl_Virus: {
    plantNameAr: "طماطم",
    plantNameEn: "Tomato",
    conditionAr: "فيروس تجعد واصفرار الأوراق (TYLCV)",
    conditionEn: "Tomato Yellow Leaf Curl Virus",
    symptomsAr: "تقزم حاد بالنبات، التفاف الأوراق للأعلى والداخل على شكل فنجان مع اصفرار هوامشها وسقوط براعم الزهور.",
    symptomsEn: "Severe stunting, striking upward leaf cupping with pale margins, and complete blossom drop.",
    treatmentAr: "مرض فيروسي تنقله ذبابة التبغ البيضاء (Whitefly)؛ المكافحة بمصائد صفراء لاصقة ورش المبيدات الحشرية كالأميداكلوبريد.",
    treatmentEn: "Viral; control Whiteflies using sticky yellow adhesive cards and apply systemic imidacloprid."
  },
  Tomato___Tomato_mosaic_virus: {
    plantNameAr: "طماطم",
    plantNameEn: "Tomato",
    conditionAr: "فيروس موزايك الطماطم (ToMV)",
    conditionEn: "Tomato Mosaic Virus",
    symptomsAr: "تداخل لوني أخضر/أصفر مبرقش (فسيفسائي) على الأوراق، مع تشوه الأوراق كلسان الكلب.",
    symptomsEn: "Striking light and dark green mosaic patterns, blistering, and narrow fern-like leaves.",
    treatmentAr: "إزالة النباتات المصابة فوراً وحرقها، وتعقيم ملابس وأدوات التقليم بالكحول أو الحليب الخالي من الدسم.",
    treatmentEn: "Surgically discard hosts; sanitize hands and pruning shears with dilute farm milk or bleach."
  },
  Tomato___healthy: {
    plantNameAr: "طماطم",
    plantNameEn: "Tomato",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy tomato foliage",
    symptomsAr: "نمو مورق كجذور قوية، أوراق ريشية خضراء داكنة سليمة تماماً وتفتح جيد للزهور الصفراء.",
    symptomsEn: "Robust multi-branched structure, deep green serrated leaves with zero spots or webbing.",
    treatmentAr: "أضف أسمدة البوتاسيوم بانتظام لدعم تزهير قوي ومستمر.",
    treatmentEn: "Feed rich organic compost, water deeply at the soil level, and watch for beautiful yellow blossoms."
  },
  Wheat___Leaf_rust: {
    plantNameAr: "قمح",
    plantNameEn: "Wheat",
    conditionAr: "صدأ الأوراق (Leaf Rust)",
    conditionEn: "Leaf Rust",
    symptomsAr: "بثرات دائرية صغيرة لونها برتقالي مائل للبني تنتشر على أسطح الأوراق وتسبب اصفرارها ونقص التمثيل الضوئي.",
    symptomsEn: "Small, round yellowish-orange pustules scattered on leaf surfaces, reducing active photosynthesis.",
    treatmentAr: "زراعة أصناف مقاومة للصدأ، وتطبيق مبيدات فطرية من فئة التريازول عند بداية تسرب الإصابة.",
    treatmentEn: "Plant rust-resistant cultivars, and treat high-yield plots early with triazole fungicides."
  },
  Wheat___Stem_rust: {
    plantNameAr: "قمح",
    plantNameEn: "Wheat",
    conditionAr: "صدأ الساق الأسود (Stem Rust)",
    conditionEn: "Stem Rust",
    symptomsAr: "بثرات طولية داكنة تميل للون البني المسود تظهر على الساق والأوراق متسببة في كسر الساق وتلف المحصول.",
    symptomsEn: "Elongated, dark reddish-brown to black pustules on stems and leaf sheaths causing lodging.",
    treatmentAr: "التخلص من العوائل البرية، الرش المبكر بالمبيدات الجهازية الفعالة وتجنب المبالغة بالتسميد النيتروجيني.",
    treatmentEn: "Eradicate alternative barberry hosts, use systemic fungicides, and avoid excess nitrogen fertilizer."
  },
  Wheat___Stripe_rust: {
    plantNameAr: "قمح",
    plantNameEn: "Wheat",
    conditionAr: "الصدأ المخطط / الأصفر (Stripe Rust)",
    conditionEn: "Stripe Yellow Rust",
    symptomsAr: "بثرات صفراء زاهية تترتب في خطوط طولية متوازية ممتدة على طول عروق ورقة القمح.",
    symptomsEn: "Bright yellow pustules forming distinctive parallel stripes along leaf veins and mature heads.",
    treatmentAr: "استخدام الشتلات المعالجة وقائياً بالمطهرات الفطرية، والتدخل بالمبيدات الفطرية الكيماوية المناسبة.",
    treatmentEn: "Incorporate seed-applied fungicides, and monitor fields to apply timely chemical sprays."
  },
  Wheat___Powdery_mildew: {
    plantNameAr: "قمح",
    plantNameEn: "Wheat",
    conditionAr: "البياض الدقيقي بالقمح (Powdery Mildew)",
    conditionEn: "Powdery Mildew",
    symptomsAr: "طبقة رمادية أو بيضاء دقيقية ناعمة تغطي أسطح أوراق وسيقان نباتات القمح.",
    symptomsEn: "White to light grey powdery patches appearing on leaves and lower stems, leading to necrosis.",
    treatmentAr: "الحرص على عدم تكثيف الزراعة لضمان تخلل الشمس والتهوئة، والرش بمركبات الكبريت أو الكربندازيم.",
    treatmentEn: "Reduce planting density to ensure proper canopy aeration, and spray benzimidazole or sulfur."
  },
  Wheat___Septoria: {
    plantNameAr: "قمح",
    plantNameEn: "Wheat",
    conditionAr: "تبقع الأوراق السبتوري (Septoria Blotch)",
    conditionEn: "Septoria Tritici Blotch",
    symptomsAr: "بقع كشكل عدسي بلون بني مائل للرمادي تحوي نقاطاً سوداء دقيقة للغاية تنتشر بالرطوبة الدائمة.",
    symptomsEn: "Lens-shaped grayish-brown lesions studded with tiny black fruiting bodies (pycnidia).",
    treatmentAr: "دورة زراعية للتخلص من بقايا المحاصيل، وتطبيق مبيدات فطرية وقائية جافة.",
    treatmentEn: "Incorporate crop rotation to decompose residues, and apply protective strobilurin fungicides."
  },
  Wheat___Fusarium: {
    plantNameAr: "قمح",
    plantNameEn: "Wheat",
    conditionAr: "لفحة السنابل الفيوزاريومية (Fusarium Head Blight)",
    conditionEn: "Fusarium Head Blight",
    symptomsAr: "موت واصفرار بعض السنابل جزئياً أو كلياً قبل موعد نضجها، مع ظهور فطر وردي ناعم عليها.",
    symptomsEn: "Premature bleaching of individual spikelets or entire heads, producing a pinkish fungal dust.",
    treatmentAr: "دورة زراعية مع محاصيل غير نجيلية، زراعة بذور خالية من فطر الفيوزاريوم والرش عند التزهير.",
    treatmentEn: "Rotate with non-host broadleaf crops, plant clean seed stock, and spray systemic triazoles at flowering."
  },
  Wheat___healthy: {
    plantNameAr: "قمح",
    plantNameEn: "Wheat",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy Wheat",
    symptomsAr: "سيقان قائمة خضراء قوية، أوراق حرة خالية من البثرات الصفراء أو البقع النخرية وسنابل ممتلئة.",
    symptomsEn: "Erect bright green stalks, leaves free of any colored rust pustules, and well-filled green grain spikes.",
    treatmentAr: "استمر في بروتوكول التسميد المعتدل وضبط نسب مياه الري وتصفية التربة بانتظام الحقول.",
    treatmentEn: "Maintain robust micro-nutrition feeds, control field humidity, and implement weed clearance."
  },
  Rice___Blast: {
    plantNameAr: "أرز",
    plantNameEn: "Rice",
    conditionAr: "لفحة الأرز الفطرية (Rice Blast)",
    conditionEn: "Rice Blast",
    symptomsAr: "بقع بيضاوية مغزلية الشكل تشبه العين ذات حواف بنية ومراكز رمادية على نصال الأوراق وسيقان السنابل.",
    symptomsEn: "Spindle-shaped elliptical leaf spots with grey centers and dark reddish-brown borders (eye spots).",
    treatmentAr: "تقليل استخدام النيتروجين الزائد، الري المستمر للغمر وضمان عدم جفاف التربة، ورش الترايسيكلازول.",
    treatmentEn: "Manage moderate nitrogen inputs, avoid soil drying out, and apply tricyclazole fungicide."
  },
  Rice___Bacterial_blight: {
    plantNameAr: "أرز",
    plantNameEn: "Rice",
    conditionAr: "اللفحة البكتيرية (Bacterial Blight)",
    conditionEn: "Bacterial Leaf Blight",
    symptomsAr: "خطوط مائية ممتدة من قمة الورقة نحو القاعدة تتحول سريعاً للون الأصفر الباهت ثم الأبيض العظمي الجاف.",
    symptomsEn: "Water-soaked streaks starting at leaf tips and margins, progressing to light yellow streaks and wilting.",
    treatmentAr: "زراعة أصناف مقاومة، وتجنب ري الشتلات بمياه الفيضانات الجارفة ورش مركبات النحاس.",
    treatmentEn: "Deploy resistant crop seedlines, avoid deep seedling immersion in standing pools, and utilize copper."
  },
  Rice___Brown_spot: {
    plantNameAr: "أرز",
    plantNameEn: "Rice",
    conditionAr: "التبقع البني (Brown Spot)",
    conditionEn: "Brown Spot",
    symptomsAr: "بقع دائرية أو بيضاوية صفراء داكنة إلى بنية تتوزع على كامل أسطح الأوراق مسببة ذبول المحصول.",
    symptomsEn: "Symmetrical dark brown circular oval spots on leaves, often indicating potassium deficiency.",
    treatmentAr: "تحسين خصوبة التربة وتوفير البوتاسيوم بانتظام، واستخدام تقانة معالجة البذور قبل الزراعة.",
    treatmentEn: "Ameliorate soil nutritional stress by balancing potassium levels, and utilize seed dressing treatments."
  },
  Rice___Sheath_blight: {
    plantNameAr: "أرز",
    plantNameEn: "Rice",
    conditionAr: "لفحة الغمد (Sheath Blight)",
    conditionEn: "Sheath Blight",
    symptomsAr: "بقع رمادية بيضاء زيتية ذات هوامش داكنة تظهر على الأغلفة القريبة من مستوى ماء الغمر.",
    symptomsEn: "Oval greenish-gray water-soaked lesions with dark brown borders on leaf sheaths near water line.",
    treatmentAr: "تقليل كثافة زراعة النباتات للسماح بالتهوئة الجيدة، وتطبيق المكافحة بمبيد الهكسكونازول.",
    treatmentEn: "Reduce planting crowd density to keep base dry, and apply hexaconazole or validamycin systematically."
  },
  Rice___healthy: {
    plantNameAr: "أرز",
    plantNameEn: "Rice",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy Rice",
    symptomsAr: "أوراق قائمة خضراء ناصيفة، سيقان ممتلئة خالية من لفحات الأوراق ونظام جذري أبيض وقوي.",
    symptomsEn: "Deep green erect foliage with sturdy culms, smooth leaf sheaths, and healthy panicle initiation.",
    treatmentAr: "المحافظة على غمر مائي نظيف متوازن لمنع نمو الفطريات والحشرات.",
    treatmentEn: "Maintain dynamic clean field flooding levels and run nitrogen treatments symmetrically."
  },
  Barley___Net_blotch: {
    plantNameAr: "شعير",
    plantNameEn: "Barley",
    conditionAr: "التبقع الشبكي (Net Blotch)",
    conditionEn: "Net Blotch",
    symptomsAr: "بقع بنية طولية وعرضية تتقاطع لترسم تصميماً شبيهاً بالشبكة أو الستارة في عروق الأوراق.",
    symptomsEn: "Dark brown streaks with intersecting narrow lines that outline a net-like foliage pattern.",
    treatmentAr: "معاملة البذور بالمطهرات الفطرية، ودورة زراعية تتجنب زراعة الشعير خلف الشعير لسنوات متتالية.",
    treatmentEn: "Perform seed cleaning, and rotate fields to decompose trash from preceding cereal crops."
  },
  Barley___Leaf_rust: {
    plantNameAr: "شعير",
    plantNameEn: "Barley",
    conditionAr: "صدأ أوراق الشعير (Leaf Rust)",
    conditionEn: "Barley Leaf Rust",
    symptomsAr: "بثرات برتقالية ناصعة شديدة الصغر دائرية تتركز على أنصال أوراق الشعير.",
    symptomsEn: "Very small, circular lemon-yellow to orange pustules dusting the upper barley leaves.",
    treatmentAr: "زراعة بذور خالية من الإصابة ومقاومة للصدأ، واستخدام الرش بمبيد تيبوكونازول.",
    treatmentEn: "Select highly resistant barley varieties, and treat outbreaks using tebuconazole compounds."
  },
  Barley___Powdery_mildew: {
    plantNameAr: "شعير",
    plantNameEn: "Barley",
    conditionAr: "البياض الدقيقي بالشعير (Powdery Mildew)",
    conditionEn: "Powdery Mildew",
    symptomsAr: "نمو أبيض ناصع رقيق كالدقيق الناعم يغطي أسطح أوراق الشعير مسبباً بهتانها.",
    symptomsEn: "Superficial fluffy white to light beige fungal spots on leaves, leading to chlorosis.",
    treatmentAr: "تحسين نفاذية ضوء الشمس للحقل وضبط مستويات السماد الأزوتي لتقليل الرطوبة.",
    treatmentEn: "Increase row spaces to permit solar drying and manage nitrogen inputs to limit lush foliage."
  },
  Barley___healthy: {
    plantNameAr: "شعير",
    plantNameEn: "Barley",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy Barley",
    symptomsAr: "أوراق خضراء صلبة ونظيفة خالية من الشبكات أو البياض الدقيقي، نمو متجانس في الحقل.",
    symptomsEn: "Erect clean green foliage, clear nodes, and active healthy root development through grain filling.",
    treatmentAr: "استمر في توفير العناصر الصغرى والري المتزن حسب فترات النمو وتصلب الحبوب.",
    treatmentEn: "Apply minor micronutrient sprays and regulate irrigation to protect the crop yield."
  },
  Cucumber___Downy_mildew: {
    plantNameAr: "خيار",
    plantNameEn: "Cucumber",
    conditionAr: "البياض الزغبي (Downy Mildew)",
    conditionEn: "Downy Mildew",
    symptomsAr: "بقع صفراء زاوية منتظمة محاطة بعروق الورقة على المجموع العلوي، ونمو رمادي خفيف تحت الورقة.",
    symptomsEn: "Angular chlorotic spots bounded by leaf veins on top, matching purple-grey mold beneath.",
    treatmentAr: "تجنب الري العلوي، تشجيع زراعة الهجن المقاومة، والرش الوقائي بمادة الميتالاكسيل.",
    treatmentEn: "Eliminate overhead sprinkler watering, pick resilient hybrids, and spray metalaxyl preemptively."
  },
  Cucumber___Powdery_mildew: {
    plantNameAr: "خيار",
    plantNameEn: "Cucumber",
    conditionAr: "البياض الدقيقي بالخيار (Powdery Mildew)",
    conditionEn: "Powdery Mildew",
    symptomsAr: "ظهور دوائر دائرية بيضاء قطنية على الأوراق تبدو كبودرة تجميل ناعمة تسبب هشاشة وجفاف الورقة.",
    symptomsEn: "Lush round white talcum-powder spots on upper leaves, making the vine look frosted.",
    treatmentAr: "الرش الدوري لزيت النيم، بيكربونات البوتاسيوم، أو مركبات النحاس والتهوئة الدائمة للبيوت المحمية.",
    treatmentEn: "Routine neem oil sweeps, apply potassium bicarbonate, and provide dry drafty greenhouses."
  },
  Cucumber___Anthracnose: {
    plantNameAr: "خيار",
    plantNameEn: "Cucumber",
    conditionAr: "الأنثراكنوز (Anthracnose)",
    conditionEn: "Anthracnose",
    symptomsAr: "بقع مائية دائرية تتحول للون البني ثم تجف وتسقط تاركة ثقوباً مستديرة مشوهة على الأوراق.",
    symptomsEn: "Water-soaked lesions drying out and shattering to leave 'shot holes' in cucumber leaves.",
    treatmentAr: "التخلص من بقايا النباتات وحرثها، الرش بمبيد كلوروثالونيل وتجنب لمس النباتات وهي مبللة.",
    treatmentEn: "Bury plant trash, apply chlorothalonil, and avoid farm hand interaction when foliage is wet."
  },
  Cucumber___Mosaic_virus: {
    plantNameAr: "خيار",
    plantNameEn: "Cucumber",
    conditionAr: "فيروس موزايك الخيار (CMV)",
    conditionEn: "Cucumber Mosaic Virus",
    symptomsAr: "تبقر لوني أخضر باهت ومصفر غير منتظم (تفسيفس) مع تجعد والتواء حواف الأوراق وتثبط حاد لمعدل النمو.",
    symptomsEn: "Yellow and green mosaic patterns, downward leaf curling, plant stunting, and bumpy bitter fruit.",
    treatmentAr: "مكافحة حشرة المن (Aphids) الناقلة بالصابون الحشري والمبيدات الجهازية واقتلاع النباتات الفيروسية فوراً.",
    treatmentEn: "Deploy insecticidal soaps against aphid vectors, use silver mulch, and instantly burn infected hosts."
  },
  Cucumber___healthy: {
    plantNameAr: "خيار",
    plantNameEn: "Cucumber",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy Cucumber",
    symptomsAr: "أوراق كفية كبيرة خضراء زاهية منتفخة، نمو حيوي للبراعم والسيقان المتسلقة وثمار نظيفة.",
    symptomsEn: "Large crisp green leaves with thick robust climbing tendrils, promoting continuous clean fruit sets.",
    treatmentAr: "الترطيب والتسميد العضوي المنتظم دون المبالغة لضمان ثمار مقرمشة خالية من المرارة.",
    treatmentEn: "Consistent drip irrigation and balanced compost application to cultivate sweet, crisp cucumbers."
  },
  Watermelon___Fusarium_wilt: {
    plantNameAr: "بطيخ",
    plantNameEn: "Watermelon",
    conditionAr: "الذبول الفيوزاريوم (Fusarium Wilt)",
    conditionEn: "Fusarium Wilt",
    symptomsAr: "ذبول مفاجئ غير مستجيب للري في فروع جانبية محدودة مع تحول لون الأوعية الداخلية لسيقان البطيخ للبني.",
    symptomsEn: "Sudden daytime wilting of vine runners, coupled with dark brown discoloration inside vascular stem tissues.",
    treatmentAr: "دورة زراعية مدتها 5-7 سنوات، استخدام بذور سليمة ومطعمة على أصول مقاومة وجير التربة لرفع القلوية.",
    treatmentEn: "Adopt a 6-year crop rotation, plant grafted watermelon cultivars, and raise soil pH to 7.0."
  },
  Watermelon___Anthracnose: {
    plantNameAr: "بطيخ",
    plantNameEn: "Watermelon",
    conditionAr: "أنثراكنوز البطيخ (Anthracnose)",
    conditionEn: "Anthracnose",
    symptomsAr: "بقع بنية مسودة على الأوراق مسببة تكسرها السريع، وبقع دائرية غائرة لزجة على القشرة الخارجية للبطيخ.",
    symptomsEn: "Black leaf spots, combined with sunken circular dark wounds on watermelon rinds.",
    treatmentAr: "تغيير مصدر المياه للري بالتنقيط، وتجفيف ورش المنطقة بمبيدات المانكوزيب لتقليل الانتشار.",
    treatmentEn: "Use strictly drip irrigation, keep canopy dry, and apply preventative mancozeb sprays."
  },
  Watermelon___Downy_mildew: {
    plantNameAr: "بطيخ",
    plantNameEn: "Watermelon",
    conditionAr: "البياض الزغبي بالبطيخ (Downy Mildew)",
    conditionEn: "Downy Mildew",
    symptomsAr: "تبقعات صفراء صغيرة دائرية أو مضلعة تصيب الأوراق والسيقان وتؤدي لجفاف كرتوني للورقة وموتها.",
    symptomsEn: "Irregular yellow chlorotic patches on foliage that curl upward and dry to coal-gray crisp sheets.",
    treatmentAr: "تجنب الرطوبة العالية وتأمين مسافات تباعد كافية بين الحقول، والرش بنترات النحاس المعدنية.",
    treatmentEn: "Ensure wide plant spacing for fast vine drying, and spray copper hydroxide at first warning."
  },
  Watermelon___healthy: {
    plantNameAr: "بطيخ",
    plantNameEn: "Watermelon",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy Watermelon",
    symptomsAr: "أوراق خضراء مقسمة متفرعة جيدة الانتشار، وسيقان زاحفة قوية تحمل ثمار بطيخ سليمة ولامعة.",
    symptomsEn: "Vigorous branching lobed green leaves, runners with healthy tendrils, and smooth expanding melons.",
    treatmentAr: "الانتظام في الري مع توفير البوتاسيوم بكثرة لزيادة المحتوى السكري وتعديل الري تدريجياً لعدم التشقق.",
    treatmentEn: "Regulate water during fruit expansion, supply potash, and reduce water close to maturation."
  },
  Coffee___Rust: {
    plantNameAr: "بن / قهوة",
    plantNameEn: "Coffee",
    conditionAr: "صدأ أوراق البن (Coffee Rust)",
    conditionEn: "Coffee Leaf Rust",
    symptomsAr: "بقع مسحوقية برتقالية باهتة على الجانب السفلي لأوراق البن تسبب انهياره وسقوط الأوراق الكلي.",
    symptomsEn: "Powdery orange spots on leaf undersides, matching yellow discoloration above, inducing extreme defoliation.",
    treatmentAr: "الرش الوقائي لمبيدات هيدروكسيد النحاس بانتظام، زيادة التهوية وتقليم الظلال الكثيفة للحقل.",
    treatmentEn: "Implement strategic copper sprays, increase planting ventilation, and prune tall shade trees."
  },
  Coffee___Cercospora: {
    plantNameAr: "بن / قهوة",
    plantNameEn: "Coffee",
    conditionAr: "تبقع سيركوسبورا (Cercospora Spot)",
    conditionEn: "Cercospora Leaf Spot",
    symptomsAr: "بقع لونها بني داكن ومراكز رمادية فاتحة تشبه 'عين السمكة' مع هالة هيدروجينية صفراء حول البقعة.",
    symptomsEn: "Distinct brown circular spots with grey-white ash centers resembling 'fish-eyes' and light yellow halos.",
    treatmentAr: "تحسين التسميد العام خصوصاً النيتروجين، والتظليل المناسب للنباتات الفتية لمقاومة الإجهاد البيئي.",
    treatmentEn: "Elevate nutritional status (nitrogen), keep young trees under moderate shade, and apply fungicides."
  },
  Coffee___healthy: {
    plantNameAr: "بن / قهوة",
    plantNameEn: "Coffee",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy Coffee Cane",
    symptomsAr: "أوراق بيضاوية خضراء داكنة لامعة ذات حواف متموجة وسيقان تحمل حبوب بن نامية حمراء نظيفة.",
    symptomsEn: "Glossy deep-green leaves with perfect wavy edges, showing healthy ripening cherry clusters.",
    treatmentAr: "الاستمرار في روتين الري المعتدل وتسميد المغنيسيوم والفسفور لدعم المحصول.",
    treatmentEn: "Provide balanced phosphorus-magnesium supplementation and prune unproductive lateral branches."
  },
  Banana___Panama_disease: {
    plantNameAr: "موز",
    plantNameEn: "Banana",
    conditionAr: "مرض بنما / ذبول وعائي (Panama Disease)",
    conditionEn: "Panama Disease (Fusarium Wilt)",
    symptomsAr: "اصفرار هوامش الأوراق القديمة وتكسرها الفجائي عند عنق الورقة لتتدلى كالمظلة حول ساق الموز.",
    symptomsEn: "Yellowing starting at margins of older banana leaves, bending sharply at petiole bases to form a skirt.",
    treatmentAr: "مرض مستوطن بالتربة؛ لا يوجد علاج كيميائي فعال ويجب استخدام أشتال معقمة والتطهير المستمر للأدوات.",
    treatmentEn: "Soil-borne pathogen: quarantine infested plots, avoid water runoff pathways, and plant resistant TC pups."
  },
  Banana___Black_sigatoka: {
    plantNameAr: "موز",
    plantNameEn: "Banana",
    conditionAr: "السيجاتوكا السوداء (Black Sigatoka)",
    conditionEn: "Black Sigatoka (Leaf Streak)",
    symptomsAr: "بقع وخطوط صغيرة بنية محمرة تتوسع وتتحول للأسود الميت دائرية تحرق نصل الأوراق تماماً.",
    symptomsEn: "Small reddish-brown streaks parallel to leaf veins, expanding into black necrotic blocks.",
    treatmentAr: "إزالة وحرق الأوراق المصابة فوراً بقوة، الري بالتنقيط الأرضي، والرش الدوري بمبيدات فطرية جهازية.",
    treatmentEn: "Regularly de-leaf infected foliage, shift to drip irrigation, and alternate systemic protective chemicals."
  },
  Banana___healthy: {
    plantNameAr: "موز",
    plantNameEn: "Banana",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy Banana Plant",
    symptomsAr: "أوراق ضخمة عريضة خضراء ناعمة ناصعة خالية من الاصفرار أو التكسر، ومجموعات ثمار متناسقة.",
    symptomsEn: "Massive, emerald-green wind-resistant smooth leaves, clear pseudostems, and heavy fruit hands.",
    treatmentAr: "توفير النيتروجين والبوتاسيوم بغزارة كافية لمتطلبات الموز العالية، مع الحفاظ على رطوبة مستمرة.",
    treatmentEn: "Feed massive compost or high potassium feeds, keep roots deeply mulched, and water uniformly."
  },
  Cotton___Verticillium_wilt: {
    plantNameAr: "قطن",
    plantNameEn: "Cotton",
    conditionAr: "الذبول الفيرتيسيليومي (Verticillium Wilt)",
    conditionEn: "Verticillium Wilt",
    symptomsAr: "بقع صفراء غير منتظمة بين العروق تشبه شكل رأس الحربة أو الصقر، تسبب تقزم القطن وذبوله المفاجئ.",
    symptomsEn: "Interveinal yellowing shaping into tiger-stripes or falcon contours, and internal stem vascular browning.",
    treatmentAr: "زراعة محاصيل بديلة لكسر الدائرة الحركية كالشعير، وتجنب مياه الري الباردة وتطبيق الحرث العميق.",
    treatmentEn: "Enact deep tillage, rotate with grass/cereal cover crops like wheat/barley, and avoid cold irrigation."
  },
  Cotton___Bacterial_blight: {
    plantNameAr: "قطن",
    plantNameEn: "Cotton",
    conditionAr: "اللفحة البكتيرية بالقطن (Bacterial Blight)",
    conditionEn: "Bacterial Blight",
    symptomsAr: "بقع مائية زاوية دائرية الشكل على الأوراق واللوز القطني تتحول للون البني وتفرز صمغاً جافاً مصفرّاً.",
    symptomsEn: "Angular water-soaked leaf spots bounded by tiny veins, leaf blackened spots, and boll rotting wet sores.",
    treatmentAr: "استعمال بذور نظيفة معقمة بالحمض، رش النحاس الوقائي، والتخلص التام من المخلفات المصابة.",
    treatmentEn: "Use acid-delinted disease-free seed batches, prune crop trash deeply, and perform copper sprays."
  },
  Cotton___Boll_rot: {
    plantNameAr: "قطن",
    plantNameEn: "Cotton",
    conditionAr: "عفن اللوز القطني الفطري (Boll Rot)",
    conditionEn: "Boll Rot",
    symptomsAr: "تغير لون السطوانة الخارجية (اللوزة) للقطن للبني أو الأسود يرافقه غشاء وبري فوشي أو زيتوني يعيق نضجها.",
    symptomsEn: "Discolored rotting soft brown to coal-black bolls covered in pinkish, white or olive mold fuzz.",
    treatmentAr: "تقليم الأوراق السفلية لزيادة تخلل الرياح لتقليل الرطوبة، ومكافحة حشرات لوز القطن الناقلة.",
    treatmentEn: "De-leaf lower zones to decrease wet vapor build, control chewing insect pests, and spray protectants."
  },
  Cotton___healthy: {
    plantNameAr: "قطن",
    plantNameEn: "Cotton",
    conditionAr: "سليم / صحي",
    conditionEn: "Healthy Cotton",
    symptomsAr: "أوراق خضراء نظيفة متوازنة، نمو قائم قوي وساق متناسقة واللوز ممتلئ بألياف قطن بيضاء نقية.",
    symptomsEn: "Deep green trilobed leaves, upright sturdy branching with flawless snowy-white fluff-filled bolls.",
    treatmentAr: "الحفاظ على توازن البوتاسيوم الكافي ومكافحة ديدان اللوز وحشرات التربس بانتظام.",
    treatmentEn: "Ensure balanced potassium nutrition, execute pest scouting scans, and manage soil moisture."
  }
};

// Raw Python backend code snippets provided by the user for displaying inside "Python Code (Kaggle)" Tab
export const PYTHON_SCRIPTS = {
  resnet50: `import tensorflow as tf
import numpy as np
from tensorflow.keras.preprocessing import image

# Path to the ResNet50-DenseNet classification model on Kaggle
MODEL_PATH = "/kaggle/input/models/mohamedabdalmgyd/resnet50-plant-disease-densenet/transformers/default/1"

model = tf.keras.models.load_model(
    f"{MODEL_PATH}/plant_disease_densenet_model.keras"
)

# Load crop leaf image
img = image.load_img(
    "/kaggle/input/datasets/mohamedabdalmgyd/plant-dataset/archive/Plant_leave_diseases_dataset/Apple___healthy/image (1).JPG",
    target_size=(224,224)
)

img_array = image.img_to_array(img)
img_array = np.expand_dims(img_array, axis=0)
img_array = img_array / 255.0  # Normalize

# Predict target class
pred = model.predict(img_array)
class_id = np.argmax(pred)
confidence = np.max(pred)

class_names = [
    "Apple___Apple_scab", "Apple___Black_rot", "Apple___Cedar_apple_rust", "Apple___healthy",
    "Blueberry___healthy", "Cherry_(including_sour)___Powdery_mildew", "Cherry_(including_sour)___healthy",
    "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot", "Corn_(maize)___Common_rust_", "Corn_(maize)___Northern_Leaf_Blight",
    "Corn_(maize)___healthy", "Grape___Black_rot", "Grape___Esca_(Black_Measles)", "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)",
    "Grape___healthy", "Orange___Haunglongbing_(Citrus_greening)", "Peach___Bacterial_spot", "Peach___healthy",
    "Pepper,_bell___Bacterial_spot", "Pepper,_bell___healthy", "Potato___Early_blight", "Potato___Late_blight",
    "Potato___healthy", "Raspberry___healthy", "Soybean___healthy", "Squash___Powdery_mildew", "Strawberry___Leaf_scorch",
    "Strawberry___healthy", "Tomato___Bacterial_spot", "Tomato___Early_blight", "Tomato___Late_blight",
    "Tomato___Leaf_Mold", "Tomato___Septoria_leaf_spot", "Tomato___Spider_mites Two-spotted_spider_mite",
    "Tomato___Target_Spot", "Tomato___Tomato_Yellow_Leaf_Curl_Virus", "Tomato___Tomato_mosaic_virus", "Tomato___healthy"
]

disease_name = class_names[class_id]
print("Disease Name:", disease_name)
print("Confidence:", confidence)`,

  blip2: `import torch
from PIL import Image
from transformers import Blip2Processor, Blip2ForConditionalGeneration
from peft import PeftModel

ADAPTER_PATH = "/kaggle/input/models/mahmoudbadrzidan/save-blip-model/tensorflow2/default/1/blip2_plant_disease_model"
MODEL_ID = "Salesforce/blip2-opt-2.7b"

# Load Salesforce base model in float16 for memory efficiency
base_model = Blip2ForConditionalGeneration.from_pretrained(
    MODEL_ID,
    torch_dtype=torch.float16,
    device_map="auto"
)

# Load PEFT adapter fine-tuned on plant disease parameters
model = PeftModel.from_pretrained(base_model, ADAPTER_PATH)
model.eval()

processor = Blip2Processor.from_pretrained(ADAPTER_PATH)

def predict_leaf(image_path):
    image = Image.open(image_path).convert("RGB")
    prompt = """Question: Identify the plant, its disease, explain symptoms, treatment and prevention.
Answer:"""

    inputs = processor(images=image, text=prompt, return_tensors="pt")
    inputs = {k: v.to(model.device) for k, v in inputs.items()}

    with torch.no_grad():
        output = model.generate(**inputs, max_new_tokens=250)

    text = processor.decode(output[0], skip_special_tokens=True)
    return text

result = predict_leaf("/kaggle/input/datasets/Apple___Apple_scab/image (1).JPG")
print(result)`,

  llava: `import torch
from PIL import Image
from transformers import AutoProcessor, LlavaForConditionalGeneration

model_path = "/kaggle/input/models/mohamedabdalmgyd/llava-5-7b-plant-leaf-diseases-detection/tensorflow2/default/1/LLaVA-5-7B-Plant-Leaf-Diseases-Detection"

# Load custom LLaVA-5-7B fine-tuned model
model = LlavaForConditionalGeneration.from_pretrained(
    model_path,
    torch_dtype=torch.float16,
    device_map="auto"
)

processor = AutoProcessor.from_pretrained(model_path)

# Correct LLaVA configuration configurations
processor.patch_size = getattr(model.config.vision_config, "patch_size", 14)
processor.num_additional_image_tokens = 1
processor.vision_feature_select_strategy = getattr(
    model.config,
    "vision_feature_select_strategy",
    "default"
)

image_path = "/kaggle/input/datasets/Apple___Black_rot/image (1).JPG"
image = Image.open(image_path).convert("RGB")

conversation = [
    {
        "role": "user",
        "content": [
            {"type": "text", "text": "What disease does this leaf have? Explain clearly."},
            {"type": "image"},
        ],
    },
]

prompt = processor.apply_chat_template(conversation, add_generation_prompt=True)
inputs = processor(images=image, text=prompt, return_tensors="pt").to("cuda", torch.float16)

output = model.generate(**inputs, max_new_tokens=200)
print(processor.decode(output[0], skip_special_tokens=True))`
};
