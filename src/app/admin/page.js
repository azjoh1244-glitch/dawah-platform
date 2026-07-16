"use client";

import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { db } from '@/utils/db';
import { supabase } from '@/utils/supabase';
import { 
  Lock, LogOut, CheckCircle, Trash2, Edit3, Plus, 
  FileText, BookOpen, Users, Newspaper, KeyRound, Loader2, Upload
} from 'lucide-react';

export default function AdminDashboard() {
  const { t, dir, language } = useLanguage();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('azjoh1244@gmail.com'); // Prefilled for convenience
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState('news');
  const [successMessage, setSuccessMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Loaded database items
  const [newsList, setNewsList] = useState([]);
  const [libraryList, setLibraryList] = useState([]);
  const [boardList, setBoardList] = useState([]);
  const [docList, setDocList] = useState([]);
  const [statsList, setStatsList] = useState([]);

  // Form states
  const [editingId, setEditingId] = useState(null);
  
  // 1. News Form State (added 'type' to separate news from announcements)
  const [newsForm, setNewsForm] = useState({ title: '', titleEn: '', desc: '', descEn: '', date: '', imageUrl: '', type: 'news' });
  // 2. Library Form State
  const [libraryForm, setLibraryForm] = useState({ title: '', titleEn: '', author: '', authorEn: '', lang: 'ar', type: 'book', isNewMuslim: false, fileUrl: '#' });
  // 3. Board Form State
  const [boardForm, setBoardForm] = useState({ name: '', nameEn: '', role: '', roleEn: '', type: 'board', imageUrl: '' });
  // 4. Document Form State
  const [docForm, setDocForm] = useState({ title: '', titleEn: '', category: 'financial', date: '', size: '', fileUrl: '#' });
  // 4.5. Stats Form State
  const [statsForm, setStatsForm] = useState({
    value: 0, color: 'text-najdi-gold',
    title_ar: '', title_en: '', title_es: '', title_fr: '', title_sw: '', title_ur: '', title_zh_CN: '', title_tl: '', title_hi: ''
  });

  // 5. Account Settings Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [settingsError, setSettingsError] = useState('');
  const [settingsSuccess, setSettingsSuccess] = useState('');

  // 6. Upload progress state
  const [uploadProgress, setUploadProgress] = useState({}); // { fieldName: progressVal }

  // Auth State Listener
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setIsAuthenticated(true);
        setNewEmail(session.user.email);
      } else {
        setIsAuthenticated(false);
      }
      setAuthLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Fetch data from Firestore
  const fetchAllData = async () => {
    try {
      const [dbNews, dbAnnouncements] = await Promise.all([
        db.getNews(),
        db.getAnnouncements()
      ]);
      const combinedNews = [...dbNews, ...dbAnnouncements].sort((a, b) => new Date(b.date) - new Date(a.date));

      const dbLib = await db.getLibrary();
      const dbBoard = await db.getBoard();
      const dbDocs = await db.getDocuments();
      const dbStats = await db.getStats();

      setNewsList(combinedNews);
      setLibraryList(dbLib);
      setBoardList(dbBoard);
      setDocList(dbDocs);
      if (dbStats && dbStats.items) {
        setStatsList(dbStats.items);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      setTimeout(() => {
        fetchAllData();
      }, 0);
    }
  }, [isAuthenticated]);

  const triggerToast = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setAuthLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      
      if (error) {
        // Auto-onboard fallback for demo
        if (email === 'azjoh1244@gmail.com' && password === 'diriyah2026') {
          const { error: signUpError } = await supabase.auth.signUp({ email, password });
          if (signUpError) {
            console.error("Auto creation of admin failed:", signUpError);
          } else {
             setAuthLoading(false);
             return;
          }
        }
        console.error("Login Error:", error);
        setLoginError(t('adminPage.loginError') || error.message);
      }
    } catch (err) {
      console.error("Login Exception:", err);
      setLoginError(language === 'ar' ? 'فشل تسجيل الدخول: ' + err.message : 'Login failed: ' + err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      setPassword('');
      setIsAuthenticated(false);
    } catch (err) {
      console.error("Signout failed:", err);
    }
  };

  // --- File Upload Handler – الرفع عبر API Route آمن في السيرفر ---
  // المفتاح السري (service_role) يبقى في السيرفر ولا يصل للمتصفح أبداً.
  const handleFileUpload = async (e, folder, formField, setFormState) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadProgress(prev => ({ ...prev, [formField]: 10 }));

    try {
      const body = new FormData();
      body.append('file', file);
      body.append('folder', folder);

      setUploadProgress(prev => ({ ...prev, [formField]: 40 }));

      const res = await fetch('/api/upload', { method: 'POST', body });

      setUploadProgress(prev => ({ ...prev, [formField]: 80 }));

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || 'Upload failed');
      }

      setFormState(prev => ({ ...prev, [formField]: json.url }));
      setUploadProgress(prev => ({ ...prev, [formField]: 100 }));
      triggerToast(language === 'ar' ? 'تم رفع الملف بنجاح! ✓' : 'File uploaded successfully! ✓');
    } catch (error) {
      console.error('Upload error:', error);
      alert(language === 'ar' ? `فشل رفع الملف: ${error.message}` : `Upload failed: ${error.message}`);
      setUploadProgress(prev => ({ ...prev, [formField]: 0 }));
    }
  };


  // --- CRUD ACTIONS FOR NEWS ---
  const saveNewsItem = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const id = editingId || `news-${Date.now()}`;
      const itemData = {
        id,
        ...newsForm,
        date: newsForm.date || new Date().toISOString().split('T')[0]
      };

      await db.saveNewsItem(id, itemData);
      
      if (editingId) {
        setEditingId(null);
        triggerToast(language === 'ar' ? 'تم تحديث المادة الإعلامية بنجاح!' : 'Media item updated!');
      } else {
        triggerToast(language === 'ar' ? 'تم إضافة المادة الإعلامية بنجاح!' : 'Media item added!');
      }
      
      setNewsForm({ title: '', titleEn: '', desc: '', descEn: '', date: new Date().toISOString().split('T')[0], imageUrl: '', type: 'news' });
      setUploadProgress(prev => ({ ...prev, imageUrl: 0 }));
      await fetchAllData();
    } catch (err) {
      console.error(err);
      alert("Error saving news item");
    } finally {
      setActionLoading(false);
    }
  };

  const editNewsItem = (item) => {
    setEditingId(item.id);
    setNewsForm({
      title: item.title || '',
      titleEn: item.titleEn || '',
      desc: item.desc || '',
      descEn: item.descEn || '',
      date: item.date || '',
      imageUrl: item.imageUrl || '',
      type: item.type || 'news'
    });
  };

  const deleteNewsItem = async (id) => {
    if (confirm(language === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure you want to delete?')) {
      setActionLoading(true);
      try {
        await db.deleteNewsItem(id);
        triggerToast(t('adminPage.statusDeleted'));
        await fetchAllData();
      } catch (err) {
        console.error(err);
      } finally {
        setActionLoading(false);
      }
    }
  };

  // --- CRUD ACTIONS FOR LIBRARY ---
  const saveLibraryItem = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const id = editingId || `book-${Date.now()}`;
      const category = libraryForm.isNewMuslim ? 'new_muslim' : 'general';
      await db.saveLibraryItem(id, { id, ...libraryForm, category });

      if (editingId) {
        setEditingId(null);
        triggerToast(language === 'ar' ? 'تم تحديث مادة المكتبة بنجاح!' : 'Library item updated!');
      } else {
        triggerToast(language === 'ar' ? 'تم إضافة المادة للمكتبة بنجاح!' : 'Added to library!');
      }

      setLibraryForm({ title: '', titleEn: '', author: '', authorEn: '', lang: 'ar', type: 'book', isNewMuslim: false, fileUrl: '#' });
      setUploadProgress(prev => ({ ...prev, fileUrl: 0 }));
      await fetchAllData();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const editLibraryItem = (item) => {
    setEditingId(item.id);
    setLibraryForm({
      title: item.title || '',
      titleEn: item.titleEn || '',
      author: item.author || '',
      authorEn: item.authorEn || '',
      lang: item.lang || 'ar',
      type: item.type || 'book',
      isNewMuslim: item.isNewMuslim || false,
      fileUrl: item.fileUrl || '#'
    });
  };

  const deleteLibraryItem = async (id) => {
    if (confirm(language === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure?')) {
      setActionLoading(true);
      try {
        await db.deleteLibraryItem(id);
        triggerToast(t('adminPage.statusDeleted'));
        await fetchAllData();
      } catch (err) {
        console.error(err);
      } finally {
        setActionLoading(false);
      }
    }
  };

  // --- CRUD ACTIONS FOR BOARD ---
  const saveBoardItem = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const id = editingId || `member-${Date.now()}`;
      await db.saveBoardItem(id, { id, ...boardForm });

      if (editingId) {
        setEditingId(null);
        triggerToast(language === 'ar' ? 'تم تحديث بيانات العضو!' : 'Member details updated!');
      } else {
        triggerToast(language === 'ar' ? 'تم إضافة العضو بنجاح!' : 'Member added successfully!');
      }

      setBoardForm({ name: '', nameEn: '', role: '', roleEn: '', type: 'board', imageUrl: '' });
      setUploadProgress(prev => ({ ...prev, imageUrl: 0 }));
      await fetchAllData();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const editBoardItem = (item) => {
    setEditingId(item.id);
    setBoardForm({
      name: item.name || '',
      nameEn: item.nameEn || '',
      role: item.role || '',
      roleEn: item.roleEn || '',
      type: item.type || 'board',
      imageUrl: item.imageUrl || ''
    });
  };

  const deleteBoardItem = async (id) => {
    if (confirm(language === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure?')) {
      setActionLoading(true);
      try {
        await db.deleteBoardItem(id);
        triggerToast(t('adminPage.statusDeleted'));
        await fetchAllData();
      } catch (err) {
        console.error(err);
      } finally {
        setActionLoading(false);
      }
    }
  };

  // --- CRUD ACTIONS FOR DOCUMENTS ---
  const saveDocItem = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const id = editingId || `doc-${Date.now()}`;
      await db.saveDocumentItem(id, { 
        id, 
        ...docForm,
        date: docForm.date || new Date().toISOString().split('T')[0]
      });

      if (editingId) {
        setEditingId(null);
        triggerToast(language === 'ar' ? 'تم تحديث الوثيقة!' : 'Document updated!');
      } else {
        triggerToast(language === 'ar' ? 'تم إضافة الوثيقة بنجاح!' : 'Document added successfully!');
      }

      setDocForm({ title: '', titleEn: '', category: 'financial', date: new Date().toISOString().split('T')[0], size: '', fileUrl: '#' });
      setUploadProgress(prev => ({ ...prev, fileUrl: 0 }));
      await fetchAllData();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const editDocItem = (item) => {
    setEditingId(item.id);
    setDocForm({
      title: item.title || '',
      titleEn: item.titleEn || '',
      category: item.category || 'financial',
      date: item.date || '',
      size: item.size || '',
      fileUrl: item.fileUrl || '#'
    });
  };

  const deleteDocItem = async (id) => {
    if (confirm(language === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure?')) {
      setActionLoading(true);
      try {
        await db.deleteDocumentItem(id);
        triggerToast(t('adminPage.statusDeleted'));
        await fetchAllData();
      } catch (err) {
        console.error(err);
      } finally {
        setActionLoading(false);
      }
    }
  };

  // --- CRUD ACTIONS FOR STATS ---
  const saveStatItem = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const id = editingId || `stat-${Date.now()}`;
      
      const finalStat = {
        id,
        value: Number(statsForm.value),
        color: statsForm.color,
        title_en: statsForm.title_en,
        title_ar: statsForm.title_ar || statsForm.title_en,
        title_es: statsForm.title_es || statsForm.title_en,
        title_fr: statsForm.title_fr || statsForm.title_en,
        title_sw: statsForm.title_sw || statsForm.title_en,
        title_ur: statsForm.title_ur || statsForm.title_en,
        title_zh_CN: statsForm.title_zh_CN || statsForm.title_en,
        title_tl: statsForm.title_tl || statsForm.title_en,
        title_hi: statsForm.title_hi || statsForm.title_en,
      };

      let newStatsList = [...statsList];
      if (editingId) {
        newStatsList = newStatsList.map(s => s.id === id ? finalStat : s);
      } else {
        newStatsList.push(finalStat);
      }

      await db.saveStats({ items: newStatsList });

      if (editingId) {
        setEditingId(null);
        triggerToast(language === 'ar' ? 'تم تحديث الإحصائية!' : 'Stat updated!');
      } else {
        triggerToast(language === 'ar' ? 'تم إضافة الإحصائية بنجاح!' : 'Stat added successfully!');
      }

      setStatsForm({
        value: 0, color: 'text-najdi-gold',
        title_ar: '', title_en: '', title_es: '', title_fr: '', title_sw: '', title_ur: '', title_zh_CN: '', title_tl: '', title_hi: ''
      });
      await fetchAllData();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const editStatItem = (item) => {
    setEditingId(item.id);
    setStatsForm({
      value: item.value || 0,
      color: item.color || 'text-najdi-gold',
      title_ar: item.title_ar || '', title_en: item.title_en || '', title_es: item.title_es || '', title_fr: item.title_fr || '',
      title_sw: item.title_sw || '', title_ur: item.title_ur || '', title_zh_CN: item.title_zh_CN || '', title_tl: item.title_tl || '', title_hi: item.title_hi || ''
    });
  };

  const deleteStatItem = async (id) => {
    if (confirm(language === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure?')) {
      setActionLoading(true);
      try {
        const newStatsList = statsList.filter(s => s.id !== id);
        await db.saveStats({ items: newStatsList });
        triggerToast(t('adminPage.statusDeleted'));
        await fetchAllData();
      } catch (err) {
        console.error(err);
      } finally {
        setActionLoading(false);
      }
    }
  };

  // --- SECURE ACCOUNT SETTINGS HANDLER ---
  const handleUpdateAccount = async (e) => {
    e.preventDefault();
    setSettingsError('');
    setSettingsSuccess('');
    setActionLoading(true);

    if (newPassword && newPassword !== confirmPassword) {
      setSettingsError(language === 'ar' ? 'كلمتا المرور الجديدتان غير متطابقتين!' : 'New passwords do not match!');
      setActionLoading(false);
      return;
    }

    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("No user logged in");

      // Check current password logic requires signing in with password in Supabase
      const { error: reauthError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword
      });

      if (reauthError) {
        throw reauthError;
      }

      // Update email and password
      const updateData = {};
      if (newEmail && newEmail !== user.email) updateData.email = newEmail;
      if (newPassword) updateData.password = newPassword;

      if (Object.keys(updateData).length > 0) {
        const { error: updateError } = await supabase.auth.updateUser(updateData);
        if (updateError) throw updateError;
      }

      setSettingsSuccess(language === 'ar' ? 'تم تحديث بيانات الحساب بنجاح!' : 'Account details updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      console.error(err);
      if (err.message?.includes('Invalid login credentials')) {
        setSettingsError(language === 'ar' ? 'كلمة المرور الحالية غير صحيحة!' : 'Current password is incorrect!');
      } else {
        setSettingsError(language === 'ar' ? 'حدث خطأ: ' + err.message : 'Error: ' + err.message);
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Render Loader if Auth status is undetermined
  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-xs text-secondary/50 font-bold">
          {language === 'ar' ? 'جاري التحقق من التوثيق...' : 'Verifying authentication...'}
        </p>
      </div>
    );
  }

  // If not authenticated, render Login Screen
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 pt-16 pb-24 text-right" style={{ direction: dir }}>
        <div className="bg-white rounded-3xl border border-secondary/15 p-8 shadow-xl space-y-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[4px] bg-primary"></div>
          
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="w-14 h-14 bg-primary-light text-primary rounded-2xl flex items-center justify-center mb-2">
              <KeyRound className="w-7 h-7" />
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-secondary">
              {t('adminPage.loginTitle')}
            </h1>
            <p className="text-xs text-secondary/50">
              {language === 'ar' ? 'قم بتسجيل الدخول بلوحة التحكم لإدارة محتوى الموقع بأمان' : 'Log in to securely manage your website content'}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-secondary/80">
                {language === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
              </label>
              <input
                type="email"
                placeholder="azjoh1244@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-center"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-secondary/80">
                {t('adminPage.passwordLabel')}
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary font-mono text-center"
                required
              />
            </div>
            
            {loginError && (
              <p className="text-xs text-red-600 font-semibold bg-red-50 p-2.5 rounded-lg border border-red-100 text-center">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-primary hover:bg-primary-hover text-white py-3 rounded-xl text-sm font-bold shadow-md hover:shadow-primary/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>{t('adminPage.loginButton')}</span>
            </button>
          </form>
          <div className="text-[10px] text-center text-secondary/40 font-semibold pt-2">
            {language === 'ar' ? 'تلميحة: حساب المشرف الافتراضي ينشأ تلقائياً عند أول محاولة دخول بـ diriyah2026' : 'Hint: Default admin credentials are set and created automatically'}
          </div>
        </div>
      </div>
    );
  }

  // Render Admin Dashboard
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-right" style={{ direction: dir }}>
      {/* Toast Notification */}
      {successMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white px-6 py-3.5 rounded-xl shadow-2xl flex items-center gap-2 border border-emerald-500 font-semibold animate-bounce text-sm">
          <CheckCircle className="w-4.5 h-4.5" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Header Panel */}
      <section className="bg-secondary text-[#f5f3f0] p-6 sm:p-8 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-6 border-b-4 border-primary shadow-lg">
        <div className="space-y-1.5 text-center sm:text-right">
          <h1 className="text-xl sm:text-2xl font-extrabold text-primary-light font-cairo">
            {t('adminPage.welcome')}
          </h1>
          <p className="text-xs text-white/60">
            {language === 'ar' 
              ? 'التحكم بالمركز الإعلامي، المكتبة، أعضاء مجلس الإدارة، والشفافية — رفع الملفات عبر Supabase Storage' 
              : 'Manage the Media Center, Library, Board, and Transparency — file uploads powered by Supabase Storage.'}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/10 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all text-[#f5f3f0] cursor-pointer"
        >
          <LogOut className="w-4 h-4 text-primary-light" />
          <span>{t('adminPage.logout')}</span>
        </button>
      </section>

      {/* Navigation Tabs */}
      <section className="flex flex-wrap items-center gap-2 border-b border-secondary/10 pb-4">
        {[
          { id: 'news', name: language === 'ar' ? 'المركز الإعلامي' : 'Media Center', icon: <Newspaper className="w-4.5 h-4.5" /> },
          { id: 'library', name: t('adminPage.tabLibrary'), icon: <BookOpen className="w-4.5 h-4.5" /> },
          { id: 'articles', name: language === 'ar' ? 'إدارة المقالات' : 'Articles', icon: <FileText className="w-4.5 h-4.5" /> },
          { id: 'board', name: t('adminPage.tabBoard'), icon: <Users className="w-4.5 h-4.5" /> },
          { id: 'transparency', name: t('adminPage.tabTransparency'), icon: <FileText className="w-4.5 h-4.5" /> },
          { id: 'stats', name: language === 'ar' ? 'الإحصائيات' : 'Stats', icon: <span className="font-mono text-sm px-1 leading-none font-bold">#</span> },
          { id: 'settings', name: language === 'ar' ? 'إعدادات الحساب' : 'Account Settings', icon: <KeyRound className="w-4.5 h-4.5" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              if (tab.id === 'articles') {
                window.location.href = '/admin/articles';
                return;
              }
              setActiveTab(tab.id);
              setEditingId(null);
              setSettingsError('');
              setSettingsSuccess('');
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'bg-primary text-white shadow-md'
                : 'text-secondary hover:bg-secondary-light/45 hover:text-primary'
            }`}
          >
            {tab.icon}
            <span>{tab.name}</span>
          </button>
        ))}
      </section>

      {/* Main Content Area */}
      {activeTab === 'settings' ? (
        /* ACCOUNT SETTINGS FORM */
        <div className="max-w-2xl mx-auto bg-white border border-secondary/15 rounded-3xl p-6 sm:p-8 shadow-sm text-right space-y-6">
          <div className="border-b border-secondary/5 pb-3">
            <h2 className="text-lg font-extrabold text-secondary flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-primary" />
              <span>{language === 'ar' ? 'إعدادات أمان حساب المدير' : 'Admin Account Security Settings'}</span>
            </h2>
            <p className="text-xs text-secondary/50 mt-1">
              {language === 'ar' ? 'تعديل البريد الإلكتروني وكلمة المرور وتحديثها بشكل مشفر في خوادم التوثيق' : 'Securely update your email and password credentials.'}
            </p>
          </div>

          <form onSubmit={handleUpdateAccount} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-secondary/70">{language === 'ar' ? 'البريد الإلكتروني الحالي / الجديد' : 'Current/New Email'}</label>
                <input 
                  type="email" 
                  value={newEmail} 
                  onChange={e => setNewEmail(e.target.value)} 
                  className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary font-semibold" 
                  required 
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-secondary/70">{language === 'ar' ? 'كلمة المرور الحالية (لإثبات الهوية)' : 'Current Password (To verify)'}</label>
                <input 
                  type="password" 
                  value={currentPassword} 
                  onChange={e => setCurrentPassword(e.target.value)} 
                  className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary font-semibold" 
                  required 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-secondary/5 pt-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-secondary/70">{language === 'ar' ? 'كلمة المرور الجديدة (اختياري)' : 'New Password (Optional)'}</label>
                <input 
                  type="password" 
                  placeholder="••••••••"
                  value={newPassword} 
                  onChange={e => setNewPassword(e.target.value)} 
                  className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary font-semibold" 
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-secondary/70">{language === 'ar' ? 'تأكيد كلمة المرور الجديدة' : 'Confirm New Password'}</label>
                <input 
                  type="password" 
                  placeholder="••••••••"
                  value={confirmPassword} 
                  onChange={e => setConfirmPassword(e.target.value)} 
                  className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary font-semibold" 
                />
              </div>
            </div>

            {settingsError && (
              <p className="text-xs text-red-600 font-semibold bg-red-50 p-2.5 rounded-lg border border-red-100 text-center">
                {settingsError}
              </p>
            )}

            {settingsSuccess && (
              <p className="text-xs text-emerald-600 font-semibold bg-emerald-50 p-2.5 rounded-lg border border-emerald-100 text-center">
                {settingsSuccess}
              </p>
            )}

            <button 
              type="submit" 
              disabled={actionLoading}
              className="w-full bg-primary hover:bg-primary-hover text-white py-3 rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              <span>{language === 'ar' ? 'حفظ إعدادات الحساب' : 'Save Account Settings'}</span>
            </button>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: List items to manage */}
          <div className="lg:col-span-7 bg-white border border-secondary/15 rounded-3xl p-6 shadow-sm space-y-4">
            <h2 className="text-base sm:text-lg font-extrabold text-secondary border-b border-secondary/5 pb-3">
              {language === 'ar' ? 'العناصر الحالية في السحابة' : 'Current Live Items'}
            </h2>

            <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
              {/* news tab items list */}
              {activeTab === 'news' && newsList.map(item => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-xl border border-secondary/10 hover:border-primary/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <img src={item.imageUrl || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=80"} className="w-12 h-12 rounded-lg object-cover" />
                    <div>
                      <h3 className="font-bold text-sm text-secondary line-clamp-1">{item.title}</h3>
                      <p className="text-[10px] text-secondary/40 font-semibold">
                        {item.date} • {item.type === 'announcement' ? (language === 'ar' ? 'إعلان هام' : 'Announcement') : (language === 'ar' ? 'خبر' : 'News')}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => editNewsItem(item)} className="p-2 text-secondary hover:text-primary hover:bg-secondary-light/40 rounded-lg cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                    <button onClick={() => deleteNewsItem(item.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}

              {/* library tab items list */}
              {activeTab === 'library' && libraryList.map(item => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-xl border border-secondary/10 hover:border-primary/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-light text-primary rounded-lg flex items-center justify-center"><BookOpen className="w-5 h-5" /></div>
                    <div>
                      <h3 className="font-bold text-sm text-secondary line-clamp-1">{item.title}</h3>
                      <p className="text-[10px] text-secondary/50 font-bold">{item.isNewMuslim ? '★ كتب المسلم الجديد' : 'مادة دعوية عامة'}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => editLibraryItem(item)} className="p-2 text-secondary hover:text-primary hover:bg-secondary-light/40 rounded-lg cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                    <button onClick={() => deleteLibraryItem(item.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}

              {/* board tab items list */}
              {activeTab === 'board' && boardList.map(item => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-xl border border-secondary/10 hover:border-primary/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <img src={item.imageUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80"} className="w-10 h-10 rounded-full object-cover" />
                    <div>
                      <h3 className="font-bold text-sm text-secondary">{item.name}</h3>
                      <p className="text-[10px] font-semibold text-primary">{item.role}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => editBoardItem(item)} className="p-2 text-secondary hover:text-primary hover:bg-secondary-light/40 rounded-lg cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                    <button onClick={() => deleteBoardItem(item.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}

              {/* transparency tab items list */}
              {activeTab === 'transparency' && docList.map(item => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-xl border border-secondary/10 hover:border-primary/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-secondary-light text-secondary rounded-lg flex items-center justify-center"><FileText className="w-5 h-5" /></div>
                    <div>
                      <h3 className="font-bold text-sm text-secondary line-clamp-1">{item.title}</h3>
                      <p className="text-[10px] text-secondary/40 font-semibold">{item.size} • {item.date}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => editDocItem(item)} className="p-2 text-secondary hover:text-primary hover:bg-secondary-light/40 rounded-lg cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                    <button onClick={() => deleteDocItem(item.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
              {/* stats tab items list */}
              {activeTab === 'stats' && statsList.map((item, index) => (
                <div key={item.id || index} className="flex items-center justify-between p-3 rounded-xl border border-secondary/10 hover:border-primary/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-najdi-gold/10 text-najdi-gold rounded-lg flex items-center justify-center font-bold text-lg">{item.value}</div>
                    <div>
                      <h3 className="font-bold text-sm text-secondary line-clamp-1">{item.title_ar || item.title_en}</h3>
                      <p className="text-[10px] text-secondary/40 font-semibold">{item.color}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => editStatItem(item)} className="p-2 text-secondary hover:text-primary hover:bg-secondary-light/40 rounded-lg cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                    <button onClick={() => deleteStatItem(item.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Add / Edit Form */}
          <div className="lg:col-span-5 bg-white border border-secondary/15 rounded-3xl p-6 shadow-sm">
            <h2 className="text-base sm:text-lg font-extrabold text-secondary border-b border-secondary/5 pb-3 flex items-center justify-start gap-1">
              <Plus className="w-5 h-5 text-primary" />
              <span>{editingId ? (language === 'ar' ? 'تعديل العنصر' : 'Edit Item') : (language === 'ar' ? 'إضافة عنصر جديد' : 'Add New Item')}</span>
            </h2>

            {/* NEWS FORM */}
            {activeTab === 'news' && (
              <form onSubmit={saveNewsItem} className="space-y-4 mt-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-secondary/70">نوع المادة الإعلامية</label>
                  <select 
                    value={newsForm.type || 'news'} 
                    onChange={e => setNewsForm({...newsForm, type: e.target.value})} 
                    className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-2 py-2.5 text-xs font-semibold"
                  >
                    <option value="news">خبر صحفي للجمعية (News)</option>
                    <option value="announcement">إعلان هام للمستفيدين (Announcement)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-secondary/70">{t('adminPage.formTitle')}</label>
                  <input type="text" value={newsForm.title} onChange={e => setNewsForm({...newsForm, title: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary font-semibold" required />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-secondary/70">{t('adminPage.formTitleEn')}</label>
                  <input type="text" value={newsForm.titleEn} onChange={e => setNewsForm({...newsForm, titleEn: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary font-semibold" required />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-secondary/70">{t('adminPage.formDesc')}</label>
                  <textarea rows="3" value={newsForm.desc} onChange={e => setNewsForm({...newsForm, desc: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary leading-relaxed" required></textarea>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-secondary/70">{t('adminPage.formDescEn')}</label>
                  <textarea rows="3" value={newsForm.descEn} onChange={e => setNewsForm({...newsForm, descEn: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary leading-relaxed" required></textarea>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-secondary/70">التاريخ</label>
                    <input type="date" value={newsForm.date} onChange={e => setNewsForm({...newsForm, date: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none" required />
                  </div>
                  
                  {/* DIRECT FILE UPLOAD INPUT */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-secondary/70">رفع صورة الخبر المباشرة</label>
                    <div className="relative">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={e => handleFileUpload(e, 'news', 'imageUrl', setNewsForm)} 
                        className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2 text-xs focus:outline-none" 
                      />
                      {uploadProgress['imageUrl'] > 0 && (
                        <div className="w-full bg-secondary-light/40 rounded-full h-1 mt-1">
                          <div className="bg-primary h-1 rounded-full" style={{ width: `${uploadProgress['imageUrl']}%` }}></div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {newsForm.imageUrl && newsForm.imageUrl !== '#' && (
                  <div className="flex items-center gap-2 p-2 border border-secondary/10 bg-[#faf9f6] rounded-xl mt-2">
                    <img src={newsForm.imageUrl} className="w-10 h-10 object-cover rounded" />
                    <span className="text-[10px] text-emerald-600 font-semibold">✓ تم رفع الصورة وحفظ الرابط بنجاح</span>
                  </div>
                )}
                
                <div className="flex gap-2 pt-2">
                  <button type="submit" disabled={actionLoading} className="flex-1 bg-primary hover:bg-primary-hover text-white py-2.5 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer flex items-center justify-center gap-1">
                    {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{t('adminPage.save')}</span>
                  </button>
                  {editingId && <button type="button" onClick={() => { setEditingId(null); setNewsForm({ title: '', titleEn: '', desc: '', descEn: '', date: '', imageUrl: '', type: 'news' }); }} className="px-4 py-2.5 border border-secondary/15 text-secondary rounded-xl text-xs font-bold hover:bg-secondary-light/45 cursor-pointer">{t('adminPage.cancel')}</button>}
                </div>
              </form>
            )}

            {/* LIBRARY FORM */}
            {activeTab === 'library' && (
              <form onSubmit={saveLibraryItem} className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-secondary/70">{t('adminPage.formTitle')}</label>
                    <input type="text" value={libraryForm.title} onChange={e => setLibraryForm({...libraryForm, title: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none font-semibold" required />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-secondary/70">{t('adminPage.formTitleEn')}</label>
                    <input type="text" value={libraryForm.titleEn} onChange={e => setLibraryForm({...libraryForm, titleEn: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none font-semibold" required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-secondary/70">المؤلف بالعربية</label>
                    <input type="text" value={libraryForm.author} onChange={e => setLibraryForm({...libraryForm, author: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none" required />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-secondary/70">المؤلف بالإنجليزية</label>
                    <input type="text" value={libraryForm.authorEn} onChange={e => setLibraryForm({...libraryForm, authorEn: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none" required />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-secondary/70">{t('adminPage.formLang')}</label>
                    <select value={libraryForm.lang} onChange={e => setLibraryForm({...libraryForm, lang: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-2 py-2.5 text-xs">
                      <option value="ar">العربية</option>
                      <option value="en">English</option>
                      <option value="ur">الأوردو (Urdu)</option>
                      <option value="tl">الفلبينية (Tagalog)</option>
                      <option value="bn">البنغالية (Bengali)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-secondary/70">{t('adminPage.formType')}</label>
                    <select value={libraryForm.type} onChange={e => setLibraryForm({...libraryForm, type: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-2 py-2.5 text-xs">
                      <option value="book">كتاب (Book)</option>
                    </select>
                  </div>
                  <div className="space-y-1 flex flex-col justify-center items-center">
                    <span className="text-[10px] font-bold text-secondary/70 mb-1">{t('adminPage.formIsNewMuslim')}</span>
                    <input type="checkbox" checked={libraryForm.isNewMuslim} onChange={e => setLibraryForm({...libraryForm, isNewMuslim: e.target.checked})} className="w-5 h-5 rounded accent-primary cursor-pointer" />
                  </div>
                </div>
                
                {/* DIRECT FILE UPLOAD FOR BOOK (PDF OR COVER IMAGE) */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-secondary/70">رفع الكتيب أو الملف (PDF / صور)</label>
                  <div className="relative">
                    <input 
                      type="file" 
                      onChange={e => handleFileUpload(e, 'library', 'fileUrl', setLibraryForm)} 
                      className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2 text-xs focus:outline-none" 
                    />
                    {uploadProgress['fileUrl'] > 0 && (
                      <div className="w-full bg-secondary-light/40 rounded-full h-1 mt-1">
                        <div className="bg-primary h-1 rounded-full" style={{ width: `${uploadProgress['fileUrl']}%` }}></div>
                      </div>
                    )}
                  </div>
                </div>

                {libraryForm.fileUrl && libraryForm.fileUrl !== '#' && (
                  <div className="flex items-center gap-1.5 text-[10px] text-emerald-600 font-semibold mt-1">
                    <span>✓ تم رفع ملف المكتبة وحفظ الرابط بنجاح</span>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <button type="submit" disabled={actionLoading} className="flex-1 bg-primary hover:bg-primary-hover text-white py-2.5 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer flex items-center justify-center gap-1">
                    {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{t('adminPage.save')}</span>
                  </button>
                  {editingId && <button type="button" onClick={() => { setEditingId(null); setLibraryForm({ title: '', titleEn: '', author: '', authorEn: '', lang: 'ar', type: 'book', isNewMuslim: false, fileUrl: '#' }); }} className="px-4 py-2.5 border border-secondary/15 text-secondary rounded-xl text-xs font-bold hover:bg-secondary-light/45 cursor-pointer">{t('adminPage.cancel')}</button>}
                </div>
              </form>
            )}

            {/* BOARD FORM */}
            {activeTab === 'board' && (
              <form onSubmit={saveBoardItem} className="space-y-4 mt-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-secondary/70">{t('adminPage.formName')}</label>
                  <input type="text" value={boardForm.name} onChange={e => setBoardForm({...boardForm, name: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none font-semibold" required />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-secondary/70">{t('adminPage.formNameEn')}</label>
                  <input type="text" value={boardForm.nameEn} onChange={e => setBoardForm({...boardForm, nameEn: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none font-semibold" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-secondary/70">{t('adminPage.formRole')}</label>
                    <input type="text" value={boardForm.role} onChange={e => setBoardForm({...boardForm, role: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none" required />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-secondary/70">{t('adminPage.formRoleEn')}</label>
                    <input type="text" value={boardForm.roleEn} onChange={e => setBoardForm({...boardForm, roleEn: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none" required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-secondary/70">نوع العضوية</label>
                    <select value={boardForm.type} onChange={e => setBoardForm({...boardForm, type: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-2 py-2.5 text-xs">
                      <option value="board">مجلس الإدارة (Board)</option>
                      <option value="assembly">الجمعية العمومية (Assembly)</option>
                    </select>
                  </div>
                  
                  {/* DIRECT FILE UPLOAD FOR BOARD MEMBER AVATAR */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-secondary/70">رفع الصورة الشخصية</label>
                    <div className="relative">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={e => handleFileUpload(e, 'board', 'imageUrl', setBoardForm)} 
                        className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2 text-xs focus:outline-none" 
                      />
                      {uploadProgress['imageUrl'] > 0 && (
                        <div className="w-full bg-secondary-light/40 rounded-full h-1 mt-1">
                          <div className="bg-primary h-1 rounded-full" style={{ width: `${uploadProgress['imageUrl']}%` }}></div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {boardForm.imageUrl && boardForm.imageUrl !== '' && (
                  <div className="flex items-center gap-2 p-2 border border-secondary/10 bg-[#faf9f6] rounded-xl mt-2">
                    <img src={boardForm.imageUrl} className="w-10 h-10 object-cover rounded-full" />
                    <span className="text-[10px] text-emerald-600 font-semibold">✓ تم رفع الصورة الشخصية</span>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <button type="submit" disabled={actionLoading} className="flex-1 bg-primary hover:bg-primary-hover text-white py-2.5 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer flex items-center justify-center gap-1">
                    {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{t('adminPage.save')}</span>
                  </button>
                  {editingId && <button type="button" onClick={() => { setEditingId(null); setBoardForm({ name: '', nameEn: '', role: '', roleEn: '', type: 'board', imageUrl: '' }); }} className="px-4 py-2.5 border border-secondary/15 text-secondary rounded-xl text-xs font-bold hover:bg-secondary-light/45 cursor-pointer">{t('adminPage.cancel')}</button>}
                </div>
              </form>
            )}

            {/* DOCUMENTS FORM */}
            {activeTab === 'transparency' && (
              <form onSubmit={saveDocItem} className="space-y-4 mt-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-secondary/70">عنوان الوثيقة بالعربية</label>
                  <input type="text" value={docForm.title} onChange={e => setDocForm({...docForm, title: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none font-semibold" required />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-secondary/70">عنوان الوثيقة بالإنجليزية</label>
                  <input type="text" value={docForm.titleEn} onChange={e => setDocForm({...docForm, titleEn: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none font-semibold" required />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-secondary/70">{t('adminPage.formCategory')}</label>
                    <select value={docForm.category} onChange={e => setDocForm({...docForm, category: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-2 py-2.5 text-xs">
                      <option value="financial">تقرير مالي</option>
                      <option value="governance">سياسة حوكمة</option>
                      <option value="regulations">لائحة وأنظمة</option>
                      <option value="minutes">محضر اجتماع</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-secondary/70">تاريخ الرفع</label>
                    <input type="date" value={docForm.date} onChange={e => setDocForm({...docForm, date: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-2 py-2.5 text-xs" required />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-secondary/70">حجم الملف (مثال: 1.5 MB)</label>
                    <input type="text" placeholder="1.5 MB" value={docForm.size} onChange={e => setDocForm({...docForm, size: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs font-semibold" required />
                  </div>
                </div>

                {/* DIRECT FILE UPLOAD FOR TRANSPARENCY DOCUMENT */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-secondary/70">رفع الوثيقة الرسمية (PDF)</label>
                  <div className="relative">
                    <input 
                      type="file" 
                      onChange={e => handleFileUpload(e, 'documents', 'fileUrl', setDocForm)} 
                      className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2 text-xs focus:outline-none" 
                    />
                    {uploadProgress['fileUrl'] > 0 && (
                      <div className="w-full bg-secondary-light/40 rounded-full h-1 mt-1">
                        <div className="bg-primary h-1 rounded-full" style={{ width: `${uploadProgress['fileUrl']}%` }}></div>
                      </div>
                    )}
                  </div>
                </div>

                {docForm.fileUrl && docForm.fileUrl !== '#' && (
                  <div className="flex items-center gap-1.5 text-[10px] text-emerald-600 font-semibold mt-1">
                    <span>✓ تم رفع الوثيقة بنجاح</span>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <button type="submit" disabled={actionLoading} className="flex-1 bg-primary hover:bg-primary-hover text-white py-2.5 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer flex items-center justify-center gap-1">
                    {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{t('adminPage.save')}</span>
                  </button>
                  {editingId && <button type="button" onClick={() => { setEditingId(null); setDocForm({ title: '', titleEn: '', category: 'financial', date: '', size: '', fileUrl: '#' }); }} className="px-4 py-2.5 border border-secondary/15 text-secondary rounded-xl text-xs font-bold hover:bg-secondary-light/45 cursor-pointer">{t('adminPage.cancel')}</button>}
                </div>
              </form>
            )}

            {/* STATS FORM */}
            {activeTab === 'stats' && (
              <form onSubmit={saveStatItem} className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-secondary/70">القيمة الرقمية (Value)</label>
                    <input type="number" value={statsForm.value} onChange={e => setStatsForm({...statsForm, value: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2.5 text-xs focus:outline-none font-semibold font-mono" required />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-secondary/70">اللون (Color Class)</label>
                    <select value={statsForm.color} onChange={e => setStatsForm({...statsForm, color: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-2 py-2.5 text-xs font-semibold">
                      <option value="text-najdi-gold">ذهبي نجدي (Najdi Gold)</option>
                      <option value="text-primary-light">أخضر فاتح (Primary Light)</option>
                      <option value="text-primary">أخضر أساسي (Primary Green)</option>
                    </select>
                  </div>
                </div>
                
                <div className="space-y-1 border-t border-secondary/10 pt-3">
                  <label className="text-xs font-bold text-secondary/70 text-primary">العنوان الأساسي (Arabic & English)</label>
                  <div className="grid grid-cols-2 gap-3">
                    <input type="text" placeholder="عربي (Arabic)" value={statsForm.title_ar} onChange={e => setStatsForm({...statsForm, title_ar: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2 text-xs focus:outline-none" />
                    <input type="text" placeholder="English (Fallback for empty fields)" value={statsForm.title_en} onChange={e => setStatsForm({...statsForm, title_en: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2 text-xs focus:outline-none" required />
                  </div>
                </div>

                <div className="space-y-2 border-t border-secondary/10 pt-3">
                  <label className="text-xs font-bold text-secondary/70">بقية اللغات (اختياري - سيتم استخدام الإنجليزية كبديل إن تُركت فارغة)</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" placeholder="Español (es)" value={statsForm.title_es} onChange={e => setStatsForm({...statsForm, title_es: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2 text-xs focus:outline-none" />
                    <input type="text" placeholder="Français (fr)" value={statsForm.title_fr} onChange={e => setStatsForm({...statsForm, title_fr: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2 text-xs focus:outline-none" />
                    <input type="text" placeholder="Kiswahili (sw)" value={statsForm.title_sw} onChange={e => setStatsForm({...statsForm, title_sw: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2 text-xs focus:outline-none" />
                    <input type="text" placeholder="اردو (ur)" value={statsForm.title_ur} onChange={e => setStatsForm({...statsForm, title_ur: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2 text-xs focus:outline-none" />
                    <input type="text" placeholder="简体中文 (zh-CN)" value={statsForm.title_zh_CN} onChange={e => setStatsForm({...statsForm, title_zh_CN: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2 text-xs focus:outline-none" />
                    <input type="text" placeholder="Tagalog (tl)" value={statsForm.title_tl} onChange={e => setStatsForm({...statsForm, title_tl: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2 text-xs focus:outline-none" />
                    <input type="text" placeholder="हिन्दी (hi)" value={statsForm.title_hi} onChange={e => setStatsForm({...statsForm, title_hi: e.target.value})} className="w-full bg-[#faf9f6] border border-secondary/15 rounded-xl px-3 py-2 text-xs focus:outline-none" />
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button type="submit" disabled={actionLoading} className="flex-1 bg-primary hover:bg-primary-hover text-white py-2.5 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer flex items-center justify-center gap-1">
                    {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{t('adminPage.save')}</span>
                  </button>
                  {editingId && <button type="button" onClick={() => { setEditingId(null); setStatsForm({ value: 0, color: 'text-najdi-gold', title_ar: '', title_en: '', title_es: '', title_fr: '', title_sw: '', title_ur: '', title_zh_CN: '', title_tl: '', title_hi: '' }); }} className="px-4 py-2.5 border border-secondary/15 text-secondary rounded-xl text-xs font-bold hover:bg-secondary-light/45 cursor-pointer">{t('adminPage.cancel')}</button>}
                </div>
              </form>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
