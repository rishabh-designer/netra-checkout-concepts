"use client";

import { scoreWord } from "@netra/lib/score-band";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { QuotesPageContent } from "@netra/types/quotesPage";
import { QuotesHeader } from "../QuotesHeader";
import { DetailsPanel } from "../DetailsPanel";
import { ScoreIntro } from "../ScoreIntro";
import { BotIntro } from "../BotIntro";
import { RiskScoreBadge } from "../RiskScore";
import type { UpgradeStage } from "../UpgradeBanner";
import { QuotesFeed } from "../QuotesFeed";
import { QuotesSkeleton } from "../QuotesSkeleton";
import { QuotesChat, useQuotesChat } from "../QuotesChat";
import { isIntroSeen, markIntroSeen } from "@netra/lib/live/intro-seen";
import { AskNetra } from "../AskNetra";
import { SideDrawer } from "@netra/components/ui/SideDrawer";
import { NetraBot } from "@netra/components/ui/NetraBot";
import styles from "./QuotesView.module.css";
import { EASE_STD } from "@netra/lib/motion";
import { isAtMost, useAtMost } from "@netra/lib/media";
import { ArrowRight } from "@netra/components/icons/ArrowRight";
import type { LiveQuotes } from "@netra/lib/live/useLiveQuotes";
import { LoadErrorNotice } from "../LoadErrorNotice";
import { useQuotesPageModel } from "./useQuotesPageModel";
import { productUi } from "@netra/lib/live/product-ui";

export interface QuotesViewProps {
  content: QuotesPageContent;
  /** Quote data from the site's quote APIs or the D&O partner API. */
  live: LiveQuotes;
}

/* Starting value for the banner's verification counter. */
const VERIFY_FROM = 89;
/* Delay between the feed's shimmer and the sidebar's "You're Upgraded!" banner. */
const PANEL_AFTER_MS = 250;

