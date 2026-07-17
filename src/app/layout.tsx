import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "مِداد | منصة التحضير لمباراة التعليم",
  description: "منصة تفاعلية للتحضير لمباراة ولوج سلك تدريس اللغة العربية – النحو والصرف والبلاغة والأدب والديداكتيك",
  keywords: "مباراة تعليم, لغة عربية, نحو, صرف, بلاغة, ديداكتيك, اختبارات",
  openGraph: {
    title: "مِداد | منصة التحضير لمباراة التعليم",
    description: "استعد لمباراة ولوج سلك تدريس اللغة العربية بذكاء",
    locale: "ar_MA",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
        <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh' }}>
          {children}
        </div>
      </body>
    </html>
  );
}
