/**
 * Live data for the BimaNetra Quotes page: reuses the classic Quotes page's loading logic
 * (by quote_uuid or o_flow, OTP on a 401, pending L1 questions) on the site's StateContext,
 * mapped to quote cards.
 */
import { useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import StateContext from "@/StateContext";
import L1QuestionContext from "@/ContextAPI/L1Question";
import { getQuotes, getQuotesByUUID } from "@/services/productService";
import { getInsurerCovers } from "@/services/coverageService";
import { SessionItem, resolveCompanyUuid, resolveQuoteUuid, saveQuoteSession, saveSessionStorage } from "@/utils";
import { trackViewQuotePageViewed } from "@/utils/analytics/mixpanel";
import PendingL1QuestionModal from "@/component/v3/Modal/PendingL1QuestionModal";
import type { FeatureTab, MailQuotesContent, NotifyReportContent, QuoteCardData, QuoteDetailRow, QuotesPhoneVerifyContent, ReportState } from "@netra/types/quotesPage";
import type { LoginContent } from "@netra/types/productPage";
import type { EditDetailsDrawerCopy } from "@netra/components/features/quotes/EditDetailsDrawer";
import { clearPhoneCheck, isExpertQuote, needsPhoneCheck } from "./phone-check";
import { formatPhone } from "@netra/lib/utils";
import { productDisplayName, withFirstName } from "@netra/lib/format";
import { PRODUCT_ROUTE_BY_SHORT_NAME } from "@/config/productRoutes";
import { detailRows, toQuoteCards } from "./quote-cards";
import { NO_COVERS, coverTabs, type InsurerCovers } from "./insurer-covers";
import { predictBusinessScore } from "./predictBusinessScore";
import { useQuoteActions, type NetraBuyContext } from "./useQuoteActions";
import { findJourneyByCompany, journeyForProduct, saveJourney } from "@netra/lib/dno/journey";
import { uwFor } from "@netra/lib/uw/products";
import {
  DEFAULT_NETRA_PRODUCT,
  DnoError,
  ensureJourney,
  getNetraChatHistory,
  getNetraChatIntro,
  pollReport,
  pollNetraQuotes,
  sendNetraChat,
  syncAnswersFromForm,
} from "@netra/lib/dno/api";
import type { NetraBotSession, NetraChatIntro, NetraChatTurn } from "@netra/lib/dno/types";
import { useMailQuotes } from "./useMailQuotes";

export interface LiveQuotes {
  /** null while the quotes load. */
  quotes: QuoteCardData[] | null;
  /** The design's name for the product ("Directors & Officers Insurance"). */
  productName: string;
  /** The product's own mark, for the page title and the quote popup. */
  productIconSrc?: string;
  /** The product's own page ("/cyber-insurance/"), for breadcrumbs. */
  productHref: string;
  /** "Your Details" rows: the business's L1 answers. */
  rows: QuoteDetailRow[];
  companyName?: string;
  customerName?: string;
  /** Predicted Report Score, e.g. "78.4"; null while it's calculated. */
  score: string | null;
  /** Quote popup tabs (the insurers' cover groups); empty until loaded. */
  coverTabs: FeatureTab[];
  busyId: string | null;
  onChoose: (quote: QuoteCardData) => void;
  onEditDetails: () => void;
  /** Emails the quotes to the customer. Absent when there's nothing to mail (no quote_uuid). */
  onMailQuotes?: () => void;
  mailingQuotes?: boolean;
  /** Opens the D&O company report; absent when no journey is known for the company. */
  onViewReport?: () => void;
  /** The company report being prepared, or ready (only then is the business verified); absent for any other. */
  reportState?: ReportState;
  /** While the company report is still being prepared: Notify Me in place of View Risk Report. */
  onNotifyReport?: () => void;
  /** The quote flow this page shows (its quote_uuid): the welcome popup shows once per flow. */
  introKey?: string;
  notifyLabel?: string;
  /** Load failure (network/server), shown over the feed with a retry. */
  loadError?: { message: string; retryLabel: string; onRetry: () => void } | null;
  /** Netra quotes on the page: Netra Bot answers through the gateway. */
  netraBot?: NetraBotSession;
  /** Netra quotes on the page and no insurer can be bought online: our team takes the purchase from here. */
  assisted?: boolean;
}

const NO_TURNS: NetraChatTurn[] = [];

const LOAD_ERROR = { message: "We couldn't load your quotes. Please try again.", retryLabel: "Try Again" };

const queryValue = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || null;
// Separate chunk, loaded after the page (most visits never open it).
// Opened from Your Details, so it loads on first use.
const EditDetailsDrawer = dynamic(
  () => import("@netra/components/features/quotes/EditDetailsDrawer").then((m) => m.EditDetailsDrawer),
  { ssr: false },
);

const VerifyPhoneModal = dynamic(
  () => import("@netra/components/features/login/VerifyPhoneModal").then((m) => m.VerifyPhoneModal),
  { ssr: false },
);

const isUnauthorized = (data: { status?: number; statusCode?: number } | undefined) =>
  data?.status === 401 || data?.statusCode === 401;

/** Products up to this id can be compared: the classic quotes page's rule (pages/quotes/index.js showCompare). */
const LAST_COMPARABLE_PRODUCT_ID = 7;

/** An error body with a 5xx status (the site's response handler resolves these). */
function serverError(data: unknown): boolean {
  const body = data as { statusCode?: unknown; status?: unknown } | null;
  const status = body?.statusCode ?? body?.status;
  return typeof status === "number" && status >= 500;
}

/** Your Details' contact rows, from the signed-in (or just saved) customer; empty ones are left out. */
function contactRows(
  client: { name?: string; mobile?: string; email?: string } | null | undefined,
  labels: { name: string; phone: string; email: string } | undefined,
): QuoteDetailRow[] {
  if (!labels || !client) return [];
  const rows: QuoteDetailRow[] = [
    { label: labels.name, value: client.name || "", key: "fullName" },
    { label: labels.phone, value: client.mobile ? `+91 ${formatPhone(client.mobile)}` : "", key: "phone" },
    { label: labels.email, value: client.email || "", key: "email" },
  ];
  return rows.filter((r) => r.value);
}

/** "Before You Insure": the login popup in the lead flow's words, greeting the customer by first name. */
function phoneCheckContent(login: LoginContent, copy: QuotesPhoneVerifyContent, fullName: string | undefined, online: boolean): LoginContent {
  const { body, expertBody, ...words } = copy;
  const text = online ? body : expertBody;
  const note = fullName?.trim() ? withFirstName(text, fullName) : text.replace(/^Hey \{name\}\.\s*/, "");
  return { ...login, ...words, note };
}

export interface UseLiveQuotesOptions {
  /** "Welcome Back": verifies the number when the quote API asks for a login. */
  login: LoginContent;
  /** The lead flow's check before the quotes show ("Before You Insure"). */
  phoneVerify?: QuotesPhoneVerifyContent;
  /** Your Details' contact rows (Full Name, Phone Number, Email Address). */
  contactLabels?: { name: string; phone: string; email: string };
  /** Edit Details' left drawer. */
  editDrawer: EditDetailsDrawerCopy;
  /** Mail Quotes' email check and "sent". */
  mailQuotes?: MailQuotesContent;
  /** Notify Me, while the company report is being prepared. */
  notifyReport?: NotifyReportContent;
}

export function useLiveQuotes({ login, phoneVerify, contactLabels, editDrawer, mailQuotes, notifyReport }: UseLiveQuotesOptions): { live: LiveQuotes; modals: ReactNode } {
  const router = useRouter();
  /* eslint-disable @typescript-eslint/no-explicit-any -- the site's contexts are untyped JS */
  const state = useContext(StateContext) as any;
  const l1 = useContext(L1QuestionContext) as any;
  /* eslint-enable @typescript-eslint/no-explicit-any */
  // Netra: the engine's quotes, Buy and Netra Bot for a company that went through the prefill in this tab.
  // "off": the classic quotes (no journey, or a Netra call failed); assisted is a quotes result, not a failure.
  const [netra, setNetra] = useState<"idle" | "loading" | "on" | "off">("idle");
  // Bumped after the OTP so the Netra journey starts again with the login.
  const [netraRun, setNetraRun] = useState(0);
  const netraBuy = useRef<NetraBuyContext | null>(null);
  const { choose, busyId, modals: actionModals } = useQuoteActions(netraBuy);
  const details = state.insurerQuoteDetails;
  const query = router.isReady ? router.query : {};
  const quoteUuid = resolveQuoteUuid(queryValue(query.quote_uuid), details?.quote_uuid);
  // Whether its report is still being prepared (Notify Me, not View Risk Report). Asked every 5s, for up to 2 minutes.
  const [reportPending, setReportPending] = useState(false);
  // The full report has come back: the business is verified. (Not the assisted one, which has no findings.)
  const [reportReady, setReportReady] = useState(false);
  const mail = useMailQuotes({ quoteUuid, content: mailQuotes, notify: notifyReport, reportReady });
  const oFlow = queryValue(query.o_flow);
  const l1Flow = queryValue(query.l1_flow);
  const userUuid = queryValue(query.user_uuid);
  const companyUuid = () => resolveCompanyUuid(queryValue(query.company_uuid), state.currentClient?.company_uuid);
  // The company report and Netra quotes, when this tab saw the company's journey (the onboarding's pre-OTP prefill).
  const journeyCompany = details?.company_id ?? state.currentClient?.company_id ?? state.businessSelectValue?.value;
  // Only a journey for this page's product (journeyForProduct).
  const pageRoute = (PRODUCT_ROUTE_BY_SHORT_NAME as Record<string, string>)[state.currentProduct?.shortName];
  const pageEngineProduct = pageRoute ? uwFor(pageRoute)?.product ?? null : undefined;
  const journey = useMemo(
    () => journeyForProduct(findJourneyByCompany(journeyCompany), pageEngineProduct, DEFAULT_NETRA_PRODUCT),
    [journeyCompany, pageEngineProduct],
  );
  const reportCompany = companyUuid();
  const netraEligible = !!journey && !!reportCompany;

  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  // Fetch counter: responses from an older fetch (quote changed, retry) are dropped. Also keeps the last fetch for Try Again.
  const loadRun = useRef(0);
  const lastLoad = useRef<() => void>(() => undefined);
  const [otpOpen, setOtpOpen] = useState(false);
  // The lead flow: the number is verified over the skeleton before the quotes show (read on the client).
  const [phoneCheck, setPhoneCheck] = useState(false);
  useEffect(() => {
    if (phoneVerify && needsPhoneCheck()) setPhoneCheck(true);
    else clearPhoneCheck();
  }, [phoneVerify]);
  const [pendingL1Open, setPendingL1Open] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [score, setScore] = useState<string | null>(null);
  const [covers, setCovers] = useState<InsurerCovers | null>(null);
  const clientQuoteTried = useRef(false);
  // The quote_uuid already fetched (or being fetched), so a re-render doesn't fetch it twice.
  const fetchedUuid = useRef<string | null>(null);
  const l1Shown = useRef(false);

  const track = (data: any, fallbackUuid?: string | null) => // eslint-disable-line @typescript-eslint/no-explicit-any
    trackViewQuotePageViewed({
      product: state.currentProduct?.id ? state.currentProduct : { id: data?.quote_details?.product, name: state.currentProduct?.name },
      quotes: data?.quotes || [],
      noQuotes: data?.noQuotes || [],
      quoteUuid: data?.quote_details?.quote_uuid || fallbackUuid || "quote_page_without_uuid",
    });

  const loaded = (data: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    state.setInsurerQuote(data.quotes || []);
    state.setInsurerQuoteDetails(data.quote_details);
    saveQuoteSession(data.quote_details);
    state.setInsurerNoQuotes(data.noQuotes || []);
    const { userId, company_id, product, companyName } = data.quote_details || {};
    l1.getL1AnswerAPI(userId, company_id, product);
    state.setBusinessSelectValue({ name: companyName, value: company_id });
    l1.getL1QuestionsByProductIdAPI(product);
    state.setCurrentProductId(product);
  };

  /** Runs one fetch; returns null if it failed (shown with a retry) or a newer fetch replaced it. */
  const fetchQuotes = async <T,>(request: () => Promise<T>, retry: () => void): Promise<{ data: T } | null> => {
    const id = ++loadRun.current;
    lastLoad.current = retry;
    setLoading(true);
    setLoadFailed(false);
    try {
      const data = await request();
      if (id !== loadRun.current) return null;
      // The site's response handler resolves a 5xx with its error body: show the retry, not "no quotes".
      if (serverError(data)) throw new Error("server error");
      setLoading(false);
      return { data };
    } catch {
      if (id !== loadRun.current) return null;
      setLoading(false);
      setLoadFailed(true);
      return null;
    }
  };

  const loadByUuid = async (accessToken = "") => {
    fetchedUuid.current = quoteUuid;
    const uuid = quoteUuid;
    const result = await fetchQuotes(() => getQuotesByUUID({ quote_uuid: uuid, accessToken }), () => void loadByUuid(accessToken));
    if (!result) return;
    const { data } = result;
    if (isUnauthorized(data)) {
      setOtpOpen(true);
      return;
    }
    if (data) track(data, quoteUuid);
    if (data?.quotes?.length || data?.noQuotes?.length) loaded(data);
    // The number is verified first; the quotes are then asked for again.
    else if (!needsPhoneCheck()) router.push("/thank-you");
  };

  const loadForClient = async (accessToken = "") => {
    const client = state.currentClient;
    const product = state.currentProduct;
    if (!client?.id || !product?.id) return;
    const business = state.businessSelectValue;
    const result = await fetchQuotes(
      () =>
        getQuotes({
          userId: client.id,
          company_id: client.company_id || business?.value,
          productId: product.id,
          customLol: undefined,
          accessToken,
        }),
      () => void loadForClient(accessToken),
    );
    if (!result) return;
    const { data } = result;
    if (isUnauthorized(data)) {
      if (!details?.id) setOtpOpen(true);
      return;
    }
    if (data) track(data);
    if (data?.quotes?.length || data?.noQuotes?.length) {
      loaded(data);
      if (!quoteUuid) {
        const params = new URLSearchParams();
        if (data.quote_details?.quote_uuid) params.set("quote_uuid", data.quote_details.quote_uuid);
        const company = companyUuid();
        if (company) params.set("company_uuid", company);
        router.push(`/quotes?${params.toString()}`);
      }
    } else if (!needsPhoneCheck()) {
      router.push("/thank-you");
    }
  };

  useEffect(() => {
    if (userUuid) saveSessionStorage(SessionItem.USER_UUID, userUuid);
  }, [userUuid]);

  // The remaining L1 questions (those shown on the Quotes page), once.
  useEffect(() => {
    if (l1Flow && !l1Shown.current && !otpOpen && !phoneCheck) {
      l1Shown.current = true;
      setPendingL1Open(true);
    }
  }, [l1Flow, otpOpen, phoneCheck]);

  // Fetch the quote once per visit even if it's already in context, so a premium changed in the
  // purchase flow (e.g. an ICICI cover update) isn't shown from the old copy.
  const haveQuotes = !!(state.insurerQuote?.length || state.insurerNoQuotes?.length);
  useEffect(() => {
    if (!router.isReady) return;
    if (netraEligible && netra !== "off") return;
    if (quoteUuid) {
      if (fetchedUuid.current !== quoteUuid) loadByUuid();
      else if (haveQuotes) setLoading(false);
    } else if (details?.id && haveQuotes) {
      setLoading(false);
      if (!fetchedUuid.current) l1.getL1AnswerAPI(details.userId, details.company_id, details.product);
    } else if (oFlow && state.currentClient?.id && state.currentProduct?.id && !clientQuoteTried.current) {
      clientQuoteTried.current = true;
      loadForClient();
    } else if (!oFlow && !l1Flow) {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, quoteUuid, details?.id, haveQuotes, oFlow, state.currentClient?.id, state.currentProduct?.id, netraEligible, netra]);

  const product = state.currentProduct;

  // Covers for the quote popup: every insurer, priced or not, in one request (only for products that have them).
  const insurerIds: unknown[] = [
    ...(state.insurerQuote || []).map((q: { insurer?: { id?: unknown } }) => q?.insurer?.id),
    ...(state.insurerNoQuotes || []).map((i: { id?: unknown; insurer?: { id?: unknown } }) => i?.insurer?.id ?? i?.id),
  ];
  // As a string, so the effect runs again only when the insurers change.
  const coverIds = JSON.stringify([...new Set(insurerIds.filter((id) => id !== undefined && id !== null && id !== ""))]);
  const coverProduct = product?.viewAllFeatures ? product.id : undefined;
  // With the quote's id the API returns this quote's covers (as the classic cards ask).
  const coverQuote = details?.quote_uuid || quoteUuid;
  useEffect(() => {
    setCovers(null);
    if (!coverProduct || coverIds === "[]") return;
    let current = true;
    const ids: unknown[] = JSON.parse(coverIds);
    getInsurerCovers({ productId: coverProduct, insurerIds: ids, quote_uuid: coverQuote || undefined })
      .then((data: unknown) => current && setCovers(Array.isArray(data) ? coverTabs(data, ids) : NO_COVERS))
      .catch(() => current && setCovers(NO_COVERS));
    return () => {
      current = false;
    };
  }, [coverProduct, coverIds, coverQuote]);

  const { cards, raw } = useMemo(
    () =>
      toQuoteCards(state.insurerQuote || [], state.insurerNoQuotes || [], {
        productIconSrc: product?.image,
        comparable: Number(details?.product) <= LAST_COMPARABLE_PRODUCT_ID,
        covers,
        coversStatus: coverProduct && !covers ? "pending" : covers?.failed ? "failed" : "ready",
        netra: netra === "on",
      }),
    [state.insurerQuote, state.insurerNoQuotes, product?.image, details?.product, covers, coverProduct, netra],
  );

  const otpVerified = (user: any = {}) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    setOtpOpen(false);
    const verified = user.isMobileVerified ?? user.user?.isMobileVerified ?? false;
    if (!verified) return;
    // Verified: the quotes can show (reloaded below with the new login).
    clearPhoneCheck();
    setPhoneCheck(false);
    if (journey) {
      // The pre-login classic fetch was refused; if Netra falls back, the classic quotes load again.
      clientQuoteTried.current = false;
      fetchedUuid.current = null;
      setNetra("idle");
      setNetraRun((n) => n + 1);
      return;
    }
    const token = user.authToken || state.clientToken;
    if (quoteUuid) {
      if (oFlow) {
        const params = new URLSearchParams(router.asPath.split("?")[1] || "");
        params.delete("o_flow");
        router.replace(`/quotes?${params.toString()}`, undefined, { shallow: true });
      }
      loadByUuid(token);
    } else {
      loadForClient(token);
    }
  };

  // The Risk Report tab's score, from the saved answers (again if they change).
  useEffect(() => {
    let current = true;
    predictBusinessScore(l1.L1Answer).then((next) => current && setScore(next));
    return () => {
      current = false;
    };
  }, [l1.L1Answer]);

  // The signed-in customer's journey (its lead id), once started; the report needs it and the login.
  const [reportJourney, setReportJourney] = useState<string | null>(null);
  const journeyId = journey?.journeyId;
  const journeyProduct = journey?.product ?? DEFAULT_NETRA_PRODUCT;
  const [netraOutcome, setNetraOutcome] = useState<"instant" | "assisted" | null>(null);
  // Netra Bot's opening and earlier turns for the journey; the chat works without them.
  const [botStart, setBotStart] = useState<{ journey: string; intro: NetraChatIntro | null; history: NetraChatTurn[] } | null>(null);

  /** The engine's quotes for the journey, after saving the site form as its answers; classic quotes if that fails. */
  const loadNetra = async (product: string, id: string) => {
    const run = ++loadRun.current;
    const reload = () => void loadNetra(product, id);
    lastLoad.current = reload;
    netraBuy.current = { product, journeyId: id, reload };
    setNetra("loading");
    setLoading(true);
    setLoadFailed(false);
    try {
      await syncAnswersFromForm(product, id);
      const data = await pollNetraQuotes(product, id);
      if (run !== loadRun.current) return;
      track(data);
      loaded(data);
      setNetraOutcome(data.netra.outcome);
      // The engine quotes only once its report is ready.
      setReportPending(false);
      setNetra("on");
      setLoading(false);
    } catch (e) {
      if (run !== loadRun.current) return;
      netraBuy.current = null;
      console.warn("[netra] classic quotes instead of Netra:", e instanceof DnoError ? e.code : e);
      setNetra("off");
    }
  };

  useEffect(() => {
    setReportPending(false);
    setReportReady(false);
    setReportJourney(null);
    // After the OTP only: the report and quotes are the logged-in customer's.
    if (!journey || phoneCheck || !reportCompany) return;
    let current = true;
    const ctl = new AbortController();
    const product = journeyProduct;
    // Starts (or resumes) the customer's journey; it reuses the company report the prefill fetched.
    ensureJourney(product, reportCompany)
      .then(({ journeyId: id }) => {
        if (!current) return;
        if (id !== journey.journeyId) saveJourney({ ...journey, journeyId: id });
        setReportJourney(id);
        // Asks again while the report is being prepared, so "You're Upgraded!" needs no reload. Out of time, or any
        // other error: the screen stays as it is. An assisted report has no findings: it never upgrades.
        pollReport(id, product, { signal: ctl.signal, onPending: () => current && setReportPending(true) })
          .then((report) => {
            if (!current || report === "timeout") return;
            setReportPending(false);
            if (!("message" in report)) setReportReady(true);
          })
          .catch(() => undefined);
        void loadNetra(product, id);
      })
      // No journey for the customer (not signed in, no mobile, no lead, product off): no View Risk Report, classic quotes.
      .catch(() => current && setNetra("off"));
    return () => {
      current = false;
      ctl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the journey is read by its id
  }, [journeyId, phoneCheck, reportCompany, netraRun]);

  useEffect(() => {
    if (netra !== "on" || !reportJourney) return;
    const ctl = new AbortController();
    Promise.allSettled([
      getNetraChatIntro(journeyProduct, reportJourney, ctl.signal),
      getNetraChatHistory(journeyProduct, reportJourney, ctl.signal),
    ]).then(([intro, history]) => {
      if (ctl.signal.aborted) return;
      setBotStart({
        journey: reportJourney,
        intro: intro.status === "fulfilled" ? intro.value : null,
        history: history.status === "fulfilled" ? history.value : [],
      });
    });
    return () => ctl.abort();
  }, [netra, reportJourney, journeyProduct]);

  const netraOn = netra === "on" && !!reportJourney;
  const netraBot = useMemo<NetraBotSession | undefined>(
    () =>
      netraOn && reportJourney
        ? {
            ask: (question) => sendNetraChat(journeyProduct, reportJourney, question),
            intro: botStart?.journey === reportJourney ? botStart.intro : null,
            history: botStart?.journey === reportJourney ? botStart.history : NO_TURNS,
          }
        : undefined,
    [netraOn, reportJourney, journeyProduct, botStart],
  );

  const live: LiveQuotes = {
    // Behind the skeleton until the lead flow's number is verified.
    quotes: phoneCheck || (loading && !cards.length) ? null : cards,
    productName: productDisplayName(product?.name),
    productIconSrc: product?.image || undefined,
    productHref: (PRODUCT_ROUTE_BY_SHORT_NAME as Record<string, string>)[product?.shortName] || "/",
    rows: [...contactRows(state.currentClient, contactLabels), ...detailRows(l1.L1Answer)],
    companyName: details?.companyName || state.currentClient?.companyName,
    customerName: state.currentClient?.name,
    score,
    coverTabs: covers?.tabs ?? [],
    busyId,
    onChoose: (card) => {
      const rawQuote = card.id ? raw.get(card.id) : undefined;
      if (card.id && rawQuote) choose(card.id, rawQuote);
    },
    onEditDetails: () => setEditOpen(true),
    onMailQuotes: mail.requestMail,
    // In its own tab, as a document. Not noopener: the new tab gets a copy of this tab's
    // session (the saved journey's product), as on the prototype.
    onViewReport: reportJourney && !reportPending
      ? () => {
          const back = `${window.location.pathname}${window.location.search}`;
          window.open(`/quotes/risk-report/?journey=${encodeURIComponent(reportJourney)}&back=${encodeURIComponent(back)}`, "_blank");
        }
      : undefined,
    reportState: !reportJourney ? undefined : reportPending ? "pending" : reportReady ? "ready" : undefined,
    onNotifyReport: reportJourney && reportPending ? mail.requestNotify : undefined,
    notifyLabel: notifyReport?.ctaLabel,
    introKey: quoteUuid || undefined,
    mailingQuotes: mail.sending,
    loadError: loadFailed ? { ...LOAD_ERROR, onRetry: () => lastLoad.current() } : null,
    netraBot,
    assisted: netraOn && netraOutcome === "assisted",
  };

  const modals = (
    <>
      {actionModals}
      {mail.modal}
      {/* Edit Details: the design's drawer from the left, on the classic edit form (save re-quotes). */}
      <EditDetailsDrawer
        open={editOpen}
        copy={editDrawer}
        onClose={(url?: string) => {
          setEditOpen(false);
          // Netra: the saved form becomes the journey's new answers (the classic re-quote's URL is not used).
          if (url && netra === "on" && netraBuy.current) netraBuy.current.reload();
          else if (url) router.replace(url);
        }}
      />
      <VerifyPhoneModal
        open={otpOpen || phoneCheck}
        // Before the quotes show there's nothing to close to: only ‹ back.
        dismissible={!phoneCheck}
        onClose={() => {
          // ‹ from "Before You Insure": back to the product page to check the details.
          if (phoneCheck) {
            router.back();
            return;
          }
          setOtpOpen(false);
          setPendingL1Open(!!l1Flow);
        }}
        onVerified={otpVerified}
        content={phoneCheck && phoneVerify ? phoneCheckContent(login, phoneVerify, state.currentClient?.name, !isExpertQuote()) : login}
        quoteUuid={quoteUuid || ""}
      />
      <PendingL1QuestionModal
        enableMixpanelTracking
        show={pendingL1Open}
        handleClose={() => {
          setPendingL1Open(false);
          if (!details?.id) setOtpOpen(true);
        }}
      />
    </>
  );

  return { live, modals };
}
