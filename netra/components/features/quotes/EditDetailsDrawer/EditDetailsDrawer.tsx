"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import L1QuestionForm from "@/component/L1QuestionForm";
import { SideDrawer } from "@netra/components/ui/SideDrawer";
import { Button } from "@netra/components/ui/Button";
import { L1SubmitContext } from "@netra/components/features/quote-modal/LiveOnboarding/L1Controls";
import { L1_CONTROLS } from "@netra/components/features/quote-modal/LiveOnboarding/controls";
import onboarding from "@netra/components/features/quote-modal/LiveOnboarding/LiveOnboarding.module.css";
import styles from "./EditDetailsDrawer.module.css";

/** What L1QuestionForm hands its Layout for the button. */
interface L1Actions {
  submit: () => void;
  disabled: boolean;
  loading: boolean;
}

/** Lets the drawer's Save button drive the L1 form. */
interface SaveBridge {
  submit: MutableRefObject<(() => void) | undefined>;
  setState: (state: { disabled: boolean; loading: boolean }) => void;
}
const SaveBridgeContext = createContext<SaveBridge | null>(null);

/** Only the fields: the drawer draws the title, × and Save. */
function FieldsLayout({ actions, children }: { actions?: L1Actions; children?: ReactNode }) {
  const bridge = useContext(SaveBridgeContext);
  const disabled = actions?.disabled ?? true;
  const loading = !!actions?.loading;
  // The latest save handler; it closes over the form's current answers.
  if (bridge) bridge.submit.current = actions && !disabled && !loading ? actions.submit : undefined;
  useEffect(() => bridge?.setState({ disabled, loading }), [bridge, disabled, loading]);
  const submit = useCallback(() => bridge?.submit.current?.(), [bridge]);
  return <L1SubmitContext.Provider value={submit}>{children}</L1SubmitContext.Provider>;
}

export interface EditDetailsDrawerCopy {
  title: string;
  saveLabel: string;
  savingLabel: string;
  closeLabel: string;
}

export interface EditDetailsDrawerProps {
  open: boolean;
  /** After a save: the new Quotes URL (the classic form re-quotes); without one, just closed. */
  onClose: (url?: string) => void;
  copy: EditDetailsDrawerCopy;
}

/**
 * Edit Details on the quotes page (the design's form-only drawer, from the left): the classic
 * prefilled L1 form (its answers, validation, save and re-quote), drawn with the onboarding's
 * fields. Question types without a new control keep their classic look.
 */
export function EditDetailsDrawer({ open, onClose, copy }: EditDetailsDrawerProps) {
  const [state, setState] = useState({ disabled: true, loading: false });
  const submit = useRef<() => void>();
  const bridge = useMemo<SaveBridge>(() => ({ submit, setState }), []);

  return (
    <SideDrawer
      open={open}
      onClose={() => onClose()}
      title={copy.title}
      closeLabel={copy.closeLabel}
      placement="left"
      width={480}
      sheetOnMobile
      footer={
        <Button block disabled={state.disabled || state.loading} aria-busy={state.loading || undefined} onClick={() => submit.current?.()}>
          {state.loading ? copy.savingLabel : copy.saveLabel}
        </Button>
      }
    >
      <div className={styles.body}>
        <SaveBridgeContext.Provider value={bridge}>
          <div className={onboarding.questions}>
            {open && (
              <L1QuestionForm
                editL1Question
                isSectionWise={false}
                handleClose={onClose}
                Layout={FieldsLayout}
                controls={L1_CONTROLS}
              />
            )}
          </div>
        </SaveBridgeContext.Provider>
      </div>
    </SideDrawer>
  );
}
