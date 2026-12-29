import Head from "next/head";

const decodeHtmlEntities = (value) =>
  value
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

const normalizeText = (value) => {
  if (!value) return "";

  return decodeHtmlEntities(String(value))
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

const buildFaqSchema = (faqProduct, productUrl) => {
  const mainEntity = (faqProduct || [])
    .map((item) => {
      const name = normalizeText(item?.title);
      const text = normalizeText(item?.content);

      if (!name || !text) return null;

      return {
        "@type": "Question",
        name,
        acceptedAnswer: {
          "@type": "Answer",
          text,
        },
      };
    })
    .filter(Boolean);

  if (!mainEntity.length) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    ...(productUrl && { "@id": `${productUrl}#faq` }),
    mainEntity,
  };
};

export default function FaqJsonLd({ faqProduct, productUrl }) {
  const schema = buildFaqSchema(faqProduct, productUrl);

  if (!schema) return null;

  return (
    <Head>
      <script
        key="faq-json-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
    </Head>
  );
}
