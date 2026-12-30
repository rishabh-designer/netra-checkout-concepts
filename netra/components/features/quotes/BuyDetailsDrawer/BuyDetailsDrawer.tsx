"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import L2QuestionForm from "@/component/L2QuestionForm";
import StateContext from "@/StateContext";
import { trackL2QuestionsViewed } from "@/utils/analytics/mixpanel";
import { SideDrawer } from "@netra/components/ui/SideDrawer";
import { Button } from "@netra/components/ui/Button";
import { L1BooleanRadio, L1Date } from "@netra/components/features/quote-modal/LiveOnboarding/L1Controls";
import { L1_CONTROLS } from "@netra/components/features/quote-modal/LiveOnboarding/controls";
import onboarding from "@netra/components/features/quote-modal/LiveOnboarding/LiveOnboarding.module.css";
import styles from "./BuyDetailsDrawer.module.css";

/** What L2QuestionForm hands its Layout for the button. */
interface L2Submit {
  onClick: () => void;
  disabled: boolean;
}

/** Lets the drawer's Continue button drive the L2 form. */
interface ContinueBridge {
  submit: MutableRefObject<(() => void) | undefined>;
  setDisabled: (disabled: boolean) => void;
}
const ContinueBridgeContext = createContext<ContinueBridge | null>(null);

/** Only the questions: the drawer draws the title, × and Continue. */
function QuestionsLayout({ submit, children }: { submit: L2Submit; children?: ReactNode }) {
  const bridge = useContext(ContinueBridgeContext);
  // The latest handler, after every render: it closes over the form's current answers.
  useEffect(() => {
    if (bridge) bridge.submit.current = submit.disabled ? undefined : submit.onClick;
  });
  useEffect(() => bridge?.setDisabled(submit.disabled), [bridge, submit.disabled]);
  return <>{children}</>;
}

/* The L2 form passes a Yes/No question's is_optional as `required`: show the mandatory mark it validates for. */
const L2_CONTROLS = {
  ...L1_CONTROLS,
  BooleanRadio: (props: Parameters<typeof L1BooleanRadio>[0]) => <L1BooleanRadio {...props} required />,
  DateField: L1Date,
};

export interface BuyDetailsDrawerCopy {
  title: string;
  closeLabel: string;
  continueLabel: string;
}

export interface BuyDetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  copy: BuyDetailsDrawerCopy;
}

/**
 * "Just a Few More Details" between a quote's Buy and checkout (the design's 480 drawer from the right): the
 * product's L2 questions from the site (Workmen's Compensation: Are You a Sole Proprietor?, then the GST
 * registration certificate), drawn with the onboarding's fields. Answers, validation, saving and where Continue
 * goes next (checkout, or the request page) are the classic L2 form's.
 */
export function BuyDetailsDrawer({ open, onClose, copy }: BuyDetailsDrawerProps) {
  /* eslint-disable-next-line @typescript-eslint/no-explicit-any -- the site's context is untyped JS */
  const { currentProduct, selectedInsurer } = useContext(StateContext) as any;
  const [disabled, setDisabled] = useState(true);
  const submit = useRef<() => void>();
  const bridge = useMemo<ContinueBridge>(() => ({ submit, setDisabled }), []);

  // As the classic popup: viewed once per opening.
  useEffect(() => {
    if (open) trackL2QuestionsViewed({ product: currentProduct, insurer: selectedInsurer });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per opening
  }, [open]);

  return (
    <SideDrawer
      open={open}
      onClose={onClose}
      title={copy.title}
      closeLabel={copy.closeLabel}
      width={480}
      footer={
        <Button block arrow disabled={disabled} onClick={() => submit.current?.()}>
          {copy.continueLabel}
        </Button>
      }
    >
      <div className={styles.body}>
        <ContinueBridgeContext.Provider value={bridge}>
          <div className={onboarding.questions}>
            {open && <L2QuestionForm editL2Question closeModal={onClose} enableMixpanelTracking Layout={QuestionsLayout} controls={L2_CONTROLS} />}
          </div>
        </ContinueBridgeContext.Provider>
      </div>
    </SideDrawer>
  );
}
