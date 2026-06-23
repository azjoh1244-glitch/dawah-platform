"use client";

import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { db } from '@/utils/db';
import { Eye, Rocket, Heart, Users, ShieldCheck, Crown, User } from 'lucide-react';

// أيقونة الشخص الأنيقة بدلاً من الصور الوهمية
function MemberAvatar({ name, role, size = 'lg' }) {
  const initials = name
    ? name.replace(/[أإا]/g, 'ا').replace(/د\.|م\.|أ\.|هـ/g, '').trim().split(' ').slice(0, 2).map(w => w[0] || '').join('')
    : '؟';
  const isPresident = role.includes('رئيس') || role.toLowerCase().includes('chairman');
  const isVice = role.includes('نائب') || role.toLowerCase().includes('vice');

  const bgColor = isPresident ? 'bg-najdi-gold/15 border-najdi-gold/40' : isVice ? 'bg-primary-light border-primary/30' : 'bg-secondary-light border-secondary/20';
  const iconColor = isPresident ? 'text-najdi-gold' : isVice ? 'text-primary' : 'text-secondary/60';

  if (size === 'lg') {
    return (
      <div className={`w-20 h-20 rounded-full ${bgColor} border-2 flex items-center justify-center flex-shrink-0`}>
        {isPresident
          ? <Crown className={`w-9 h-9 ${iconColor}`} strokeWidth={1.5} />
          : <User className={`w-9 h-9 ${iconColor}`} strokeWidth={1.5} />
        }
      </div>
    );
  }
  return (
    <div className={`w-12 h-12 rounded-full ${bgColor} border flex items-center justify-center flex-shrink-0`}>
      <User className={`w-5 h-5 ${iconColor}`} strokeWidth={1.5} />
    </div>
  );
}

