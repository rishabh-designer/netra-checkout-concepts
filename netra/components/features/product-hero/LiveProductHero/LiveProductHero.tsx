"use client";

import type { BreadcrumbItem, InsurerLogo, MediaContent, NavContent, ProductTag } from "@netra/types/productPage";
import { PRODUCT_TRUST_STATS, productBreadcrumbs } from "@/component/v3/ProductElements/ProductBannerContent";
import { BreadcrumbTrail } from "@netra/components/ui/BreadcrumbTrail";
import { IkkatLine } from "@netra/components/ui/IkkatLine";
import { IkkatDivider } from "@netra/components/ui/IkkatDivider";
import { InsurerLogoShowcase } from "@netra/components/ui/InsurerLogoShowcase";
import { LiveNavbar } from "@netra/components/layout/Navbar";
import { ProductHeroLeft } from "../ProductHeroLeft";
import { MediaComposition } from "../MediaComposition";
import { ProductTicker } from "../ProductTicker";
import { HeroFlourish } from "../HeroFlourish";
import { LeadForm, type LeadFormCopy } from "../LeadForm";
import type { L1QuestionCopy } from "@netra/components/features/quote-modal/LiveOnboarding";
import { cn } from "@netra/lib/utils";
import { uwFor } from "@netra/lib/uw/products";
import { productUi } from "@netra/lib/live/product-ui";
import { productSteps } from "@netra/lib/live/product-steps";
import landing from "./ProductFold.module.css";
import styles from "./LiveProductHero.module.css";

export interface HeroArt {
  media: MediaContent;
  flourishSrc?: string;
  /** The line under the headline; without one, the site's description. */
  subtitle?: string;
  coverage?: { items: string[]; iconSrc: string };
  coverageFromPage?: boolean;
}

/** Copy and artwork for the new hero. Product details come from the page itself. */
export interface LiveHeroContent {
  nav: NavContent;
  providersHeading: string;
  providerShowcase: InsurerLogo[][];
  tickerPhrases: string[];
  leadForm: LeadFormCopy;
  /** Hero artwork and coverage chips, keyed by product route. `coverageFromPage`: the chips are the product's own
   *  "What does it cover?" points from its page content (`pageCover`), not designed copy. No `flourishSrc`: the
   *  product's own image from the site. */
  art: Record<string, HeroArt>;
  /** Artwork for a product without its own entry. */
  defaultArt?: HeroArt;
  /** Custom onboarding question wording, keyed by product route. */
  questionCopy: Record<string, L1QuestionCopy>;
  /** The cover's name in Know More ("D&O cover"), keyed by product route; "your cover" without one. */
  coverNames: Record<string, string>;
  /** The product page's own cover points (the titles under its "What does … cover?" section), when it has them. */
  pageCover?: string[];
}

/** Props each product page passes to the classic ProductBannerSection. */
export interface ProductBannerProps {
  icon?: string;
  title: string;
  description?: string;
  cover?: string;
  startingPrice?: string;
  immediatePurchase?: boolean;
  showBadge?: boolean;
  isEmailFieldHide?: boolean;
  isEmailOptional?: boolean;
  breadcrumbs?: BreadcrumbItem[];
}

export interface LiveProductHeroProps extends ProductBannerProps {
  content: LiveHeroContent;
  route: string;
}


const IMMEDIATE_TAG: ProductTag ={ label: "Immediate Purchase", variant: "success", icon: "shoppingBag" };

/**
 * BimaNetra product hero, using the page's real data. The lead form runs the
 * same lead steps as the classic hero, so leads are captured as before.
 */
export function LiveProductHero({ content, route, ...banner }: LiveProductHeroProps) {
  const art = content.art[route] ?? content.defaultArt;
  const coverage = art?.coverage && (art.coverageFromPage ? (content.pageCover?.length ? { ...art.coverage, items: content.pageCover } : undefined) : art.coverage);
  const flourish = art?.flourishSrc ?? banner.icon;
  // What the underwriting engine does for this product (D&O only for now): prefill and research claims.
  const uw = uwFor(route);
  const { personalise } = productUi(route);
  // The standard look says "Starting at" (the design's WC and Fire); the BimaNetra look, "at".
  const headline =
    banner.cover && banner.startingPrice
      ? `Get [₹${banner.cover}] Cover ${personalise ? "at" : "Starting at"}\n[₹${banner.startingPrice}/Year].`
      : `Compare Quotes from\n[Top Insurers].`;
  const { knowMore } = content.leadForm;
  const coverName = content.coverNames[route] ?? "your cover";
  const leadForm: LeadFormCopy = {
    ...content.leadForm,
    knowMore: { ...knowMore, points: knowMore.points.map((p) => ({ ...p, body: p.body.replace("{cover}", coverName) })) },
  };

  return (
    // The page's "get a quote" buttons scroll to #productFormBlock.
    <section id="productFormBlock" className={landing.fold}>
      {flourish && <HeroFlourish src={flourish} />}
      <div className={landing.foreground}>
        <div className={styles.navIn}>
          <LiveNavbar content={content.nav} />
        </div>
        <main className={landing.body}>
          <div className={landing.breadcrumbRow}>
            <IkkatLine className={cn(landing.breadcrumbLine, landing.webOnly)} />
            <IkkatDivider unit={22} className={cn(landing.breadcrumbLine, landing.breadcrumbMarks)} />
            <BreadcrumbTrail items={productBreadcrumbs(banner.title, banner.breadcrumbs)} />
          </div>
          <div className={landing.columns}>
            <ProductHeroLeft
              eyebrow={banner.title}
              eyebrowAs="h1"
              tags={banner.immediatePurchase ? [IMMEDIATE_TAG] : undefined}
              title={headline}
              subtitle={art?.subtitle ?? banner.description ?? ""}
              stats={PRODUCT_TRUST_STATS}
              coverage={coverage}
            />
            <div className={landing.rightCol}>
              <div className={styles.form}>
                <LeadForm
                  topSlot={art && <MediaComposition media={{ ...art.media, stillAlt: `Dithered halftone artwork for ${banner.title}` }} />}
                  copy={leadForm}
                  login={content.nav.login}
                  questionCopy={content.questionCopy[route]}
                  showBadge={banner.showBadge}
                  isEmailFieldHide={banner.isEmailFieldHide}
                  isEmailOptional={banner.isEmailOptional}
                  dno={!!uw?.prefill}
                  netraProduct={uw?.prefill ? uw.product : undefined}
                  research={!!uw}
                  personalise={personalise}
                  instant={banner.immediatePurchase !== false}
                  steps={productSteps(route)}
                />
                <div className={landing.providersArea}>
                  <p className={landing.providersHeading}>{content.providersHeading}</p>
                  <InsurerLogoShowcase slots={content.providerShowcase} />
                </div>
              </div>
            </div>
          </div>
        </main>
        <div className={landing.ticker}>
          <ProductTicker phrases={content.tickerPhrases} />
        </div>
      </div>
    </section>
  );
}
