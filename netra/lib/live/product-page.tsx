"use client";

import { createContext, useContext, type ComponentType } from "react";
import ProductBannerOverride from "@/component/v3/ProductElements/ProductBannerSection/ProductBannerOverride";
import HomeHeaderOverride from "@/component/v4/HomeHeader/HomeHeaderOverride";
import { NetraShell } from "@netra/components/layout/NetraShell";
import { LiveProductHero, type ProductBannerProps } from "@netra/components/features/product-hero/LiveProductHero";
import type { ProductHeroProps } from "@netra/lib/api/pages";

/** Hero content and route, for the hero rendered deep inside the classic page. */
const HeroData = createContext<(ProductHeroProps & { route: string }) | null>(null);

/** Replaces ProductBannerSection with the new hero, using the same props. */
function NetraProductHero(banner: ProductBannerProps) {
  const data = useContext(HeroData);
  if (!data) return null;
  return (
    // The classic page still sets the head and SEO indexing.
    <NetraShell shell={data.shell} title={null} noindex={false}>
      <LiveProductHero {...banner} content={data.hero} route={data.route} />
    </NetraShell>
  );
}

/** Hides the site header: the new hero has its own navbar. */
const NoSiteHeader = () => null;

/**
 * Wraps a classic product page, swapping only the banner and site header for the
 * new hero, so nothing else on the page is copied. Pair with netraProductStaticProps.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the classic pages are untyped JS
export function withNetraHero(Page: ComponentType<any>, route: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function NetraProductPage({ netra, ...props }: { netra: ProductHeroProps } & Record<string, any>) {
    return (
      <HeroData.Provider value={{ ...netra, route }}>
        <HomeHeaderOverride.Provider value={NoSiteHeader}>
          <ProductBannerOverride.Provider value={NetraProductHero}>
            <Page {...props} />
          </ProductBannerOverride.Provider>
        </HomeHeaderOverride.Provider>
      </HeroData.Provider>
    );
  }
  NetraProductPage.displayName = `NetraProductPage(${route})`;
  return NetraProductPage;
}
