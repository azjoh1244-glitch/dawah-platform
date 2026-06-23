import { firestore } from "./firebase";
import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  deleteDoc, 
  query, 
  orderBy 
} from "firebase/firestore";

const DEFAULT_NEWS = [
  {
    id: "news-1",
    title: "تدشين حملة 'نور الهدى' لتوعية الجاليات بالدرعية",
    titleEn: "Launch of 'Noor Al-Huda' Community Awareness Campaign in Diriyah",
    desc: "أطلقت الجمعية حملتها الدعوية الكبرى للتعريف بقيم الإسلام وتوعية الجاليات بمختلف اللغات في محافظة الدرعية التاريخية.",
    descEn: "The association launched its grand dawah campaign to introduce the values of Islam and educate communities in various languages in historical Diriyah.",
    date: "2026-06-01",
    imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop"
  },
  {
    id: "news-2",
    title: "تكريم 45 مسلماً جديداً ضمن برامج رعاية المهتدين",
    titleEn: "Honoring 45 New Muslims in Convert Care Programs",
    desc: "أقامت الجمعية حفلاً لتكريم مجموعة من المهتدين الجدد الذين اجتازوا الدورات العلمية والشرعية الأساسية التي تنظمها الجمعية.",
    descEn: "The association held a ceremony to honor a group of new converts who completed basic scientific and Sharia courses organized by the association.",
    date: "2026-05-25",
    imageUrl: "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&auto=format&fit=crop"
  },
  {
    id: "news-3",
    title: "انطلاق فعاليات ملتقى الدرعية الرمضاني للجاليات",
    titleEn: "Start of the Diriyah Ramadan Forum for Communities",
    desc: "بدأت اللقاءات التثقيفية والأنشطة الاجتماعية الرمضانية للجاليات المختلفة والتي تتضمن كلمات دعوية يومية وإفطاراً رمضانياً جماعياً.",
    descEn: "Ramadan educational meetings and social activities for various communities have started, including daily dawah speeches and group Iftars.",
    date: "2026-05-18",
    imageUrl: "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=800&auto=format&fit=crop",
    type: "news"
  }
];

const DEFAULT_STATS = {
  items: [
    { id: "stat-1", value: 1540, color: "text-najdi-gold", title_ar: "مسلمون جدد", title_en: "New Muslims", title_ur: "نئے مسلمان", title_hi: "नए मुस्लिम", title_tl: "Mga Bagong Muslim", title_sw: "Waislamu Wapya", title_zh_CN: "新穆斯林", title_es: "Nuevos Musulmanes", title_fr: "Nouveaux Musulmans" },
    { id: "stat-2", value: 180, color: "text-primary-light", title_ar: "جولات دعوية", title_en: "Dawah Speeches", title_ur: "دعوتی خطابات", title_hi: "दावा भाषण", title_tl: "Mga Talumpati ng Dawah", title_sw: "Hotuba za Dawah", title_zh_CN: "宣教演讲", title_es: "Discursos de Dawah", title_fr: "Discours de Dawah" },
    { id: "stat-3", value: 15000, color: "text-najdi-gold", title_ar: "كتب موزعة", title_en: "Books Distributed", title_ur: "تقسیم شدہ کتابیں", title_hi: "वितरित पुस्तकें", title_tl: "Mga Aklat na Naipamahagi", title_sw: "Vitabu Vilivyosambazwa", title_zh_CN: "分发的书籍", title_es: "Libros Distribuidos", title_fr: "Livres Distribués" },
    { id: "stat-4", value: 1200000, color: "text-primary-light", title_ar: "مستفيدون", title_en: "Beneficiaries", title_ur: "مستفیدین", title_hi: "लाभार्थी", title_tl: "Mga Benepisyaryo", title_sw: "Wanufaika", title_zh_CN: "受益人", title_es: "Beneficiarios", title_fr: "Bénéficiaires" }
  ]
};