export default function About() {
  const { t, dir, language } = useLanguage();
  const [boardMembers, setBoardMembers] = useState([]);
  const [assemblyMembers, setAssemblyMembers] = useState([]);
  const [activeTab, setActiveTab] = useState('board'); // 'board' | 'assembly'

  useEffect(() => {
    async function loadData() {
      const members = await db.getBoard();
      setBoardMembers(members.filter(m => m.type === 'board'));
      setAssemblyMembers(members.filter(m => m.type === 'assembly'));
    }
    loadData();
  }, []);

  const valuesItems = [
    { icon: <Heart className="w-7 h-7 text-primary" strokeWidth={1.5} />, title: t('aboutPage.values.sincerity') },
    { icon: <ShieldCheck className="w-7 h-7 text-najdi-gold" strokeWidth={1.5} />, title: t('aboutPage.values.professionalism') },
    { icon: <Rocket className="w-7 h-7 text-primary" strokeWidth={1.5} />, title: t('aboutPage.values.creativity') },
    { icon: <Users className="w-7 h-7 text-najdi-gold" strokeWidth={1.5} />, title: t('aboutPage.values.cooperation') },
  ];

  return (
    <div className="space-y-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" style={{ direction: dir }}>

      {/* Page Header */}
      <section className="text-center space-y-4 max-w-3xl mx-auto pt-4">
        <span className="text-primary font-bold text-xs uppercase tracking-widest bg-primary-light px-4 py-1.5 rounded-full border border-primary/15">
          {language === 'ar' ? 'البطاقة التعريفية' : 'Introduction'}
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-secondary text-glow">
          {t('aboutPage.title')}
        </h1>
        <div className="w-14 h-1 bg-primary mx-auto rounded-full"></div>
        <p className="text-sm sm:text-base text-secondary/75 leading-relaxed max-w-2xl mx-auto">
          {language === 'ar'
            ? 'جمعية الدعوة والإرشاد وتوعية الجاليات بالدرعية هي مؤسسة أهلية غير ربحية، تأسست لتكون منارة علمية ودعوية في قلب عاصمة الدولة السعودية الأولى، مستلهمةً من تاريخ الدرعية العريق. رسالتها نشر قيم الوسطية والاعتدال، وتوعية الجاليات المقيمة وفق مستهدفات رؤية المملكة 2030 في تعزيز القيم الإسلامية والهوية الوطنية.'
            : 'The Diriyah Dawah, Guidance and Community Education Association is a non-profit civil institution established to be a scientific and dawah beacon in the heart of the first Saudi capital, spreading values of moderation and raising awareness among resident communities in alignment with Vision 2030.'}
        </p>
      </section>

      {/* المدير التنفيذي */}
      <section className="bg-primary-light/40 border border-primary/20 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 max-w-3xl mx-auto">
        <div className="w-20 h-20 rounded-full bg-primary/15 border-2 border-primary/30 flex items-center justify-center flex-shrink-0">
          <Crown className="w-9 h-9 text-primary" strokeWidth={1.5} />
        </div>
        <div className="text-center sm:text-right space-y-1.5">
          <span className="text-xs font-bold text-primary uppercase tracking-wider bg-primary/10 px-3 py-0.5 rounded-full">
            {language === 'ar' ? 'المدير التنفيذي' : 'Executive Director'}
          </span>
          <h2 className="text-xl font-extrabold text-secondary">
            {language === 'ar' ? 'عبد العزيز بن محمد آل طالب' : 'Abdulaziz bin Muhammad Al-Talib'}
          </h2>
          <p className="text-sm text-secondary/60 font-semibold" dir="ltr">+966 55 400 9947</p>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl border border-secondary/10 shadow-sm p-8 hover:shadow-xl hover:border-primary/20 transition-all duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-1.5 h-full bg-primary"></div>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-primary-light rounded-xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <Eye className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <h2 className="text-xl font-extrabold text-secondary">{t('aboutPage.visionTitle')}</h2>
          </div>
          <p className="text-sm sm:text-base text-secondary/70 leading-relaxed">{t('aboutPage.visionText')}</p>
        </div>

        <div className="bg-white rounded-2xl border border-secondary/10 shadow-sm p-8 hover:shadow-xl hover:border-najdi-gold/30 transition-all duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-1.5 h-full bg-najdi-gold"></div>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-najdi-gold/10 rounded-xl flex items-center justify-center text-najdi-gold group-hover:scale-110 transition-transform">
              <Rocket className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <h2 className="text-xl font-extrabold text-secondary">{t('aboutPage.missionTitle')}</h2>
          </div>
          <p className="text-sm sm:text-base text-secondary/70 leading-relaxed">{t('aboutPage.missionText')}</p>
        </div>
      </section>

      {/* Values */}
      <section className="space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-secondary">{t('aboutPage.valuesTitle')}</h2>
          <div className="w-10 h-0.5 bg-najdi-gold mx-auto"></div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {valuesItems.map((val, i) => (
            <div key={i}
              className="bg-white border border-secondary/10 p-6 rounded-2xl text-center flex flex-col items-center gap-4 hover:-translate-y-1 hover:shadow-md hover:border-primary/30 transition-all duration-300">
              <div className="w-14 h-14 rounded-full bg-secondary-light/40 border border-secondary/10 flex items-center justify-center">
                {val.icon}
              </div>
              <h3 className="font-bold text-sm text-secondary">{val.title}</h3>
            </div>
          ))}
        </div>
      </section>

      {/* ━━━━━━ Governance Tabs ━━━━━━ */}
      <section className="space-y-8 pt-8 border-t border-secondary/10">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-secondary">
            {language === 'ar' ? 'الهيكل الإداري والحوكمة' : 'Administrative Structure & Governance'}
          </h2>
          <p className="text-sm text-secondary/55">
            {language === 'ar' ? 'عرض أعضاء مجلس الإدارة والجمعية العمومية للجمعية بما يضمن الشفافية والحوكمة الرشيدة.' : 'Displaying board and assembly members to ensure transparency and good governance.'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex gap-2 bg-secondary-light/30 p-1.5 rounded-2xl w-fit">
          <button
            onClick={() => setActiveTab('board')}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${activeTab === 'board' ? 'bg-primary text-white shadow-md' : 'text-secondary hover:text-primary'}`}
          >
            {t('aboutPage.boardTitle')} ({boardMembers.length})
          </button>
          <button
            onClick={() => setActiveTab('assembly')}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${activeTab === 'assembly' ? 'bg-secondary text-white shadow-md' : 'text-secondary hover:text-secondary-hover'}`}
          >
            {t('aboutPage.assemblyTitle')} ({assemblyMembers.length})
          </button>
        </div>

        {/* Board Members */}
        {activeTab === 'board' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {boardMembers.map((member) => (
              <div key={member.id}
                className="bg-white border border-secondary/10 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-primary/20 transition-all duration-300 flex items-center gap-5 group">
                <MemberAvatar name={language === 'ar' ? member.name : (member.nameEn || member.name)} role={member.role} size="lg" />
                <div className="min-w-0">
                  <h3 className="font-extrabold text-sm sm:text-base text-secondary group-hover:text-primary transition-colors leading-snug">
                    {language === 'ar' ? member.name : (member.nameEn || member.name)}
                  </h3>
                  <span className="text-[11px] font-bold mt-1.5 px-2.5 py-0.5 rounded-full bg-primary-light text-primary border border-primary/10 inline-block">
                    {language === 'ar' ? member.role : (member.roleEn || member.role)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Assembly Members */}
        {activeTab === 'assembly' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {assemblyMembers.map((member, idx) => (
              <div key={member.id}
                className="bg-white border border-secondary/10 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-secondary/30 transition-all duration-300 flex items-center gap-4 group">
                <MemberAvatar name={language === 'ar' ? member.name : (member.nameEn || member.name)} role={member.role} size="sm" />
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-secondary group-hover:text-primary transition-colors leading-snug truncate">
                    {language === 'ar' ? member.name : (member.nameEn || member.name)}
                  </h3>
                  <span className="text-[10px] text-secondary/50 font-semibold">
                    {language === 'ar' ? member.role : (member.roleEn || member.role)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
