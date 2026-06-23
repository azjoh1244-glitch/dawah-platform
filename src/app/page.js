"use client";

import React, { useState, useEffect } from 'react';

// دالة تنسيق الأرقام آمنة من مشكلة Hydration
function formatNum(n) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
import Image from 'next/image';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { db } from '@/utils/db';
import { ArrowLeft, ArrowRight, Calendar, Bookmark, Globe, BookOpen, Users, Heart, CheckCircle } from 'lucide-react';
import NajdiBuilding from '@/components/NajdiBuilding';
import NajdiPattern from '@/components/NajdiPattern';

// تأثير الحركة العائمة — بدون framer-motion dependency issues
function FloatingImage() {
  return (
    <div className="relative w-full max-w-md mx-auto flex items-center justify-center">
      {/* Glow rings */}
      <div className="absolute w-72 h-72 rounded-full bg-primary/10 animate-ping pointer-events-none" style={{ animationDuration: '3s' }}></div>
      <div className="absolute w-64 h-64 rounded-full bg-primary/10 pointer-events-none"></div>
      {/* Floating image */}
      <div className="animate-float relative z-10 drop-shadow-2xl">
        <Image
          src="/logo.png"
          alt="جمعية الدعوة والإرشاد وتوعية الجاليات بالدرعية"
          width={340}
          height={340}
          priority
          className="object-contain w-full max-w-[320px] sm:max-w-[340px]"
        />
      </div>
      {/* Decorative Najdi corner accents */}
      <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-primary/30 rounded-tr-lg"></div>
      <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-primary/30 rounded-tl-lg"></div>
      <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-primary/30 rounded-br-lg"></div>
      <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-primary/30 rounded-bl-lg"></div>
    </div>
  );
}

