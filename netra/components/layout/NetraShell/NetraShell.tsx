"use client";

import Head from "next/head";
import { useState, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { FieldTipsProvider } from "@netra/lib/field-tips";
import { PortalTargetContext } from "@netra/lib/portal";
import { useNetraSessionOwner } from "@netra/lib/hooks/useNetraSessionOwner";
import { TooltipLayer } from "@netra/components/ui/Tooltip";
import type { NetraShellContent } from "@netra/lib/api/pages";
import scope from "@netra/styles/scope.module.css";

export interface NetraShellProps {
  shell: NetraShellContent;
  /** The page's <title> and description; null when the page sets its own head. */
  title?: string | null;
  description?: string;
  /** Hide from search engines (on by default for the quote and checkout flow). */
  noindex?: boolean;
  children: ReactNode;
}

/**
 * Wrapper for every BimaNetra page: design tokens, field tips, tooltips and the portal target.
 * Also clears saved keys when another client signs in on the tab.
 */
export function NetraShell({ shell, title = "BimaKavach", description, noindex = true, children }: NetraShellProps) {
  const [portalTarget, setPortalTarget] = useState<HTMLDivElement | null>(null);
  useNetraSessionOwner();
  return (
    <>
      <Head>
        {title !== null && <title>{title}</title>}
        {description && <meta name="description" content={description} />}
        {noindex && <meta name="robots" content="noindex, nofollow" />}
        {/* viewport-fit=cover lets pinned footers and sheets pad with env(safe-area-inset-bottom). */}
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </Head>
      <div className={scope.root} data-netra="">
        {/* Fallback for reduced motion: Motion animations drop movement but keep fades. */}
        <MotionConfig reducedMotion="user">
          <PortalTargetContext.Provider value={portalTarget}>
            <FieldTipsProvider tips={shell.fieldTips}>{children}</FieldTipsProvider>
            <TooltipLayer />
          </PortalTargetContext.Provider>
        </MotionConfig>
        <div ref={setPortalTarget} className={scope.portals} />
      </div>
    </>
  );
}
