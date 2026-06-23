"use client";

import React from 'react';
import Image from 'next/image';
import { useLanguage } from '@/context/LanguageContext';
import { Phone, Mail, MapPin, Award, ExternalLink } from 'lucide-react';

function WhatsAppIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-label="WhatsApp">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.126.554 4.117 1.525 5.847L.057 23.882a.5.5 0 00.611.61l6.116-1.469A11.932 11.932 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.882a9.866 9.866 0 01-5.031-1.376l-.36-.214-3.733.897.911-3.654-.235-.375A9.838 9.838 0 012.118 12C2.118 6.532 6.532 2.118 12 2.118c5.469 0 9.882 4.413 9.882 9.882 0 5.468-4.413 9.882-9.882 9.882z"/>
    </svg>
  );
}

// أيقونة منصة X (تويتر) SVG
function XIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-label="X (Twitter)">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  );
}
import Link from 'next/link';

export default function Footer() {
  const { t, dir, language } = useLanguage();

  return (
    <footer
      className="text-[#f0eeeb] relative pt-14 pb-0"
      style={{ backgroundColor: '#1a2744', direction: dir }}
    >
      {/* الشريط الملوّن العلوي */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-najdi-gold to-primary"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ━━━ الصفوف الثلاثة الرئيسية ━━━ */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pb-12 border-b border-white/10">

          {/* العمود الأيمن: الشعار والنبذة */}
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-white/10 border border-white/15 rounded-xl flex items-center justify-center p-1.5">
                <Image
                  src="/logo.png"
                  alt="شعار الجمعية"
                  width={48}
                  height={48}
                  className="object-contain"
                  style={{ filter: 'brightness(0) invert(1)' }}
                />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-white leading-tight">جمعية الدعوة بالدرعية</h3>
                <span className="text-[11px] text-white/45">Diriyah Dawah Association</span>
              </div>
            </div>

            <p className="text-xs text-white/60 leading-relaxed">
              {t('footer.description')}
            </p>

            {/* أرقام الترخيص */}
            <div className="flex flex-col gap-2 bg-white/5 border border-white/8 p-4 rounded-xl mt-1">
              <a
                href="https://es.ncnp.gov.sa/v5/nonprofits/7072"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs text-white/75 hover:text-primary-light transition-colors group"
              >
                <Award className="h-4 w-4 text-primary flex-shrink-0" />
                <span>{t('footer.license')}</span>
                <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
              <a
                href="https://es.ncnp.gov.sa/v5/nonprofits/7072"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs text-white/75 hover:text-primary-light transition-colors group"
              >
                <Award className="h-4 w-4 text-najdi-gold flex-shrink-0" />
                <span>{t('footer.nationalId')}</span>
                <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
            </div>
          </div>

          {/* العمود الأوسط: الروابط السريعة */}
          <div className="flex flex-col gap-5">
            <h3 className="font-extrabold text-base text-white relative pb-3 after:content-[''] after:absolute after:bottom-0 after:right-0 after:w-10 after:h-0.5 after:bg-primary">
              {language === 'ar' ? 'الروابط السريعة' : 'Quick Links'}
            </h3>
            <nav className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm text-white/60">
              {[
                { href: '/', label: t('nav.home') },
                { href: '/about', label: t('nav.about') },
                { href: '/transparency', label: t('nav.transparency') },
                { href: '/library', label: t('nav.library') },
                { href: '/articles', label: t('nav.articles') },
                { href: '/news', label: t('nav.news') },
                { href: '/discover', label: t('nav.discover_islam') },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block py-2 -my-2 hover:text-primary-light transition-colors flex items-center gap-1.5 group"
                >
                  <span className="w-1 h-1 rounded-full bg-primary/50 group-hover:bg-primary transition-colors"></span>
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* الجهات الإشرافية */}
            <div className="mt-3">
              <h4 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-4">
                {t('footer.governmentLinks')}
              </h4>
              <div className="flex flex-col sm:flex-row gap-3">
                {/* المركز الوطني */}
                <a
                  href="https://es.ncnp.gov.sa/v5/nonprofits/7072"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-white/8 hover:bg-white/15 border border-white/10 rounded-xl p-3 flex flex-col items-center text-center gap-2 transition-all group"
                >
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center overflow-hidden">
                    <Image src="/ncnp-logo.jpg" alt="NCNP" width={36} height={36} className="object-contain" style={{ width: '36px', height: '36px' }} />
                  </div>
                  <span className="text-[9px] font-bold text-white/70 leading-tight group-hover:text-white transition-colors">
                    المركز الوطني للقطاع غير الربحي
                  </span>
                </a>

                {/* وزارة الشؤون الإسلامية */}
                <div className="flex-1 bg-white/8 border border-white/10 rounded-xl p-3 flex flex-col items-center text-center gap-2">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center overflow-hidden">
                    <Image src="/moia-logo.jpg" alt="وزارة الشؤون الإسلامية" width={36} height={36} className="object-contain" style={{ width: '36px', height: '36px' }} />
                  </div>
                  <span className="text-[9px] font-bold text-white/70 leading-tight">
                    وزارة الشؤون الإسلامية
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* العمود الأيسر: معلومات التواصل */}
          <div className="flex flex-col gap-5">
            <h3 className="font-extrabold text-base text-white relative pb-3 after:content-[''] after:absolute after:bottom-0 after:right-0 after:w-10 after:h-0.5 after:bg-najdi-gold">
              {t('footer.contactUs')}
            </h3>
            <ul className="flex flex-col gap-4 text-sm text-white/65">
              {/* رقم التواصل العام */}
              <li className="flex items-center gap-3">
                <a
                  href="tel:+966579622618"
                  className="w-8 h-8 bg-primary/20 hover:bg-primary/40 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors"
                  title={language === 'ar' ? 'اتصال مباشر' : 'Call'}
                >
                  <Phone className="h-3.5 w-3.5 text-primary-light" />
                </a>
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] text-white/40 block mb-0.5">{language === 'ar' ? 'التواصل العام' : 'General Contact'}</span>
                  <div className="flex items-center gap-2">
                    <a
                      href="tel:+966579622618"
                      dir="ltr"
                      className="font-semibold text-white/80 hover:text-primary-light transition-colors text-sm"
                    >
                      +966 57 962 2618
                    </a>
                    <a
                      href="https://wa.me/966579622618"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-6 h-6 rounded-full bg-[#25D366]/20 hover:bg-[#25D366]/50 text-[#25D366] transition-all hover:scale-110"
                      title="واتساب"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </li>

              {/* رقم المدير التنفيذي */}
              <li className="flex items-center gap-3">
                <a
                  href="tel:+966554009947"
                  className="w-8 h-8 bg-najdi-gold/20 hover:bg-najdi-gold/40 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors"
                  title={language === 'ar' ? 'اتصال مباشر' : 'Call'}
                >
                  <Phone className="h-3.5 w-3.5 text-najdi-gold" />
                </a>
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] text-white/40 block mb-0.5">{language === 'ar' ? 'المدير التنفيذي' : 'Executive Director'}</span>
                  <div className="flex items-center gap-2">
                    <a
                      href="tel:+966554009947"
                      dir="ltr"
                      className="font-semibold text-white/80 hover:text-najdi-gold transition-colors text-sm"
                    >
                      +966 55 400 9947
                    </a>
                    <a
                      href="https://wa.me/966554009947"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-6 h-6 rounded-full bg-[#25D366]/20 hover:bg-[#25D366]/50 text-[#25D366] transition-all hover:scale-110"
                      title="واتساب"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-8 h-8 bg-white/8 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Mail className="h-3.5 w-3.5 text-primary-light" />
                </div>
                <div>
                  <span className="text-[10px] text-white/40 block mb-0.5">{language === 'ar' ? 'البريد الإلكتروني' : 'Email'}</span>
                  <span className="font-semibold text-white/80 text-xs">info@dawaduriyah.org.sa</span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-8 h-8 bg-white/8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MapPin className="h-3.5 w-3.5 text-primary-light" />
                </div>
                <div>
                  <span className="text-[10px] text-white/40 block mb-0.5">{language === 'ar' ? 'الموقع' : 'Location'}</span>
                  <span className="font-semibold text-white/80">{t('footer.address')}</span>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* ━━━ شريط حقوق النشر والترخيص والتواصل الاجتماعي ━━━ */}
        <div className="py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/35">
          <span>{t('footer.legalText')}</span>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <a 
                href="https://x.com/Diriyah_Dawah" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/60 hover:text-white transition-all hover:-translate-y-0.5"
                title="تابعنا على منصة إكس"
              >
                <XIcon className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="hidden sm:block w-px h-4 bg-white/10"></div>
            <div className="flex items-center gap-4 text-white/30">
              <span>{t('footer.license')}</span>
              <span className="hidden sm:block">•</span>
              <span>v1.0.0</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