const DEFAULT_BOARD = [
  {
    id: "board-1",
    name: "سمو الأمير أحمد بن بندر السديري",
    nameEn: "HRH Prince Ahmed bin Bandar Al-Sudairi",
    role: "رئيس مجلس الإدارة",
    roleEn: "Chairman of the Board",
    type: "board",
    imageUrl: ""
  },
  {
    id: "board-2",
    name: "أ. سعد بن محمد السليمان",
    nameEn: "Mr. Saad bin Muhammad Al-Sulaiman",
    role: "نائب رئيس مجلس الإدارة",
    roleEn: "Vice Chairman of the Board",
    type: "board",
    imageUrl: ""
  },
  {
    id: "board-3",
    name: "د. عبد العزيز بن فهد العنقري",
    nameEn: "Dr. Abdulaziz bin Fahad Al-Anqari",
    role: "عضو مجلس إدارة",
    roleEn: "Board Member",
    type: "board",
    imageUrl: ""
  },
  {
    id: "board-4",
    name: "أ. عمر بن حزام بن قرمله",
    nameEn: "Mr. Omar bin Hizam bin Qurmalah",
    role: "عضو مجلس إدارة",
    roleEn: "Board Member",
    type: "board",
    imageUrl: ""
  },
  {
    id: "board-5",
    name: "أ. ماجد بن سعد الحمود",
    nameEn: "Mr. Majed bin Saad Al-Hammoud",
    role: "عضو مجلس إدارة",
    roleEn: "Board Member",
    type: "board",
    imageUrl: ""
  },
  {
    id: "assembly-1",
    name: "سمو الأمير أحمد بندر أحمد السديري",
    nameEn: "HRH Prince Ahmed Bandar Ahmed Al-Sudairi",
    role: "عضو الجمعية العمومية",
    roleEn: "General Assembly Member",
    type: "assembly",
    imageUrl: ""
  },
  {
    id: "assembly-2",
    name: "أ. عبد الله محمد عبد الرحمن السهلي",
    nameEn: "Mr. Abdullah Muhammad Al-Sahli",
    role: "عضو الجمعية العمومية",
    roleEn: "General Assembly Member",
    type: "assembly",
    imageUrl: ""
  },
  {
    id: "assembly-3",
    name: "د. عبد العزيز فهد حمد العنقري",
    nameEn: "Dr. Abdulaziz Fahad Al-Anqari",
    role: "عضو الجمعية العمومية",
    roleEn: "General Assembly Member",
    type: "assembly",
    imageUrl: ""
  },
  {
    id: "assembly-4",
    name: "أ. سعد محمد ناصر السليمان",
    nameEn: "Mr. Saad Muhammad Al-Sulaiman",
    role: "عضو الجمعية العمومية",
    roleEn: "General Assembly Member",
    type: "assembly",
    imageUrl: ""
  },
  {
    id: "assembly-5",
    name: "أ. ماجد سعد محمد الحمود",
    nameEn: "Mr. Majed Saad Al-Hammoud",
    role: "عضو الجمعية العمومية",
    roleEn: "General Assembly Member",
    type: "assembly",
    imageUrl: ""
  },
  {
    id: "assembly-6",
    name: "أ. عمر حزام محمد قرمله",
    nameEn: "Mr. Omar Hizam Qurmalah",
    role: "عضو الجمعية العمومية",
    roleEn: "General Assembly Member",
    type: "assembly",
    imageUrl: ""
  },
  {
    id: "assembly-7",
    name: "م. علي ناصر علي عماري",
    nameEn: "Eng. Ali Nasser Ammari",
    role: "عضو الجمعية العمومية",
    roleEn: "General Assembly Member",
    type: "assembly",
    imageUrl: ""
  },
  {
    id: "assembly-8",
    name: "أ. عبدالله محمد ناصر القحطاني",
    nameEn: "Mr. Abdullah Muhammad Al-Qahtani",
    role: "عضو الجمعية العمومية",
    roleEn: "General Assembly Member",
    type: "assembly",
    imageUrl: ""
  },
  {
    id: "assembly-9",
    name: "أ. فهد غانم محمد المجدد",
    nameEn: "Mr. Fahad Ghanem Al-Mujaddid",
    role: "عضو الجمعية العمومية",
    roleEn: "General Assembly Member",
    type: "assembly",
    imageUrl: ""
  },
  {
    id: "assembly-10",
    name: "أ. عبدالله إبراهيم محمد الخلف",
    nameEn: "Mr. Abdullah Ibrahim Al-Khalaf",
    role: "عضو الجمعية العمومية",
    roleEn: "General Assembly Member",
    type: "assembly",
    imageUrl: ""
  },
  {
    id: "assembly-11",
    name: "أ. فهد محمد ناصر القحطاني",
    nameEn: "Mr. Fahad Muhammad Al-Qahtani",
    role: "عضو الجمعية العمومية",
    roleEn: "General Assembly Member",
    type: "assembly",
    imageUrl: ""
  },
  {
    id: "assembly-12",
    name: "د. عبد الرحمن حسين محمد الفيفي",
    nameEn: "Dr. Abdulrahman Hussein Al-Fifi",
    role: "عضو الجمعية العمومية",
    roleEn: "General Assembly Member",
    type: "assembly",
    imageUrl: ""
  }
];

