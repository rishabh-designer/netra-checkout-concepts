import { SUPPORT_PHONE_DISPLAY, SUPPORT_PHONE_LINK } from "@/constant";
import React, { useState, useEffect, useRef, useContext } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import {
  getSessionStorage,
  NEXT_IMAGE_BASE_URL,
  saveSessionStorage,
  SessionItem,
  resolveCompanyUuid,
  resolveQuoteUuid,
  saveQuoteSession,
} from "@/utils";

import {
  UpdateQuotes,
  getQuotes,
  getQuotesByUUID,
} from "@/services/productService";
import {
  getL2QuestionsByProductId,
  getLimitOfLiabilityByProductId,
} from "@/services/questionService";
import { filterEnableData } from "@/utils";

import { Row, Col, Form, ToastContainer } from "react-bootstrap";
import { Skeleton } from "@mui/material";

import HeaderPlain from "@/component/v3/HeaderPlain";
import FooterPlain from "@/component/v3/FooterPlain";
import ToastCard from "@/component/ToastCard";

import PolicyCompare from "@/component/v3/PolicyElements/PolicyCompare";
import PolicySelected from "@/component/v3/PolicyElements/PolicyCompare/PolicySelected";
import PolicySelectedEmpty from "@/component/v3/PolicyElements/PolicyCompare/PolicySelectedEmpty";
import PolicyInfo from "@/component/v4/PolicyInfo";
import QuoteItemCard from "@/component/v4/QuoteItemCard";
import QuoteItemCardSkeleton from "@/component/v4/QuoteItemCard/Skeleton";

import policyCompare from "@/component/v3/PolicyElements/PolicyCompare/style.module.css";
import L2QuestionModal from "@/component/v3/PolicyElements/L2QuestionModal";
import SortFilterModal from "@/component/v3/PolicyElements/SortFilterModal";
import FilterIcon from "@/component/v4/Icons/FilterIcon";
import { useSearchParams } from "next/navigation";
import EmptyCard from "@/component/v3/BIDashboard/DashboardElements/EmptyCard";
import ReviewConfirmModal from "@/component/v3/Modal/ReviewConfirmModal";
import StateContext from "@/StateContext";
import PendingL1QuestionModal from "@/component/v3/Modal/PendingL1QuestionModal";
import L1QuestionContext from "@/ContextAPI/L1Question";
import CallIcon from "@/component/v4/Icons/CallIcon";
import ArrowDownIcon from "@/component/v4/Icons/ArrowDownIcon";
import TickerIcon from "@/component/v4/Icons/TickerIcon";

import quote from "@/component/v4/PolicyCard/style.module.css";
import WhyBuyFromBimaKavach from "@/component/v4/WhyBuyFromBimaKavach";
import QuoteDisclaimerFooter from "@/component/v4/QuoteDisclaimerFooter";
import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";
import {
  trackQuoteSelected,
  trackViewQuotePageL1EditClick,
  trackViewQuotePageViewed,
} from "@/utils/analytics/mixpanel";

