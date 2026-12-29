"use client";

import type { ProductTag, TrustStat } from "@netra/types/productPage";
import { ProductTagPills } from "../ProductTagPills";
import { ProofRow } from "../ProofRow";
import { CoverageChips } from "../CoverageChips";
import { Highlight } from "@netra/components/ui/Highlight";
import styles from "./ProductHeroLeft.module.css";

export interface ProductHeroLeftProps {
  eyebrow: string;
  /** "h1" on product pages, where the product name is the page heading (the title then renders as a <p>). */
  eyebrowAs?: "p" | "h1";
  tags?: ProductTag[];
  title: string;
  subtitle: string;
  stats: TrustStat[];
  coverage?: { items: string[]; iconSrc: string };
}

export function ProductHeroLeft({ eyebrow, eyebrowAs = "p", tags, title, subtitle, stats, coverage }: ProductHeroLeftProps) {
  const Eyebrow = eyebrowAs;
  const Title = eyebrowAs === "h1" ? "p" : "h1";
  return (
    <div className={styles.column}>
      <div className={styles.heading}>
        <div className={styles.eyebrowRow}>
          <Eyebrow className={styles.eyebrow}>{eyebrow}</Eyebrow>
          {tags && <ProductTagPills tags={tags} />}
        </div>
        <Title className={styles.title}>
          <Highlight text={title} />
        </Title>
        <p className={styles.subtitle}>{subtitle}</p>
        {coverage && <CoverageChips items={coverage.items} iconSrc={coverage.iconSrc} />}
      </div>
      <section className={styles.trustSignals} aria-label="Trust signals">
        <div className={styles.dividerLine} />
        <ProofRow stats={stats} align="start" markColor="var(--color-brand-primary)" />
      </section>
    </div>
  );
}