const DEFAULT_DOCUMENTS = [
  {
    id: "doc-1",
    title: "القوائم المالية المدققة للعام المالي 2025",
    titleEn: "Audited Financial Statements for Fiscal Year 2025",
    category: "financial",
    date: "2026-03-15",
    size: "2.4 MB",
    fileUrl: "https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/transparency-docs/documents/1781706513174_test-doc.pdf"
  },
  {
    id: "doc-2",
    title: "تقرير الحوكمة والامتثال السنوي 2025",
    titleEn: "Annual Governance & Compliance Report 2025",
    category: "governance",
    date: "2026-04-02",
    size: "1.8 MB",
    fileUrl: "https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/transparency-docs/documents/1781706513174_test-doc.pdf"
  },
  {
    id: "doc-3",
    title: "سياسة لائحة تنظيم العمل الداخلية للجمعية",
    titleEn: "Association Internal Labor Regulations Policy",
    category: "governance",
    date: "2025-10-10",
    size: "950 KB",
    fileUrl: "https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/transparency-docs/documents/1781706513174_test-doc.pdf"
  },
  {
    id: "doc-4",
    title: "اللائحة الأساسية لجمعية الدعوة بالدرعية",
    titleEn: "Basic Bylaws of the Diriyah Dawah Association",
    category: "regulations",
    date: "2024-12-05",
    size: "3.1 MB",
    fileUrl: "https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/transparency-docs/documents/1781706513174_test-doc.pdf"
  }
];

const DEFAULT_LIBRARY = [
  {
    id: "book-1",
    title: "دليل المسلم الجديد المبسط (الفلبينية)",
    titleEn: "The Simplified New Muslim Guide (Filipino)",
    author: "قسم توعية الجاليات",
    authorEn: "Community Education Dept",
    lang: "tl",
    type: "book",
    isNewMuslim: true,
    category: "new_muslim",
    fileUrl: "https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/library-files/books/1781709773871_ur-tsalatsatul_usul-2.pdf",
    coverUrl: "https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/library-files/covers/1781709773870_wQP4IjjGbOD2lvX1keVM.png"
  },
  {
    id: "book-2",
    title: "تعلم الصلاة والوضوء للمهتدين الجدد (الأوردو)",
    titleEn: "Learning Prayer & Wudu for New Converts (Urdu)",
    author: "قسم توعية الجاليات",
    authorEn: "Community Education Dept",
    lang: "ur",
    type: "book",
    isNewMuslim: true,
    category: "new_muslim",
    fileUrl: "https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/library-files/books/1781709773871_ur-tsalatsatul_usul-2.pdf",
    coverUrl: "https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/library-files/covers/1781709773870_wQP4IjjGbOD2lvX1keVM.png"
  },
  {
    id: "book-3",
    title: "أركان الإسلام الخمسة (البنغالية)",
    titleEn: "Five Pillars of Islam (Bengali)",
    author: "لجنة النشر والتوثيق",
    authorEn: "Publishing & Documentation Committee",
    lang: "bn",
    type: "book",
    isNewMuslim: true,
    category: "new_muslim",
    fileUrl: "https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/library-files/books/1781709773871_ur-tsalatsatul_usul-2.pdf",
    coverUrl: "https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/library-files/covers/1781709773870_wQP4IjjGbOD2lvX1keVM.png"
  },
  {
    id: "book-4",
    title: "شرح كتاب التوحيد (الإنجليزية)",
    titleEn: "Explanation of Kitab At-Tawheed (English)",
    author: "د. صالح الفوزان",
    authorEn: "Dr. Saleh Al-Fawzan",
    lang: "en",
    type: "book",
    isNewMuslim: false,
    category: "general",
    fileUrl: "https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/library-files/books/1781709773871_ur-tsalatsatul_usul-2.pdf",
    coverUrl: "https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/library-files/covers/1781709773870_wQP4IjjGbOD2lvX1keVM.png"
  },
  {
    id: "book-5",
    title: "فضائل الإسلام ومقاصده العظيمة (مقال)",
    titleEn: "Virtues and Grand Objectives of Islam (Article)",
    author: "الشيخ عبدالعزيز بن باز",
    authorEn: "Sheikh Abdulaziz bin Baz",
    lang: "ar",
    type: "article",
    isNewMuslim: false,
    category: "general",
    fileUrl: "https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/library-files/books/1781709773871_ur-tsalatsatul_usul-2.pdf",
    coverUrl: "https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/library-files/covers/1781709773870_wQP4IjjGbOD2lvX1keVM.png"
  },
  {
    id: "book-6",
    title: "كيف تجد السعادة الحقيقية؟ (الفلبينية)",
    titleEn: "How to Find True Happiness? (Filipino)",
    author: "لجنة النشر والترجمة",
    authorEn: "Publishing & Translation Committee",
    lang: "tl",
    type: "article",
    isNewMuslim: false,
    category: "general",
    fileUrl: "https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/library-files/books/1781709773871_ur-tsalatsatul_usul-2.pdf",
    coverUrl: "https://ejiprmvfpsptheyhbmts.supabase.co/storage/v1/object/public/library-files/covers/1781709773870_wQP4IjjGbOD2lvX1keVM.png"
  }
];

