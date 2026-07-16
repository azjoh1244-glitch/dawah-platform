"use client";

import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { db } from '@/utils/db';
import { FileText, Download, Eye, Calendar, HardDrive, Shield } from 'lucide-react';

export default function Transparency() {
  const { t, dir, language } = useLanguage();
  const [documents, setDocuments] = useState([]);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    async function loadData() {
      const docs = await db.getDocuments();
      setDocuments(docs);
    }
    loadData();
  }, []);

  const categories = [
    { id: 'all', name: language === 'ar' ? 'الكل' : 'All' },
    { id: 'financial', name: t('transparencyPage.categoryFinancial') },
    { id: 'governance', name: t('transparencyPage.categoryGovernance') },
    { id: 'regulations', name: t('transparencyPage.categoryRegulations') },
    { id: 'minutes', name: t('transparencyPage.categoryMinutes') || (language === 'ar' ? 'المحاضر' : 'Meeting Minutes') },
  ];

  const filteredDocs = activeTab === 'all' 
    ? documents 
    : documents.filter(doc => doc.category === activeTab);

  return (
    <div className="space-y-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" style={{ direction: dir }}>
      {/* Page Header */}
      <section className="text-center space-y-4 max-w-3xl mx-auto">
        <span className="text-primary font-bold text-xs uppercase tracking-widest bg-primary-light px-3 py-1 rounded-full border border-primary/10">
          {language === 'ar' ? 'الشفافية والحوكمة' : 'Transparency & Governance'}
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-secondary text-glow">
          {t('transparencyPage.title')}
        </h1>
        <div className="w-16 h-1 bg-primary mx-auto my-3 rounded-full"></div>
        <p className="text-sm sm:text-base text-secondary/80 leading-relaxed">
          {t('transparencyPage.subtitle')}
        </p>
      </section>

      {/* Tabs / Filter Navigation */}
      <section className="flex flex-wrap items-center justify-center gap-2 border-b border-secondary/10 pb-4">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveTab(cat.id)}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeTab === cat.id
                ? 'bg-primary text-white shadow-md shadow-primary/10'
                : 'text-secondary hover:bg-secondary-light/45 hover:text-primary'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </section>

      {/* Documents Grid / List */}
      <section className="pt-2">
        {filteredDocs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredDocs.map((doc) => (
              <div 
                key={doc.id}
                className="bg-white border border-secondary/10 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300 flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      doc.category === 'financial' 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                        : doc.category === 'governance'
                        ? 'bg-blue-50 text-blue-700 border border-blue-100'
                        : doc.category === 'minutes'
                        ? 'bg-purple-50 text-purple-700 border border-purple-100'
                        : 'bg-amber-50 text-amber-700 border border-amber-100'
                    }`}>
                      {doc.category === 'financial' 
                        ? (language === 'ar' ? 'تقرير مالي' : 'Financial')
                        : doc.category === 'governance'
                        ? (language === 'ar' ? 'حوكمة وسياسات' : 'Governance')
                        : doc.category === 'minutes'
                        ? (language === 'ar' ? 'المحاضر' : 'Meeting Minutes')
                        : (language === 'ar' ? 'لوائح وأنظمة' : 'Regulations')}
                    </span>
                    <span className="text-[10px] font-semibold text-secondary/40 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {doc.date}
                    </span>
                  </div>
                  
                  <div className="flex gap-3 pt-1">
                    <div className="p-3 bg-secondary-light/40 text-secondary rounded-xl group-hover:bg-primary-light group-hover:text-primary transition-colors duration-300 flex-shrink-0">
                      <FileText className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-sm sm:text-base text-secondary group-hover:text-primary transition-colors duration-200 line-clamp-2 leading-relaxed">
                      {language === 'ar' ? doc.title : (doc.titleEn || doc.title)}
                    </h3>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-secondary/5 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-secondary/50 flex items-center gap-1">
                    <HardDrive className="w-3.5 h-3.5" />
                    {doc.size}
                  </span>

                  <div className="flex gap-2">
                    <button
                      onClick={() => window.open(doc.fileUrl, '_blank')}
                      className="p-2.5 rounded-lg text-secondary hover:text-primary hover:bg-secondary-light/45 transition-colors border border-secondary/10 cursor-pointer"
                      title={t('transparencyPage.viewFile')}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold text-white bg-primary hover:bg-primary-hover shadow-md hover:shadow-primary/10 transition-all duration-200 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'تحميل' : 'Download'}</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white border border-dashed border-secondary/20 rounded-3xl space-y-4">
            <Shield className="w-12 h-12 text-secondary/30 mx-auto" />
            <p className="text-sm text-secondary/50 font-semibold">
              {t('transparencyPage.emptyText')}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
