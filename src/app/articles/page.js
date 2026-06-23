"use client";

import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { db } from '@/utils/db';
import Link from 'next/link';
import { Newspaper, Calendar, Globe, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';

export default function ArticlesPage() {
  const { t, dir, language } = useLanguage();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadArticles() {
      try {
        const data = await db.getArticles();
        // Filter directly based on the current visitor's language as strictly requested!
        const langFiltered = data.filter(item => item.language === language);
        setArticles(langFiltered);
      } catch (err) {
        console.error("Error loading articles:", err);
      } finally {
        setLoading(false);
      }
    }
    loadArticles();
  }, [language]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="pt-28 pb-16 min-h-screen relative" style={{ direction: dir }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Page Header */}
        <section className="text-center space-y-4 max-w-3xl mx-auto">
          <span className="text-primary font-bold text-xs uppercase tracking-widest bg-primary-light px-3 py-1 rounded-full border border-primary/10">
            {t('nav.articles') || (language === 'ar' ? 'المقالات' : 'Articles')}
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-secondary text-glow">
            {language === 'ar' ? 'أحدث المقالات' : 'Latest Articles'}
          </h1>
          <div className="w-16 h-1 bg-primary mx-auto my-3 rounded-full"></div>
          <p className="text-sm sm:text-base text-secondary/80 leading-relaxed">
            {language === 'ar' 
              ? 'تصفح أحدث المقالات والمواضيع المكتوبة خصيصاً بلغتك.' 
              : 'Browse the latest articles and topics written specifically in your language.'}
          </p>
        </section>

        {/* Articles List */}
        {articles.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-secondary/10 shadow-sm">
            <Newspaper className="w-16 h-16 text-secondary/20 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-secondary mb-2">
              {language === 'ar' ? 'لا توجد مقالات' : 'No Articles Found'}
            </h3>
            <p className="text-secondary/60">
              {language === 'ar' 
                ? 'لم يتم إضافة أي مقال بهذه اللغة حتى الآن.' 
                : 'No articles have been added in this language yet.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articles.map((article) => (
              <Link 
                href={`/articles/${article.id}`} 
                key={article.id}
                className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl border border-secondary/10 hover:border-primary/30 transition-all duration-300 group flex flex-col"
              >
                {/* Featured Image */}
                {article.imageUrl ? (
                  <div className="h-56 w-full relative overflow-hidden bg-secondary-light/30">
                    <img 
                      src={article.imageUrl} 
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                ) : (
                  <div className="h-56 w-full bg-gradient-to-br from-secondary-light/50 to-secondary-light flex items-center justify-center">
                    <Newspaper className="w-16 h-16 text-secondary/20" />
                  </div>
                )}

                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-4 text-[11px] font-bold text-secondary/50 mb-3">
                    <span className="flex items-center gap-1.5 bg-secondary-light/40 px-2 py-1 rounded-lg">
                      <Calendar className="w-3.5 h-3.5" />
                      {article.date}
                    </span>
                  </div>

                  <h3 className="text-xl font-extrabold text-secondary group-hover:text-primary transition-colors mb-4 line-clamp-2 leading-relaxed">
                    {article.title}
                  </h3>

                  <div className="mt-auto pt-4 border-t border-secondary/10 flex items-center justify-between text-primary font-bold text-sm">
                    <span className="group-hover:translate-x-1 transition-transform">
                      {t('news.readMore') || (language === 'ar' ? 'اقرأ المزيد' : 'Read More')}
                    </span>
                    {dir === 'rtl' ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