// Seed Firestore collections if they are empty
export async function seedDatabaseIfEmpty() {
  if (typeof window === "undefined") return;
  try {
    // Check if seeding has already been done (via localStorage cache to avoid repeated checks if possible, or just query doc)
    const isSeeded = localStorage.getItem("diriyah_firestore_seeded");
    if (isSeeded === "true") return;

    // Check news collection
    const newsSnap = await getDocs(collection(firestore, "news"));
    if (newsSnap.empty) {
      for (const item of DEFAULT_NEWS) {
        await setDoc(doc(firestore, "news", item.id), item);
      }
    }

    // Check stats doc
    const statsRef = doc(firestore, "stats", "main");
    const statsSnap = await getDoc(statsRef);
    if (!statsSnap.exists()) {
      await setDoc(statsRef, DEFAULT_STATS);
    }

    // Check board collection
    const boardSnap = await getDocs(collection(firestore, "board"));
    if (boardSnap.empty) {
      for (const item of DEFAULT_BOARD) {
        await setDoc(doc(firestore, "board", item.id), item);
      }
    }

    // Check documents collection
    const docSnap = await getDocs(collection(firestore, "documents"));
    if (docSnap.empty) {
      for (const item of DEFAULT_DOCUMENTS) {
        await setDoc(doc(firestore, "documents", item.id), item);
      }
    }

    // Check library collection
    const libSnap = await getDocs(collection(firestore, "library"));
    if (libSnap.empty) {
      for (const item of DEFAULT_LIBRARY) {
        await setDoc(doc(firestore, "library", item.id), item);
      }
    }

    // Check languages collection
    const langSnap = await getDocs(collection(firestore, "languages"));
    if (langSnap.empty) {
      const defaultLangs = [
        { code: "ar", nameAr: "العربية", nameEn: "Arabic" },
        { code: "en", nameAr: "English", nameEn: "English" },
        { code: "ur", nameAr: "الأوردو (Urdu)", nameEn: "Urdu" },
        { code: "tl", nameAr: "الفلبينية (Tagalog)", nameEn: "Filipino" },
        { code: "bn", nameAr: "البنغالية (Bengali)", nameEn: "Bengali" }
      ];
      for (const lang of defaultLangs) {
        await setDoc(doc(firestore, "languages", lang.code), lang);
      }
    }

    localStorage.setItem("diriyah_firestore_seeded", "true");
    console.log("Firestore seeded successfully with default items!");
  } catch (error) {
    console.error("Error seeding Firestore:", error);
  }
}

// Helper to safely format/map firestore doc data
const mapDoc = (d) => ({ id: d.id, ...d.data() });

