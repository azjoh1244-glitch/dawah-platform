import { Cairo, Inter } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import AppLayoutWrapper from "@/components/AppLayoutWrapper";
import { Analytics } from "@vercel/analytics/next";

const cairo = Cairo({
  subsets: ["arabic"],
  variable: "--font-cairo",
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "جمعية الدعوة والإرشاد وتوعية الجاليات بالدرعية",
  description: "الموقع الرسمي لجمعية الدعوة والإرشاد وتوعية الجاليات بمحافظة الدرعية - نشر الوعي والتبصير بالدين الإسلامي الحنيف.",
  icons: { icon: "/icon.png" },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${inter.variable}`}
    >
      <body style={{ backgroundColor: '#F9F8F4', backgroundImage: 'none' }}>
        <LanguageProvider>
          <AppLayoutWrapper>{children}</AppLayoutWrapper>
        </LanguageProvider>
        <Analytics />
      </body>
    </html>
  );
}
