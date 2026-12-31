import { Inter, Noto_Sans_Bengali } from "next/font/google";
import Script from "next/script";
import type { ReactNode } from "react";
import { preconnect, preload as preloadResource } from "react-dom";
import { ServiceWorker } from "@/components/layout/ServiceWorker";
import { Toaster } from "@/components/ui/Toaster";
import { clarityLoaderScript } from "@/lib/clarity";
import { popupInitScript } from "@/lib/popup";
import { preferencesInitScript, splashInitScript, type Lang } from "@/lib/preferences";
import { imageFallbackScript } from "@/utils/image";
import { getSiteSettings } from "@/services/catalog.server";
import "@/app/globals.css";

const latin = Inter({ subsets: ["latin"], variable: "--font-latin", display: "swap" });
const bengali = Noto_Sans_Bengali({ subsets: ["bengali"], variable: "--font-bengali", display: "swap" });

// bn, en আর admin তিনটা আলাদা root layout, যাতে স্ট্যাটিক HTML এই সঠিক lang থাকে
export async function RootDocument({ lang, children, popup = true, clarity = true }: { lang: Lang; children: ReactNode; popup?: boolean; clarity?: boolean }) {
  const settings = await getSiteSettings();
  const { cloudflareAnalyticsToken } = settings;
  const popupImage = popup && settings.popupEnabled && settings.popupImage && settings.popupLink ? settings.popupImage : null;
  const popupScript = popupImage ? popupInitScript(popupImage, settings.popupLink) : null;
  if (popupImage) preloadResource(popupImage, { as: "image", fetchPriority: "high" });
  // সব পণ্যের ছবি weserv দিয়ে যায় — আগেই সংযোগ গাঁথলে প্রথম ছবিও দ্রুত আসে
  preconnect("https://images.weserv.nl");
  return (
    <html lang={lang} className={`${latin.variable} ${bengali.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: preferencesInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: splashInitScript }} />
        {popupScript && <script dangerouslySetInnerHTML={{ __html: popupScript }} />}
        <script dangerouslySetInnerHTML={{ __html: imageFallbackScript }} />
        {children}
        <Toaster />
        <ServiceWorker />
        {cloudflareAnalyticsToken && (
          <Script id="cloudflare-analytics" strategy="afterInteractive" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({ token: cloudflareAnalyticsToken })} />
        )}
        {clarity && <script dangerouslySetInnerHTML={{ __html: clarityLoaderScript(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "") }} />}
      </body>
    </html>
  );
}
