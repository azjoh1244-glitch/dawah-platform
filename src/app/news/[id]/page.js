"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { db } from '@/utils/db';
import { Calendar, ArrowRight, ArrowLeft, Newspaper, Clock, CornerUpLeft } from 'lucide-react';

export default function NewsDetails({ params }) {
  const { t, dir, language } = useLanguage();
  const router = useRouter();
  const [newsId, setNewsId] = useState(null);
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  // Safely unwrap parameters to support both Next.js 14, 15, and 16
  useEffect(() => {
    async function unwrapParams() {
      try {
        const resolved = await params;
        setNewsId(resolved.id);
      } catch (err) {
        console.error("Failed to resolve route params:", err);
      }
    }
    unwrapParams();
  }, [params]);

  // Load news item from Firestore once ID is resolved
  useEffect(() => {
    if (!newsId) return;

    async function loadItem() {
      try {
        const doc = await db.getNewsItem(newsId);
        setItem(doc);
      } catch (err) {
        console.error("Error fetching news details:", err);
      } finally {
        setLoading(false);
      }
    }
    loadItem();
  }, [newsId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-secondary/50 font-bold">
          {language === 'ar' ? 'جاري تحميل تفاصيل الخبر...' : 'Loading news details...'}
        </p>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 px-4 space-y-6">
        <Newspaper className="w-16 h-16 text-secondary/20 mx-auto" />
        <h2 className="text-xl sm:text-2xl font-extrabold text-secondary font-cairo">
          {language === 'ar' ? 'الخبر غير موجود' : 'News Item Not Found'}
        </h2>
        <p className="text-xs sm:text-sm text-secondary/60">
          {language === 'ar' 
            ? 'نعتذر، يبدو أن الخبر الذي تبحث عنه غير متوفر أو تم حذفه مؤخراً.' 
            : 'Sorry, the news article you are looking for is not available or has been deleted.'}
        </p>
        <Link 
          href="/news"
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white text-xs font-bold rounded-xl shadow-md hover:bg-primary-hover transition-colors"
        >
          {dir === 'rtl' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          <span>{language === 'ar' ? 'العودة للمركز الإعلامي' : 'Back to Media Center'}</span>
        </Link>
      </div>
    );
  }

  const title = language === 'ar' ? item.title : (item.titleEn || item.title);
  const desc = language === 'ar' ? item.desc : (item.descEn || item.desc);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8" style={{ direction: dir }}>
      {/* Navigation and Breadcrumbs */}
      <div className="flex items-center justify-between">
        <Link 
          href="/news"
          className="inline-flex items-center gap-2 text-xs font-bold text-secondary/70 hover:text-primary transition-colors"
        >
          {dir === 'rtl' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          <span>{language === 'ar' ? 'العودة للمركز الإعلامي' : 'Back to Media Center'}</span>
        </Link>
      </div>

      {/* Main Container */}
      <article className="bg-white border border-secondary/10 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        
        {/* Cover Image */}
        {item.imageUrl && (
          <div className="w-full flex items-center justify-center bg-[#faf9f6] relative p-4 border-b border-secondary/5 min-h-[200px]">
            <img 
              src={item.imageUrl} 
              alt={title} 
              className="max-w-full h-auto max-h-[500px] sm:max-h-[600px] object-contain rounded-2xl"
            />
            {/* Overlay Date */}
            <div className={`absolute bottom-6 ${dir === 'rtl' ? 'right-6' : 'left-6'} inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white/90 backdrop-blur-sm text-secondary border border-secondary/5 shadow-sm`}>
              <Calendar className="w-4 h-4 text-primary" />
              <span>{item.date}</span>
            </div>
          </div>
        )}

        {/* Content Box */}
        <div className="p-6 sm:p-10 space-y-6">
          <div className="space-y-3">
            {/* Category tag */}
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold bg-primary-light text-primary border border-primary/10">
              {item.type === 'announcement' 
                ? (language === 'ar' ? 'إعلان هام' : 'Announcement') 
                : (language === 'ar' ? 'تغطية إعلامية' : 'News')}
            </span>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-secondary leading-snug font-cairo">
              {title}
            </h1>
          </div>

          <hr className="border-secondary/5" />

          {/* Description Body */}
          <div className="text-sm sm:text-base text-secondary/80 leading-relaxed whitespace-pre-line space-y-4">
            {desc}
          </div>

        </div>
      </article>
      
      {/* Najdi Quote Element or Donation elements */}
      <div className="bg-gradient-to-br from-primary-light via-white to-primary-light/60 border border-primary/20 rounded-3xl p-6 sm:p-8 text-center space-y-4">
        <p className="text-base sm:text-lg font-extrabold text-secondary leading-relaxed font-cairo">
          {language === 'ar' 
            ? 'ساهم في دعم برامج ومشاريع الجمعية للدعوة وتوعية الجاليات بالدرعية' 
            : 'Contribute to supporting the programs of the Dawah Association in Diriyah'}
        </p>
        <Link 
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-secondary hover:bg-secondary-hover text-white text-xs font-bold rounded-xl shadow-md transition-colors"
        >
          <CornerUpLeft className="w-4 h-4 text-primary-light" />
          <span>{language === 'ar' ? 'دعم الجمعية عبر الحساب الرسمي' : 'Support the Association Page'}</span>
        </Link>
      </div>

    </div>
  );
}