export default function Home() {
  const { t, dir, language } = useLanguage();
  const [news, setNews] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [toastMessage, setToastMessage] = useState('');
  const [stats, setStats] = useState({ items: [] });
  const [animatedStats, setAnimatedStats] = useState([]);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  useEffect(() => {
    async function loadData() {
      const dbNews = await db.getNews();
      setNews(dbNews.slice(0, 3)); // Show top 3 news items on home page
      const dbAnnouncements = await db.getAnnouncements();
      setAnnouncements(dbAnnouncements.slice(0, 2)); // Show top 2 announcements on home page
      const dbStats = await db.getStats();
      if (dbStats && dbStats.items) setStats(dbStats);
    }
    loadData();
  }, []);

  useEffect(() => {
    if (!stats.items || stats.items.length === 0) return;
    const duration = 1800;
    const steps = 40;
    const stepTime = duration / steps;
    let currentStep = 0;
    
    setAnimatedStats(stats.items.map(s => ({ ...s, value: 0 })));

    const interval = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      
      setAnimatedStats(stats.items.map(s => ({
        ...s,
        value: Math.floor(s.value * eased)
      })));

      if (currentStep >= steps) {
        setAnimatedStats(stats.items);
        clearInterval(interval);
      }
    }, stepTime);
    return () => clearInterval(interval);
  }, [stats]);

  // مجالات العمل
  const workDomains = [
    {
      icon: <Globe className="w-7 h-7 text-primary" strokeWidth={1.5} />,
      title: language === 'ar' ? 'توعية الجاليات' : 'Community Education',
      desc: language === 'ar' ? 'تثقيف الجاليات المقيمة بمبادئ الإسلام الوسطي' : 'Educating communities on moderate Islamic principles'
    },
    {
      icon: <BookOpen className="w-7 h-7 text-primary" strokeWidth={1.5} />,
      title: language === 'ar' ? 'الدعوة إلى الإسلام' : 'Calling to Islam',
      desc: language === 'ar' ? 'نشر رسالة الإسلام الصحيحة والدعوة إليه بالحكمة والموعظة الحسنة' : 'Spreading the true message of Islam with wisdom and good counsel'
    },
    {
      icon: <Users className="w-7 h-7 text-primary" strokeWidth={1.5} />,
      title: language === 'ar' ? 'رعاية المهتدين' : 'Convert Support',
      desc: language === 'ar' ? 'برامج متكاملة لرعاية المسلمين الجدد ودعمهم' : 'Comprehensive support programs for new Muslims'
    },
    {
      icon: <Heart className="w-7 h-7 text-primary" strokeWidth={1.5} />,
      title: language === 'ar' ? 'الأنشطة الدعوية' : 'Dawah Activities',
      desc: language === 'ar' ? 'محاضرات وكلمات دعوية ومناشط في المجتمع' : 'Lectures, speeches and community engagement events'
    }
  ];

  return (
    <div className="space-y-24" style={{ direction: dir }}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white px-6 py-3.5 rounded-xl shadow-2xl flex items-center gap-2 border border-emerald-500 font-semibold animate-bounce text-sm">
          <CheckCircle className="w-4.5 h-4.5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ━━━━━━ 1. Hero Section ━━━━━━ */}
      <section className="relative overflow-hidden pt-6 md:pt-12">
        <div className="absolute -top-40 right-0 w-[500px] h-[500px] bg-primary-light/50 rounded-full blur-[140px] -z-10 pointer-events-none"></div>
        <div className="absolute top-60 -left-32 w-[350px] h-[350px] bg-najdi-gold/8 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            {/* Text */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-right">


              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-secondary leading-tight max-w-2xl mx-auto lg:mx-0 text-glow">
                {t('hero.title')}
              </h1>

              <p className="text-base sm:text-lg text-secondary/75 leading-relaxed max-w-xl mx-auto lg:mx-0">
                {language === 'ar'
                  ? 'جمعية الدعوة والإرشاد وتوعية الجاليات بالدرعية هي مؤسسة أهلية غير ربحية، تعمل تحت إشراف المركز الوطني لتنمية القطاع غير الربحي. تأسست لتكون منارة علمية ودعوية في قلب عاصمة الدولة السعودية الأولى، مستلهمةً من تاريخ الدرعية العريق، ورسالتها نشر قيم الوسطية والاعتدال وفق مستهدفات رؤية 2030.'
                  : t('footer.description')}
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2 relative z-20">
                <Link href="/about"
                  className="px-7 py-3.5 rounded-xl text-sm font-bold text-white bg-primary hover:bg-primary-hover shadow-lg hover:shadow-primary/25 transform hover:-translate-y-0.5 transition-all duration-200">
                  {t('hero.learnMore')}
                </Link>
                <Link href="/library"
                  className="px-7 py-3.5 rounded-xl text-sm font-bold text-secondary bg-white hover:bg-secondary-light/40 border border-secondary/15 shadow-sm transform hover:-translate-y-0.5 transition-all duration-200">
                  {t('hero.exploreLibrary')}
                </Link>
              </div>
            </div>

            {/* Floating Image */}
            <div className="lg:col-span-5 flex justify-center">
              <FloatingImage />
            </div>
          </div>
        </div>
      </section>

      {/* ━━━━━━ المبنى التراثي — فاصل زخرفي مندمج بالخلفية ━━━━━━ */}
      <section className="relative -mt-6 mb-0 pointer-events-none select-none" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#FAFAFA]" style={{ zIndex: 2 }}></div>
        <div className="max-w-6xl mx-auto px-4" style={{ opacity: 0.13 }}>
          <NajdiBuilding
            className="w-full h-auto"
            strokeColor="#5E5350"
            accentColor="#c29d66"
          />
        </div>
      </section>

      {/* ━━━━━━ 2. Work Domains (مجالات العمل) ━━━━━━ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-secondary">
            {language === 'ar' ? 'مجالات عملنا الرئيسية' : 'Our Core Work Domains'}
          </h2>
          <div className="w-14 h-1 bg-primary mx-auto rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {workDomains.map((domain, idx) => (
            <div key={idx}
              className="bg-white border border-secondary/10 rounded-2xl p-6 flex flex-col items-center text-center gap-4 shadow-sm hover:shadow-xl hover:border-primary/30 hover:-translate-y-1 transition-all duration-300 group">
              {/* Circle icon (Line Art style) */}
              <div className="w-16 h-16 rounded-full bg-primary-light border border-primary/20 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                {domain.icon}
              </div>
              <h3 className="font-extrabold text-base text-secondary group-hover:text-primary transition-colors">
                {domain.title}
              </h3>
              <p className="text-xs text-secondary/60 leading-relaxed">
                {domain.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ━━━━━━ 3. Stats Section ━━━━━━ */}
      <section className="bg-secondary text-[#f5f3f0] py-16 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[5px] bg-gradient-to-r from-primary via-najdi-gold to-primary"></div>

        {/* ━━ نقوش نجدية مندمجة مع خلفية الإحصائيات ━━ */}
        <div className="absolute inset-0 z-0">
          <NajdiPattern fillColor="#ffffff" opacity={0.03} />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-primary-light">{t('stats.title')}</h2>
            <p className="text-sm text-white/65">{t('stats.subtitle')}</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8">
            {animatedStats.map((stat, i) => {
              const langKey = language === 'ar' ? 'ar' : language.replace('-', '_');
              let label = stat[`title_${langKey}`];
              if (!label) {
                label = stat.title_en || stat.title_ar || "Stat";
              }
              return (
              <div key={stat.id || i}
                className="bg-white/5 border border-white/10 p-6 rounded-2xl flex flex-col items-center text-center hover:bg-white/10 hover:border-primary/40 transition-all duration-300">
                <span
                  suppressHydrationWarning
                  className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-2 font-mono tabular-nums ${stat.color || 'text-primary-light'}`}>
                  {formatNum(stat.value)}+
                </span>
                <span className="text-xs sm:text-sm font-medium text-white/75">{label}</span>
              </div>
            )})}
          </div>
        </div>
      </section>

      {/* ━━━━━━ Bank Account Section ━━━━━━ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-10">
        <div className="bg-white border border-secondary/15 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 hover:shadow-2xl hover:border-primary/25 transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white border border-secondary/10 overflow-hidden flex items-center justify-center flex-shrink-0 p-1">
              <Image
                src="/rajhi-logo.png"
                alt="مصرف الراجحي"
                width={60}
                height={60}
                className="object-contain"
              />
            </div>
            <div className="space-y-1 text-center md:text-right">
              <h3 className="font-extrabold text-sm sm:text-base text-secondary">
                {t('bank.supportText')}
              </h3>
              <p className="text-xs text-secondary/50 font-semibold">
                {language === 'ar' ? 'مصرف الراجحي - الحساب الرسمي المعتمد للجمعية' : 'Al Rajhi Bank - Official approved association account'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 justify-center">
            <div className="bg-[#faf9f6] border border-secondary/15 rounded-xl px-4 py-3.5 flex items-center gap-3 font-mono text-xs sm:text-sm text-secondary font-bold select-all tracking-wider">
              <span>647000010006085522559</span>
            </div>
            <button
              onClick={() => {
                try {
                  navigator.clipboard.writeText("647000010006085522559");
                } catch (err) {
                  console.warn("Clipboard write failed or blocked:", err);
                }
                triggerToast(t('bank.copied'));
              }}
              className="bg-primary hover:bg-primary-hover text-white px-5 py-3.5 rounded-xl text-xs font-bold shadow-md hover:shadow-primary/15 transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>{t('bank.copy')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* ━━━━━━ 4. News & Announcements ━━━━━━ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* News */}
          <div className="lg:col-span-8 space-y-8">
            <div className="border-b border-secondary/10 pb-5">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-secondary mb-2">{t('news.title')}</h2>
              <p className="text-xs text-secondary/55">{t('news.subtitle')}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {news.map((item) => (
                <Link href={`/news/${item.id}`} key={item.id}
                  className="bg-white rounded-2xl overflow-hidden border border-secondary/10 shadow-sm hover:shadow-xl hover:border-primary/30 group transition-all duration-300 block">
                  <div className="h-44 overflow-hidden relative">
                    <img src={item.imageUrl} alt={language === 'ar' ? item.title : (item.titleEn || item.title)}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/90 backdrop-blur-sm text-secondary">
                      <Calendar className="w-3 h-3 text-primary" />{item.date}
                    </span>
                  </div>
                  <div className="p-5 space-y-2.5">
                    <h3 className="font-bold text-sm text-secondary group-hover:text-primary transition-colors line-clamp-2 leading-relaxed">
                      {language === 'ar' ? item.title : (item.titleEn || item.title)}
                    </h3>
                    <p className="text-xs text-secondary/65 line-clamp-2 leading-relaxed">
                      {language === 'ar' ? item.desc : (item.descEn || item.desc)}
                    </p>
                    <div className="pt-1 flex items-center gap-1 text-xs font-bold text-primary">
                      <span>{t('news.readMore')}</span>
                      {dir === 'rtl' ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Announcements */}
          <div className="lg:col-span-4 space-y-6">
            <h2 className="text-xl font-extrabold text-secondary border-b border-secondary/10 pb-5">{t('news.announcements')}</h2>
            <div className="space-y-4">
              {announcements.map((item, index) => (
                <div key={item.id} className={`p-5 rounded-2xl border relative overflow-hidden transition-colors ${
                  index % 2 === 0 
                    ? 'bg-primary-light/60 border-primary/20 hover:bg-primary-light' 
                    : 'bg-najdi-gold/8 border-najdi-gold/25 hover:bg-najdi-gold/15'
                }`}>
                  <div className={`absolute top-0 right-0 w-1.5 h-full rounded-r-none rounded-l-full ${
                    index % 2 === 0 ? 'bg-primary' : 'bg-najdi-gold'
                  }`}></div>
                  <h3 className="font-bold text-sm text-secondary mb-2 pr-3">
                    {language === 'ar' ? item.title : (item.titleEn || item.title)}
                  </h3>
                  <p className="text-xs text-secondary/70 leading-relaxed pr-3">
                    {language === 'ar' ? item.desc : (item.descEn || item.desc)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ━━━━━━ 5. Hadith Quote Banner ━━━━━━ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-primary-light via-white to-primary-light/60 border border-primary/25 rounded-3xl px-8 py-12 text-center space-y-5 relative overflow-hidden shadow-sm">
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-primary to-najdi-gold"></div>
          <div className="absolute bottom-0 left-0 w-full h-[3px] bg-gradient-to-r from-najdi-gold to-primary"></div>

          <p className="text-xl sm:text-2xl md:text-3xl font-extrabold text-secondary leading-relaxed font-cairo text-center">
            «&nbsp;مَنْ دَعَا إِلَى هُدًى كَانَ لَهُ مِنَ الْأَجْرِ مِثْلُ أُجُورِ مَنْ تَبِعَهُ&nbsp;»
          </p>

          <div className="flex flex-col items-center gap-1">
            <span className="text-xs font-bold text-secondary/50 tracking-widest uppercase">
              {language === 'ar' ? 'حديث شريف' : 'Noble Hadith'}
            </span>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary/8 border border-secondary/15 text-xs font-bold text-secondary/70">
              {language === 'ar' ? 'رواه مسلم — صحيح مسلم: 2674' : 'Narrated by Muslim — Sahih Muslim: 2674'}
            </span>
          </div>
        </div>
      </section>

    </div>
  );
}
