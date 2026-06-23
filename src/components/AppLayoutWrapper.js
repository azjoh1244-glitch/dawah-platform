"use client";

import { useLanguage } from "@/context/LanguageContext";
import Header from "./Header";
import Footer from "./Footer";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function AppLayoutWrapper({ children }) {
  const { dir, fontClass, language } = useLanguage();
  const pathname = usePathname();
  const isDiscover = pathname === "/discover";

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
    document.body.style.backgroundColor = '#F9F8F4';
    document.body.style.backgroundImage = 'none';
  }, [dir, fontClass, language]);

  return (
    <div className={`min-h-screen flex flex-col ${fontClass}`} style={{ backgroundColor: '#F9F8F4' }}>
      {!isDiscover && <Header />}
      <main className={`flex-grow ${isDiscover ? '' : 'pt-24 pb-12'}`}>
        {children}
      </main>
      {!isDiscover && <Footer />}
    </div>
  );
}
