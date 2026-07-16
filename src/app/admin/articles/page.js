"use client";

import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { db } from '@/utils/db';
import { supabase } from '@/utils/supabase';
import { useRouter } from 'next/navigation';
import { 
  CheckCircle, Trash2, Edit3, Plus, 
  Newspaper, Loader2, ArrowLeft, Globe, ArrowRight, Eye, Upload
} from 'lucide-react';
import dynamic from 'next/dynamic';
// Import our custom wrapper dynamically to avoid SSR issues and allow font registration
const QuillEditor = dynamic(() => import('@/components/QuillEditor'), { ssr: false });

export default function AdminArticles() {
  const { t, dir, language } = useLanguage();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  
  const [articlesList, setArticlesList] = useState([]);
  const [languagesList, setLanguagesList] = useState([]);
  
  // Filter state
  const [filterLang, setFilterLang] = useState('all');

  const [editingId, setEditingId] = useState(null);
  const [articleForm, setArticleForm] = useState({
    title: '',
    author: '',
    content: '',
    imageUrl: '',
    language: 'ar'
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  // Auth check
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setIsAuthenticated(true);
        fetchData();
      } else {
        router.push('/admin');
      }
      setAuthLoading(false);
    });
    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  const fetchData = async () => {
    try {
      const [dbArticles, dbLangs] = await Promise.all([
        db.getArticles(),
        db.getLanguages()
      ]);
      setArticlesList(dbArticles);
      setLanguagesList(dbLangs);
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  const triggerToast = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadProgress(10);
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      const data = await res.json();
      
      if (data.url) {
        setUploadProgress(100);
        setArticleForm({ ...articleForm, imageUrl: data.url });
        setTimeout(() => setUploadProgress(0), 1000);
      } else {
        alert("Upload failed: " + (data.error || "Unknown error"));
        setUploadProgress(0);
      }
    } catch (err) {
      console.error("Upload Error:", err);
      alert("Error uploading file.");
      setUploadProgress(0);
    }
  };

  const handleSaveArticle = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const id = editingId || `article-${Date.now()}`;
      const payload = {
        ...articleForm,
        id,
        date: articleForm.date || new Date().toISOString().split('T')[0]
      };
      
      await db.saveArticle(id, payload);
      triggerToast(editingId ? "تم التعديل بنجاح" : "تمت الإضافة بنجاح");
      setEditingId(null);
      setArticleForm({ title: '', author: '', content: '', imageUrl: '', language: 'ar' });
      fetchData();
    } catch (err) {
      console.error("Error saving article:", err);
      alert("حدث خطأ أثناء الحفظ");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteArticle = async (id) => {
    if (!confirm("هل أنت متأكد من حذف هذا المقال نهائياً؟")) return;
    try {
      await db.deleteArticle(id);
      triggerToast("تم الحذف بنجاح");
      fetchData();
    } catch (err) {
      console.error("Error deleting article:", err);
      alert("حدث خطأ أثناء الحذف");
    }
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setArticleForm({
      title: item.title || '',
      author: item.author || '',
      content: item.content || '',
      imageUrl: item.imageUrl || '',
      language: item.language || 'ar'
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setArticleForm({ title: '', author: '', content: '', imageUrl: '', language: 'ar' });
  };

  // Filter articles based on admin selection
  const filteredArticles = articlesList.filter(article => filterLang === 'all' || article.language === filterLang);

  const getLangName = (code) => {
    const lang = languagesList.find(l => l.code === code);
    return lang ? (language === 'ar' ? lang.nameAr : lang.nameEn) : code;
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) return null; // Redirecting to /admin

  return (
    <div className="min-h-screen bg-gray-50 py-10" style={{ direction: dir }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header & Navigation */}
        <div className="flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-2xl shadow-sm mb-8 border border-secondary/10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => router.push('/admin')}
              className="p-2 rounded-lg bg-secondary-light/30 text-secondary hover:bg-secondary-light/50 transition-colors"
            >
              {dir === 'rtl' ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
            </button>
            <div>
              <h1 className="text-2xl font-bold text-secondary flex items-center gap-2">
                <Newspaper className="w-6 h-6 text-primary" />
                إدارة المقالات (Articles CMS)
              </h1>
              <p className="text-sm text-secondary/60">نظام مستقل للمقالات بكل لغة</p>
            </div>
          </div>
          <button
            onClick={() => router.push('/articles')}
            className="mt-4 md:mt-0 flex items-center gap-2 px-4 py-2 bg-primary-light text-primary font-bold rounded-xl hover:bg-primary/20 transition-colors"
          >
            <Eye className="w-4 h-4" />
            معاينة صفحة الزوار
          </button>
        </div>

        {/* Toast */}
        {successMessage && (
          <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-full shadow-lg z-50 flex items-center gap-2 animate-fade-in">
            <CheckCircle className="w-5 h-5" />
            <span className="font-bold">{successMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-secondary/10 p-6 sticky top-24">
              <h2 className="text-xl font-bold text-secondary mb-6 flex items-center gap-2 border-b border-secondary/10 pb-4">
                {editingId ? <Edit3 className="w-5 h-5 text-najdi-gold" /> : <Plus className="w-5 h-5 text-primary" />}
                {editingId ? 'تعديل المقال' : 'إضافة مقال جديد'}
              </h2>
              
              <form onSubmit={handleSaveArticle} className="space-y-5">
                
                {/* Language (Mandatory) */}
                <div>
                  <label className="block text-sm font-bold text-secondary mb-1.5 flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-primary" />
                    لغة المقال (إلزامي)
                  </label>
                  <select 
                    value={articleForm.language} 
                    onChange={e => setArticleForm({...articleForm, language: e.target.value})}
                    className="w-full border-secondary/20 rounded-xl focus:border-primary focus:ring-primary text-sm p-3 border"
                    required
                  >
                    {languagesList.map(l => (
                      <option key={l.code} value={l.code}>{l.nameAr} - {l.nameEn}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-secondary mb-1.5">عنوان المقال</label>
                    <input 
                      type="text" 
                      value={articleForm.title} 
                      onChange={e => setArticleForm({...articleForm, title: e.target.value})}
                      className="w-full border-secondary/20 rounded-xl focus:border-primary focus:ring-primary text-sm p-3 border"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-secondary mb-1.5">الكاتب / الداعية</label>
                    <input 
                      type="text" 
                      value={articleForm.author} 
                      onChange={e => setArticleForm({...articleForm, author: e.target.value})}
                      className="w-full border-secondary/20 rounded-xl focus:border-primary focus:ring-primary text-sm p-3 border"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-secondary mb-1.5">الصورة البارزة</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={articleForm.imageUrl} 
                      onChange={e => setArticleForm({...articleForm, imageUrl: e.target.value})}
                      placeholder="رابط الصورة"
                      className="flex-1 border-secondary/20 rounded-xl focus:border-primary focus:ring-primary text-sm p-3 border"
                    />
                    <label className="bg-secondary-light/30 hover:bg-secondary-light/50 text-secondary p-3 rounded-xl cursor-pointer transition-colors flex items-center justify-center relative overflow-hidden">
                      <Upload className="w-5 h-5" />
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                      {uploadProgress > 0 && (
                        <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                          <span className="text-[10px] font-bold text-primary">{uploadProgress}%</span>
                        </div>
                      )}
                    </label>
                  </div>
                  {articleForm.imageUrl && (
                    <img src={articleForm.imageUrl} alt="Preview" className="h-20 w-auto mt-2 rounded-lg object-cover border border-secondary/10" />
                  )}
                </div>

                {/* Rich Text Editor */}
                <div>
                  <label className="block text-sm font-bold text-secondary mb-1.5">محتوى المقال</label>
                  <div className="border border-secondary/20 rounded-xl overflow-hidden bg-white">
                    <QuillEditor 
                      value={articleForm.content} 
                      onChange={(val) => setArticleForm({...articleForm, content: val})}
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    type="submit" 
                    disabled={actionLoading}
                    className="flex-1 bg-primary text-white py-3 rounded-xl font-bold hover:bg-primary-hover transition-colors shadow-md flex items-center justify-center gap-2"
                  >
                    {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {editingId ? 'حفظ التعديلات' : 'إضافة المقال'}
                  </button>
                  {editingId && (
                    <button 
                      type="button" 
                      onClick={cancelEdit}
                      className="px-6 py-3 bg-secondary-light/30 text-secondary rounded-xl font-bold hover:bg-secondary-light/50 transition-colors"
                    >
                      إلغاء
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* Right Column: List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-secondary/10 p-6">
              
              {/* Toolbar & Filter */}
              <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4 border-b border-secondary/10 pb-4">
                <h2 className="text-xl font-bold text-secondary flex items-center gap-2">
                  <Newspaper className="w-5 h-5 text-primary" />
                  قائمة المقالات
                </h2>
                
                {/* Admin Language Filter */}
                <div className="flex items-center gap-2 bg-secondary-light/20 p-2 rounded-xl">
                  <Globe className="w-4 h-4 text-secondary/60" />
                  <span className="text-sm font-semibold text-secondary">فرز حسب اللغة:</span>
                  <select 
                    value={filterLang}
                    onChange={(e) => setFilterLang(e.target.value)}
                    className="bg-white border-secondary/20 rounded-lg text-sm p-1.5 focus:outline-none focus:border-primary shadow-sm"
                  >
                    <option value="all">الكل (All)</option>
                    {languagesList.map(l => (
                      <option key={l.code} value={l.code}>{l.nameAr} - {l.nameEn}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Articles Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-secondary" style={{ direction: dir }}>
                  <thead className="bg-secondary-light/30 text-secondary/70">
                    <tr>
                      <th className="px-4 py-3 font-bold text-right rounded-r-xl">اللغة</th>
                      <th className="px-4 py-3 font-bold text-right">عنوان المقال</th>
                      <th className="px-4 py-3 font-bold text-right">الكاتب</th>
                      <th className="px-4 py-3 font-bold text-right">التاريخ</th>
                      <th className="px-4 py-3 font-bold text-center rounded-l-xl">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-secondary/10">
                    {filteredArticles.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="px-4 py-12 text-center text-secondary/50 font-semibold">
                          لا توجد مقالات مضافة لهذه اللغة حتى الآن.
                        </td>
                      </tr>
                    ) : (
                      filteredArticles.map((item) => (
                        <tr key={item.id} className="hover:bg-secondary-light/10 transition-colors">
                          <td className="px-4 py-4">
                            <span className="bg-primary-light/50 text-primary px-2.5 py-1 rounded-md text-xs font-bold whitespace-nowrap">
                              {getLangName(item.language)}
                            </span>
                          </td>
                          <td className="px-4 py-4 font-bold max-w-[200px] truncate">{item.title}</td>
                          <td className="px-4 py-4 text-xs">{item.author}</td>
                          <td className="px-4 py-4 whitespace-nowrap text-xs">{item.date}</td>
                          <td className="px-4 py-4">
                            <div className="flex items-center justify-center gap-2">
                              <button 
                                onClick={() => startEdit(item)}
                                className="p-2 bg-najdi-gold/10 text-najdi-gold hover:bg-najdi-gold hover:text-white rounded-lg transition-colors"
                                title="تعديل"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleDeleteArticle(item.id)}
                                className="p-2 bg-red-100 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition-colors"
                                title="حذف"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