export default function AllPolicies({
  hideHeader = false,
  from,
  onImmediatePurchase,
  onShopCoverageGetQuote,
  onPolicyInfoToggle,
  onEmptyQuoteSelection,
}) {
  const navbarExample2Ref = useRef(null);
  const quotePageViewedTracked = useRef("");
  const oFlowQuoteChecked = useRef(false);
  const quoteFetchedFor = useRef("");
  const {
    products,
    setProducts,
    selectedInsurer,
    setSelectedInsurer,
    currentProduct,
    setOtpActive,
    insurerQuote,
    setInsurerQuote,
    setInsurerNoQuotes,
    insurerNoQuotes,
    businessSelectValue,
    setBusinessSelectValue,
  } = useContext(StateContext);
  const { clientToken, setClientToken, setSelectedQuote } =
    useContext(StateContext);
  const { setCurrentProductId } = useContext(StateContext);
  const { setInsurerQuoteDetails, insurerQuoteDetails } =
    useContext(StateContext);
  const {
    L1Answer,
    getL1AnswerAPI,
    getL1QuestionsByProductIdAPI,
  } =
    useContext(L1QuestionContext);
  const {
    compareInsurerDetails,
    setCompareInsurerDetails,
    setThankL1,
    currentProductType,
  } = useContext(StateContext);
  const {
    currentClientId,
    currentClient,
    setCurrentClientId,
    setEmailInsurerDetails,
    currentInsurerLogo,
    setCurrentInsurerLogo,
    setBacKToQuotesUrl,
    compareItems,
    setCompareItems,
    setL2QuestionList,
    formL1AnswerDataNonSectionWise,
  } = useContext(StateContext);

  const { setAlternateContactPerson, setAlternateContactPersonDetails } =
    usePurchaseFlow();

  const [productName, setProductName] = useState("");
  const [isLoadingQuote, setLoadingQuote] = useState(true);
  const [isLoading, setLoading] = useState(false);
  const [isLoadingProceed, setLoadingProceed] = useState({});
  const [showCompare, setShowCompare] = useState(false);
  const [showToastSuccess, setShowToastSuccess] = useState(false);
  const [showToastWarning, setShowToastWarning] = useState(false);
  const [showToastError, setShowToastError] = useState(false);
  const [insurerDetails, setInsurerDetails] = useState({});
  const [policyFeatures, setAllFeatures] = useState(null);
  const [showL2Question, setShowL2Question] = useState(false);
  const [showL1Question, setShowL1Question] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const filterRef = useRef(null);
  const sortRef = useRef(null);

  const [showReviewConfirm, setShowReviewConfirm] = useState(false);
  const [showPendingL1Question, setShowPendingL1Question] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const quote_uuid = resolveQuoteUuid(
    searchParams.get("quote_uuid"),
    insurerQuoteDetails?.quote_uuid
  );
  const o_flow = searchParams.get("o_flow");
  const l1_flow = searchParams.get("l1_flow");
  const queryUserUuid = searchParams.get("user_uuid");

  const logoValue = router.query.logo || "";

  const HandleShow = () => setShowCompare(true);
  const HandleClose = () => setShowCompare(false);

  const [limitOfLiabilityOption, setLimitOfLiabilityOption] = useState([]);
  const {
    limitOfLiabilityValue,
    setLimitOfLiabilityValue,
    annualTurnoverValue,
  } = useContext(StateContext);

  const [flowState, setFlowState] = useState({
    l1Shown: false,
    otpShown: false,
  });

  const getAnalyticsProduct = (quoteDetails = {}) => {
    if (currentProduct?.id) return currentProduct;

    return {
      id: quoteDetails?.product,
      name: currentProduct?.name,
      productGroup: currentProduct?.productGroup,
      productGroupName: currentProduct?.productGroupName,
    };
  };

  const trackQuotePageViewedOnce = ({ quoteDetails, quotes, noQuotes }) => {
    const activeQuoteUuid =
      quoteDetails?.quote_uuid || quote_uuid || "quote_page_without_uuid";

    trackViewQuotePageViewed({
      product: getAnalyticsProduct(quoteDetails),
      quotes,
      noQuotes,
      quoteUuid: activeQuoteUuid,
    });
    quotePageViewedTracked.current = activeQuoteUuid;
  };

  useEffect(() => {
    if (queryUserUuid) {
      saveSessionStorage(SessionItem.USER_UUID, queryUserUuid);
    }
  }, [queryUserUuid]);

  useEffect(() => {
    (async () => {
      // Handle L1 flow after quote auth has been checked.
      if (l1_flow && !flowState.l1Shown && !showReviewConfirm) {
        setShowPendingL1Question(true);
        setFlowState((prev) => ({ ...prev, l1Shown: true }));
      }
      // Reset modals when neither flow is active
      else if (!l1_flow && !o_flow) {
        setShowPendingL1Question(false);
        setShowReviewConfirm(false);
      }
    })();
  }, [
    quote_uuid,
    insurerQuoteDetails?.id,
    l1_flow,
    o_flow,
    showReviewConfirm,
    flowState,
  ]);

  useEffect(() => {
    // Refetch once per visit so premiums changed in the purchase flow
    // (e.g. ICICI cover updates) are not served from the cached context.
    if (quote_uuid && quoteFetchedFor.current !== quote_uuid) {
      quoteFetchedFor.current = quote_uuid;
      getQuoteWithUUID();
    }

    if (
      o_flow &&
      !quote_uuid &&
      currentClient?.id &&
      currentProduct?.id &&
      !insurerQuoteDetails?.id &&
      !oFlowQuoteChecked.current
    ) {
      oFlowQuoteChecked.current = true;
      getClientQuote();
    }

    if (insurerQuoteDetails?.id) {
      const { userId, company_id, product } = insurerQuoteDetails;
      getL1AnswerAPI(userId, company_id, product);
    }
  }, [
    quote_uuid,
    insurerQuoteDetails?.id,
    o_flow,
    currentClient?.id,
    currentProduct?.id,
  ]);

  const getQuoteWithUUID = async ({ accessToken = "" } = {}) => {
    setLoadingQuote(true);
    const data = await getQuotesByUUID({ quote_uuid, accessToken });
    const isUnauthorized = data?.status === 401 || data?.statusCode === 401;

    if (data && !isUnauthorized) {
      trackQuotePageViewedOnce({
        quoteDetails: data.quote_details || { quote_uuid },
        quotes: data?.quotes || [],
        noQuotes: data?.noQuotes || [],
      });
    }

    if (data && (data?.quotes?.length || data?.noQuotes?.length)) {
      setInsurerQuote(data?.quotes);
      setInsurerQuoteDetails(data.quote_details);
      saveQuoteSession(data.quote_details);
      setInsurerNoQuotes(data?.noQuotes || []);
      setLoadingQuote(false);

      const { userId, company_id, product, companyName } = data.quote_details;
      getL1AnswerAPI(userId, company_id, product);
      setBusinessSelectValue({
        name: companyName,
        value: company_id,
      });
      getL1QuestionsByProductIdAPI(product);
      setCurrentProductId(product);
    } else if (isUnauthorized) {
      setLoadingQuote(false);
      handleShowReviewConfirm();
    } else if (!handleEmptyQuoteSelection()) {
      setLoadingQuote(false);
      router.push("/thank-you");
    } else {
      setLoadingQuote(false);
    }
  };

  const handleSubmitReviewConfirm = async (user = {}) => {
    const authToken = user.authToken || user.token || "";
    const isMobileVerified =
      user.isMobileVerified ?? user.user?.isMobileVerified ?? false;

    setShowReviewConfirm(false);
    // Reset OTP shown state after handling
    setFlowState((prev) => ({ ...prev, otpShown: false }));

    if (isMobileVerified) {
      if (quote_uuid) {
        // Remove o_flow parameter from URL after successful OTP verification
        const currentPath = router.asPath;
        if (currentPath.includes("o_flow=true")) {
          const newPath = currentPath
            .replace("o_flow=true&", "")
            .replace("?o_flow=true", "?")
            .replace("&o_flow=true", "");
          router.replace(newPath, undefined, { shallow: true });
        }
        getQuoteWithUUID({ accessToken: authToken });
      } else {
        getClientQuote({ accessToken: authToken });
      }
    }
  };

  const handleCloseReviewConfirm = () => {
    setShowPendingL1Question(true);
    setShowReviewConfirm(false);
    // Reset OTP shown state when closing
    setFlowState((prev) => ({ ...prev, otpShown: false }));
  };

  const handleShowReviewConfirm = () => {
    if (!insurerQuoteDetails?.id) {
      setShowReviewConfirm(true);
    }
  };

  const handleEmptyQuoteSelection = () => {
    if (onEmptyQuoteSelection) {
      onEmptyQuoteSelection();
      return true;
    }

    return false;
  };

  useEffect(() => {
    if (compareItems.length) {
      setShowCompare(true);
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target))
        setFilterOpen(false);
      if (sortRef.current && !sortRef.current.contains(e.target))
        setSortOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function AddCompareClick(quote) {
    const isChecked = compareItems.some(
      (item) => item.quote_item_uuid === quote.quote_item_uuid
    );
    if (isChecked) {
      const updatedItems = compareItems.filter(
        (item) => item.quote_item_uuid != quote.quote_item_uuid
      );
      setCompareItems(updatedItems);
    } else {
      setCompareItems((prevItems) => [...prevItems, quote]);
    }
    setShowCompare(true);
  }

  const handleClick = (insurer) => {
    const updatedItems = compareItems.filter(
      (item) => item.quote_item_uuid !== insurer.quote_item_uuid
    );
    setCompareItems(updatedItems);
  };

  useEffect(() => {
    setCompareInsurerDetails(compareItems);
  }, [compareItems]);

  const goToPayment = async (object) => {
    if (object) {
      const quote_uuid = resolveQuoteUuid(
        searchParams.get("quote_uuid"),
        insurerQuoteDetails?.quote_uuid
      );
      saveQuoteSession({ quote_uuid });
      setSelectedInsurer({
        ...object,
        ...object.insurer,
        premium: object.premium,
      });

      sessionStorage.setItem("_selected_quote", JSON.stringify(object));
      setSelectedQuote(object);
      trackQuoteSelected({
        product: currentProduct,
        quote: object,
      });
      setLoading(true);
      setLoadingProceed({
        [object?.premium ? object?.insurer?.id : object.id]: true,
      });
      const company_uuid = resolveCompanyUuid(
        searchParams.get("company_uuid"),
        currentClient?.company_uuid
      );

      const quotes_details = await UpdateQuotes({
        quote_uuid,
        quote_item_uuid: object?.quote_item_uuid,
        insurerId: object?.premium ? object?.insurer?.id : object.id,
      });

      if (quotes_details.id) {
        // todo for reload in purchase flow
        setAlternateContactPerson(
          quotes_details?.buyer_name ||
          quotes_details?.buyer_email ||
          quotes_details?.buyer_mobile
        );
        setAlternateContactPersonDetails({
          buyer_name: quotes_details?.buyer_name || "",
          buyer_email: quotes_details?.buyer_email || "",
          buyer_mobile: quotes_details?.buyer_mobile || "",
        });
      }

      if (from === "shop-coverages" && !object?.isImmediatePurchaseAvailable) {
        setLoadingProceed({});
        setLoading(false);

        if (onShopCoverageGetQuote) {
          onShopCoverageGetQuote({ object, quote_uuid, company_uuid });
          return;
        }

        if (!object?.premium) {
          router.push(`/thank-you?status=failed`);
          return;
        }

        router.push(
          `/thank-you?status=progress&quote_uuid=${quote_uuid}&quote_item_uuid=${object.quote_item_uuid}`
        );
        return;
      }

      // Get Quote (no premium) - skip L2 check entirely.
      if (!object?.premium) {
        setLoadingProceed({});
        setLoading(false);
          router.push(
            `/thank-you?status=failed&quote_uuid=${quote_uuid}&quote_item_uuid=${object.quote_item_uuid}`
          );
        return;
      }

      const res = await getL2QuestionsByProductId({
        productId: currentProduct.id || insurerQuoteDetails.product,
        insurerId: object.insurer.id,
      });
      const data = filterEnableData(res);
      setL2QuestionList(data);

      if (data.length) {
        setLoading(false);
        setShowL2Question(true);
        setLoadingProceed({});
      } else {
        setLoadingProceed({});
        setLoading(false);
        if (object.isImmediatePurchaseAvailable) {
          const quote_uuid = resolveQuoteUuid(
            searchParams.get("quote_uuid"),
            insurerQuoteDetails?.quote_uuid
          );
          const company_uuid = resolveCompanyUuid(
            searchParams.get("company_uuid"),
            currentClient?.company_uuid
          );

          if (from === "shop-coverages") {
            onImmediatePurchase?.({ quote_uuid, company_uuid });
            return;
          } else {
            const params = new URLSearchParams();
            if (quote_uuid) params.set("quote_uuid", quote_uuid);
            if (company_uuid) params.set("company_uuid", company_uuid);
            router.push(`/quotes/purchase-flow?${params.toString()}`);
          }
        } else {
          router.push(
            `/thank-you?status=progress&quote_uuid=${quote_uuid}&quote_item_uuid=${object.quote_item_uuid}`
          );
        }
      }
    }
  };

  const [sortValue, setSortValue] = useState();
  const sortOptions = [
    { name: "High Price to Low Price", value: "2" },
    { name: "Low Price to High Price", value: "3" },
  ];

  const [companiesValue, setCompaniesValue] = useState();
  const companiesOptions = [
    { name: "All", value: "" },
    ...insurerQuote.map((item) => ({
      name: item?.insurer?.fullName,
      value: item?.insurer?.id,
    })),
    ...insurerNoQuotes.map((item) => ({
      name: item?.fullName,
      value: item?.id,
    })),
  ];

  const [instantPurchase, setInstantPurchase] = useState(false);

  const handleFilter = (value, type) => {
    switch (type) {
      case "sort":
        setSortValue(value);
        if (value == 2)
          setInsurerQuote(insurerQuote.sort((a, b) => b.premium - a.premium));
        if (value == 3)
          setInsurerQuote(insurerQuote.sort((a, b) => a.premium - b.premium));
        if (value == 1)
          setInsurerQuote(
            insurerQuote.sort((a, b) => {
              if (a.insurer?.fullName < b.insurer?.fullName) {
                return -1;
              }
              if (a.insurer?.fullName > b.insurer?.fullName) {
                return 1;
              }
              return 0;
            })
          );
        break;
      case "companies":
        setCompaniesValue(value);
        break;
      case "instantPurchase":
        setInstantPurchase(!instantPurchase);
        break;
      default:
        break;
    }
  };

  // Handle sort filter modal apply changes
  const handleSortFilterApplyChanges = ({
    sortValue: newSortValue,
    companiesValue: newCompaniesValue,
  }) => {
    // Apply sort
    if (newSortValue !== sortValue) {
      setSortValue(newSortValue);
      if (newSortValue == 2)
        setInsurerQuote(
          [...insurerQuote].sort((a, b) => b.premium - a.premium)
        );
      if (newSortValue == 3)
        setInsurerQuote(
          [...insurerQuote].sort((a, b) => a.premium - b.premium)
        );
      if (newSortValue == 1)
        setInsurerQuote(
          [...insurerQuote].sort((a, b) => {
            if (a.insurer?.fullName < b.insurer?.fullName) {
              return -1;
            }
            if (a.insurer?.fullName > b.insurer?.fullName) {
              return 1;
            }
            return 0;
          })
        );
    }

    // Apply company filter
    if (newCompaniesValue !== companiesValue) {
      setCompaniesValue(newCompaniesValue);
    }
  };

  async function getClientQuote({ accessToken = "" } = {}) {
    if (currentClient.id && currentProduct.id) {
      setLoadingQuote(true);
      const data = await getQuotes({
        userId: currentClient.id,
        companyName:
          businessSelectValue.value != "0"
            ? businessSelectValue.name
            : currentClient.companyName,
        company_id: currentClient.company_id || businessSelectValue.value,
        productId: currentProduct.id,
        accessToken,
      });
      const isUnauthorized = data?.status === 401 || data?.statusCode === 401;
      if (data && !isUnauthorized) {
        trackQuotePageViewedOnce({
          quoteDetails: data.quote_details,
          quotes: data.quotes || [],
          noQuotes: data.noQuotes || [],
        });
      }

      if (data && (data.quotes?.length || data.noQuotes?.length)) {
        setLoadingQuote(false);
        setInsurerQuoteDetails(data.quote_details);
        saveQuoteSession(data.quote_details);
        setInsurerQuote(data.quotes);
        setInsurerNoQuotes(data.noQuotes);
        // Only update URL if we don't already have a quote_uuid
        const company_uuid = resolveCompanyUuid(
          searchParams.get("company_uuid"),
          currentClient?.company_uuid
        );
        if (!quote_uuid) {
          const params = new URLSearchParams();
          if (data?.quote_details?.quote_uuid) {
            params.set("quote_uuid", data.quote_details.quote_uuid);
          }
          if (company_uuid) params.set("company_uuid", company_uuid);
          router.push(`/quotes?${params.toString()}`);
        }
      } else {
        setLoadingQuote(false);
        if (isUnauthorized) {
          handleShowReviewConfirm();
          return;
        }
        if (!handleEmptyQuoteSelection()) {
          router.push("/thank-you");
        }
      }
      setLoading(false);
    }
  }

  return (
    <>
      <Head>
        <title>Best Commercial Insurance Quotes | BimaKavach</title>
        <meta
          name="description"
          content="We offer the best option customized exclusively for your business. 20+ insurers from India."
        />
        <meta name="robots" content="noindex" />
      </Head>
      {!hideHeader && <HeaderPlain logo={logoValue} emailQuote />}
      <section className={quote.quotePageOuter}>
        <ToastContainer
          className={`position-fixed p-3`}
          position="bottom-start"
          style={{ zIndex: 999 }}
        >
          <ToastCard
            onClose={() => setShowToastSuccess(false)}
            show={showToastSuccess}
            delay={30000}
            undo={true}
            variant="success"
            message="The quotes are sent to your email successfully."
          />
          <ToastCard
            onClose={() => setShowToastWarning(false)}
            show={showToastWarning}
            delay={30000}
            undo={true}
            variant="warning"
            message="The quotes are sent to your email successfully."
          />
          <ToastCard
            onClose={() => setShowToastError(false)}
            show={showToastError}
            delay={30000}
            undo={true}
            variant="error"
            message="The quotes are sent to your email successfully."
          />
        </ToastContainer>
        <PolicyCompare
          customClass={`${showCompare ? policyCompare.show : policyCompare.hide
            } ${compareInsurerDetails.length <= 0
              ? policyCompare.hide
              : policyCompare.show
            }`}
          handleShow={HandleShow}
          handleClose={HandleClose}
          compareInsurerDetails={compareItems}
        >
          {compareItems.map((object, index) => (
            <PolicySelected
              key={object.insurer.fullName}
              InsurerName={object.insurer.fullName}
              InsurerLogo={object.insurer.image}
              Width="245"
              Height="31"
              onClick={() => handleClick(object)}
            />
          ))}
          {compareInsurerDetails.length < 2 &&
            compareInsurerDetails.length >= 1 && (
              <>
                <PolicySelectedEmpty />
                <PolicySelectedEmpty customClass="d-none d-md-block" />
              </>
            )}
          {compareInsurerDetails.length < 3 &&
            compareInsurerDetails.length >= 2 && (
              <PolicySelectedEmpty customClass="d-none d-md-block" />
            )}
        </PolicyCompare>
        <div
          className={`${quote.quotePageBlock} ${showL1Question ? quote.quotePageL1QuestionBlock : ""
            } quote.quotePageNoRight ${from === "shop-coverages" ? quote.quotePageDashboard : ""}`}
        >
          <div className={quote.quoteHdrBg}>
            <div className={quote.quoteHdrGlow} />
          </div>
          <div className={quote.quoteContainer}>
            <div className={quote.quotePageRow}>
              {/* left col */}
              <div className={quote.quoteLeftCol}>
                <PolicyInfo
                  enableMixpanelTracking
                  trackQuoteEdit
                  onL1EditClick={() =>
                    trackViewQuotePageL1EditClick({
                      quoteUuid: insurerQuoteDetails?.quote_uuid || quote_uuid,
                    })
                  }
                  show={showL1Question}
                  setShow={setShowL1Question}
                  onToggle={onPolicyInfoToggle}
                  icon={
                    currentProduct?.image ||
                    `https://${NEXT_IMAGE_BASE_URL}/productIcons/liability/dAndO_icon.svg`
                  }
                  title={currentProduct?.name}
                  isLoading={
                    isLoadingQuote &&
                    insurerQuote.length == 0 &&
                    insurerNoQuotes.length == 0
                  }
                  list={
                    L1Answer?.sort((a, b) => {
                      const sectionA = a?.question?.section;
                      const sectionB = b?.question?.section;

                      if (sectionA !== sectionB) {
                        return sectionA - sectionB;
                      }

                      return a?.question?.sequence - b?.question?.sequence;
                    })
                      .filter(
                        (item) =>
                          (item.answerId || item.answerText) &&
                          item.question.enabled &&
                          !["businessLocationName", "subsidiaryName"].includes(
                            item.question?.optionType
                          )
                      )
                      .map((item) => ({
                        question: item?.question?.questionLabel,
                        answer: Array.isArray(item.answerText)
                          ? item.answerText.filter((item) => item).length
                            ? (item.question.prefix || "") +
                            item.answerText.filter((item) => item).join(", ")
                            : "-"
                          : `${item.question.prefix
                              ? `${item.question.prefix} `
                              : ""
                            }${item.answerText}`
                            ? `${item.question.prefix
                              ? `${item.question.prefix} `
                              : ""
                            }${JSON.parse(item.answerText)}`
                            : "-",
                      })) || []
                  }
                />
              </div>
              {/* center col */}
              <div className={quote.quoteCenterCol}>
                <div className={quote.quotePageHdr}>
                  {/* Top row: product info + need help card — hidden on dashboard */}
                  {from !== "shop-coverages" && (
                    <div className={quote.quoteHdrTop}>
                      <div className={quote.quoteHdrInfo}>
                        <nav className={quote.quoteBreadcrumb}>
                          <Link href="/">Home</Link>
                          <span className={quote.breadcrumbSep}>/</span>
                          <span>{currentProduct?.name || "Insurance"}</span>
                          <span className={quote.breadcrumbCurrent}>/</span>
                          <span className={quote.breadcrumbActive}>QUOTES</span>
                        </nav>
                        <div className={quote.quoteProductRow}>
                          <i className={quote.quoteProductIcon}>
                            <Image
                              src={
                                currentProduct?.image ||
                                `https://${NEXT_IMAGE_BASE_URL}/productIcons/liability/dAndO_icon.svg`
                              }
                              width={80}
                              height={80}
                              alt={currentProduct?.name || "Insurance"}
                            />
                          </i>
                          <h2 className={quote.quoteProductTitle}>
                            {currentProduct?.name}
                          </h2>
                        </div>
                      </div>
                      <div className={quote.quoteHdrNeedHelp}>
                        {/* Top row: text info + avatar stack */}
                        <div className={quote.quoteHdrNeedHelpTop}>
                          <div className={quote.quoteHdrHelpInfo}>
                            <h4>Need Help?</h4>
                            <p>
                              Contact our IRDAI-certified<br />Bima experts
                            </p>
                          </div>
                          <i className={quote.quoteHdrAvatars}>
                            <Image
                              src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/bimakavach-expert-small-img.webp`}
                              width={138}
                              height={40}
                              alt="BimaKavach Experts"
                              style={{ width: "138px", height: "40px", objectFit: "contain" }}
                            />
                          </i>
                        </div>
                        {/* Phone CTA button */}
                        <Link
                          href={SUPPORT_PHONE_LINK}
                          className={quote.quoteHdrHelpPhone}
                        >
                          {SUPPORT_PHONE_DISPLAY}
                          <i><CallIcon /></i>
                        </Link>
                      </div>
                    </div>
                  )}
                  {/* Bottom row: filter/sort inputs + immediate purchase toggle */}
                  <div className={quote.quoteHdrBottom}>
                    <div className={`${quote.quoteHdrFilters} d-none d-md-flex`}>
                      {/* Filter inline dropdown */}
                      <div className={quote.quoteFilterGroup} ref={filterRef}>
                        <label className={quote.quoteFilterLabel}>
                          Filter Insurance Brokers
                        </label>
                        <div className={quote.quoteFilterWrapper}>
                          <button
                            className={`${quote.quoteFilterField} ${filterOpen ? quote.quoteFilterFieldOpen : ""}`}
                            onClick={() => {
                              setFilterOpen((p) => !p);
                              setSortOpen(false);
                            }}
                          >
                            <span className={companiesValue ? quote.quoteFilterValue : quote.quoteFilterPlaceholder}>
                              {companiesOptions.find((o) => o.value === companiesValue)?.name || "All Companies"}
                            </span>
                            <i className={`${quote.quoteFilterChevron} ${filterOpen ? quote.quoteFilterChevronUp : ""}`}>
                              <ArrowDownIcon />
                            </i>
                          </button>
                          {filterOpen && (
                            <div className={quote.quoteFilterDropdown}>
                              {companiesOptions.map((opt) => (
                                <button
                                  key={opt.value}
                                  className={`${quote.quoteFilterOption} ${companiesValue === opt.value ? quote.quoteFilterOptionActive : ""}`}
                                  onClick={() => {
                                    handleFilter(opt.value, "companies");
                                    setFilterOpen(false);
                                  }}
                                >
                                  <span>{opt.name}</span>
                                  <i className={`${quote.quoteFilterOptionTicker} ${companiesValue === opt.value ? quote.quoteFilterOptionTickerActive : ""}`}>
                                    <TickerIcon />
                                  </i>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      {/* Sort inline dropdown */}
                      <div className={quote.quoteFilterGroup} ref={sortRef}>
                        <label className={quote.quoteFilterLabel}>
                          Sort Quotes
                        </label>
                        <div className={quote.quoteFilterWrapper}>
                          <button
                            className={`${quote.quoteFilterField} ${sortOpen ? quote.quoteFilterFieldOpen : ""}`}
                            onClick={() => {
                              setSortOpen((p) => !p);
                              setFilterOpen(false);
                            }}
                          >
                            <span className={sortValue ? quote.quoteFilterValue : quote.quoteFilterPlaceholder}>
                              {sortOptions.find((o) => o.value == sortValue)?.name || "Relevance"}
                            </span>
                            <i className={`${quote.quoteFilterChevron} ${sortOpen ? quote.quoteFilterChevronUp : ""}`}>
                              <ArrowDownIcon />
                            </i>
                          </button>
                          {sortOpen && (
                            <div className={quote.quoteFilterDropdown}>
                              {sortOptions.map((opt) => (
                                <button
                                  key={opt.value}
                                  className={`${quote.quoteFilterOption} ${sortValue == opt.value ? quote.quoteFilterOptionActive : ""}`}
                                  onClick={() => {
                                    handleFilter(opt.value, "sort");
                                    setSortOpen(false);
                                  }}
                                >
                                  <span>{opt.name}</span>
                                  <i className={`${quote.quoteFilterOptionTicker} ${sortValue == opt.value ? quote.quoteFilterOptionTickerActive : ""}`}>
                                    <TickerIcon />
                                  </i>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <button
                      className={quote.instantPurchaseToggle}
                      onClick={() => handleFilter(null, "instantPurchase")}
                      disabled={
                        !insurerQuote.some(
                          (item) => item.isImmediatePurchaseAvailable
                        )
                      }
                    >
                      <span className={quote.instantPurchaseLabel}>
                        Immediate Purchase Only
                      </span>
                      <span
                        className={`${quote.instantPurchaseSwitch} ${instantPurchase ? quote.instantPurchaseSwitchOn : ""}`}
                      >
                        <span className={quote.instantPurchaseNob} />
                      </span>
                    </button>
                    <button
                      type="button"
                      className={`d-md-none ${quote.mobileFilterBtn || ""}`}
                      onClick={() => setMobileFilterOpen(true)}
                      aria-label="Sort and filter quotes"
                    >
                      <FilterIcon />
                    </button>
                  </div>
                </div>
                <div className={quote.quotePageList}>
                  {isLoadingQuote &&
                    insurerQuote.length == 0 &&
                    insurerNoQuotes.length == 0 ? (
                    <Row className="g-3 g-md-4">
                      {[1, 2, 3, 4, 5, 6].map((item) => (
                        <Col xs={12} sm={6} xl={4} key={item}>
                          <QuoteItemCardSkeleton />
                        </Col>
                      ))}
                    </Row>
                  ) : (
                    <>
                      {(() => {
                        // Optimize the filtering logic for insurer quotes
                        const filteredInsurerQuotes = [
                          ...insurerQuote.filter((item) => {
                            if (!instantPurchase && sortValue) {
                              return true; // Include all items if sortValue is available
                            }
                            return item.isImmediatePurchaseAvailable;
                          }),
                          ...insurerQuote.filter((item) => {
                            if (sortValue || instantPurchase) {
                              return false; // Exclude all items if sortValue or instantPurchase is true
                            }
                            return !item.isImmediatePurchaseAvailable;
                          }),
                        ].filter((item) =>
                          companiesValue
                            ? companiesValue == item.insurer.id
                            : true
                        );

                        // Optimize the filtering logic for no quotes
                        const filteredInsurerNoQuotes = (
                          instantPurchase ? [] : insurerNoQuotes
                        ).filter((item) =>
                          companiesValue ? companiesValue == item.id : true
                        );

                        const shouldShowEmptyCard =
                          filteredInsurerQuotes.length === 0 &&
                          filteredInsurerNoQuotes.length === 0;

                        if (shouldShowEmptyCard) {
                          return (
                            <EmptyCard
                              imgSrc={`https://${NEXT_IMAGE_BASE_URL}/v3/emptyCard/emptyQuoteImg.svg`}
                              imageSize="large"
                              text="Our Insurance Partners do not support Instant Purchase based on the details you have entered."
                            />
                          );
                        }

                        return (
                          <Row className="g-3 g-md-4">
                            {(() => {
                              const allCards = [];

                              filteredInsurerQuotes.forEach((object, index) => {
                                allCards.push({ type: "quote", data: object, originalIndex: index });
                              });
                              filteredInsurerNoQuotes.forEach((object, index) => {
                                allCards.push({ type: "noquote", data: object, originalIndex: index });
                              });

                              const SPLIT_AT = 6;

                              const renderCard = (card, key) => (
                                <Col xs={12} sm={6} xl={4} key={key}>
                                  {card.type === "quote" ? (
                                    <QuoteItemCard
                                      insurerId={card.data.insurer.id}
                                      policyLogo={card.data.insurer.image}
                                      title={card.data.insurer.fullName}
                                      instant={card.data.isImmediatePurchaseAvailable || false}
                                      price="show"
                                      priceAmount={card.data.premium.toLocaleString("en-IN", {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                      })}
                                      helpLabel={card.data.helpText}
                                      helpValue={card.data.helpTextValue}
                                      starFeature={card.data.starFeatures || card.data.starFeature || []}
                                      isLoadingProceed={isLoadingProceed[card.data?.insurer?.id]}
                                      showCompare={insurerQuoteDetails?.product <= 7}
                                      isCompared={compareItems.some(
                                        (item) => item.insurer.id === card.data.insurer.id
                                      )}
                                      canCompare={
                                        compareItems.some(
                                          (item) => item.insurer.id === card.data.insurer.id
                                        ) || compareItems.length < 3
                                      }
                                      onCompare={() =>
                                        AddCompareClick({
                                          ...card.data,
                                          insurer: card.data.insurer,
                                          premium: card.data.premium,
                                        })
                                      }
                                      quoteUuid={insurerQuoteDetails?.quote_uuid || quote_uuid}
                                      onClick={() => goToPayment(card.data)}
                                    />
                                  ) : (
                                    <QuoteItemCard
                                      policyLogo={card.data.image}
                                      title={card.data.fullName}
                                      price="none"
                                      helpLabel={card.data?.helpText || ""}
                                      helpValue={card.data?.helpTextValue || ""}
                                      isLoadingProceed={isLoadingProceed[card.data?.id]}
                                      showCompare={insurerQuoteDetails?.product <= 7}
                                      quoteUuid={insurerQuoteDetails?.quote_uuid || quote_uuid}
                                      onClick={() => goToPayment(card.data)}
                                    />
                                  )}
                                </Col>
                              );

                              if (allCards.length > SPLIT_AT) {
                                return [
                                  ...allCards.slice(0, SPLIT_AT).map((card, idx) =>
                                    renderCard(card, `card-${idx}`)
                                  ),
                                  <Col xs={12} key="why-buy">
                                    <WhyBuyFromBimaKavach />
                                  </Col>,
                                  ...allCards.slice(SPLIT_AT).map((card, idx) =>
                                    renderCard(card, `card-${SPLIT_AT + idx}`)
                                  ),
                                ];
                              } else {
                                return [
                                  ...allCards.map((card, idx) =>
                                    renderCard(card, `card-${idx}`)
                                  ),
                                  <Col xs={12} key="why-buy">
                                    <WhyBuyFromBimaKavach />
                                  </Col>,
                                ];
                              }
                            })()}
                          </Row>
                        );
                      })()}
                    </>
                  )}
                </div>
                {from === "shop-coverages" && <QuoteDisclaimerFooter />}
              </div>
            </div>
          </div>
        </div>
      </section>
      {!showL1Question && from !== "shop-coverages" && <FooterPlain starContent="true" />}
      <L2QuestionModal
        handleClose={() => setShowL2Question(false)}
        show={showL2Question}
        onImmediatePurchaseSubmit={
          from === "shop-coverages"
            ? ({ quote_uuid, company_uuid }) => {
              setShowL2Question(false);
              onImmediatePurchase?.({ quote_uuid, company_uuid });
            }
            : undefined
        }
        enableMixpanelTracking
      />
      <ReviewConfirmModal
        enableMixpanelTracking
        is_mobile_verify
        quoteUuid={quote_uuid}
        show={showReviewConfirm}
        handleClose={handleCloseReviewConfirm}
        handleSubmit={handleSubmitReviewConfirm}
      />
      <PendingL1QuestionModal
        enableMixpanelTracking
        show={showPendingL1Question}
        handleClose={() => {
          setShowPendingL1Question(false);
          if (!insurerQuoteDetails?.id) handleShowReviewConfirm();
        }}
      />
      <SortFilterModal
        show={mobileFilterOpen}
        handleClose={() => setMobileFilterOpen(false)}
        sortOptions={sortOptions}
        companiesOptions={companiesOptions}
        sortValue={sortValue}
        companiesValue={companiesValue}
        onApplyChanges={({ sortValue: nextSort, companiesValue: nextCompanies }) => {
          handleFilter(nextSort, "sort");
          handleFilter(nextCompanies, "companies");
        }}
      />
    </>
  );
}
