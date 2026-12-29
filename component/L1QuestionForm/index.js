import React, { useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;
import { toast } from "react-toastify";
import {
  clearQuoteSession,
  saveQuoteSession,
  saveSessionStorage,
  getSessionStorage,
  SessionItem,
} from "@/utils";

import {
  Row,
  Col,
  Form,
  FloatingLabel,
  ProgressBar,
  Button,
} from "react-bootstrap";

import FormCard from "@/component/v3/FormElements/FormCard";
import FormProgress from "@/component/v3/FormElements/FormProgress";
import FormHeader from "@/component/v3/FormElements/FormHeader";
import FormBody from "@/component/v3/FormElements/FormBody";
import FormLoader from "@/component/v3/FormElements/FormLoader";
import FormPolicyFooter from "@/component/v3/FormElements/FormPolicyFooter";
import BadgeInfo from "@/component/v3/FormElements/BadgeInfo";
import BackButton from "@/component/v3/FormElements/BackButton";
import SectionHeading from "@/component/v3/SectionHeader";
import ButtonItem from "@/component/v3/Button";

import QuestionInfo from "@/component/FormElements/QuestionInfo";
import QuestionAlert from "@/component/FormElements/QuestionAlert";

import form from "@/assets/css/form.module.css";

import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

import StateContext from "@/StateContext";
import { updateL1Answer } from "@/services/questionService";
import { Skeleton } from "@mui/material";
import BusinessLocationNameQuestion from "./BusinessLocationNameQuestion";
import progress from "@/assets/css/progress.module.css";
import { filterEnableData, orderBy } from "@/utils";
import ProjectValue from "./ProjectValue";
import WorkmenDetails from "./WorkmenDetails";
import SectionContent from "./SectionContent";
import BuildingTypeValue from "./BuildingTypeValue";
import FLOPStock from "./FLOPStock";
import desCheckStyle from "@/assets/css/descriptionCheckbox.module.css";
import { getQuotes } from "@/services/productService";
import { FireForm } from "./FireForm";
import FormTextarea from "../FormElements/FormTextarea";
import ImageOption from "./ImageOption";
import QuestionTooltip from "./QuestionTooltip";
import FileUploadButton from "../v3/FormElements/FileUploadButton";
import DescIconCard from "../FormElements/ComboElements/DescIconCombo/DescIconCard";
import SettingIcon from "../Icons/Setting";
import PlusIcon from "../Icons/Plus";

import { Tabs, Tab } from "react-bootstrap";
import tabStyle from "@/assets/css/tabs.module.css";
import { readToken } from "@/services/clientService";
import FormLayout from "../v3/ProductElements/ProductBannerForm/FormLayout";
import BooleanRadio from "../v4/FormElements/BooleanRadio";
import ChipRadio from "../v4/FormElements/ChipRadio";
import ChipRadioWithDropDown from "../v4/FormElements/ChipRadioWithDropdown";
import SelectDropdown from "../v4/FormElements/SelectDropdown";
import L1QuestionContext from "@/ContextAPI/L1Question";
import { usePathname } from "next/navigation";
import FloatInput from "../v3/FormElements/FloatInput";
import FireInput from "../v4/FormElements/FireInput";
import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";
import {
  trackBusinessDetailsSubmitted,
  trackBusinessDetailsVisited,
  trackViewQuotePageEdited,
  trackViewQuotePageViewed,
} from "@/utils/analytics/mixpanel";

const MLOP_QA = "Do you have a Machinery breakdown policy in place?";
const FLOP_QA = "Do you have an existing Fire policy in place?";

const L1QuestionForm = (props) => {
  const router = useRouter();
  const userUuid =
    typeof window !== "undefined"
      ? getSessionStorage(SessionItem.USER_UUID)
      : "";
  const buildQuotesRoute = (query = {}) => {
    const params = new URLSearchParams();

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.set(key, value);
      }
    });

    if (userUuid) {
      params.set("user_uuid", userUuid);
    }

    const isDashboardRoute =
      typeof window !== "undefined" &&
      window.location.pathname.startsWith("/dashboard");
    const basePath = isDashboardRoute
      ? window.location.pathname
      : "/quotes";

    return `${basePath}?${params.toString()}`;
  };
  const pathname = usePathname();
  const {
    formCardClass,
    formBodyClass,
    formButtonClass,
    editL1Question,
    handleClose,
    isSectionWise = true,
    setShowL1Question,
    showBadge,
    showPaperBadge,
    disableRedirect,
    // BimaNetra: also ask the quotes-page sections here.
    askQuotePageSections = false,
    onEmptyQuoteSelection,
    enableMixpanelTracking = false,
    trackBusinessDetailsVisit = true,
    trackQuoteEdit = false,
    // BimaNetra: custom layout, gets FormLayout's props.
    Layout = FormLayout,
    // BimaNetra: replacement input components. Question types without one
    // are wrapped in `controls.Island` and keep the classic look.
    controls,
  } = props;
  const Controls = {
    FloatInput,
    SelectDropdown,
    BooleanRadio,
    ChipRadio,
    ChipRadioWithDropDown,
    QuestionInfo,
    QuestionAlert,
    FireInput,
    ProjectValue,
    SectionContent,
    ...controls,
  };
  const Island = controls?.Island;
  const LocationQuestion =
    Controls.LocationCounts || BusinessLocationNameQuestion;
  const {
    currentClient,
    currentClientId,
    currentProduct,
    setLimitOfLiabilityValue,
    setIndustryValue,
    setInsurerQuote,
    setInsurerNoQuotes,
    setCompareItems,
    businessSelectValue,
    setInsurerQuoteDetails,
    setAnnualTurnover,
    questionOtherAnswer,
    setQuestionOtherAnswer,
    updateSearchParam,
  } = useContext(StateContext);
  const {
    currentSection,
    setCurrentSection,
    L1Questions,
    L1QuestionList,
    setL1Questions,
    sectionWiseQuestion,
    L1Answer,
    setL1Answer,
    totalSectionInL1,
    groupInstances,
    setGroupInstances,
    selectedGroupIndex,
    setSelectedGroupIndex,
    formL1AnswerData: formData,
    setFormL1AnswerData: setFormData,
    formL1AnswerDataNonSectionWise: formDataNonSectionWise,
    setFormL1AnswerDataNonSectionWise: setFormDataNonSectionWise,
    clientFormId,
    setClientFormId,
    getL1QuestionsByProductIdAPI,
    handleGetOptionForDropDown,
    handleFirePincodeAPI,
    handleFirePincodeOption,
    handleGetOptionForDropDownMarine,
    formSectionTitle,
  } = useContext(L1QuestionContext);
  const [questionLoading, setQuestionLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [formFlow, setFormFlow] = useState(false);
  const [isShowFormFlow, setIsShowFormFlow] = useState(false);
  const fireDetails = useRef(null);
  const [isShowText, setIsShowText] = useState({});
  const businessDetailsVisitedTracked = useRef(false);
  const emptyQuestionRetryAttempted = useRef(false);

  const { setIsSoleProprietor, setIsSoleHaveGST } = usePurchaseFlow();

  useEffect(() => {
    if (L1Questions.length && formData) {
      let showTextTemp = {};
      L1Questions.forEach((item) => {
        if (
          formData[item.section] &&
          formData[item.section][item.id] &&
          (item.questionLabel == MLOP_QA || item.questionLabel == FLOP_QA)
        ) {
          setFormFlow(
            formData[item.section][item.id]?.name?.toLowerCase() == "no"
          );
        }
        ["FLOP", "MLOP"].includes(item?.product_data?.shortName) &&
          item?.questionType === "boolean" &&
          item?.options?.forEach((option) => {
            if (
              formData[item.section] &&
              option.id == formData[item.section][item.id]?.value
            ) {
              showTextTemp = { ...showTextTemp, [item.id]: option?.showText };
            }
          });

        if (item.optionType === "limitOfLiability" && formData[item.section]) {
          setLimitOfLiabilityValue(formData[item.section][item.id]);
          saveSessionStorage(
            SessionItem.LIMIT_OF_LIABILITY,
            formData[item.section][item.id]
          );
        }

        if (item.optionType === "industry" && formData[item.section]) {
          setIndustryValue(formData[item.section][item.id]);
          saveSessionStorage(
            SessionItem.INDUSTRY,
            formData[item.section][item.id]
          );
        }

        if (item.optionType === "annualTurnover" && formData[item.section]) {
          setAnnualTurnover(formData[item.section][item.id]);
          saveSessionStorage(
            SessionItem.ANNUAL_TURNOVER,
            formData[item.section][item.id]
          );
        }
      });
      setIsShowText(showTextTemp);
    }
  }, [L1Questions, formData]);

  useEffect(() => {
    if (L1Questions.length) {
      let questionOtherAnswerTemp = {};
      L1Questions.forEach((item) => {
        if (
          item.optionType === "limitOfLiability" ||
          item.optionType === "annualTurnover"
        ) {
          item?.options?.forEach((option) => {
            if (
              formData[item.section] &&
              option.id == getFormData(item.section, item.id)?.value &&
              option.show_manual_input
            ) {
              questionOtherAnswerTemp = {
                ...questionOtherAnswerTemp,
                [item.id]: {
                  question: item,
                  show: true,
                  answer: getFormData(item.section, item.id)?.name,
                },
              };
            } else {
              delete questionOtherAnswerTemp[item.id];
            }
          });
        }
      });
      setQuestionOtherAnswer(questionOtherAnswerTemp);
    }
  }, [L1Questions]);

  useEffect(() => {
    if (L1Questions.length) {
      const groupedQuestions = L1Questions.reduce((acc, q) => {
        const groupKey = q.l1_question_group?.id || "ungrouped";

        if (groupKey && q.optionType === "wcOccupation") acc[groupKey] = [{}];

        if (!acc[groupKey]) acc[groupKey] = [{}];

        return acc;
      }, {});

      const groupedInstance = Object.entries(groupedQuestions).reduce(
        (acc, [key, value]) => {
          acc[key] = value.length ? value.length - 1 : 0;
          return acc;
        },
        {}
      );

      setSelectedGroupIndex(groupedInstance);
      setGroupInstances(groupedQuestions);
    }
  }, [L1Questions.length]);

  useEffect(() => {
    sessionStorage.removeItem("isSoleProprietor");
    setIsSoleProprietor(false);
    setIsSoleHaveGST(false);
    sessionStorage.removeItem("mx_gst_registration_certificate");
    setCompareItems([]);

    const retryEmptyQuestionList = async () => {
      if (
        !isSectionWise ||
        editL1Question ||
        questionLoading ||
        sectionWiseQuestion.length > 0
      ) {
        return;
      }

      if (!emptyQuestionRetryAttempted.current && currentProduct?.id) {
        emptyQuestionRetryAttempted.current = true;
        await getL1QuestionsByProductIdAPI(currentProduct.id);
        return;
      }

      if (onEmptyQuoteSelection) {
        onEmptyQuoteSelection();
        return;
      }

      router.push("/thank-you");
    };

    retryEmptyQuestionList();

    if (
      enableMixpanelTracking &&
      trackBusinessDetailsVisit &&
      !businessDetailsVisitedTracked.current
    ) {
      trackBusinessDetailsVisited(currentProduct);
      businessDetailsVisitedTracked.current = true;
    }

    if (!questionLoading && sectionWiseQuestion.length === 0) {
      if (onEmptyQuoteSelection) {
        onEmptyQuoteSelection();
      } else {
        router.push("/thank-you");
      }
    }
  }, [
    currentProduct,
    editL1Question,
    enableMixpanelTracking,
    getL1QuestionsByProductIdAPI,
    isSectionWise,
    onEmptyQuoteSelection,
    questionLoading,
    router,
    sectionWiseQuestion.length,
    trackBusinessDetailsVisit,
  ]);

  function getFormData(section, id) {
    if (isSectionWise) {
      return formData[section] && formData[section][id];
    } else {
      return formDataNonSectionWise[id];
    }
  }

  function getFormDataValue(section, id, type) {
    const data = getFormData(section, id);
    if (data) {
      if (type === "boolean") {
        return data.name;
      } else if (type === "drop-down" || type === "chip-radio-with-dropdown") {
        return data.value;
      } else {
        return data.name;
      }
    }
    return "";
  }

  function findQuestionById(questions, questionId) {
    for (const question of questions || []) {
      if (String(question.id) === String(questionId)) {
        return question;
      }

      const childQuestion = findQuestionById(question.children, questionId);
      if (childQuestion) {
        return childQuestion;
      }
    }

    return null;
  }

  function getAnalyticsQuestionAnswers(questionOptions) {
    return questionOptions.map((item) => {
      const question = findQuestionById(L1QuestionList, item.questionId);

      return {
        questionId: item.questionId,
        questionLabel:
          question?.questionLabel ||
          question?.question ||
          question?.leadSchemaName ||
          item.questionId,
        answerText: item.answerText,
        answerId: item.answerId,
      };
    });
  }

  function handleChange(
    question,
    id,
    selectedOption,
    groupSelectedIndex = null
  ) {
    function deleteChildAnswersRecursively(section, item, formDataUpdate) {
      // delete this item's stored answer
      if (formDataUpdate[section] && formDataUpdate[section][item.id]) {
        delete formDataUpdate[section][item.id];
      }

      // recursively delete deeper children
      if (item.children && item.children.length > 0) {
        item.children.forEach((child) => {
          deleteChildAnswersRecursively(section, child, formDataUpdate);
        });
      }
    }

    function deleteChildAnswersRecursivelyNonSectionWise(item, formDataUpdate) {
      // delete this item's stored answer
      if (formDataUpdate[item.id]) {
        delete formDataUpdate[item.id];
      }

      // recursively delete deeper children
      if (item.children && item.children.length > 0) {
        item.children.forEach((child) => {
          deleteChildAnswersRecursivelyNonSectionWise(child, formDataUpdate);
        });
      }
    }

    setFormData((prevFormData) => {
      let formDataUpdate = { ...prevFormData };
      if (isSectionWise) {
        if (!formDataUpdate[currentSection]) {
          formDataUpdate = {
            ...formDataUpdate,
            [currentSection]: {},
          };
        }

        question?.children?.forEach((item) => {
          if (question.questionType != "tab") {
            if (item.enableWhenParentAnswerIs == selectedOption.value) {
              if (groupSelectedIndex !== null) {
                if (
                  !Array.isArray(formDataUpdate[currentSection][item.id]?.value)
                ) {
                  formDataUpdate[currentSection][item.id] = {
                    value: [],
                    name: [],
                    storedValue: [],
                  };
                }
                formDataUpdate[currentSection][item.id].value[
                  groupSelectedIndex
                ] = selectedOption.value;
                formDataUpdate[currentSection][item.id].name[
                  groupSelectedIndex
                ] = selectedOption.name;
                formDataUpdate[currentSection][item.id].storedValue[
                  groupSelectedIndex
                ] = selectedOption.storedValue;
              } else {
                if (!formDataUpdate[currentSection]) {
                  formDataUpdate[currentSection] = {};
                }
                // formDataUpdate[currentSection][item.id] = selectedOption;
              }
            } else {
              // if parent answer is not same for child question then remove child answer
              deleteChildAnswersRecursively(
                currentSection,
                item,
                formDataUpdate
              );
            }
          }
        });

        if (formDataUpdate[currentSection]) {
          if (groupSelectedIndex !== null) {
            if (!Array.isArray(formDataUpdate[currentSection][id]?.value)) {
              formDataUpdate[currentSection][id] = {
                value: [],
                name: [],
                storedValue: [],
              };
            }
            formDataUpdate[currentSection][id].value[groupSelectedIndex] =
              selectedOption.value;
            if (formDataUpdate[currentSection][id].name) {
              formDataUpdate[currentSection][id].name[groupSelectedIndex] =
                selectedOption.name;
            } else {
              formDataUpdate[currentSection][id].name = [];
              formDataUpdate[currentSection][id].name[groupSelectedIndex] =
                selectedOption.name;
            }
            formDataUpdate[currentSection][id].storedValue[groupSelectedIndex] =
              selectedOption.storedValue;
          } else {
            formDataUpdate[currentSection][id] = selectedOption;
          }
        } else {
          formDataUpdate[currentSection] = {
            [id]: selectedOption,
          };
        }
      }
      return formDataUpdate;
    });

    setFormDataNonSectionWise((prevFormData) => {
      let formDataUpdateNonSectionWise = { ...prevFormData };
      if (!isSectionWise) {
        question?.children?.forEach((item) => {
          if (question.questionType != "tab") {
            if (item.enableWhenParentAnswerIs == selectedOption.value) {
              if (groupSelectedIndex !== null) {
                if (
                  !Array.isArray(formDataUpdateNonSectionWise[item.id]?.value)
                ) {
                  formDataUpdateNonSectionWise[item.id] = {
                    value: [],
                    name: [],
                    storedValue: [],
                  };
                }
                formDataUpdateNonSectionWise[item.id].value[
                  groupSelectedIndex
                ] = selectedOption.value;
                formDataUpdateNonSectionWise[item.id].name[groupSelectedIndex] =
                  selectedOption.name;
                formDataUpdateNonSectionWise[item.id].storedValue[
                  groupSelectedIndex
                ] = selectedOption.storedValue;
              } else {
                // exists insure name question issue ->
                // child question answer update with parent question answer??
                // I don't know why it is like this
                // formDataUpdateNonSectionWise[item.id] = selectedOption;
              }
            } else {
              deleteChildAnswersRecursivelyNonSectionWise(
                item,
                formDataUpdateNonSectionWise
              );
            }
          }
        });

        if (groupSelectedIndex !== null) {
          if (!Array.isArray(formDataUpdateNonSectionWise[id]?.value)) {
            formDataUpdateNonSectionWise[id] = {
              value: [],
              name: [],
              storedValue: [],
            };
          }
          formDataUpdateNonSectionWise[id].value[groupSelectedIndex] =
            selectedOption.value;
          if (formDataUpdateNonSectionWise[id].name) {
            formDataUpdateNonSectionWise[id].name[groupSelectedIndex] =
              selectedOption.name;
          } else {
            formDataUpdateNonSectionWise[id].name = [];
            formDataUpdateNonSectionWise[id].name[groupSelectedIndex] =
              selectedOption.name;
          }
          formDataUpdateNonSectionWise[id].storedValue[groupSelectedIndex] =
            selectedOption.storedValue;
        } else {
          formDataUpdateNonSectionWise[id] = selectedOption;
        }
      }
      return formDataUpdateNonSectionWise;
    });

    // Composite blocks (project value, machinery value) pass no question.
    if (question?.leadSchemaName === "mx_fire_district") {
      if (selectedOption.name) handleFirePincodeAPI(selectedOption.name);

      // reset the value of fire pincode question
      removePincode();
    }
  }

  const invalidationFormCheck = (L1Questions) => {
    let _errors = {};
    let isError = false;
    let errorFire = [];

    L1Questions.forEach((question) => {
      let tempParentValue = getFormData(currentSection, question.id);
      // Add Monthly Salary validation here
      if (question.leadSchemaName === "mx_skilled_avg_monthly_salary") {
        let tempValue = getFormData(currentSection, question.id)?.name;

        if (tempValue && Number(tempValue) < 5000) {
          _errors[question.id] =
            "Average salary per worker can't be less than 5,000";
          isError = true;
        }
      }
      if (
        question?.leadSchemaName === "mx_fire_content_value" ||
        question?.leadSchemaName === "mx_fire_building_value" ||
        question?.leadSchemaName === "mx_fire_stock_value"
      ) {
        if (
          !tempParentValue ||
          (!tempParentValue.value && !tempParentValue.name)
        ) {
          errorFire.push(question.id);
        }
      }
      if (!question.isOptional) {
        if (isSectionWise) {
          if (
            question?.optionType === "businessLocationName" ||
            question?.optionType === "subsidiaryName"
          ) {
            if (!tempParentValue) {
              _errors[question.id] = "This field is required!";
              isError = true;
            } else if (
              !tempParentValue ||
              (typeof tempParentValue?.name === "object" &&
                Object.keys(tempParentValue?.name).length === 0)
            ) {
              _errors[question.id] = "This field is required!";
              isError = true;
            }
          } else if (
            !tempParentValue ||
            (!tempParentValue.value && !tempParentValue.name) ||
            (typeof tempParentValue.name === "object" &&
              tempParentValue.name !== null &&
              Object.keys(tempParentValue.name).length === 0) ||
            (Array.isArray(tempParentValue?.name) &&
              tempParentValue?.name?.filter((it) => it).length === 0)
          ) {
            _errors[question.id] = "This field is required!";
            isError = true;
          }
        } else {
          let tempParentValue2 = formDataNonSectionWise[question.id];
          if (
            question?.optionType === "businessLocationName" ||
            question?.optionType === "subsidiaryName"
          ) {
            if (
              !tempParentValue2 ||
              (typeof tempParentValue2.name === "object" &&
                Object.keys(tempParentValue2.name).length === 0) ||
              (Array.isArray(tempParentValue2?.name) &&
                tempParentValue2?.name?.filter((it) => it).length === 0)
            ) {
              _errors[question.id] = "This field is required!";
              isError = true;
            }
          } else if (
            !tempParentValue2 ||
            (tempParentValue2 &&
              !tempParentValue2?.value &&
              !tempParentValue2?.name) ||
            (typeof tempParentValue2.name === "object" &&
              tempParentValue.name !== null &&
              Object.keys(tempParentValue2.name).length === 0) ||
            (Array.isArray(tempParentValue2?.name) &&
              tempParentValue2?.name?.filter((it) => it).length === 0)
          ) {
            _errors[question.id] = "This field is required!";
            isError = true;
          }
        }
      }
      if (question.children) {
        question.children.forEach((child) => {
          let tempChildValue = getFormData(currentSection, child.id);
          if (
            !child.isOptional &&
            child.enableWhenParentAnswerIs == tempParentValue?.value
          ) {
            if (isSectionWise) {
              if (
                child?.optionType === "businessLocationName" ||
                child?.optionType === "subsidiaryName"
              ) {
                if (
                  !tempChildValue ||
                  (tempChildValue?.name !== null &&
                    Object.keys(tempChildValue?.name).length === 0)
                ) {
                  _errors[child.id] = "This field is required!";
                  isError = true;
                }
              } else if (
                !tempChildValue ||
                (tempChildValue &&
                  !tempChildValue?.value &&
                  !tempChildValue?.name) ||
                (typeof tempChildValue.name === "object" &&
                  Object.keys(tempChildValue.name).length === 0) ||
                (Array.isArray(tempChildValue?.name) &&
                  tempChildValue?.name?.filter((it) => it).length === 0)
              ) {
                _errors[child.id] = "This field is required!";
                isError = true;
              }
            } else {
              let tempChildValue2 = formDataNonSectionWise[child.id];

              if (
                child?.optionType === "businessLocationName" ||
                child?.optionType === "subsidiaryName"
              ) {
                if (
                  !tempChildValue2 ||
                  (!(typeof tempChildValue2.name === "object") &&
                    Object.keys(tempChildValue2.name).length === 0)
                ) {
                  _errors[child.id] = "This field is required!";
                  isError = true;
                }
              } else if (
                !tempChildValue2 ||
                (tempChildValue2 &&
                  !tempChildValue2?.value &&
                  !tempChildValue2?.name) ||
                (typeof tempChildValue2.name === "object" &&
                  Object.keys(tempChildValue2.name).length === 0) ||
                (Array.isArray(tempChildValue2?.name) &&
                  tempChildValue2?.name?.filter((it) => it).length === 0)
              ) {
                _errors[child.id] = "This field is required!";
                isError = true;
              }
            }
          }
        });
      }
    });

    if (errorFire.length === 3) {
      _errors[errorFire[0]] = "Please enter the value!";
      _errors[errorFire[1]] = "Please enter the value!";
      _errors[errorFire[2]] = "Please enter the value!";
      isError = true;
      toast.error("Please select at least one value!", {
        position: "top-right",
        hideProgressBar: true,
      });
    }
    setErrors(_errors);

    if (Object.keys(_errors).length > 0) {
      setLoading(false);
      return isError;
    }

    return isError;
  };

  const removeBuildingIfTenant = (formDataNonSectionWise) => {
    let questionOwner = L1QuestionList.find(
      (question) => question.leadSchemaName === "mx_fire_owner_or_tenant"
    );
    let questionBuilding = L1QuestionList.find(
      (question) => question.leadSchemaName === "mx_fire_building_value"
    );
    if (questionOwner) {
      let answer = formDataNonSectionWise[questionOwner.id];
      if (answer.name != "Owner")
        delete formDataNonSectionWise[questionBuilding.id];
    }

    return formDataNonSectionWise;
  };

  const removePincode = () => {
    let questionPincode = L1QuestionList.find(
      (question) => question.leadSchemaName === "mx_fire_pincode"
    );
    if (questionPincode) {
      handleChange(questionPincode, questionPincode.id, {});
    }
  };

  async function postL1Answer() {
    setLoading(true);
    try {
      if (invalidationFormCheck(!isSectionWise ? L1QuestionList : L1Questions))
        return;
      if (formFlow && fireDetails.current && !fireDetails.current.validate()) {
        setLoading(false);
        return;
      }
      let questionOptions = [];
      if (isSectionWise) {
        if (formData[currentSection]) {
          questionOptions = Object.keys(formData[currentSection])
            .filter((item) =>
              questionOtherAnswer[item]
                ? questionOtherAnswer[item].answer
                : formData[currentSection][item].name ||
                  formData[currentSection][item].value
            )
            .map((item) => ({
              questionId: item,
              storedValue: formData[currentSection][item]?.storedValue,
              answerText: questionOtherAnswer[item]
                ? questionOtherAnswer[item].answer
                : formData[currentSection][item].name,
              answerId: formData[currentSection][item].value,
            }));
        }
      } else {
        //remove building value if tenant is selected
        let formDataNonSectionUpdated = removeBuildingIfTenant(
          formDataNonSectionWise
        );

        // formDataNonSectionUpdated = removePincodeIfDistrictChange(
        //   formDataNonSectionUpdated
        // );

        questionOptions = Object.keys(formDataNonSectionUpdated)
          .filter((item) =>
            questionOtherAnswer[item]
              ? questionOtherAnswer[item].answer
              : formDataNonSectionWise[item].name ||
                formDataNonSectionWise[item].value
          )
          .map((item) => ({
            questionId: item,
            storedValue: formDataNonSectionWise[item]?.storedValue || "",
            answerText: questionOtherAnswer[item]
              ? questionOtherAnswer[item].answer
              : formDataNonSectionWise[item].name,
            answerId: formDataNonSectionWise[item].value,
          }));
      }

      let body = {
        productId: currentProduct.id,
        userId: currentClientId,
        companyName:
          businessSelectValue.value != "0"
            ? businessSelectValue.name
            : currentClient.companyName,
        company_id: currentClient.company_id || businessSelectValue.value,
        questionOptions: questionOptions,
        lead_prospect_id: getSessionStorage(SessionItem.LEAD_ID),
        opportunity_id: getSessionStorage(SessionItem.Opportunity_ID),
      };

      // Update the logic for body.completed
      if (isSectionWise) {
        if (!editL1Question) {
          setInsurerQuoteDetails({});
          clearQuoteSession();
          setInsurerQuote([]);
          setInsurerNoQuotes([]);
        }
        if (sectionWiseQuestion.length === currentSection)
          body.completed = true;
      } else {
        body.completed = true;
      }

      if (editL1Question && handleClose) {
        body.clientFormId = null;
      } else if (clientFormId && isSectionWise && currentSection > 1) {
        body.clientFormId = clientFormId;
      }

      let l1AnswersRes = await updateL1Answer(body);
      setClientFormId(l1AnswersRes.id);

      if (enableMixpanelTracking) {
        const analyticsQuestionAnswers =
          getAnalyticsQuestionAnswers(questionOptions);

        if (trackQuoteEdit) {
          trackViewQuotePageEdited({
            product: currentProduct,
            newAnswers: analyticsQuestionAnswers,
          });
        } else {
          trackBusinessDetailsSubmitted({
            product: currentProduct,
            questionAnswers: analyticsQuestionAnswers,
            sectionNumber: isSectionWise ? currentSection : null,
            formId: isSectionWise && currentSection > 1 ? l1AnswersRes.id : "",
          });
        }
      }

      if (formFlow && fireDetails.current) {
        await fireDetails.current.save();
        setLoading(false);
        clientFormDetailsSubmit(true);
      } else if (formFlow) {
        setIsShowFormFlow(true);
        setLoading(false);
      } else {
        if (isSectionWise && sectionWiseQuestion.length > currentSection) {
          setLoading(false);
          let questions = orderBy(
            sectionWiseQuestion[currentSection],
            "sequence"
          );
          setL1Questions(questions);
          setCurrentSection((currentSection) => currentSection + 1);
          if (totalSectionInL1 === currentSection && !disableRedirect && !askQuotePageSections) {
            setQuestionLoading(true);
            router.push(buildQuotesRoute({ l1_flow: "t" }));
          }
        } else {
          // if not login then show popup and otp verify then get client Quote
          getClientQuote();
        }
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  }

  async function getClientQuote() {
    if (currentClient.id && currentProduct.id) {
      setLoading(true);
      // getL1Answer();
      const data = await getQuotes({
        userId: currentClient.id,
        companyName:
          businessSelectValue.value != "0"
            ? businessSelectValue.name
            : currentClient.companyName,
        company_id: currentClient.company_id || businessSelectValue.value,
        productId: currentProduct.id,
      });
      if (data && (data.quotes?.length || data.noQuotes?.length)) {
        if (enableMixpanelTracking && trackQuoteEdit) {
          trackViewQuotePageViewed({
            product: currentProduct,
            quotes: data.quotes || [],
            noQuotes: data.noQuotes || [],
            quoteUuid: data?.quote_details?.quote_uuid,
          });
        }

        setInsurerQuoteDetails(data.quote_details);
        saveQuoteSession(data.quote_details);
        setInsurerQuote(data.quotes);
        setInsurerNoQuotes(data.noQuotes);
        if (disableRedirect) {
          console.log("handle close called with quote details");
          console.log({
            quote_uuid: data?.quote_details?.quote_uuid,
            company_uuid: currentClient?.company_uuid,
          });
          if (handleClose) handleClose({
             quote_uuid: data?.quote_details?.quote_uuid,
             company_uuid: currentClient?.company_uuid
          });
        } else if (editL1Question && handleClose) {
          handleClose(
            buildQuotesRoute({
              quote_uuid: data?.quote_details?.quote_uuid,
              company_uuid: currentClient?.company_uuid,
            })
          );
        } else {
          if (handleClose) handleClose();
          router.push(
            buildQuotesRoute({
              quote_uuid: data?.quote_details?.quote_uuid,
              company_uuid: currentClient?.company_uuid,
            })
          );
        }
      } else {
        const isEmptyQuoteResponse =
          data?.quotes?.length === 0 && data?.noQuotes?.length === 0;
        const token = readToken();
        if (token) {
          if (isEmptyQuoteResponse && onEmptyQuoteSelection) {
            onEmptyQuoteSelection();
          } else if (disableRedirect) {
            if (handleClose) handleClose();
          } else if (isEmptyQuoteResponse) {
            router.push("/thank-you");
          } else if (editL1Question && handleClose)
            handleClose(
              buildQuotesRoute({
                quote_uuid: data?.quote_details?.quote_uuid,
                company_uuid: currentClient?.company_uuid,
              })
            );
          else {
            router.push(
              buildQuotesRoute({
                o_flow: "t",
                company_uuid: currentClient?.company_uuid,
              })
            );
          }
        } else {
          if (handleClose) handleClose();
          else if (!disableRedirect) {
            router.push(
              buildQuotesRoute({
                o_flow: "t",
                company_uuid: currentClient?.company_uuid,
              })
            );
          }
        }
      }
      setLoading(false);
    }
  }

  const handleAddMore = (groupId) => {
    let isError = false;
    let _errors = {};
    let testvalue;
    let groupSelectedIndex = selectedGroupIndex[groupId] || 0;

    L1Questions.forEach((question) => {
      if (!question.isOptional) {
        if (isSectionWise) {
          testvalue = getFormData(currentSection, question.id);
        } else {
          testvalue = formDataNonSectionWise[question.id];
        }
      }

      if (
        !testvalue ||
        (testvalue && !testvalue?.value && !testvalue?.name) ||
        (Array.isArray(testvalue.name) &&
          !testvalue.name[groupSelectedIndex]) ||
        (Array.isArray(testvalue.value) && !testvalue.value[groupSelectedIndex])
      ) {
        _errors[question.id] = "This field is required!";
        isError = true;
      }

      if (question.children) {
        question.children.forEach((child) => {
          if (
            !child.isOptional &&
            child.enableWhenParentAnswerIs ==
              getFormData(currentSection, question.id)?.value
          ) {
            if (isSectionWise) {
              testvalue = getFormData(currentSection, child.id);
            } else {
              testvalue = formDataNonSectionWise[child.id];
            }
            if (
              !testvalue ||
              (testvalue && !testvalue?.value && !testvalue?.name) ||
              (Array.isArray(testvalue.name) &&
                !testvalue.name[groupSelectedIndex]) ||
              (question.questionType === "drop-down" &&
                Array.isArray(testvalue.value) &&
                !testvalue.value[groupSelectedIndex])
            ) {
              _errors[question.id] = "This field is required!";
              isError = true;
            }
          }
        });
      }
    });

    setErrors(_errors);
    if (isError) return;

    setGroupInstances({
      ...groupInstances,
      [groupId]: [...(groupInstances[groupId] || [{}]), {}],
    });

    setSelectedGroupIndex({
      ...selectedGroupIndex,
      [groupId]: selectedGroupIndex[groupId] || 1,
    });
  };

  const isHideBuildingQuestion = (question) => {
    let questionOwner = L1QuestionList.find(
      (question) => question.leadSchemaName === "mx_fire_owner_or_tenant"
    );
    if (questionOwner && question.leadSchemaName === "mx_fire_building_value") {
      const flattenedFormData = Object.values(formData).reduce((acc, obj) => {
        return { ...acc, ...obj };
      }, {});

      let answer = isSectionWise
        ? flattenedFormData[questionOwner.id]
        : formDataNonSectionWise[questionOwner.id];
      return answer.name != "Owner";
    } else return false;
  };

  const renderQuestion = (questions, groupSelectedIndex) => {
    let groupDetails = {};

    const groupedQuestions = questions.reduce((acc, q) => {
      const groupKey = q.l1_question_group?.id || "ungrouped";

      if (groupKey && !groupDetails[groupKey])
        groupDetails[groupKey] = q.l1_question_group;

      if (!acc[groupKey]) acc[groupKey] = [];
      acc[groupKey].push(q);

      return acc;
    }, {});

    return Object.entries(groupedQuestions).map(([groupId, groupQuestions]) => (
      <div key={groupId}>
        {groupId !== "ungrouped"
          ? // ( <DescIconCard
            //   icon={groupDetails[groupId]?.image}
            //   title={groupDetails[groupId]?.title}
            //   description={groupDetails[groupId]?.description}
            // >
            //   {groupInstances &&
            //     groupInstances[groupId] &&
            //     (groupInstances[groupId] || [{}]).map((_, index) =>
            //       selectedGroupIndex[groupId] == index ||
            //       selectedGroupIndex[groupId] === undefined ? (
            //         <div key={index} className="mt-4">
            groupQuestions.map((q) =>
              questionMapRender(
                q,
                groupDetails[groupId]?.is_multiple_allow
                  ? selectedGroupIndex[groupId] || 0
                  : null
              )
            )
          : //  )}
            //             </div>
            //           ) : (
            //             <div
            //               key={index}
            //               className={`${form.formEditField} mb-4 pointer`}
            //               onClick={() => {
            //                 setErrors({});
            //                 setSelectedGroupIndex({
            //                   ...selectedGroupIndex,
            //                   [groupId]: index,
            //                 });
            //               }}
            //             >
            //               <span>Employee Details {index + 1}</span>
            //               <Button
            //                 variant="link"
            //                 className={`${form.formEditFieldBtn}`}
            //               >
            //                 <SettingIcon />
            //               </Button>
            //             </div>
            //           )
            //         )}
            //       {groupDetails[groupId]?.is_multiple_allow &&
            //         groupDetails[groupId]?.max_items_allowed <
            //           groupInstances[groupId]?.length && (
            //           <div className={`${form.fromButtonDiv} d-sm-flex gap-3 mb-4`}>
            //             <ButtonItem
            //               title="Add More"
            //               variante="ghost"
            //               size="medium"
            //               rightIcon={<PlusIcon />}
            //               className="w-100"
            //               onClick={() => handleAddMore(groupId)}
            //             />
            //           </div>
            //         )}
            //     </DescIconCard>
            //   )
            groupQuestions.map((q) => questionMapRender(q, groupSelectedIndex))}
      </div>
    ));
  };

  const normalize = (str) => {
    // Check if str is a number, if so, convert it to string
    if (typeof str === "number") {
      str = str.toString();
    }
    // removes ₹, commas, and spaces
    return str?.replace(/[₹,\s]/g, "")?.toLowerCase();
  };
  const matchesQuery = (item, query) => {
    const q = query?.toLowerCase();

    const fields = [
      item?.storedValue,
      item?.displayValue,
      item?.value,
      item?.fullName,
      item?.name,
    ];

    return fields.some((field) => normalize(field)?.startsWith(normalize(q)));
  };

  // Question types that `controls` can render.
  const hasOwnControl = (question) =>
    ["text", "text-area", "number", "boolean", "chip-radio", "chip-radio-with-dropdown", "fire-component", "project-value", "machinery-value"].includes(
      question.questionType
    ) ||
    (question.questionType === "drop-down" &&
      (!!Controls.LocationCounts ||
        !["businessLocationName", "subsidiaryName"].includes(question.optionType)));

  const questionMapRender = (question, groupSelectedIndex) => {
    if (!controls) return classicQuestionRender(question, groupSelectedIndex);
    const rendered = classicQuestionRender(question, groupSelectedIndex);
    return hasOwnControl(question) || !Island ? (
      <React.Fragment key={question.id}>{rendered}</React.Fragment>
    ) : (
      <Island key={question.id}>{rendered}</Island>
    );
  };

  const classicQuestionRender = (question, groupSelectedIndex) => {
    return question.questionType === "machinery-value" ? (
      <>
        <Controls.SectionContent
          type="MBP"
          questionAnswer={
            getFormData(currentSection, question.id) || {
              name: {},
              value: null,
            }
          }
          question={question}
          handleChangeAnswer={handleChange}
        />
        {errors[question.id] && (
          <span className="small text-danger">* {errors[question.id]}</span>
        )}
      </>
    ) : question.questionType === "marine-annual-turnover" ? (
      <>
        <SectionContent
          type="STOP"
          questionAnswer={
            getFormData(currentSection, question.id) || {
              name: {},
              value: null,
            }
          }
          question={question}
          handleChangeAnswer={handleChange}
        />
        {errors[question.id] && (
          <span className="small text-danger">* {errors[question.id]}</span>
        )}
      </>
    ) : question.questionType === "fire-content" ? (
      <>
        <SectionContent
          type="FLOP"
          questionAnswer={
            getFormData(currentSection, question.id) || {
              name: {},
              value: null,
            }
          }
          question={question}
          handleChangeAnswer={handleChange}
        />
        {errors[question.id] && (
          <span className="small text-danger">* {errors[question.id]}</span>
        )}
      </>
    ) : question.questionType === "fire-stock" ? (
      <>
        <FLOPStock
          questionAnswer={
            getFormData(currentSection, question.id) || {
              name: {},
              value: null,
            }
          }
          question={question}
          handleChangeAnswer={handleChange}
        />
        {errors[question.id] && (
          <span className="small text-danger">* {errors[question.id]}</span>
        )}
      </>
    ) : question.questionType === "fire-building" ? (
      <>
        <BuildingTypeValue
          questionAnswer={
            getFormData(currentSection, question.id) || {
              name: {},
              value: null,
            }
          }
          question={question}
          handleChangeAnswer={handleChange}
        />
        {errors[question.id] && (
          <span className="small text-danger">* {errors[question.id]}</span>
        )}
      </>
    ) : question.questionType === "employee-details" ? (
      <WorkmenDetails
        questionAnswer={
          getFormData(currentSection, question.id) || { name: [] }
        }
        question={question}
        handleChangeAnswer={handleChange}
      />
    ) : question.questionType === "project-value" ? (
      <>
        <Controls.ProjectValue
          questionAnswer={
            getFormData(currentSection, question.id) || {
              name: {},
              value: null,
            }
          }
          question={question}
          handleChangeAnswer={handleChange}
        />
        {errors[question.id] && (
          <span className="small text-danger">* {errors[question.id]}</span>
        )}
      </>
    ) : question.questionType === "text" ? (
      <>
        <Controls.FloatInput
          id={question.questionLabel}
          label={question.questionLabel}
          tooltip={question.toolTip}
          type="text"
          placeholder="&nbsp;"
          required
          key={`question_${question.id}_${groupSelectedIndex}`}
          value={
            groupSelectedIndex || groupSelectedIndex == 0
              ? getFormDataValue(
                  currentSection,
                  question.id,
                  question.questionType
                )
                ? getFormDataValue(
                    currentSection,
                    question.id,
                    question.questionType
                  )[groupSelectedIndex]
                : ""
              : getFormDataValue(
                  currentSection,
                  question.id,
                  question.questionType
                )
          }
          onChange={(event) => {
            handleChange(
              question,
              question.id,
              {
                name: event.target.value,
                id: null,
              },
              groupSelectedIndex
            );
          }}
          errors={errors[question.id]}
        />
        {question?.description && <Controls.QuestionInfo text={question?.description} />}
      </>
    ) : question.questionType === "text-area" ? (
      <>
        <Controls.FloatInput
          label={question.questionLabel}
          value={
            groupSelectedIndex || groupSelectedIndex == 0
              ? getFormDataValue(
                  currentSection,
                  question.id,
                  question.questionType
                )
                ? getFormDataValue(
                    currentSection,
                    question.id,
                    question.questionType
                  )[groupSelectedIndex]
                : ""
              : getFormDataValue(
                  currentSection,
                  question.id,
                  question.questionType
                )
          }
          onChange={(event) => {
            handleChange(
              question,
              question.id,
              {
                name: event.target.value,
                id: null,
              },
              groupSelectedIndex
            );
          }}
          tooltip={question.toolTip}
          errors={errors[question.id]}
          as="textarea"
        />
        {question?.description && <Controls.QuestionInfo text={question?.description} />}
      </>
    ) : question.questionType === "chip-radio-with-dropdown" ? (
      <>
      <Controls.ChipRadioWithDropDown
        label={question.questionLabel}
        tooltip={question.toolTip}
        name={question.id}
        options={
          question.leadSchemaName === "mx_fire_district"
            ? handleFirePincodeOption("mx_fire_district", question.id)
            : question.options.map((item) => ({
                ...item,
                value: item.id,
                storedValue: item.storedValue,
                name:
                  item.displayValue || item.value || item.fullName || item.name,
              }))
        }
        value={
          groupSelectedIndex || groupSelectedIndex == 0
            ? getFormDataValue(
                currentSection,
                question.id,
                question.questionType
              )
              ? getFormDataValue(
                  currentSection,
                  question.id,
                  question.questionType
                )[groupSelectedIndex]
              : null
            : getFormDataValue(
                currentSection,
                question.id,
                question.questionType
              )
        }
        required
        onChange={(selectedOption) => {
          if (question.optionType === "category") {
            handleChange(question, question.id, {
              name: {
                ...(getFormData(currentSection, question.id) && {
                  ...getFormData(currentSection, question.id)?.name,
                }),
                category: selectedOption.name,
              },
              value: selectedOption.id,
              subCategories: selectedOption.subCategories,
            });
          } else {
            if (question.optionType === "annualTurnover") {
              setAnnualTurnover(selectedOption);
              saveSessionStorage(SessionItem.ANNUAL_TURNOVER, selectedOption);
              if (selectedOption.show_manual_input) {
                setQuestionOtherAnswer({
                  ...questionOtherAnswer,
                  [question.id]: { question, show: true, answer: "" },
                });
              } else {
                setQuestionOtherAnswer((old) => {
                  delete old[question.id];
                  return old;
                });
              }
            }
            if (question.optionType === "limitOfLiability") {
              setLimitOfLiabilityValue(selectedOption);
              saveSessionStorage(
                SessionItem.LIMIT_OF_LIABILITY,
                selectedOption
              );
              if (selectedOption.show_manual_input) {
                setQuestionOtherAnswer({
                  ...questionOtherAnswer,
                  [question.id]: { question, show: true, answer: "" },
                });
              } else {
                setQuestionOtherAnswer((old) => {
                  delete old[question.id];
                  return old;
                });
              }
            }
            handleChange(
              question,
              question.id,
              selectedOption,
              groupSelectedIndex
            );
          }
        }}
        error={errors[question.id]}
      />
      {question?.children?.length > 0 &&
        renderQuestion(
          orderBy(question.children, "sequence").filter(
            (item) =>
              item?.enableWhenParentAnswerIs ==
              getFormData(currentSection, question.id)?.value
          ),
          groupSelectedIndex
        )}
      </>
    ) : question.questionType === "drop-down" ? (
      question?.optionType === "businessLocationName" ? (
        <>
          <LocationQuestion
            question={question}
            handleChange={handleChange}
            value={getFormData(currentSection, question.id) || {}}
            error={
              Controls.LocationCounts
                ? errors[question.id]
                : errors[question.id] && (
                    <span className="small text-danger">
                      * {errors[question.id]}
                    </span>
                  )
            }
          />
        </>
      ) : question?.optionType === "subsidiaryName" ? (
        <>
          <LocationQuestion
            question={question}
            handleChange={handleChange}
            value={getFormData(currentSection, question.id) || {}}
            error={
              Controls.LocationCounts
                ? errors[question.id]
                : errors[question.id] && (
                    <span className="small text-danger">
                      * {errors[question.id]}
                    </span>
                  )
            }
          />
        </>
      ) : (
        <>
          <Controls.SelectDropdown
            id={question.id}
            label={question.questionLabel}
            options={
              question.leadSchemaName === "mx_Pincode"
                ? handleFirePincodeOption("mx_Pincode", question.id)
                : question.leadSchemaName === "mx_fire_pincode"
                ? handleFirePincodeOption("mx_fire_pincode", question.id)
                : question.leadSchemaName === "mx_fire_district"
                ? handleFirePincodeOption("mx_fire_district", question.id)
                : question.options.map((item) => ({
                    ...item,
                    value: item.id,
                    storedValue: item.storedValue,
                    name:
                      item.displayValue ||
                      item.value ||
                      item.fullName ||
                      item.name,
                  }))
            }
            getOptions={(query) => {
              if (query) {
                return question.leadSchemaName === "mx_Pincode"
                  ? handleGetOptionForDropDownMarine(query, question)
                  : question.leadSchemaName === "mx_fire_district"
                  ? handleFirePincodeOption(
                      "mx_fire_district",
                      question.id
                    ).filter((item) => matchesQuery(item, query))
                  : question.leadSchemaName === "mx_fire_pincode"
                  ? handleFirePincodeOption(
                      "mx_fire_pincode",
                      question.id
                    ).filter((item) => matchesQuery(item, query))
                  : question.options
                      .filter((item) => matchesQuery(item, query))
                      .map((item) => ({
                        ...item,
                        value: item.id,
                        storedValue: item.storedValue || "",
                        name:
                          item.displayValue ||
                          item.value ||
                          item.fullName ||
                          item.name,
                      }));
              } else
                return question.leadSchemaName === "mx_Pincode"
                  ? handleGetOptionForDropDownMarine(query, question)
                  : question.leadSchemaName === "mx_fire_district"
                  ? handleFirePincodeOption("mx_fire_district", question.id)
                  : question.leadSchemaName === "mx_fire_pincode"
                  ? handleFirePincodeOption("mx_fire_pincode", question.id)
                  : question.options.map((item) => ({
                      ...item,
                      value: item.id,
                      storedValue: item.storedValue || "",
                      name:
                        item.displayValue ||
                        item.value ||
                        item.fullName ||
                        item.name,
                    }));
            }}
            name={question.optionType}
            placeholder="Search by keyword"
            onChange={(selectedValue, selectedOption) => {
              if (question.optionType === "category") {
                handleChange(question, question.id, {
                  name: {
                    ...(getFormData(currentSection, question.id) && {
                      ...getFormData(currentSection, question.id)?.name,
                    }),
                    category: selectedOption.name,
                  },
                  value: selectedOption.id,
                  subCategories: selectedOption.subCategories,
                });
              } else {
                if (question.optionType === "annualTurnover") {
                  setAnnualTurnover(selectedOption);
                  saveSessionStorage(
                    SessionItem.ANNUAL_TURNOVER,
                    selectedOption
                  );
                  if (selectedOption.show_manual_input) {
                    setQuestionOtherAnswer({
                      ...questionOtherAnswer,
                      [question.id]: { question, show: true, answer: "" },
                    });
                  } else {
                    setQuestionOtherAnswer((old) => {
                      delete old[question.id];
                      return old;
                    });
                  }
                } else if (question.optionType === "limitOfLiability") {
                  setLimitOfLiabilityValue(selectedOption);
                  saveSessionStorage(
                    SessionItem.LIMIT_OF_LIABILITY,
                    selectedOption
                  );
                  if (selectedOption.show_manual_input) {
                    setQuestionOtherAnswer({
                      ...questionOtherAnswer,
                      [question.id]: { question, show: true, answer: "" },
                    });
                  } else {
                    setQuestionOtherAnswer((old) => {
                      delete old[question.id];
                      return old;
                    });
                  }
                } else if (question.leadSchemaName === "mx_fire_district") {
                  handleFirePincodeAPI(selectedOption.name);
                }
                handleChange(
                  question,
                  question.id,
                  selectedOption,
                  groupSelectedIndex
                );
                setErrors({ ...errors, [question.id]: false });
              }
            }}
            search
            value={
              groupSelectedIndex || groupSelectedIndex == 0
                ? getFormDataValue(
                    currentSection,
                    question.id,
                    question.questionType
                  )
                  ? getFormDataValue(
                      currentSection,
                      question.id,
                      question.questionType
                    )[groupSelectedIndex]
                  : null
                : getFormDataValue(
                    currentSection,
                    question.id,
                    question.questionType
                  )
            }
            required
            tooltip={question.toolTip}
            error={errors[question.id]}
            customClass="mb-4"
          />

          {question?.description && (
            <Controls.QuestionInfo text={question?.description} />
          )}
          {question.optionType === "category" &&
          getFormData(currentSection, question.id)?.subCategories?.length ? (
            <>
              <Controls.SelectDropdown
                id={question.id}
                label={
                  ["Industry Type", "Risk Category"].includes(
                    question.questionLabel
                  )
                    ? "Occupancy"
                    : "Sub-Category"
                }
                options={getFormData(
                  currentSection,
                  question.id
                )?.subCategories.map((item) => ({
                  ...item,
                  value: item.id,
                  name: item.value || item.name,
                }))}
                getOptions={(query) =>
                  question.options
                    .filter((item) => {
                      return (
                        item.value
                          ?.toLowerCase()
                          ?.startsWith(query.toLowerCase()) ||
                        item.name
                          ?.toLowerCase()
                          ?.startsWith(query.toLowerCase())
                      );
                    })
                    .map((item) => ({
                      ...item,
                      value: item.id,
                      name: item.value || item.name,
                    }))
                }
                name={"Sub-Category"}
                placeholder="Search by keyword"
                onChange={(selectedValue, selectedOption) => {
                  handleChange(question, question.id, {
                    ...getFormData(currentSection, question.id),
                    name: {
                      category:
                        getFormData(currentSection, question.id)?.name
                          ?.category || "",
                      subCategory: {
                        name: selectedOption.name,
                        value: selectedOption.id,
                      },
                    },
                  });
                }}
                search
                // The picked sub-category (the question's own value is its category).
                value={
                  getFormData(currentSection, question.id)?.name?.subCategory
                    ?.value ?? ""
                }
                renderValue={(valueProps) => (
                  <input
                    id={`question-${question.id}-input`}
                    className={`select-search-input ${
                      valueProps.className || ""
                    }`}
                    {...valueProps}
                  />
                )}
                required
                tooltip={question.toolTip}
                error={errors[question.id]}
                customClass="mb-4"
              />
            </>
          ) : null}

          {questionOtherAnswer[question.id] &&
            questionOtherAnswer[question.id].show && (
              <Controls.FloatInput
                type="text"
                value={questionOtherAnswer[question.id].answer}
                onChange={(event) => {
                  setQuestionOtherAnswer({
                    ...questionOtherAnswer,
                    [question.id]: {
                      ...questionOtherAnswer[question.id],
                      answer: event.target.value,
                    },
                  });
                }}
                tooltip={question.toolTip}
                placeholder="Please Specify"
              />
            )}
          {question?.children?.length > 0 &&
            renderQuestion(
              orderBy(question.children, "sequence").filter(
                (item) =>
                  item?.enableWhenParentAnswerIs ==
                  getFormData(currentSection, question.id)?.value
              ),
              groupSelectedIndex
            )}
        </>
      )
    ) : question.questionType === "chip-radio" ? (
      <>
        <Controls.ChipRadio
          label={question.questionLabel}
          tooltip={question.toolTip}
          name={question.id}
          options={question?.options}
          image={question?.image}
          selectedValue={getFormDataValue(
            currentSection,
            question.id,
            question.questionType
          )}
          optionField="value"
          required
          onChange={(option) => {
            if (
              question.questionLabel == MLOP_QA ||
              question.questionLabel == FLOP_QA
            ) {
              setFormFlow(option.value.toLowerCase() == "no");
              setIsShowText({
                ...isShowText,
                [question.id]: option.showText ? option.showText : "",
              });
            } else {
              setFormFlow(false);
            }
            handleChange(question, question.id, {
              value: option.id,
              name: option.value,
            });
            setErrors({ ...errors, [question.id]: false });
          }}
          error={errors[question.id]}
        />

        {/* {question?.description && <QuestionInfo text={question?.description} />} */}
        {isShowText[question.id] &&
          formData[currentSection] &&
          formData[currentSection][question.id]?.name && (
            <Controls.QuestionAlert
              value={
                (formData[currentSection] &&
                  formData[currentSection][
                    question.id
                  ]?.name?.toLowerCase()) === "yes"
                  ? "success"
                  : "error"
              }
              text={isShowText[question.id]}
            />
          )}
        {Controls.FireDetails &&
          formFlow &&
          [FLOP_QA, MLOP_QA].includes(question.questionLabel) && (
            <Controls.FireDetails ref={fireDetails} />
          )}
        {question?.children?.length > 0 &&
          renderQuestion(
            orderBy(question.children, "sequence").filter(
              (item) =>
                item?.enableWhenParentAnswerIs ==
                getFormData(currentSection, question.id)?.value
            ),
            groupSelectedIndex
          )}
      </>
    ) : question.questionType === "boolean" ? (
      <>
        <Controls.BooleanRadio
          label={question.questionLabel}
          tooltip={question.toolTip}
          name={question.id}
          options={question?.options}
          image={editL1Question ? null : question?.image}
          selectedValue={getFormDataValue(
            currentSection,
            question.id,
            question.questionType
          )}
          required
          onChange={(option) => {
            if (
              question.questionLabel == MLOP_QA ||
              question.questionLabel == FLOP_QA
            ) {
              setFormFlow(option.value.toLowerCase() == "no");
              setIsShowText({
                ...isShowText,
                [question.id]: option.showText ? option.showText : "",
              });
            } else {
              setFormFlow(false);
            }
            handleChange(question, question.id, {
              value: option.id,
              name: option.value,
            });
          }}
          error={errors[question.id]}
        />

        {/* {question?.description && <QuestionInfo text={question?.description} />} */}
        {isShowText[question.id] &&
          formData[currentSection] &&
          formData[currentSection][question.id]?.name && (
            <Controls.QuestionAlert
              value={
                (formData[currentSection] &&
                  formData[currentSection][
                    question.id
                  ]?.name?.toLowerCase()) === "yes"
                  ? "success"
                  : "error"
              }
              text={isShowText[question.id]}
            />
          )}
        {Controls.FireDetails &&
          formFlow &&
          [FLOP_QA, MLOP_QA].includes(question.questionLabel) && (
            <Controls.FireDetails ref={fireDetails} />
          )}
        {question?.children?.length > 0 &&
          renderQuestion(
            orderBy(question.children, "sequence").filter(
              (item) =>
                item?.enableWhenParentAnswerIs ==
                getFormData(currentSection, question.id)?.value
            ),
            groupSelectedIndex
          )}
      </>
    ) : question.questionType === "number" ? (
      <>
        <Controls.FloatInput
          id={question.questionLabel}
          label={question.questionLabel}
          type="number"
          inputmode="numeric"
          placeholder="&nbsp;"
          required
          value={
            groupSelectedIndex || groupSelectedIndex == 0
              ? getFormDataValue(
                  currentSection,
                  question.id,
                  question.questionType
                )
                ? getFormDataValue(
                    currentSection,
                    question.id,
                    question.questionType
                  )[groupSelectedIndex]
                : ""
              : getFormDataValue(
                  currentSection,
                  question.id,
                  question.questionType
                )
          }
          onKeyDown={(e) => {
            // Prevent -, +, e, E for all number inputs
            if (["-", "+", "e", "E"].includes(e.key)) {
              e.preventDefault();
            }

            // Prevent leading zero only for mx_skilled_no_of_workers
            const value = e.target.value;
            if (
              question.leadSchemaName === "mx_skilled_no_of_workers" &&
              value.length === 0 &&
              e.key === "0"
            ) {
              e.preventDefault();
            }
          }}
          onChange={(event) => {
            let value = event.target.value;

            // Remove leading zeros for mx_skilled_no_of_workers
            if (question.leadSchemaName === "mx_skilled_no_of_workers") {
              value = value.replace(/^0+/, "");
            }

            handleChange(
              question,
              question.id,
              {
                name: value,
                id: null,
              },
              groupSelectedIndex
            );

            // Live validation for salary and other fields
            setErrors((prev) => {
              const newErrors = { ...prev };

              if (question.leadSchemaName === "mx_skilled_avg_monthly_salary") {
                if (!value || Number(value) < 5000) {
                  newErrors[question.id] =
                    "Average salary per worker can't be less than 5,000";
                } else {
                  delete newErrors[question.id]; // remove error if valid
                }
              }

              return newErrors;
            });
          }}
          prefix={question.prefix}
          errors={errors[question.id]}
          validationType="normal"
          tooltip={question.toolTip}
          showNumberInWords={question.show_number_in_words}
        />
        {question?.description && <Controls.QuestionInfo text={question?.description} />}
      </>
    ) : question.questionType === "image-option" ? (
      <>
        <ImageOption
          question={question}
          questionAnswer={getFormData(currentSection, question.id)}
          handleChangeAnswer={handleChange}
        />
        {errors[question.id] && (
          <span className="small text-danger">*{errors[question.id]}</span>
        )}
      </>
    ) : question.questionType === "fire-component" ? (
      isHideBuildingQuestion(question) ? null : (
        <>
          <Controls.FireInput
            title={question.questionLabel}
            description={question?.description}
            image={question?.image}
            label={question.questionLabel}
            id={question.id}
            name={question.questionLabel}
            type={"number"}
            value={getFormDataValue(
              currentSection,
              question.id,
              question.questionType
            )}
            required
            onChange={(event) => {
              handleChange(question, question.id, {
                name: event.target.value,
                id: null,
              });
              setErrors({ ...errors, [question.id]: false });
            }}
            defaultVisible={question.isOptional ? false : true}
            showNumberInWords
            tooltip={question.toolTip}
            validationType="normal"
            isValid={
              getFormDataValue(
                currentSection,
                question.id,
                question.questionType
              )
                ? !errors[question.id]
                : false
            }
            errors={errors[question.id]}
          />
        </>
      )
    ) : question.questionType === "file" ? (
      <>
        <FileUploadButton
          label={question.questionLabel}
          customClass="mb-4"
          value={getFormData(currentSection, question.id)}
          onChange={(res) => {
            handleChange(question, question.id, {
              name: res,
              id: null,
            });
          }}
          error={
            errors[question.id] && (
              <span className="small text-danger">*{errors[question.id]}</span>
            )
          }
        />
      </>
    ) : question.questionType === "tab" ? (
      <>
        <div className={`${form.formCheckLabel}`}>{question.questionLabel}</div>
        <div className={`tabCmnOuter ${tabStyle.tabCmnOuter}`}>
          <Tabs
            id={`${question.id}`}
            className={`mb-4 ${tabStyle.tabCmnNav}`}
            onSelect={(eventKey, e) => {
              handleChange(question, question.id, {
                value: eventKey,
                name: question.options.find((option) => option.id === eventKey)
                  ?.value,
              });
            }}
          >
            {question.options.map((option) => (
              <Tab
                key={option.id}
                eventKey={`${option.id}`}
                title={option.value}
                className={tabStyle.tabCmnCol}
              >
                {question?.children?.length > 0 &&
                  renderQuestion(
                    orderBy(question.children, "sequence").filter(
                      (item, index) =>
                        item?.enableWhenParentAnswerIs ==
                        getFormData(currentSection, question.id)?.value
                    ),
                    groupSelectedIndex
                  )}
              </Tab>
            ))}
          </Tabs>
        </div>
      </>
    ) : null;
  };

  // only for FireForm
  const clientFormDetailsSubmit = (nextStep) => {
    setIsShowFormFlow(false);
    setFormFlow(false);
    setIsShowText({});
    if (nextStep) {
      if (sectionWiseQuestion.length > currentSection) {
        let questions = orderBy(
          sectionWiseQuestion[currentSection],
          "sequence"
        );
        setL1Questions(questions);
        setCurrentSection((currentSection) => currentSection + 1);
      } else {
        // here also login and otp verify then get quote
        getClientQuote();
      }
    }
  };

  const isContinueDisabled = () => {
    if (editL1Question) return false;
    // // Disabled if any errors exist
    // if (Object.keys(errors).length > 0) return true;
    let arr = L1Questions.filter((item) => !item.isOptional).map(
      (item) => item.id
    );
    const missingKeys = formData[currentSection]
      ? arr.filter((key) => {
          const value = formData[currentSection][key];
          return (
            !formData[currentSection].hasOwnProperty(key) ||
            value === null ||
            (typeof value === "object" &&
              value !== null &&
              Object.keys(value).length === 0)
          );
        })
      : [];

    return arr.length
      ? formData[currentSection]
        ? missingKeys.length > 0
        : true
      : false;
  };

  if (isShowFormFlow)
    return Island ? (
      <Island>
        <FireForm handleSubmit={clientFormDetailsSubmit} />
      </Island>
    ) : (
      <FireForm handleSubmit={clientFormDetailsSubmit} />
    );
  const ActionsShell = Island || React.Fragment;
  return (
    <Layout
      customClass={formCardClass}
      hideHeader={!!editL1Question}
      backButton={!editL1Question ? true : false}
      handleBackButton={() => {
        if (currentSection === 1 && pathname != "/quotes/") {
          setShowL1Question(false);
          updateSearchParam("step", "1");
          return;
        } else {
          if (
            currentSection - 1 <= totalSectionInL1 &&
            pathname === "/quotes/"
          ) {
            setQuestionLoading(true);
            setInsurerQuoteDetails({});
            clearQuoteSession();
            setInsurerQuote([]);
            setInsurerNoQuotes([]);
            router.back();
          }
          if (currentSection > 1) {
            setLoading(false);
            let questions = orderBy(
              sectionWiseQuestion[currentSection - 2],
              "sequence"
            );
            setCurrentSection(currentSection - 1);
            setL1Questions(questions);
          }
        }
      }}
      // showBadge={!editL1Question && showBadge}
      // showPaperBadge={!editL1Question && showPaperBadge}
      currentStep={currentSection + 1}
      totalSteps={!editL1Question ? sectionWiseQuestion.length + 2 : null}
      heading={
        !editL1Question
          ? currentSection === 1
            ? "Share Your Business Details"
            : formSectionTitle[currentSection]
            ? formSectionTitle[currentSection]
            : "Confirm Last Few Details"
          : ""
      }
      showFooter={false && !editL1Question}
      // BimaNetra: the custom layout draws its own button with these.
      actions={{ submit: postL1Answer, disabled: isContinueDisabled(), loading }}
    >
      <FormBody customClass={formBodyClass}>
        <div className={form.commonForm}>
          <Form id="L1QuestionForm">
            {questionLoading ? (
              <>
                <Skeleton
                  variant="rounded"
                  width={435}
                  sx={{
                    height: { xs: "46px", md: "60px" },
                    borderRadius: "12px",
                  }}
                  className="w-100 mb-4"
                />
                <Skeleton
                  variant="rounded"
                  width={435}
                  sx={{
                    height: { xs: "46px", md: "60px" },
                    borderRadius: "12px",
                  }}
                  className="w-100 mb-4"
                />
              </>
            ) : isSectionWise ? (
              renderQuestion(L1Questions)
            ) : (
              sectionWiseQuestion.map((section) =>
                renderQuestion(orderBy(section, "sequence"))
              )
            )}
            <ActionsShell {...(Island ? { actions: true } : {})}>
            <div className={formButtonClass}>
              {!controls && (
              <>
              <Row>
                <Col>
                  <hr className="mt-0 mb-4"></hr>
                </Col>
              </Row>
              <Row className="g-3 g-lg-4 align-items-center">
                {/* {currentSection != 1 && (
                  <Col md={6} className="order-2 order-lg-1">
                    <ButtonItem
                      id="l1-question-back-btn"
                      title="Back"
                      variante="ghost"
                      size="medium"
                      leftIcon={<ArrowLeft />}
                      className="w-100"
                      onClick={() => {
                        
                      }}
                    />
                  </Col>
                )} */}
                <Col md={12} className="order-1 order-lg-2">
                  <ButtonItem
                    id={
                      editL1Question === true
                        ? "user-update-l1-question-confirm-btn"
                        : "user-l1-question-continue-btn"
                    }
                    title={
                      editL1Question === true
                        ? "Update Details"
                        : sectionWiseQuestion.length === currentSection
                        ? "View Quote"
                        : "Continue"
                    }
                    variante="orange"
                    size={editL1Question === true ? "medium" : "big"}
                    rightIcon={<ArrowRight />}
                    isFontNormal={true}
                    className={editL1Question === true ? "w-auto" : "w-100"}
                    loading={loading}
                    disabled={isContinueDisabled()}
                    onClick={postL1Answer}
                  />
                </Col>
              </Row>
              </>
              )}
              {["FLOP", "MLOP"].includes(currentProduct?.shortName) &&
              !Controls.FireDetails
                ? formFlow && (
                    <ButtonItem
                      id="l1-question-fill-form-btn"
                      title="Fill Form"
                      variante="secondary"
                      size="medium"
                      rightIcon={<ArrowRight />}
                      isFontNormal={true}
                      className="mt-4 w-100"
                      style={{
                        backgroundColor: "#fff",
                        border: "1px solid #FFB400",
                        boxShadow: "0px 0px 0px",
                        textAlign: "center",
                        margin: "0px 10px",
                        display: "flex",
                        color: "#FFB400",
                        justifyContent: "center",
                        marginLeft: "auto",
                      }}
                      onClick={postL1Answer}
                    />
                  )
                : null}
            </div>
            </ActionsShell>
          </Form>
          {/*<FormLoader />*/}
        </div>
      </FormBody>
    </Layout>
  );
};

export default L1QuestionForm;
