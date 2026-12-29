// StateContext.js
import React, { createContext, useState, useEffect } from "react";
import { getProducts } from "./services/productService";
import { clearQuoteSession, filterEnableData, orderBy } from "./utils";
import { useRouter } from "next/router";
import { getProposalQuestionAPI } from "./services/dashboardService";
import { userDetails } from "./services/clientService";
import { getRecommandationResult } from "./services/bimaSalaahService";
import { usePathname } from "next/navigation";
import { getInsurerCovers } from "./services/coverageService";
import {
  identifyMixpanelUser,
  trackBimaSalaahDashboardSubmitted,
  trackBimaSalaahDashboardSubmissionSuccess,
} from "./utils/analytics/mixpanel";
import { PRODUCT_ROUTE_BY_SHORT_NAME } from "./config/productRoutes";

const StateContext = createContext();

const insurerCoversCache = {};

const getCachedCompany = () => {
  try {
    const companyJSON = sessionStorage.getItem("_company");
    return companyJSON ? JSON.parse(companyJSON) : {};
  } catch {
    return {};
  }
};

const getInsurerCoversData = async (productId, insurerId, quote_uuid = "") => {
  const cacheKey = `${productId}-${insurerId}-${quote_uuid || ""}`;
  if (insurerCoversCache[cacheKey]) {
    return insurerCoversCache[cacheKey];
  }
  const data = await getInsurerCovers({
    productId,
    insurerIds: [insurerId],
    quote_uuid,
  });
  insurerCoversCache[cacheKey] = data;
  return data;
};

