"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { db } from '@/utils/db';
import Link from 'next/link';
import { Calendar, ArrowLeft, ArrowRight, Loader2, Globe, Home } from 'lucide-react';
// Import Quill css for proper rendering of the HTML content
import 'react-quill-new/dist/quill.snow.css';

export default function ArticleDetail() {
  const { id } = useParams();
  const router = useRouter();
  const { t, dir, language } = useLanguage();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadArticle() {
      try {
        const data = await db.getArticles();
        const found = data.find(item => item.id === id);
        
        // If article exists but doesn't match the current language, we might redirect or show a warning.
        // For strict compliance: if it doesn't match, we still render it but it's isolated.
        if (found) {
          setArticle(found);
        } else {
          router.push('/articles');
        }
      } catch (err) {
        console.error("Error loading article:", err);
      } finally {
        setLoading(false);
      }
    }
    loadArticle();
  }, [id, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!article) return null;

  return (
    <div className="pt-28 pb-20 min-h-screen bg-gray-50" style={{ direction: dir }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs font-bold text-secondary/60 mb-8 overflow-x-auto whitespace-nowrap pb-2">
          <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
            <Home className="w-3.5 h-3.5" />
            {t('nav.home') || (language === 'ar' ? 'الرئيسية' : 'Home')}
          </Link>
          <span>/</span>
          <Link href="/articles" className="hover:text-primary transition-colors">
            {t('nav.articles') || (language === 'ar' ? 'المقالات' : 'Articles')}
          </Link>
          <span>/</span>
          <span className="text-secondary truncate max-w-[200px] sm:max-w-xs">{article.title}</span>
        </nav>

        <article className="bg-white rounded-3xl shadow-sm border border-secondary/10 overflow-hidden">
          {/* Header Section */}
          {article.imageUrl && (
            <div className="w-full h-[300px] sm:h-[400px] relative">
              <img 
                src={article.imageUrl} 
                alt={article.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
              
              <div className="absolute bottom-6 px-6 sm:px-10 text-white w-full">
                <div className="flex items-center gap-4 text-xs font-bold mb-3 opacity-90">
                  <span className="flex items-center gap-1.5 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/20">
                    <Calendar className="w-4 h-4" />
                    {article.date}
                  </span>
                  <span className="flex items-center gap-1.5 bg-primary/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-primary/20">
                    <Globe className="w-4 h-4" />
                    {article.language.toUpperCase()}
                  </span>
                  {article.author && (
                    <span className="flex items-center gap-1.5 bg-najdi-gold/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-najdi-gold/20">
                      {article.author}
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight text-glow-sm">
                  {article.title}
                </h1>
              </div>
            </div>
          )}

          {/* Title if no image */}
          {!article.imageUrl && (
            <div className="px-6 sm:px-10 pt-10 pb-6 border-b border-secondary/10">
              <div className="flex items-center gap-4 text-xs font-bold mb-4 text-secondary/50">
                <span className="flex items-center gap-1.5 bg-secondary-light/40 px-3 py-1.5 rounded-lg">
                  <Calendar className="w-4 h-4" />
                  {article.date}
                </span>
                <span className="flex items-center gap-1.5 bg-primary-light/40 text-primary px-3 py-1.5 rounded-lg">
                  <Globe className="w-4 h-4" />
                  {article.language.toUpperCase()}
                </span>
                {article.author && (
                  <span className="flex items-center gap-1.5 bg-najdi-gold/20 text-najdi-gold px-3 py-1.5 rounded-lg">
                    {article.author}
                  </span>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-secondary leading-tight">
                {article.title}
              </h1>
            </div>
          )}

          {/* Article Body Content */}
          <div className="px-6 sm:px-10 py-10">
            {/* 
              We use the 'ql-editor' class from React Quill to ensure 
              the HTML content renders with the exact same styles as the editor 
            */}
            <div 
              className="ql-editor prose prose-lg max-w-none text-secondary/80 leading-relaxed font-medium
                prose-headings:font-bold prose-headings:text-secondary prose-a:text-primary hover:prose-a:text-primary-hover
                prose-img:rounded-2xl prose-img:border prose-img:border-secondary/10 prose-img:shadow-sm"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
          </div>

          {/* Footer Navigation */}
          <div className="px-6 sm:px-10 py-6 border-t border-secondary/10 bg-gray-50 flex justify-between items-center">
            <Link 
              href="/articles"
              className="flex items-center gap-2 text-sm font-bold text-secondary hover:text-primary transition-colors bg-white px-5 py-2.5 rounded-xl border border-secondary/10 shadow-sm hover:shadow-md"
            >
              {dir === 'rtl' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              {language === 'ar' ? 'العودة للمقالات' : 'Back to Articles'}
            </Link>
          </div>
        </article>

      </div>
    </div>
  );
}