/** The Quotes page: Your Details panel, quote feed, score welcome popup and the Ask BimaNetra drawer. */
export function QuotesView({ content, live }: QuotesViewProps) {
  const { scoreValue, scoreReady, quotes, feed, panel, keyLines, chatContext, askSuggestions, drawerSuggestions } = useQuotesPageModel(content, live);
  const phone = useAtMost("mobile");
  // What of BimaNetra this product shows (none of it for a product without Netra).
  const features = productUi(live.productHref);
  // Phones: Your Details starts collapsed. Read on first render (this screen is
  // client-only) so nothing paints open first.
  const [detailsCollapsed, setDetailsCollapsed] = useState(() => {
    try {
      return isAtMost("stack");
    } catch {
      return false;
    }
  });
  const loading = live.quotes === null;
  const [upgradeStage, setUpgradeStage] = useState<UpgradeStage>("verifying");
  // Scored businesses see a welcome popup with their score right after the skeleton.
  const [introOpen, setIntroOpen] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const introShown = useRef(false);
  // Once per quote flow: seen already (a return, a reload, Edit Details), no popup, and the
  // Gold reveal needn't wait for it.
  const [introSeen, setIntroSeen] = useState(false);
  useEffect(() => setIntroSeen(isIntroSeen(live.introKey)), [live.introKey]);

  // Kept here so the conversation survives the drawer closing.
  const chat = useQuotesChat(content.chat, chatContext, live.netraBot);
  const [chatOpen, setChatOpen] = useState(false);
  const askAndOpen = (question: string) => {
    chat.ask(question);
    setChatOpen(true);
  };

  const listLength = panel.score.listLength;
  const introCoverages = keyLines?.coverages.slice(0, listLength) ?? [];
  const introExclusions = keyLines?.exclusions.slice(0, listLength) ?? [];
  const introCompany = live.companyName || panel.companyFallback;
  // Only a business with key features gets the popup.
  const introEligible = features.intro && !!keyLines && scoreReady;
  // The feed's shimmer plays first (after the popup), then the sidebar
  // shows its upgraded banner a moment later.
  const unlocked = upgradeStage === "upgraded" && (!introEligible || introDone || introSeen);
  const [panelCaughtUp, setPanelCaughtUp] = useState(false);
  useEffect(() => {
    if (!unlocked || panelCaughtUp) return;
    const id = window.setTimeout(() => setPanelCaughtUp(true), PANEL_AFTER_MS);
    return () => window.clearTimeout(id);
  }, [unlocked, panelCaughtUp]);
  const panelStage: UpgradeStage = upgradeStage === "upgraded" && (!panelCaughtUp || !scoreReady) ? "verifying" : upgradeStage;
  // No score to show (no key features to score against): NetraBot introduces itself instead,
  // once per visit. Continue just closes it; the chat opens only when asked.
  const botIntroEligible = features.intro && scoreReady && !keyLines && !!live.quotes?.length;
  const [botIntroOpen, setBotIntroOpen] = useState(false);
  useEffect(() => {
    if (loading || !botIntroEligible || introShown.current || isIntroSeen(live.introKey)) return;
    const id = window.setTimeout(() => {
      introShown.current = true;
      markIntroSeen(live.introKey);
      setBotIntroOpen(true);
    }, 350);
    return () => window.clearTimeout(id);
  }, [loading, botIntroEligible, live.introKey]);
  useEffect(() => {
    if (loading || !introEligible || introShown.current || isIntroSeen(live.introKey)) return;
    // Open as the page fades in from the skeleton.
    const id = window.setTimeout(() => {
      introShown.current = true;
      markIntroSeen(live.introKey);
      setIntroOpen(true);
    }, 350);
    return () => window.clearTimeout(id);
  }, [loading, introEligible, live.introKey]);

  return (
    <div className={styles.page}>
      <QuotesHeader
        content={content.header}
        label={live.mailingQuotes ? "Sending…" : content.header.compareCtaLabel}
        icon={<ArrowRight size={12} />}
        iconAfter
        onCta={live.onMailQuotes}
      />
      <main className={styles.body}>
        <AnimatePresence mode="wait" initial={false}>
          {loading ? (
            <motion.div
              key="skeleton"
              className={styles.fill}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <QuotesSkeleton
                cardCount={6}
                collapsed={detailsCollapsed}
                rowCount={Math.max(live.rows.length, 4)}
                scored={!!keyLines}
                listLength={panel.score.listLength}
                tabs={features.detailsTabs}
                assist={features.chat}
              />
            </motion.div>
          ) : (
            <motion.div
              key="content"
              className={styles.swap}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35, ease: EASE_STD }}
            >
              <DetailsPanel
                content={panel}
                onEdit={live.onEditDetails}
                collapsed={detailsCollapsed}
                onToggleCollapse={() => setDetailsCollapsed((v) => !v)}
                stage={panelStage}
                scoreValue={scoreValue}
                onTitleCta={live.onNotifyReport ?? live.onViewReport}
                verifyFrom={VERIFY_FROM}
                companyName={live.companyName || undefined}
                scoreLists={keyLines}
                onVerified={() => setUpgradeStage("upgraded")}
                tabs={features.detailsTabs}
              />
              <QuotesFeed
                content={feed}
                quotes={quotes}
                onChoose={live.onChoose}
                busyId={live.busyId}
                bare={!features.chat}
                assist={
                  <>
                    {/* With no quotes, the feed's empty state shows the assisted message instead. */}
                    {live.loadError && <LoadErrorNotice {...live.loadError} />}
                    {features.chat && (
                      <AskNetra
                        placeholder={content.chat.placeholder}
                        askLabel={content.chat.askLabel}
                        prompts={content.chat.askPrompts}
                        suggestions={askSuggestions}
                        onOpen={() => setChatOpen(true)}
                        onAsk={askAndOpen}
                      />
                    )}
                  </>
                }
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {features.chat && (
      <SideDrawer
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        title={content.chat.title}
        titleIcon={<NetraBot state={chat.thinking ? "thinking" : "idle"} follow="page" size={36} />}
        closeLabel={content.chat.closeLabel}
        headGap={16}
        sheetOnMobile
        className={styles.chatDrawer}
      >
        <QuotesChat content={content.chat} session={chat} suggestions={drawerSuggestions} open={chatOpen} />
      </SideDrawer>
      )}

      {botIntroEligible && (
        <BotIntro
          open={botIntroOpen}
          onClose={() => setBotIntroOpen(false)}
          onContinue={() => setBotIntroOpen(false)}
          content={panel.botIntro}
          context={chatContext}
        />
      )}

      {introEligible && keyLines && (
        <ScoreIntro
          open={introOpen}
          onClose={() => {
            setIntroOpen(false);
            setIntroDone(true);
          }}
          title={panel.upgraded.title}
          body={panel.upgraded.body.replace("{company}", introCompany)}
          badge={
            <RiskScoreBadge
              score={scoreWord(scoreValue ?? panel.score.unscored, panel.score.bands)}
              label={panel.score.label}
              medal
              medalPx={phone ? 160 : 320}
              medalLoop
              info={panel.score.info}
            />
          }
          listTitle={panel.score.listTitle.replace("{count}", String(introCoverages.length + introExclusions.length))}
          coverages={introCoverages}
          exclusions={introExclusions}
          hint={panel.scoreIntro.hint}
          ctaLabel={panel.scoreIntro.ctaLabel}
          closeLabel={panel.scoreIntro.closeLabel}
        />
      )}
    </div>
  );
}
