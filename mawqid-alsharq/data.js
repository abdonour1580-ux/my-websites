// ============================================================
// موقد الشرق — ملف البيانات
// وظيفته: كل أصناف المنيو في مكان واحد.
// عايز تغيّر سعر أو تضيف صنف؟ عدّل هنا بس، والصفحة هتتحدث لوحدها.
// كل صنف: id رقم مميز، name، desc وصف قصير، price بالريال السعودي،
// category لازم يكون من CATEGORIES، image رابط الصورة، popular للأكثر طلبًا.
// ============================================================

const RESTAURANT = {
  name: "موقد الشرق",
  slogan: "نكهة الشرق على موقدٍ واحد",
  // الرقم اللي بيستقبل الطلبات على واتساب. لو حطيت رقمك هتوصلك طلبات التجربة من الزوار.
  // الصيغة: كود الدولة من غير + ومن غير أصفار في الأول. مثال السعودية: 9665...
  whatsappNumber: "966500000000",
  currency: "ر.س"
};

// بيانات صاحب المعرض — بتظهر في شريط النموذج وقسم "عايز موقع زيه؟" والفوتر.
// سيب whatsapp فاضي ("") لو مش عايز تظهر أزرار التواصل.
const PORTFOLIO = {
  ownerName: "",                       // اسمك: بيظهر في الفوتر لو كتبته
  whatsapp: "",                        // رقمك بنفس صيغة الرقم اللي فوق، مثال: "9665xxxxxxxx"
  ctaMessage: "عايز منيو إلكتروني زي موقد الشرق"
};

// icon: اسم أيقونة من المكتبة اللي في index.html (utensils, flame, leaf, skewer, tagine, bowl, cupcake, cup).
// بتظهر على زر القسم، وكمان مكان الصورة لو الصورة فشلت تتحمل.
// "popular" قسم خاص: بيعرض الأصناف اللي فيها popular: true.
const CATEGORIES = [
  { id: "all",        label: "الكل",          icon: "utensils" },
  { id: "popular",    label: "الأكثر طلبًا",   icon: "flame" },
  { id: "appetizers", label: "مقبلات",        icon: "leaf" },
  { id: "grills",     label: "مشويات",        icon: "skewer" },
  { id: "tajines",    label: "طواجن",         icon: "tagine" },
  { id: "rice",       label: "أرز وخبز",      icon: "bowl" },
  { id: "desserts",   label: "حلويات شرقية",  icon: "cupcake" },
  { id: "drinks",     label: "مشروبات",       icon: "cup" }
];

// صور Unsplash تم التحقق منها (HTTP 200) + صور مطابقة للصنف من مصادر مجانية.
// تنبيه: الصور اللي من مواقع تانية (hummus, baklava, tea, kebabBlog) ممكن تتشال في أي وقت.
// الأفضل تنزّلها أو تبدلها بصور مجانية وتحطها في فولدر images/ وتكتب مسارها، مثال: "images/hummus.jpg".
// ولو أي صورة فشلت، الصفحة بتعرض أيقونة القسم مكانها بدل صورة مكسورة.
const IMG = {
  kebab:   "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
  ribs:    "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80",
  salad:   "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80",
  rice:    "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=80",
  plate:   "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=800&q=80",
  meat:    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80",
  dessert: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800&q=80",
  sweet:   "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800&q=80",
  soup:    "https://images.unsplash.com/photo-1547592180-85f173990554?w=800&q=80",
  hero:    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600&q=80",
  hummus:  "https://wacowsf.com/wp-content/uploads/2019/07/hummus.jpg",
  baklava: "https://gimmedelicious.com/wp-content/uploads/2024/03/Easy-Baklava-6.jpg",
  tea:     "https://images.deliveryhero.io/image/hungerstation/menuitem/image_url_ref/d0e657061e89d81198b088f4b38bc2a8.jpeg?width=1440&quality=75&webp=true",
  kebabBlog: "https://www.themediterraneandish.com/wp-content/uploads/2021/04/lamb-kabobs-recipe-8.jpg"
};