export const StateProvider = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [clientToken, setClientToken] = useState("");
  const [currentInsurerId, setCurrentInsurerId] = useState("");
  const [currentProductName, setCurrentProductName] = useState("");
  const [currentProductType, setCurrentProductType] = useState("");
  const [currentPremiumAmount, setCurrentPremiumAmount] = useState("");
  const [limitOfLiability, setLimitOfLiability] = useState("");
  const [currentInsurerLogo, setCurrentInsurerLogo] = useState("");
  const [products, setProducts] = useState(null);
  const [compareInsurerIds, setCompareInsurerIds] = useState([]);
  const [compareInsurerDetails, setCompareInsurerDetails] = useState([]);
  const [emailInsurerDetails, setEmailInsurerDetails] = useState([]);
  const [thankL1, setThankL1] = useState(false);
  const [cholaPremium, setCholaPremium] = useState(0);
  const [cholaPremiumWithGST, setCholaPremiumWithGST] = useState(0);
  const [wcValues, setWcValues] = useState({});
  const [bacKToQuotesUrl, setBacKToQuotesUrl] = useState("");
  const [currentClientDetails, setCurrentClientDetails] = useState({});
  const [policyUpdateTime, setPolicyUpdateTime] = useState(null);

  const [emailSent, setEmailSent] = useState("");
  const [LoginWithCompanyName, setLoginWithCompanyName] = useState("");
  const [userDashboardLogin, setUserDashboardLogin] = useState(false);
  //product-group-list
  const [productGroups, setProductGroups] = useState([]);
  const [productList, setProductList] = useState([]);
  const [currentProductId, setCurrentProductId] = useState();
  const [currentClientId, setCurrentClientId] = useState("");
  const [currentProduct, setCurrentProduct] = useState();
  const [currentClient, setCurrentClient] = useState();
  const [globalState, setGlobalState] = useState("");
  const [path, setPath] = useState("");
  const [selectedQuotesList, setSelectedQuotesList] = useState([]);
  const [isOtpActive, setOtpActive] = useState(true);
  const [selectedInsurer, setSelectedInsurer] = useState({});
  const [selectedQuote, setSelectedQuote] = useState({});
  const [loadingData, setLoadingData] = useState(true);
  const [limitOfLiabilityValue, setLimitOfLiabilityValue] = useState({});
  const [annualTurnoverValue, setAnnualTurnover] = useState({});
  const [industryValue, setIndustryValue] = useState({});

  const [l2QuestionList, setL2QuestionList] = useState([]);
  const [insurerQuote, setInsurerQuote] = useState([]);
  const [insurerNoQuotes, setInsurerNoQuotes] = useState([]);
  const [insurerQuoteDetails, setInsurerQuoteDetails] = useState([]);
  const [ProposalQuestion, setProposalQuestion] = useState([]);
  const [proposalForm, setProposalForm] = useState({});
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const [leadId, setLeadId] = useState(null);
  const [proposalFormFinalRes, setProposalFormFinalRes] = useState({});
  const [otpUuid, setOtpUuid] = useState(null);

  const [recommendationResult, setRecommendationResult] = useState({});
  const [recommendationError, setRecommendationError] = useState(false);
  const [questionOtherAnswer, setQuestionOtherAnswer] = useState({});

  //company dropdown
  const [businessSelectValue, setBusinessSelectValue] = useState({
    name: "",
    value: "",
  });
  const [currentCompanyPermission, setCurrentCompanyPermission] = useState({});

  const URL = PRODUCT_ROUTE_BY_SHORT_NAME;

  const URL_NEXT = {
    // "D&O": "/directors-and-officers-flow",
    // "E&O": "/errors-and-omissions-flow",
    // CGL: "/general-liability-flow",
    Public: "/thank-you",
    // Product_Liability: "/product-liability-flow",
    // Cyber: "/cyber-flow",
    // Crime: "/commercial-crime-flow",
    // WC: "/workmens-compensation-flow",
    // Fire: "/fire-and-burglary-flow",
    // CAR: "/contractor-all-risk-flow",
    // EAR: "/erection-all-risk-flow",
    // CPM: "/contractor-plant-and-machinery-flow",
    // STP: "/single-transit-flow",
    // STOP: "/sales-turnover-flow",
    // MOP: "/marine-open-flow",
    // MLOP: "/machinery-loss-of-profit-flow",
    // MBD: "/machinery-breakdown-flow",
    // FLOP: "/fire-loss-of-profit-flow",
    // GPA: "/group-personal-accident-flow-intro",
    // GHI: "/group-health-flow-intro",
    HOME: "/thank-you",
    OFFICE: "/thank-you",
  };

  const updateSearchParam = (key, value) => {
    const query = { ...router.query };

    if (key && value) {
      query[key] = value;
    } else {
      delete query[key];
    }

    router.replace(
      {
        pathname: pathname,
        query,
      },
      undefined,
      { shallow: true }, // Avoid full page reload
    );
  };

  useEffect(() => {
    if (currentClient?.id) {
      sessionStorage.setItem("currentClient", JSON.stringify(currentClient));
      identifyMixpanelUser(currentClient);
    }
  }, [currentClient]);

  useEffect(() => {
    if (currentProduct?.id) {
      sessionStorage.setItem("currentProduct", JSON.stringify(currentProduct));
    }
  }, [currentProduct]);

  // useEffect(() => {
  //   if (selectedQuote?.id) {
  //     sessionStorage.setItem("_selected_quote", JSON.stringify(selectedQuote));
  //   }
  // }, [selectedQuote]);

  useEffect(() => {
    (async () => {
      setLoadingData(true);
      try {
        const client = await userDetails();
        if (client.status == 401 || client.statusCode == 401) {
          setCurrentClient();
          setCurrentClientId("");
          setCurrentClientDetails({});
        } else if (client.id) {
          const mergedClient = { ...client, ...getCachedCompany() };
          sessionStorage.setItem("currentClient", JSON.stringify(mergedClient));
          setCurrentClient(mergedClient);
          setCurrentClientId(client.id);
          setEmailSent(client.mobile);
          setCurrentClientDetails(mergedClient);
        } else {
          setCurrentClient();
          setCurrentClientId("");
          setCurrentClientDetails({});
        }
      } finally {
        setLoadingData(false);
      }
    })();

    // A product page sets its own product before this runs (child effects run first): keep that one.
    const product = JSON.parse(sessionStorage.getItem("currentProduct"));
    if (product) {
      setCurrentProduct((current) => current ?? product);
      setCurrentProductId((current) => current ?? product.id);
      setCurrentProductName((current) => current || product.name);
    }

    const quote = JSON.parse(sessionStorage.getItem("_selected_quote"));
    if (quote) {
      setSelectedQuote(quote);
    }

    const quoteDetails = JSON.parse(sessionStorage.getItem("_quote"));
    if (quoteDetails) {
      setInsurerQuoteDetails(quoteDetails);
    }
  }, []);

  useEffect(() => {
    (async () => {
      const data = await getProducts();
      const productGroup = filterEnableData(orderBy(data, "sequence")).map(
        (item) => ({
          ...item,
          products: filterEnableData(orderBy(item.products, "sequence")),
        }),
      );

      setProductGroups(productGroup);

      let list = [];
      productGroup.forEach((item) => {
        list.push(
          ...item.products.map((subItem) => {
            return {
              ...subItem,
              productGroup: { id: item.id, name: item.name },
            };
          }),
        );
      });
      setProductList(list);
    })();
  }, []);

  // useEffect(() => {
  //   if (path && productList.length) {
  //     getProductId(path);
  //     setPath("");
  //   }
  // }, [path, productList]);

  // const getProductId = (path) => {
  //   if (productList.length) {
  //     const value = Object.keys(URL).find((key) => URL[key] === path);
  //     const isExist = productList.some((item) => item.shortName === value);
  //     if (isExist) {
  //       let item = productList.filter((item) => item.shortName === value)[0];
  //       setCurrentProductId(item.id);
  //       setCurrentProduct(item);
  //     } else {
  //       setCurrentProductId("");
  //     }
  //   } else {
  //     setPath(path);
  //   }
  // };

  const setCurrentProductById = (id) => {
    const product = productList.find((item) => item.id === id);
    if (product) {
      setCurrentProductId(product.id);
      setCurrentProduct(product);
    }
  };

  useEffect(() => {
    if (currentProductId && productList.length) {
      setCurrentProductById(currentProductId);
    }
  }, [currentProductId, productList, currentProduct]);

  const getProposeQuestion = async ({ productId, insurerId }) => {
    try {
      let data = await getProposalQuestionAPI({ productId, insurerId });
      if (data.status == 401) {
        setShowLoginModal(true);
      } else {
        data = await data.json();
        const sectionWiseQuestion = {};
        data?.questions?.forEach((item) => {
          if (sectionWiseQuestion[item.section]) {
            sectionWiseQuestion[item.section].question.push(item);
          } else {
            sectionWiseQuestion[item.section] = {
              id: item.section,
              name: item.sectionTitle.title,
              sectionLabel: item.sectionTitle.sectionLabel,
              question: [item],
            };
          }
        });
        setProposalForm(data);
        setProposalQuestion(Object.values(sectionWiseQuestion));
      }
    } catch (error) {
      if (error?.status === 401 || error?.statusCode === 401) {
        setShowLoginModal(true);
        return;
      }
      throw error;
    }
  };

  const getRecommendationResult = ({
    name,
    email,
    mobile,
    businessName,
    BusinessDetails,
    userId,
    companyId,
  }) => {
    const payload =
      userId && companyId
        ? {
            user_id: userId,
            company_id: companyId,
            aboutCompany: BusinessDetails,
          }
        : {
            name,
            email,
            mobile,
            companyName: businessName,
            productId: null,
            leadSource: "",
            sourceCampaign: "",
            sourceContent: "",
            sourceMedium: "",
            sourceCampaignTerm: "",
            aboutCompany: BusinessDetails,
          };

    if (userId && companyId) {
      trackBimaSalaahDashboardSubmitted({
        user_id: userId,
        company_id: companyId,
        about: BusinessDetails,
      });
    }

    getRecommandationResult(payload).then((res) => {
      if (res?.must_have || res?.good_to_have) {
        if (userId && companyId) {
          trackBimaSalaahDashboardSubmissionSuccess({
            user_id: userId,
            response: res,
          });
        }
        setRecommendationResult(res);
        router.replace(
          userId && companyId
            ? "/dashboard/bima-salaah/recommendation-result"
            : "/bima-salaah/recommendation-result",
        );
      } else setRecommendationError(true);
    });
  };

  useEffect(() => {
    if (businessSelectValue?.value) {
      sessionStorage.setItem(
        "_businessSelectValue",
        JSON.stringify(businessSelectValue),
      );
      const companies = Array.isArray(currentClient?.companies)
        ? currentClient.companies
        : [];
      const selectedCompany = companies.find(
        (item) => String(item.id) === String(businessSelectValue.value),
      );
      if (selectedCompany) {
        setCurrentCompanyPermission(selectedCompany);
        setCurrentClient({
          ...currentClient,
          company_id: selectedCompany.id,
          companyName: selectedCompany.companyName,
          company_uuid: selectedCompany.company_uuid,
        });
      } else if (String(businessSelectValue.value) === "0") {
        setCurrentCompanyPermission({});
      }
    }
  }, [businessSelectValue?.value, currentClient?.companies]);

  const resetState = () => {
    setClientToken("");
    setCurrentClientId(null);
    setCurrentClientDetails({});
    setCurrentClient({});
    setUserDashboardLogin(false);
    setCurrentInsurerId("");
    setCurrentProductName("");
    setCurrentProductType("");
    setCurrentPremiumAmount("");
    setLimitOfLiability("");
    setCurrentInsurerLogo("");
    setProducts(null);
    setCompareInsurerIds([]);
    setCompareInsurerDetails([]);
    setEmailInsurerDetails([]);
    setThankL1(false);
    setCholaPremium(0);
    setCholaPremiumWithGST(0);
    setWcValues({});
    setBacKToQuotesUrl("");
    setPolicyUpdateTime(null);
    setEmailSent("");
    setLoginWithCompanyName("");
    setCurrentProductId(null);
    setCurrentProduct(null);
    setGlobalState("");
    setPath("");
    setSelectedQuotesList([]);
    setOtpActive(true);
    setSelectedInsurer({});
    setSelectedQuote({});
    setLoadingData(false);
    setLimitOfLiabilityValue({});
    setAnnualTurnover({});
    setIndustryValue({});
    setL2QuestionList([]);
    setInsurerQuote([]);
    setInsurerNoQuotes([]);
    setInsurerQuoteDetails([]);
    clearQuoteSession();
    setProposalQuestion([]);
    setProposalForm({});
    setShowLoginModal(false);
    setLeadId(null);
    setProposalFormFinalRes({});
    setOtpUuid(null);
    setRecommendationResult({});
    setRecommendationError(false);
    setBusinessSelectValue({ name: "", value: "" });
    setCurrentCompanyPermission({});
  };

  const [scrollDirection, setScrollDirection] = useState("");
  const [lastScrollY, setLastScrollY] = useState(0);

  const handleScroll = () => {
    const currentScrollY = window.scrollY;

    if (currentScrollY <= 60) {
      setScrollDirection("");
    } else if (currentScrollY > lastScrollY) {
      setScrollDirection("down");
    } else if (currentScrollY < lastScrollY) {
      setScrollDirection("up");
    }

    setLastScrollY(currentScrollY);
  };

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  return (
    <StateContext.Provider
      value={{
        thankL1: thankL1,
        setThankL1: setThankL1,
        emailSent,
        setEmailSent,
        products: products,
        setProducts: setProducts,
        clientToken: clientToken,
        setClientToken: setClientToken,
        currentProductId: currentProductId,
        setCurrentProductId: setCurrentProductId,
        currentInsurerId: currentInsurerId,
        setCurrentInsurerId: setCurrentInsurerId,
        currentProductName: currentProductName,
        setCurrentProductName: setCurrentProductName,
        currentProductType: currentProductType,
        setCurrentProductType: setCurrentProductType,
        limitOfLiability: limitOfLiability,
        setLimitOfLiability: setLimitOfLiability,
        limitOfLiabilityValue: limitOfLiabilityValue,
        setLimitOfLiabilityValue: setLimitOfLiabilityValue,
        compareInsurerIds: compareInsurerIds,
        setCompareInsurerIds: setCompareInsurerIds,
        compareInsurerDetails: compareInsurerDetails,
        setCompareInsurerDetails: setCompareInsurerDetails,
        currentClientId: currentClientId,
        setCurrentClientId: setCurrentClientId,
        currentPremiumAmount: currentPremiumAmount,
        setCurrentPremiumAmount: setCurrentPremiumAmount,
        emailInsurerDetails: emailInsurerDetails,
        setEmailInsurerDetails: setEmailInsurerDetails,
        currentInsurerLogo: currentInsurerLogo,
        setCurrentInsurerLogo: setCurrentInsurerLogo,
        cholaPremium: cholaPremium,
        setCholaPremium: setCholaPremium,
        wcValues: wcValues,
        setWcValues: setWcValues,
        cholaPremiumWithGST,
        setCholaPremiumWithGST,
        bacKToQuotesUrl: bacKToQuotesUrl,
        setBacKToQuotesUrl: setBacKToQuotesUrl,
        currentClientDetails: currentClientDetails,
        setCurrentClientDetails: setCurrentClientDetails,
        policyUpdateTime: policyUpdateTime,
        setPolicyUpdateTime: setPolicyUpdateTime,
        productGroups,
        compareItems: selectedQuotesList,
        setCompareItems: setSelectedQuotesList,
        // getProductId,
        currentClient,
        setCurrentClient,
        currentProduct,
        setCurrentProduct,
        productList,
        isOtpActive,
        setOtpActive,
        selectedInsurer,
        setSelectedInsurer,
        loadingData,
        setLoadingData,
        URL_NEXT,
        URL,
        l2QuestionList,
        setL2QuestionList,
        insurerQuote,
        setInsurerQuote,
        insurerNoQuotes,
        setInsurerNoQuotes,
        insurerQuoteDetails,
        setInsurerQuoteDetails,
        industryValue,
        setIndustryValue,
        businessSelectValue,
        setBusinessSelectValue,
        getProposeQuestion,
        ProposalQuestion,
        proposalForm,
        setLoginWithCompanyName,
        LoginWithCompanyName,
        userDashboardLogin,
        setUserDashboardLogin,
        showLoginModal,
        setShowLoginModal,
        showLoginPopup,
        setShowLoginPopup,
        leadId,
        setLeadId,
        proposalFormFinalRes,
        setProposalFormFinalRes,
        recommendationResult,
        setRecommendationResult,
        getRecommendationResult,
        recommendationError,
        setRecommendationError,
        currentCompanyPermission,
        otpUuid,
        setOtpUuid,
        selectedQuote,
        setSelectedQuote,
        annualTurnoverValue,
        setAnnualTurnover,
        getInsurerCoversData,
        resetState,
        questionOtherAnswer,
        setQuestionOtherAnswer,
        scrollDirection,
        updateSearchParam,
        setCurrentProductById,
      }}
    >
      {children}
    </StateContext.Provider>
  );
};

export default StateContext;
