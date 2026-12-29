import type { Metadata, Viewport } from "next";
import {
  Anek_Latin,
  Anek_Devanagari,
  Anek_Bangla,
  Anek_Gujarati,
  Anek_Gurmukhi,
  Anek_Kannada,
  Anek_Malayalam,
  Anek_Odia,
  Anek_Tamil,
  Anek_Telugu,
  Instrument_Serif,
} from "next/font/google";
import "@/styles/globals.css";
import { QuoteFlowProvider } from "@/lib/quote-flow";
import { DemoNoticeProvider } from "@/lib/demo-notice";
import { getDemoNotices } from "@/lib/api/demoNotices";
import { TooltipLayer } from "@/components/ui/Tooltip";
import { FieldTipsProvider } from "@/lib/field-tips";
import { getFieldTips } from "@/lib/api/fieldTips";
import { getProduct, type ProductId } from "@/lib/products";

/*
 * Typography mandate: only Anek (every script it ships) and Instrument Serif
 * may render text anywhere in this app. The full multiscript Anek chain is
 * loaded so any supported script falls through to its Anek variant. Only Latin
 * (and Instrument Serif) are preloaded; the other scripts are fetched on demand
 * via unicode-range, so they don't cost ~1MB on every page load.
 */
const anekLatin = Anek_Latin({ subsets: ["latin"], variable: "--font-anek-latin" });
const anekDevanagari = Anek_Devanagari({ subsets: ["devanagari"], preload: false, variable: "--font-anek-devanagari" });
const anekBangla = Anek_Bangla({ subsets: ["bengali"], preload: false, variable: "--font-anek-bangla" });
const anekGujarati = Anek_Gujarati({ subsets: ["gujarati"], preload: false, variable: "--font-anek-gujarati" });
const anekGurmukhi = Anek_Gurmukhi({ subsets: ["gurmukhi"], preload: false, variable: "--font-anek-gurmukhi" });
const anekKannada = Anek_Kannada({ subsets: ["kannada"], preload: false, variable: "--font-anek-kannada" });
const anekMalayalam = Anek_Malayalam({ subsets: ["malayalam"], preload: false, variable: "--font-anek-malayalam" });
const anekOdia = Anek_Odia({ subsets: ["oriya"], preload: false, variable: "--font-anek-odia" });
const anekTamil = Anek_Tamil({ subsets: ["tamil"], preload: false, variable: "--font-anek-tamil" });
const anekTelugu = Anek_Telugu({ subsets: ["telugu"], preload: false, variable: "--font-anek-telugu" });
const instrumentSerif = Instrument_Serif({
  weight: "400",
  // Italic is a real face in Instrument Serif — load it so display italics
  // aren't browser-synthesized slants.
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument-serif",
});

const fontVariables = [
  anekLatin,
  anekDevanagari,
  anekBangla,
  anekGujarati,
  anekGurmukhi,
  anekKannada,
  anekMalayalam,
  anekOdia,
  anekTamil,
  anekTelugu,
  instrumentSerif,
]
  .map((f) => f.variable)
  .join(" ");

// The fallback (each product route sets its own): D&O, the default product.
const defaultProduct = getProduct();
export const metadata: Metadata = {
  title: defaultProduct.metaTitle,
  description: defaultProduct.metaDescription,
};

// viewport-fit=cover: the page runs under the iPhone home bar, so the pinned
// footers and bottom sheets can pad for it with env(safe-area-inset-bottom).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Every product's alerts and field tips: the providers pick the current route's.
  const [doNotices, wcNotices, fireNotices, doTips, wcTips, fireTips] = await Promise.all([
    getDemoNotices("do"),
    getDemoNotices("wc"),
    getDemoNotices("fire"),
    getFieldTips("do"),
    getFieldTips("wc"),
    getFieldTips("fire"),
  ]);
  // Engineering and Property have no alerts or tips of their own: D&O's serve.
  const notices: Record<ProductId, typeof doNotices> = { do: doNotices, wc: wcNotices, fire: fireNotices, car: doNotices, ear: doNotices, cpm: doNotices, flop: doNotices, mbd: doNotices, mlop: doNotices, office: doNotices, marine: doNotices, pl: doNotices, crime: doNotices, eo: doNotices, cgl: doNotices };
  const fieldTips: Record<ProductId, typeof doTips> = { do: doTips, wc: wcTips, fire: fireTips, car: doTips, ear: doTips, cpm: doTips, flop: doTips, mbd: doTips, mlop: doTips, office: doTips, marine: doTips, pl: doTips, crime: doTips, eo: doTips, cgl: doTips };
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <QuoteFlowProvider>
          <DemoNoticeProvider content={notices}>
            <FieldTipsProvider tips={fieldTips}>{children}</FieldTipsProvider>
          </DemoNoticeProvider>
          <TooltipLayer />
        </QuoteFlowProvider>
      </body>
    </html>
  );
}