const MENU = [
  // --- مقبلات ---
  { id: 1, name: "حمص بالطحينة", desc: "حمص مهروس بطحينة وزيت زيتون وليمون، مع خبز التنور.", price: 18, category: "appetizers", image: IMG.hummus, popular: false },
  { id: 2, name: "فتوش شرقي", desc: "خضار طازة وخبز محمص ودبس رمان وسماق.", price: 22, category: "appetizers", image: IMG.salad, popular: false },
  { id: 3, name: "سمبوسة لحم", desc: "3 قطع مقرمشة بحشوة لحم وبصل وبهارات شرقية.", price: 16, category: "appetizers", image: IMG.plate, popular: false },

  // --- مشويات ---
  { id: 4, name: "كباب حلبي", desc: "كباب ضأن على الفحم مع طماطم مشوية وبصل وخبز.", price: 55, category: "grills", image: IMG.kebabBlog, popular: true },
  { id: 5, name: "شيش طاووق", desc: "مكعبات دجاج متبلة ومشوية على الفحم مع ثومية.", price: 48, category: "grills", image: IMG.kebab, popular: false },
  { id: 6, name: "ريش ضأن", desc: "ريش متبلة ومشوية، تقدم مع أرز بالزعفران.", price: 75, category: "grills", image: IMG.ribs, popular: true },
  { id: 7, name: "مشاوي مشكلة", desc: "تشكيلة كباب وشيش وكفتة تكفي فردين، مع خبز وسلطات.", price: 85, category: "grills", image: IMG.meat, popular: true },

  // --- طواجن ---
  { id: 8, name: "طاجن لحم بالبصل", desc: "لحم بطيء الطهي بالبصل المكرمل في طاجن فخار.", price: 60, category: "tajines", image: IMG.plate, popular: false },
  { id: 9, name: "طاجن دجاج بالخضار", desc: "دجاج وخضار موسمية بصلصة الطماطم والبهارات.", price: 45, category: "tajines", image: IMG.soup, popular: false },
  { id: 10, name: "طاجن بامية باللحم", desc: "بامية ولحم بصلصة الطماطم، تقدم مع أرز أبيض.", price: 40, category: "tajines", image: IMG.soup, popular: false },

  // --- أرز وخبز ---
  { id: 11, name: "مندي دجاج", desc: "دجاج مدخن على أرز بسمتي بالبهارات مع صلصة الدقوس.", price: 35, category: "rice", image: IMG.rice, popular: true },
  { id: 12, name: "كبسة لحم", desc: "لحم طري على أرز كبسة باللومي والبهارات.", price: 55, category: "rice", image: IMG.rice, popular: false },
  { id: 13, name: "خبز التنور", desc: "خبز طازج من التنور، يقدم ساخنًا مع كل طلب.", price: 5, category: "rice", image: IMG.plate, popular: false },

  // --- حلويات شرقية ---
  { id: 14, name: "بقلاوة بالفستق", desc: "طبقات رقيقة بالفستق الحلبي والقطر.", price: 25, category: "desserts", image: IMG.baklava, popular: true },
  { id: 15, name: "كنافة بالقشطة", desc: "كنافة طرية بالقشطة والقطر، تقدم ساخنة.", price: 28, category: "desserts", image: IMG.dessert, popular: false },

  // --- مشروبات ---
  { id: 16, name: "شاي بالنعناع", desc: "شاي مغربي بالنعناع الطازة، يقدم في كوب زجاجي.", price: 10, category: "drinks", image: IMG.tea, popular: false },
  { id: 17, name: "قهوة عربية", desc: "قهوة عربية بالهيل، تقدم مع تمر.", price: 15, category: "drinks", image: IMG.tea, popular: false },
  { id: 18, name: "ليمون بالنعناع", desc: "عصير ليمون طازج بالنعناع والثلج.", price: 15, category: "drinks", image: IMG.tea, popular: false }
];
