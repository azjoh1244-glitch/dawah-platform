import { supabase } from "./supabase";

export async function seedDatabaseIfEmpty() {
  // Seeding logic is disabled as Supabase tables should be configured directly in the Supabase dashboard.
  console.log("Supabase connected. Please ensure tables are created in your Supabase dashboard.");
}

export const db = {
  // News Collection CRUD
  getNews: async () => {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .neq('type', 'announcement')
      .order('date', { ascending: false });
    if (error) console.error("Error fetching news:", error);
    return data || [];
  },
  getAnnouncements: async () => {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .eq('type', 'announcement')
      .order('date', { ascending: false });
    if (error) console.error("Error fetching announcements:", error);
    return data || [];
  },
  getNewsItem: async (id) => {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .eq('id', id)
      .single();
    if (error) {
      console.error("Error fetching news item:", error);
      return null;
    }
    return data;
  },
  saveNewsItem: async (id, item) => {
    const { error } = await supabase
      .from('news')
      .upsert({ id, ...item });
    if (error) console.error("Error saving news item:", error);
  },
  deleteNewsItem: async (id) => {
    const { error } = await supabase
      .from('news')
      .delete()
      .eq('id', id);
    if (error) console.error("Error deleting news item:", error);
  },

  // Stats Doc CRUD
  getStats: async () => {
    const { data, error } = await supabase
      .from('stats')
      .select('*')
      .eq('id', 'main')
      .single();
    if (error) {
      console.error("Error fetching stats:", error);
      // Fallback format if error (or row not created yet)
      return {
        items: [
          { id: "stat-1", value: 1540, color: "text-najdi-gold", title_ar: "مسلمون جدد", title_en: "New Muslims", title_ur: "نئے مسلمان", title_hi: "नए मुस्लिम", title_tl: "Mga Bagong Muslim", title_sw: "Waislamu Wapya", title_zh_CN: "新穆斯林", title_es: "Nuevos Musulmanes", title_fr: "Nouveaux Musulmans" },
          { id: "stat-2", value: 180, color: "text-primary-light", title_ar: "جولات دعوية", title_en: "Dawah Speeches", title_ur: "دعوتی خطابات", title_hi: "दावा भाषण", title_tl: "Mga Talumpati ng Dawah", title_sw: "Hotuba za Dawah", title_zh_CN: "宣教演讲", title_es: "Discursos de Dawah", title_fr: "Discours de Dawah" },
          { id: "stat-3", value: 15000, color: "text-najdi-gold", title_ar: "كتب موزعة", title_en: "Books Distributed", title_ur: "تقسیم شدہ کتابیں", title_hi: "वितरित पुस्तकें", title_tl: "Mga Aklat na Naipamahagi", title_sw: "Vitabu Vilivyosambazwa", title_zh_CN: "分发的书籍", title_es: "Libros Distribuidos", title_fr: "Livres Distribués" },
          { id: "stat-4", value: 1200000, color: "text-primary-light", title_ar: "مستفيدون", title_en: "Beneficiaries", title_ur: "مستفیدین", title_hi: "लाभार्थी", title_tl: "Mga Benepisyaryo", title_sw: "Wanufaika", title_zh_CN: "受益人", title_es: "Beneficiarios", title_fr: "Bénéficiaires" }
        ]
      };
    }
    // Handle old firestore data structure migration just in case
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
    const { error } = await supabase
      .from('stats')
      .upsert({ id: 'main', ...stats });
    if (error) console.error("Error saving stats:", error);
  },

  // Board Collection CRUD
  getBoard: async () => {
    const { data, error } = await supabase.from('board').select('*');
    if (error) console.error("Error fetching board:", error);
    return data || [];
  },
  saveBoardItem: async (id, item) => {
    const { error } = await supabase
      .from('board')
      .upsert({ id, ...item });
    if (error) console.error("Error saving board item:", error);
  },
  deleteBoardItem: async (id) => {
    const { error } = await supabase
      .from('board')
      .delete()
      .eq('id', id);
    if (error) console.error("Error deleting board item:", error);
  },

  // Documents Collection CRUD
  getDocuments: async () => {
    const { data, error } = await supabase.from('documents').select('*');
    if (error) console.error("Error fetching documents:", error);
    return data || [];
  },
  saveDocumentItem: async (id, item) => {
    const { error } = await supabase
      .from('documents')
      .upsert({ id, ...item });
    if (error) console.error("Error saving document item:", error);
  },
  deleteDocumentItem: async (id) => {
    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', id);
    if (error) console.error("Error deleting document item:", error);
  },

  // Library Collection CRUD
  getLibrary: async () => {
    const { data, error } = await supabase.from('library').select('*');
    if (error) console.error("Error fetching library:", error);
    return data || [];
  },
  saveLibraryItem: async (id, item) => {
    const { error } = await supabase
      .from('library')
      .upsert({ id, ...item });
    if (error) console.error("Error saving library item:", error);
  },
  deleteLibraryItem: async (id) => {
    const { error } = await supabase
      .from('library')
      .delete()
      .eq('id', id);
    if (error) console.error("Error deleting library item:", error);
  },

  // Languages Collection CRUD
  getLanguages: async () => {
    const { data, error } = await supabase.from('languages').select('*');
    if (error) console.error("Error fetching languages:", error);
    return data || [];
  },
  saveLanguage: async (code, data) => {
    const { error } = await supabase
      .from('languages')
      .upsert({ code, ...data });
    if (error) console.error("Error saving language:", error);
  },

  // Articles Collection CRUD
  getArticles: async () => {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .order('date', { ascending: false });
    if (error) console.error("Error fetching articles:", error);
    return data || [];
  },
  saveArticle: async (id, item) => {
    const { error } = await supabase
      .from('articles')
      .upsert({ id, ...item });
    if (error) console.error("Error saving article:", error);
  },
  deleteArticle: async (id) => {
    const { error } = await supabase
      .from('articles')
      .delete()
      .eq('id', id);
    if (error) console.error("Error deleting article:", error);
  },
};
