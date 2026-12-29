import Head from "next/head";
import { formatSeoDate, getPageLastModified } from "@/utils/seoDate";

export default function WebPageJsonLd({ page, pageUrl }) {
  if (!page?.name || !pageUrl) return null;

  const meta = page.productMeta || {};
  const datePublished = formatSeoDate(page.createdAt);
  const dateModified = getPageLastModified(page);
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: meta.title || page.name,
    description: meta.description || page.description || "",
    isPartOf: { "@id": "https://www.bimakavach.com/#website" },
    mainEntity: { "@id": `${pageUrl}#service` },
    publisher: { "@id": "https://www.bimakavach.com/#organization" },
    ...(datePublished && { datePublished }),
    ...(dateModified && { dateModified }),
  };

  return (
    <Head>
      <script
        key="webpage-json-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
    </Head>
  );
}
