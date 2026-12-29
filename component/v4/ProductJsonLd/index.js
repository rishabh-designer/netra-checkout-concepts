import Head from "next/head";

const buildServiceSchema = ({
  productName,
  productUrl,
  description,
  audienceType,
  relatedUrls,
}) => {
  if (!productName || !productUrl) return null;

  const siblings = Array.isArray(relatedUrls) ? relatedUrls : [];

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${productUrl}#service`,
    name: productName,
    description,
    url: productUrl,
    serviceType: productName,
    provider: {
      "@id": "https://www.bimakavach.com/#organization",
    },
    brand: {
      "@id": "https://www.bimakavach.com/#brand",
    },
    areaServed: "IN",
    audience: {
      "@type": "BusinessAudience",
      audienceType: audienceType || description,
    },
    category: "Business Insurance",
    mainEntityOfPage: {
      "@id": `${productUrl}#webpage`,
    },
    ...(siblings.length > 0 && {
      isRelatedTo: siblings.map((url) => ({ "@id": `${url}#service` })),
    }),
  };
};

export default function ProductJsonLd({
  productName,
  productUrl,
  description,
  audienceType,
  relatedUrls,
}) {
  const schema = buildServiceSchema({
    productName,
    productUrl,
    description,
    audienceType,
    relatedUrls,
  });

  if (!schema) return null;

  return (
    <Head>
      <script
        key="service-json-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
    </Head>
  );
}