export const db = {
  // News Collection CRUD
  getNews: async () => {
    await seedDatabaseIfEmpty();
    const q = query(collection(firestore, "news"), orderBy("date", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map(mapDoc).filter(item => item.type !== 'announcement');
  },
  getAnnouncements: async () => {
    await seedDatabaseIfEmpty();
    const q = query(collection(firestore, "news"), orderBy("date", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map(mapDoc).filter(item => item.type === 'announcement');
  },
  getNewsItem: async (id) => {
    const snap = await getDoc(doc(firestore, "news", id));
    return snap.exists() ? mapDoc(snap) : null;
  },
  saveNewsItem: async (id, item) => {
    await setDoc(doc(firestore, "news", id), item);
  },
  deleteNewsItem: async (id) => {
    await deleteDoc(doc(firestore, "news", id));
  },

  // Stats Doc CRUD
  getStats: async () => {
    await seedDatabaseIfEmpty();
    const snap = await getDoc(doc(firestore, "stats", "main"));
    const data = snap.exists() ? snap.data() : DEFAULT_STATS;
    if (data.beneficiaries !== undefined && !data.items) {
      return {
        items: [
          { id: "stat-1", value: data.newMuslims || 0, color: "text-najdi-gold", title_ar: "مسلمون جدد", title_en: "New Muslims", title_ur: "نئے مسلمان", title_hi: "नए मुस्लिम", title_tl: "Mga Bagong Muslim", title_sw: "Waislamu Wapya", title_zh_CN: "新穆斯林", title_es: "Nuevos Musulmanes", title_fr: "Nouveaux Musulmans" },
          { id: "stat-2", value: data.dawahSpeeches || 0, color: "text-primary-light", title_ar: "جولات دعوية", title_en: "Dawah Speeches", title_ur: "دعوتی خطابات", title_hi: "दावा भाषण", title_tl: "Mga Talumpati ng Dawah", title_sw: "Hotuba za Dawah", title_zh_CN: "宣教演讲", title_es: "Discursos de Dawah", title_fr: "Discours de Dawah" },
          { id: "stat-3", value: data.booksDistributed || 0, color: "text-najdi-gold", title_ar: "كتب موزعة", title_en: "Books Distributed", title_ur: "تقسیم شدہ کتابیں", title_hi: "वितरित पुस्तकें", title_tl: "Mga Aklat na Naipamahagi", title_sw: "Vitabu Vilivyosambazwa", title_zh_CN: "分发的书籍", title_es: "Libros Distribuidos", title_fr: "Livres Distribués" },
          { id: "stat-4", value: data.beneficiaries || 0, color: "text-primary-light", title_ar: "مستفيدون", title_en: "Beneficiaries", title_ur: "مستفیدین", title_hi: "लाभार्थी", title_tl: "Mga Benepisyaryo", title_sw: "Wanufaika", title_zh_CN: "受益人", title_es: "Beneficiarios", title_fr: "Bénéficiaires" }
        ]
      };
    }
    return data;
  },
  saveStats: async (stats) => {
    await setDoc(doc(firestore, "stats", "main"), stats);
  },

  // Board Collection CRUD
  getBoard: async () => {
    await seedDatabaseIfEmpty();
    const snap = await getDocs(collection(firestore, "board"));
    return snap.docs.map(mapDoc);
  },
  saveBoardItem: async (id, item) => {
    await setDoc(doc(firestore, "board", id), item);
  },
  deleteBoardItem: async (id) => {
    await deleteDoc(doc(firestore, "board", id));
  },

  // Documents Collection CRUD
  getDocuments: async () => {
    await seedDatabaseIfEmpty();
    const snap = await getDocs(collection(firestore, "documents"));
    return snap.docs.map(mapDoc);
  },
  saveDocumentItem: async (id, item) => {
    await setDoc(doc(firestore, "documents", id), item);
  },
  deleteDocumentItem: async (id) => {
    await deleteDoc(doc(firestore, "documents", id));
  },

  // Library Collection CRUD
  getLibrary: async () => {
    await seedDatabaseIfEmpty();
    const snap = await getDocs(collection(firestore, "library"));
    return snap.docs.map(mapDoc);
  },
  saveLibraryItem: async (id, item) => {
    await setDoc(doc(firestore, "library", id), item);
  },
  deleteLibraryItem: async (id) => {
    await deleteDoc(doc(firestore, "library", id));
  },

  // Languages Collection CRUD
  getLanguages: async () => {
    await seedDatabaseIfEmpty();
    const snap = await getDocs(collection(firestore, "languages"));
    return snap.docs.map(mapDoc);
  },
  saveLanguage: async (code, data) => {
    await setDoc(doc(firestore, "languages", code), { code, ...data });
  },

  // Articles Collection CRUD
  getArticles: async () => {
    await seedDatabaseIfEmpty();
    const q = query(collection(firestore, "articles"), orderBy("date", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map(mapDoc);
  },
  saveArticle: async (id, item) => {
    await setDoc(doc(firestore, "articles", id), item);
  },
  deleteArticle: async (id) => {
    await deleteDoc(doc(firestore, "articles", id));
  },
};
