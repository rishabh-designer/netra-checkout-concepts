import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        {/* Preconnect for performance */}
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
          crossOrigin="anonymous"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="preconnect"
          href="https://calendar.google.com"
          crossOrigin="anonymous"
        />

        {/* Preload fonts (priority hint) */}
        <link
          rel="preload"
          as="style"
          href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,400;0,500;0,700&display=swap"
        />

        {/* Lazy-load fonts for non-blocking render */}
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,400;0,500;0,700&display=swap"
          rel="stylesheet"
          media="print"
          onLoad="this.media='all'"
        />

        {/* Anek script fonts for story.marquee — non-blocking */}
        <link
          href="https://fonts.googleapis.com/css2?family=Anek+Devanagari:wght@600&family=Anek+Bangla:wght@600&family=Anek+Gujarati:wght@600&family=Anek+Gurmukhi:wght@600&family=Anek+Kannada:wght@600&family=Anek+Malayalam:wght@600&family=Anek+Odia:wght@600&family=Anek+Tamil:wght@600&family=Anek+Telugu:wght@600&display=swap"
          rel="stylesheet"
          media="print"
          onLoad="this.media='all'"
        />

        {/* Preload LCP fonts */}
        <link
          rel="preload"
          href="/headingfont/WOFF2/UPRIGHT/Behind-The-Nineties-Smbd.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/headingfont/WOFF2/ITALIC/Behind-The-Nineties-Smbd-It.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />

        {/* Instrument Serif — self-hosted (regular + italic used for v4 headings) */}
        <link
          rel="preload"
          href="/instrumentserif/jizBRFtNs2ka5fXjeivQ4LroWlx-6zUTjnTLgNs.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/instrumentserif/jizHRFtNs2ka5fXjeivQ4LroWlx-6zAjjH7Motmp5g.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="/instrumentserif/stylesheet.css"
        />

        {/* Fallback for no-JS users */}
        <noscript>
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,400;0,500;0,700&display=swap"
          />
        </noscript>
        <meta name="referrer" content="no-referrer-when-downgrade" />
      </Head>
      <body>
        <noscript
          dangerouslySetInnerHTML={{
            __html: `<iframe src="https://www.googletagmanager.com/ns.html?id=GTM-PNXFZLT"
            height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
          }}
        />
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
