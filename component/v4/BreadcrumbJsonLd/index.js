import Head from "next/head";

const buildBreadcrumbSchema = ({
  productName,
  productUrl,
  parentName,
  parentUrl,
}) => {
  if (!productName || !productUrl) return null;

  const isSubProduct = Boolean(parentName && parentUrl);

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${productUrl}#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://www.bimakavach.com/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: isSubProduct ? parentName : productName,
        ...(isSubProduct && { item: parentUrl }),
      },
      ...(isSubProduct
        ? [
            {
              "@type": "ListItem",
              position: 3,
              name: productName,
            },
          ]
        : []),
    ],
  };
};

export default function BreadcrumbJsonLd({
  productName,
  productUrl,
  parentName,
  parentUrl,
}) {
  const schema = buildBreadcrumbSchema({
    productName,
    productUrl,
    parentName,
    parentUrl,
  });

  if (!schema) return null;

  return (
    <Head>
      <script
        key="breadcrumb-json-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
    </Head>
  );
}
