/**
 * getStaticProps for product pages with the new hero. Server only: kept separate
 * from lib/live/product-page.tsx so the client bundle doesn't include the content loaders.
 */
import type { GetStaticProps } from "next";
import { netraUiMode } from "@netra/lib/ui-flag";
import { loadProductHero } from "./pages";

/** The classic page's getStaticProps plus the hero's content; 404 while the new UI is off. */
export function netraProductStaticProps(classic: GetStaticProps): GetStaticProps {
  return async (context) => {
    if (netraUiMode() === "off") return { notFound: true };
    const [result, netra] = await Promise.all([classic(context), loadProductHero()]);
    if (!("props" in result)) return result;
    const props = leanProductProps(await result.props);
    const pageCover = coverPoints((props as { seoContent?: unknown }).seoContent);
    return { ...result, props: { ...props, netra: { ...netra, hero: { ...netra.hero, ...(pageCover.length && { pageCover }) } } } };
  };
}

/* eslint-disable @typescript-eslint/no-explicit-any -- the classic pages' props are untyped JS */

/** The pages' names for their cover section: "What Does … Cover?", "What Is Covered Under/In …?", "Inclusions Under …", "Risks Covered Under …". */
const COVER_TITLE = /^(what does .*\bcover\??|what is covered (under|in) .*|inclusions under .*|risks covered under .*)$/i;
/** The longest cover point shown on a chip (one line). */
const CHIP_MAX = 50;
/** What a longer one can lose and still name the same cover, tried in turn: a closing aside, "Compensation for", "of Third-Party …". */
const CHIP_TRIMS = [/ - .*$/, /\s*\([^()]*\)$/, /^compensation for /i, / of third[- ]party.*$/i];

/** A cover point as a chip; a sentence that can't be shortened is left out. */
function chipLabel(title: string): string {
  let text = title.replace(/\s*[–—]\s*/g, " - ").replace(/\s+/g, " ").trim();
  for (const trim of CHIP_TRIMS) if (text.length > CHIP_MAX) text = text.replace(trim, "").trim();
  return text.length <= CHIP_MAX ? text : "";
}

/**
 * The product's cover points from its page content: the item titles of its cover section
 * (the CMS's productMeta.meta, sent as seoContent), each once. Not the exclusions or add-ons sections.
 * A policy's "Section I - …" is a heading, so its own list is used.
 */
export function coverPoints(seoContent: any): string[] {
  if (!Array.isArray(seoContent)) return [];
  const section = seoContent.find((s: any) => typeof s?.title === "string" && COVER_TITLE.test(s.title.trim()));
  const blocks: any[] = Array.isArray(section?.answerBlocks) ? section.answerBlocks : [];
  const points = blocks
    .filter((b) => b?.type === "list" && Array.isArray(b.content))
    .flatMap((b) => b.content)
    .flatMap((item: any) => (/^section\s+[ivx\d]+\b/i.test(item?.title ?? "") && Array.isArray(item.unorderList) ? item.unorderList : [item?.title]))
    .map((title: unknown) => (typeof title === "string" ? chipLabel(title) : ""))
    .filter(Boolean);
  return Array.from(new Set(points));
}

/** Only the lead category fields ProductAudienceSection uses. */
function leanCategory(c: any) {
  return {
    id: c.id ?? null,
    name: c.name ?? null,
    description: c.description ?? null,
    shortName: c.shortName ?? null,
    enabled: c.enabled ?? null,
    ...(c.href !== undefined && { href: c.href }),
    ...(c.isParentProduct !== undefined && { isParentProduct: c.isParentProduct }),
    productMeta: { breadcrumbName: c.productMeta?.breadcrumbName ?? null },
  };
}

/**
 * Strips props the classic product page never reads; otherwise the page data goes over
 * Next's 128 kB limit (D&O: 157 kB → ~60 kB). Trims lead categories to what their card
 * shows, and drops productMeta.meta/faq (already sent as seoContent and faqProduct).
 * The rest of productDetails is still used (page head, WebPageJsonLd, currentProduct).
 */
function leanProductProps(props: any) {
  const product = props?.productDetails;
  if (!product) return props;
  const { meta, faq, ...productMeta } = product.productMeta ?? {};
  return {
    ...props,
    productDetails: {
      ...product,
      ...(product.productMeta && {
        productMeta: {
          ...productMeta,
          // Only drop them when the page already sends them separately.
          ...(!("seoContent" in props) && meta !== undefined && { meta }),
          ...(!("faqProduct" in props) && faq !== undefined && { faq }),
        },
      }),
      ...(Array.isArray(product.leadCategories) && {
        leadCategories: product.leadCategories.map(leanCategory),
      }),
    },
  };
}
