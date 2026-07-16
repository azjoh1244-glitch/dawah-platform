import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read .env.local manually
const envPath = path.join(__dirname, '..', '.env.local');
const envFile = fs.readFileSync(envPath, 'utf8');

const getEnvValue = (key) => {
  const match = envFile.match(new RegExp(`${key}=(.*)`));
  return match ? match[1].trim() : null;
};

const supabaseUrl = getEnvValue('NEXT_PUBLIC_SUPABASE_URL');
const serviceRoleKey = getEnvValue('SUPABASE_SERVICE_ROLE_KEY');

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const DEFAULT_NEWS = [
  { id: "news-1", title: "تدشين حملة 'نور الهدى' لتوعية الجاليات بالدرعية", titleEn: "Launch of 'Noor Al-Huda' Community Awareness Campaign in Diriyah", desc: "أطلقت الجمعية حملتها الدعوية الكبرى للتعريف بقيم الإسلام وتوعية الجاليات بمختلف اللغات في محافظة الدرعية التاريخية.", descEn: "The association launched its grand dawah campaign to introduce the values of Islam and educate communities in various languages in historical Diriyah.", date: "2026-06-01", imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop", type: "news" },
  { id: "news-2", title: "تكريم 45 مسلماً جديداً ضمن برامج رعاية المهتدين", titleEn: "Honoring 45 New Muslims in Convert Care Programs", desc: "أقامت الجمعية حفلاً لتكريم مجموعة من المهتدين الجدد الذين اجتازوا الدورات العلمية والشرعية الأساسية التي تنظمها الجمعية.", descEn: "The association held a ceremony to honor a group of new converts who completed basic scientific and Sharia courses organized by the association.", date: "2026-05-25", imageUrl: "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&auto=format&fit=crop", type: "news" },
  { id: "news-3", title: "انطلاق فعاليات ملتقى الدرعية الرمضاني للجاليات", titleEn: "Start of the Diriyah Ramadan Forum for Communities", desc: "بدأت اللقاءات التثقيفية والأنشطة الاجتماعية الرمضانية للجاليات المختلفة والتي تتضمن كلمات دعوية يومية وإفطاراً رمضانياً جماعياً.", descEn: "Ramadan educational meetings and social activities for various communities have started, including daily dawah speeches and group Iftars.", date: "2026-05-18", imageUrl: "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=800&auto=format&fit=crop", type: "news" }
];

const DEFAULT_STATS = {
  id: "main",
  items: [
    { id: "stat-1", value: 1540, color: "text-najdi-gold", title_ar: "مسلمون جدد", title_en: "New Muslims", title_ur: "نئے مسلمان", title_hi: "नए मुस्लिम", title_tl: "Mga Bagong Muslim", title_sw: "Waislamu Wapya", title_zh_CN: "新穆斯林", title_es: "Nuevos Musulmanes", title_fr: "Nouveaux Musulmans" },
    { id: "stat-2", value: 180, color: "text-primary-light", title_ar: "جولات دعوية", title_en: "Dawah Speeches", title_ur: "دعوتی خطابات", title_hi: "दावा भाषण", title_tl: "Mga Talumpati ng Dawah", title_sw: "Hotuba za Dawah", title_zh_CN: "宣教演讲", title_es: "Discursos de Dawah", title_fr: "Discours de Dawah" },
    { id: "stat-3", value: 15000, color: "text-najdi-gold", title_ar: "كتب موزعة", title_en: "Books Distributed", title_ur: "تقسیم شدہ کتابیں", title_hi: "वितरित पुस्तकें", title_tl: "Mga Aklat na Naipamahagi", title_sw: "Vitabu Vilivyosambazwa", title_zh_CN: "分发的书籍", title_es: "Libros Distribuidos", title_fr: "Livres Distribués" },
    { id: "stat-4", value: 1200000, color: "text-primary-light", title_ar: "مستفيدون", title_en: "Beneficiaries", title_ur: "مستفیدین", title_hi: "लाभार्थी", title_tl: "Mga Benepisyaryo", title_sw: "Wanufaika", title_zh_CN: "受益人", title_es: "Beneficiarios", title_fr: "Bénéficiaires" }
  ]
};

const DEFAULT_BOARD = [
  { id: "board-1", name: "سمو الأمير أحمد بن بندر السديري", nameEn: "HRH Prince Ahmed bin Bandar Al-Sudairi", role: "رئيس مجلس الإدارة", roleEn: "Chairman of the Board", type: "board", imageUrl: "" },
  { id: "board-2", name: "أ. سعد بن محمد السليمان", nameEn: "Mr. Saad bin Muhammad Al-Sulaiman", role: "نائب رئيس مجلس الإدارة", roleEn: "Vice Chairman of the Board", type: "board", imageUrl: "" },
  { id: "board-3", name: "د. عبد العزيز بن فهد العنقري", nameEn: "Dr. Abdulaziz bin Fahad Al-Anqari", role: "عضو مجلس إدارة", roleEn: "Board Member", type: "board", imageUrl: "" }
];

const DEFAULT_DOCUMENTS = [
  { id: "doc-1", title: "القوائم المالية المدققة للعام المالي 2025", titleEn: "Audited Financial Statements for Fiscal Year 2025", category: "financial", date: "2026-03-15", size: "2.4 MB", fileUrl: "#" },
  { id: "doc-2", title: "تقرير الحوكمة والامتثال السنوي 2025", titleEn: "Annual Governance & Compliance Report 2025", category: "governance", date: "2026-04-02", size: "1.8 MB", fileUrl: "#" }
];

const DEFAULT_LIBRARY = [
  { id: "book-1", title: "دليل المسلم الجديد المبسط (الفلبينية)", titleEn: "The Simplified New Muslim Guide (Filipino)", author: "قسم توعية الجاليات", authorEn: "Community Education Dept", lang: "tl", type: "book", isNewMuslim: true, category: "new_muslim", fileUrl: "#", coverUrl: "#" },
  { id: "book-4", title: "شرح كتاب التوحيد (الإنجليزية)", titleEn: "Explanation of Kitab At-Tawheed (English)", author: "د. صالح الفوزان", authorEn: "Dr. Saleh Al-Fawzan", lang: "en", type: "book", isNewMuslim: false, category: "general", fileUrl: "#", coverUrl: "#" }
];

const DEFAULT_LANGUAGES = [
  { code: "ar", nameAr: "العربية", nameEn: "Arabic" },
  { code: "en", nameAr: "English", nameEn: "English" },
  { code: "ur", nameAr: "الأوردو (Urdu)", nameEn: "Urdu" },
  { code: "tl", nameAr: "الفلبينية (Tagalog)", nameEn: "Filipino" },
  { code: "bn", nameAr: "البنغالية (Bengali)", nameEn: "Bengali" }
];

async function seedDatabase() {
  console.log('Starting data seeding...');
  
  // 1. Admin User Setup
  console.log('Creating admin user...');
  const { data: user, error: authError } = await supabase.auth.admin.createUser({
    email: 'azjoh1244@gmail.com',
    password: 'diriyah2026',
    email_confirm: true
  });
  if (authError && !authError.message.includes('already exists')) {
    console.error('Error creating user:', authError);
  } else {
    console.log('Admin user ready! (azjoh1244@gmail.com / diriyah2026)');
  }

  // 2. Insert Data
  const inserts = [
    { table: 'news', data: DEFAULT_NEWS },
    { table: 'stats', data: [DEFAULT_STATS] },
    { table: 'board', data: DEFAULT_BOARD },
    { table: 'documents', data: DEFAULT_DOCUMENTS },
    { table: 'library', data: DEFAULT_LIBRARY },
    { table: 'languages', data: DEFAULT_LANGUAGES }
  ];

  for (const { table, data } of inserts) {
    console.log(`Inserting into ${table}...`);
    const { error } = await supabase.from(table).upsert(data);
    if (error) {
      console.error(`Error inserting into ${table}:`, error);
    } else {
      console.log(`Success inserting into ${table}`);
    }
  }

  console.log('Seeding completed!');
}

seedDatabase();
