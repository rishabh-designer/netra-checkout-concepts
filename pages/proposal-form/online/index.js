import React, { useState, useEffect, useContext, useRef, useMemo } from "react";
import Head from "next/head";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL, PF_STATUS, numberWithCommas } from "@/utils";
import { useRouter } from "next/router";
import StateContext from "@/StateContext";
import {
  downloadFile,
  getPolicyDetails,
  getProposalFormCollaboratorsAPI,
  getProposalFormPrefillSourceAnswerAPI,
  getProposalFormAnswerAPI,
  saveProposalFormCollaboratorsAPI,
  saveProposalFormCollaboratorActivityAPI,
  updateProposalFormAnswerAPI,
} from "@/services/dashboardService";
import { useSearchParams } from "next/navigation";
import { Skeleton } from "@mui/material";
import { toast } from "react-toastify";

import { Row, Col, Form } from "react-bootstrap";
import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;
import "react-select-search/style.css";

import dayjs from "dayjs";
import "dayjs/locale/en-gb";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import TextField from "@mui/material/TextField";

import ProposalFormNav from "@/component/ProposalFormElements/ProposalFormNav";
import ProposalFormHeader from "@/component/ProposalFormElements/ProposalFormHeader";
import ProposalFormCard from "@/component/ProposalFormElements/ProposalFormCard";
import ProposalFormIntro from "@/component/ProposalFormElements/ProposalFormIntro";
import ProposalFormHeading from "@/component/ProposalFormElements/ProposalFormHeading";
import ProposalQuestionCard from "@/component/ProposalFormElements/ProposalQuestionCard";
import ProposalTableFormRow from "@/component/ProposalFormElements/ProposalTableFormRow";
import ProposalQuestionButton from "@/component/ProposalFormElements/ProposalQuestionButton";
import ButtonItem from "@/component/v3/Button";
import InsurerLoaderPopup from "@/component/v3/PaymentElements/InsurerLoaderPopup";
import { bkInsurers } from "@/staticData/v3/insurers";

import LoginModal from "@/component/BIDashboard/DashboardElements/Modal/LoginModal";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import NavigationBar from "@/component/new-components/NavigationBar";
import DashboardHeader from "@/component/new-components/DashboardHeader";
import ContentModal from "@/component/new-components/ContentModal";
import ProposalAuthorizationModal from "@/component/new-components/PolicyDetails/ProposalAuthorizationModal";
import SupportContactModal from "@/component/new-components/SupportContactModal";
import AddPOCModal from "@/component/v3/BIDashboard/POCModal/AddPOCModal";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

import CallIcon from "@/component/v4/Icons/CallIcon";
import UserIcon from "@/component/v4/Icons/UserIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import CheckBorderIcon from "@/component/v4/Icons/CheckBorderIcon";
import StarFloatIcon from "@/component/v4/Icons/StarFloatIcon";
import CheckFill from "@/component/Icons/CheckFill";
import CrossIcon from "@/component/v4/Icons/CrossIcon";

import dashboardStyle from "../../dashboard/DashboardPage.module.css";
import modalStyles from "@/component/new-components/ContentModal/style.module.css";
import style from "./style.module.css";
import CheckIcon from "@/component/v4/Icons/CheckIcon";

export default function ProposalFormOnline() {
  const router = useRouter();
  const sectionRef = useRef();
  const reviewSectionRef = useRef();
  const {
    proposalForm,
    ProposalQuestion,
    getProposeQuestion,
    currentClientId,
    showLoginModal,
    setProposalFormFinalRes,
    currentClient,
  } = useContext(StateContext);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [consentCheck, setConsentCheck] = useState(false);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [showCollaboratorModal, setShowCollaboratorModal] = useState(false);
  const [selectedCollaboratorId, setSelectedCollaboratorId] = useState("");
  const [selectedCollaborators, setSelectedCollaborators] = useState([]);
  const [savedCollaborators, setSavedCollaborators] = useState([]);
  const [availableCollaborators, setAvailableCollaborators] = useState([]);
  const [collaboratorError, setCollaboratorError] = useState("");
  const [currentSection, setCurrentSection] = useState(0);
  const [isSectionNavCollapsed, setIsSectionNavCollapsed] = useState(false);
  const [isSectionRightNavCollapsed, setIsSectionRightNavCollapsed] =
    useState(false);
  const [formData, setFormData] = useState({});
  const [clientFormId, setClientFormId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [policyDetails, setPolicyDetails] = useState(null);
  const [showPrefillLoader, setShowPrefillLoader] = useState(false);
  const [skipSectionObject, setSkipSectionObject] = useState({});
  const [isReviewStepActive, setIsReviewStepActive] = useState(false);
  const [reviewSearchText, setReviewSearchText] = useState("");
  const [reviewValidationSections, setReviewValidationSections] = useState([]);
  const [showReviewValidationModal, setShowReviewValidationModal] =
    useState(false);
  const [reviewValidationMessage, setReviewValidationMessage] = useState("");
  const [showAuthorizationFlowModal, setShowAuthorizationFlowModal] =
    useState(false);
  const [authorizationProposalPdfUrl, setAuthorizationProposalPdfUrl] =
    useState("");
  const [showAddPOCModal, setShowAddPOCModal] = useState(false);
  const [showSupportContactModal, setShowSupportContactModal] = useState(false);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState(false);
  const leftSidebarStateBeforeRightOpen = useRef(false);
  const hasRunPrefillRef = useRef(false);
  const hasMarkedCollaboratorActivityRef = useRef(false);
  const prefillLoaderShownAtRef = useRef(0);

  const handleLeftSidebarToggle = () => {
    setIsSectionNavCollapsed((prevValue) => {
      const nextValue = !prevValue;
      if (!nextValue) {
        setIsSectionRightNavCollapsed(false);
        leftSidebarStateBeforeRightOpen.current = nextValue;
      }
      return nextValue;
    });
  };

  const handleRightSidebarOpen = () => {
    leftSidebarStateBeforeRightOpen.current = isSectionNavCollapsed;
    setIsSectionNavCollapsed(true);
    setIsSectionRightNavCollapsed(true);
  };

  const handleRightSidebarClose = () => {
    setIsSectionRightNavCollapsed(false);
    setIsSectionNavCollapsed(leftSidebarStateBeforeRightOpen.current);
  };

  const searchParam = useSearchParams();
  const policyId = searchParam.get("policyId") || "";
  const productId = searchParam.get("productId") || "";
  const insurerId = searchParam.get("insurerId") || "";
  const [errors, setErrors] = useState({});
  const companyName = searchParam.get("companyName") || "";
  const companyId = searchParam.get("companyId") || "";
  const userId =
    searchParam.get("userId") || searchParam.get("clientId") || currentClientId;
  const prefillLoaderSteps = [
    "Loading Proposal Form",
    "Fetching Prefill Details",
    "Applying Prefill Answers",
    "Almost Done!",
  ];

  const handleAddCollaborator = (collaboratorId = selectedCollaboratorId) => {
    const collaborator = availableCollaborators.find(
      (item) => String(item.userId) === String(collaboratorId),
    );

    if (!collaborator) {
      setCollaboratorError("Please select collaborator.");
      return;
    }

    if (
      selectedCollaborators.some(
        (item) => Number(item.userId) === Number(collaborator.userId),
      )
    ) {
      setCollaboratorError("This collaborator has already been added.");
      return;
    }

    setSelectedCollaborators((prevValue) => [...prevValue, collaborator]);
    setSelectedCollaboratorId("");
    setCollaboratorError("");
  };

  const handleRemoveCollaborator = (userIdValue) => {
    setSelectedCollaborators((prevValue) =>
      prevValue.filter((item) => Number(item.userId) !== Number(userIdValue)),
    );
  };

  const handleConfirmCollaborators = async () => {
    let collaboratorsToConfirm = [...selectedCollaborators];
    const pendingSelectedCollaborator = availableCollaborators.find(
      (item) => String(item.userId) === String(selectedCollaboratorId),
    );
    if (
      pendingSelectedCollaborator &&
      !collaboratorsToConfirm.some(
        (item) =>
          Number(item.userId) === Number(pendingSelectedCollaborator.userId),
      )
    ) {
      collaboratorsToConfirm.push(pendingSelectedCollaborator);
    }

    if (collaboratorsToConfirm.length === 0) {
      setCollaboratorError("Add at least one collaborator before confirming.");
      return;
    }

    const collaboratorUserIds = collaboratorsToConfirm.map((item) =>
      Number(item.userId),
    );
    try {
      await saveProposalFormCollaboratorsAPI({
        policyId: Number(policyId),
        proposalFormId: proposalForm?.id ? Number(proposalForm.id) : null,
        currentPageUrl:
          typeof window !== "undefined" ? window.location.href : null,
        collaboratorUserIds,
      });

      const collaboratorRes = await getProposalFormCollaboratorsAPI({
        policyId: Number(policyId),
      });
      setSavedCollaborators(collaboratorRes?.collaborators || []);
      setAvailableCollaborators(collaboratorRes?.availableCollaborators || []);
      setSelectedCollaborators([]);
      setSelectedCollaboratorId("");

      setShowCollaboratorModal(false);
      toast.success("Collaborators added successfully.");
    } catch (error) {
      console.log("[PF Collaborator] Failed to save collaborators", error);
      setCollaboratorError("Unable to save collaborators. Please try again.");
    }
  };

  const fetchCollaborators = async () => {
    if (!policyId || showLoginModal) return;
    try {
      const collaboratorRes = await getProposalFormCollaboratorsAPI({
        policyId: Number(policyId),
      });
      setSavedCollaborators(collaboratorRes?.collaborators || []);
      setAvailableCollaborators(collaboratorRes?.availableCollaborators || []);
    } catch (error) {
      console.log("[PF Collaborator] Failed to fetch collaborators", error);
    }
  };

  const handleSave = async (index) => {
    let questionById = {};
    ProposalQuestion.forEach((section, sectionIndex) => {
      if (sectionIndex === index) {
        questionById = flattenQuestions(section.question, questionById);
      }
    });

    let questionOptions = [];
    Object.keys(questionById).forEach((item) => {
      if (questionById[item] && formData[item]) {
        if (
          questionById[item]?.questionType === "table" ||
          questionById[item]?.questionType === "check-box"
        ) {
          questionOptions.push(...Object.values(formData[item]));
        } else
          questionOptions.push({
            questionId: parseInt(item),
            answerText: formData[item].name || "",
            answerId: formData[item].value || null,
            anvilIdentifierKey: formData[item].anvilIdentifierKey || "",
          });
      }
    });
    const companyName = searchParam.get("companyName") || "";
    const company_id = searchParam.get("companyId") || "";

    let body = {
      proposalForm: proposalForm.id,
      userId: userId,
      policy: parseInt(policyId),
      companyName: companyName,
      company_id: company_id,
      questionOptions: questionOptions,
    };

    if (clientFormId) {
      body.form = clientFormId;
    }

    let proposalFormRes = await updateProposalFormAnswerAPI(body);

    setClientFormId(proposalFormRes.id);
    setReviewValidationSections([]);
    // toast.success("Proposal Form answer saved successfully!");
  };

  const handleBack = () => {
    setReviewValidationSections([]);
    if (isReviewStepActive) {
      setIsReviewStepActive(false);
      setReviewSearchText("");
      return;
    }
    setCurrentSection((o) => o - 1);
  };

  useEffect(() => {
    if (productId && insurerId && !showLoginModal) {
      getProposeQuestion({ productId, insurerId });
    }
  }, [productId, insurerId, showLoginModal]);

  useEffect(() => {
    if (!policyId || !userId || showLoginModal) return;
    trackDashboardCta(MIXPANEL_EVENTS.FILL_PROPOSAL_FORM_PAGE_VISITED, {
      user_id: userId,
      policy_id: policyId,
    });
  }, [policyId, showLoginModal, userId]);

  useEffect(() => {
    (async () => {
      if (!policyId || showLoginModal) return;
      try {
        const policyRes = await getPolicyDetails({ policyId });
        if (policyRes?.status === 200) {
          const policyData = await policyRes.json();
          setPolicyDetails(policyData);
        }
      } catch (error) {
        console.log("[PF] Failed to fetch policy details", error);
      }
    })();
  }, [policyId, showLoginModal]);

  useEffect(() => {
    fetchCollaborators();
  }, [policyId, showLoginModal]);

  useEffect(() => {
    (async () => {
      if (
        !policyId ||
        showLoginModal ||
        hasMarkedCollaboratorActivityRef.current
      ) {
        return;
      }
      hasMarkedCollaboratorActivityRef.current = true;
      try {
        await saveProposalFormCollaboratorActivityAPI({
          policyId: Number(policyId),
          event: "opened",
        });
      } catch (error) {
        console.log(
          "[PF Collaborator] Failed to save collaborator activity",
          error,
        );
      }
    })();
  }, [policyId, showLoginModal]);

  useEffect(() => {
    (async () => {
      if (proposalForm?.id && userId && !showLoginModal) {
        const res = await getProposalFormAnswerAPI({
          userId: userId,
          companyName: companyName,
          proposalFormId: proposalForm?.id,
          policyId: parseInt(policyId),
          company_id: companyId,
        });
        if (res.status === 403) {
          toast.error(res.message);
          router.replace("/dashboard/policies");
          return;
        }

        let formDataTemp = {};
        res?.answers?.forEach((answer) => {
          if (
            answer.question.questionType === "table" ||
            answer.question.questionType === "check-box"
          ) {
            formDataTemp[answer.question.id] = {
              ...formDataTemp[answer.question.id],
              [answer.answerId]: {
                questionId: answer.question.id,
                answerText: JSON.parse(answer.answerText),
                answerId: answer.answerId,
                anvilIdentifierKey: answer.anvilKey,
              },
            };
          } else
            formDataTemp[answer.question.id] = {
              name: JSON.parse(answer.answerText),
              value: answer.answerId,
              anvilIdentifierKey: answer.anvilKey,
            };
        });

        setLoading(false);
        setFormData(formDataTemp);
      }
    })();
  }, [
    proposalForm?.id,
    userId,
    showLoginModal,
    companyId,
    companyName,
    policyId,
  ]);

  useEffect(() => {
    let isCancelled = false;

    const applyPrefillAnswers = (prefillAnswers = [], questionById = {}) => {
      setFormData((prevFormData) => {
        const nextFormData = { ...prevFormData };

        prefillAnswers.forEach((item) => {
          const questionId = Number(item?.questionId);
          const question = questionById[questionId];

          if (!question) {
            console.log("[PF Prefill] Question not found in form", {
              questionId,
              prefilledValue: item?.prefilledValue,
            });
            return;
          }

          if (
            question.questionType === "text" ||
            question.questionType === "text-area"
          ) {
            const prefilledValue = item?.prefilledValue;
            const firstOption = question?.options?.[0];
            if (
              prefilledValue !== null &&
              prefilledValue !== undefined &&
              !nextFormData[questionId]
            ) {
              nextFormData[questionId] = {
                name: String(prefilledValue),
                value: firstOption?.id || null,
                anvilIdentifierKey: firstOption?.anvilIdentifierKey || "",
              };
            }
          } else {
            console.log("[PF Prefill] Unsupported question type", {
              questionId,
              questionType: question.questionType,
              prefilledValue: item?.prefilledValue,
            });
          }
        });

        return nextFormData;
      });
    };

    (async () => {
      try {
        if (
          hasRunPrefillRef.current ||
          !proposalForm?.id ||
          !userId ||
          showLoginModal ||
          loading ||
          ProposalQuestion.length === 0
        ) {
          return;
        }

        prefillLoaderShownAtRef.current = Date.now();
        setShowPrefillLoader(true);
        const policyRes = await getPolicyDetails({ policyId });
        if (policyRes.status !== 200 || isCancelled) {
          return;
        }

        const policyDetails = await policyRes.json();
        const proposalFormStatus = policyDetails?.proposal_form_details?.status;

        if (
          proposalFormStatus !== PF_STATUS.NOT_STARTED &&
          proposalFormStatus !== PF_STATUS.STARTED
        ) {
          return;
        }

        hasRunPrefillRef.current = true;

        const questionById = {};
        ProposalQuestion.forEach((section) => {
          flattenQuestions(section.question, questionById);
        });

        const cachedPrefillAnswers = sessionStorage.getItem(
          `pf_prefill_answers_${policyId}`,
        );

        if (cachedPrefillAnswers) {
          try {
            const parsed = JSON.parse(cachedPrefillAnswers);
            if (Array.isArray(parsed)) {
              applyPrefillAnswers(parsed, questionById);
            }
          } catch (error) {
            console.log("[PF Prefill] Invalid cached prefill payload", error);
          } finally {
            sessionStorage.removeItem(`pf_prefill_answers_${policyId}`);
          }
          return;
        }

        const prefillAnswers = await getProposalFormPrefillSourceAnswerAPI({
          proposalFormId: proposalForm?.id,
          userId: Number(userId) || undefined,
          companyId: Number(companyId) || undefined,
        });

        if (Array.isArray(prefillAnswers) && !isCancelled) {
          applyPrefillAnswers(prefillAnswers, questionById);
        }
      } catch (error) {
        console.log("[PF Prefill] One-time prefill failed", error);
      } finally {
        if (!isCancelled) {
          const elapsedMs = Date.now() - prefillLoaderShownAtRef.current;
          const remainingMs = Math.max(2000 - elapsedMs, 0);
          setTimeout(() => {
            if (!isCancelled) {
              setShowPrefillLoader(false);
            }
          }, remainingMs);
        }
      }
    })();

    return () => {
      isCancelled = true;
    };
  }, [
    ProposalQuestion,
    proposalForm?.id,
    userId,
    showLoginModal,
    loading,
    policyId,
    companyId,
  ]);

  useEffect(() => {
    const isLastSection = ProposalQuestion.length === currentSection + 1;
    if (!isLastSection && (isReviewStepActive || reviewSearchText)) {
      setIsReviewStepActive(false);
      setReviewSearchText("");
    }
  }, [
    currentSection,
    ProposalQuestion.length,
    isReviewStepActive,
    reviewSearchText,
  ]);

  const mandatoryQuestion = (question, _errors = {}, parentId) => {
    question.forEach((question, ind) => {
      if (!question.isOptional)
        if (!formData || !formData[question.id]) {
          if (parentId) {
            if (formData[parentId]?.value == question.enableWhenParentAnswerIs)
              _errors[question.id] = "This field is required!";
          } else _errors[question.id] = "This field is required!";
        } else if (question?.children?.length > 0) {
          _errors = mandatoryQuestion(question?.children, _errors, question.id);
        }
    });
    return _errors;
  };

  const getSectionName = (section, index) =>
    section?.name || section?.sectionLabel || `Section ${index + 1}`;

  const validateAllSections = () => {
    let allErrors = {};
    const pendingSections = [];

    ProposalQuestion.forEach((section, index) => {
      const sectionErrors = mandatoryQuestion(section?.question || [], {});
      const missingCount = Object.keys(sectionErrors).length;

      if (missingCount > 0) {
        allErrors = {
          ...allErrors,
          ...sectionErrors,
        };
        pendingSections.push({
          index,
          name: getSectionName(section, index),
          missingCount,
        });
      }
    });

    return {
      errors: allErrors,
      pendingSections,
    };
  };

  function flattenQuestions(questions, questionById = {}) {
    questions.forEach((question) => {
      questionById[question.id] = question;
      if (question.children.length)
        questionById = flattenQuestions(question.children, questionById);
    });
    return questionById;
  }

  const filteredReviewSections = useMemo(() => {
    const query = reviewSearchText.trim().toLowerCase();

    const doesQuestionMatch = (question) => {
      if (!query) return true;
      const questionLabel = (question?.questionLabel || "").toLowerCase();
      const description = (question?.description || "").toLowerCase();
      const toolTip = (question?.toolTip || "").toLowerCase();
      return (
        questionLabel.includes(query) ||
        description.includes(query) ||
        toolTip.includes(query)
      );
    };

    const filterQuestionTree = (questions = []) => {
      return questions.reduce((accumulator, question) => {
        const filteredChildren = filterQuestionTree(question?.children || []);
        if (doesQuestionMatch(question) || filteredChildren.length) {
          accumulator.push({
            ...question,
            children: filteredChildren,
          });
        }
        return accumulator;
      }, []);
    };

    return ProposalQuestion.map((section, index) => ({
      id: section?.id || `review-section-${index}`,
      name: section?.name || section?.sectionLabel || `Section ${index + 1}`,
      questions: filterQuestionTree(section?.question || []),
    })).filter((section) => section.questions.length > 0);
  }, [ProposalQuestion, reviewSearchText]);

  const handleOpenReviewStep = () => {
    const validation = currentClient?.userType === "client";
    if (validation) {
      const { errors: _errors, pendingSections } = validateAllSections();
      setErrors(_errors);
      if (pendingSections.length > 0) {
        openReviewValidationModal(
          "Please complete the mandatory questions in these sections before opening the review form.",
          pendingSections,
        );
        return;
      }
    }

    setShowReviewValidationModal(false);
    setReviewValidationMessage("");
    setReviewValidationSections([]);
    setIsReviewStepActive(true);
    setTimeout(() => {
      reviewSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);
  };

  const getNameInitials = (nameValue) => {
    const nameParts = String(nameValue || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!nameParts.length) return "U";
    return nameParts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("");
  };

  const getCollaboratorAvatarUrl = (collaboratorValue = {}) =>
    collaboratorValue?.profileImage ||
    collaboratorValue?.profilePic ||
    collaboratorValue?.image ||
    collaboratorValue?.avatar ||
    null;

  const getCollaboratorStatusClassName = (statusValue) => {
    const normalizedStatus = String(statusValue || "").toLowerCase();
    if (normalizedStatus === "pending") return style.collabStatusPending;
    if (normalizedStatus === "open") return style.collabStatusOpen;
    if (normalizedStatus === "accepted") return style.collabStatusAccepted;
    if (normalizedStatus === "rejected") return style.collabStatusRejected;
    return style.collabStatusDefault;
  };

  const handleSubmit = async ({
    validationAndNextPage = true,
    exitAfterSave = false,
  } = {}) => {
    let validation = currentClient?.userType === "client";

    if (validation && validationAndNextPage) {
      let _errors = {};
      let pendingSections = [];

      if (
        ProposalQuestion.length === currentSection + 1 &&
        isReviewStepActive
      ) {
        const validationResult = validateAllSections();
        _errors = validationResult.errors;
        pendingSections = validationResult.pendingSections;
      } else {
        ProposalQuestion.forEach((section, index) => {
          if (index === currentSection) {
            _errors = mandatoryQuestion(section.question);
          }
        });
      }

      setErrors(_errors);
      if (Object.keys(_errors).length > 0) {
        if (pendingSections.length > 0) {
          openReviewValidationModal(
            "Please complete the mandatory questions in these sections before submitting the proposal form.",
            pendingSections,
          );
        }
        return;
      }
    }

    setShowReviewValidationModal(false);
    setReviewValidationMessage("");
    setReviewValidationSections([]);
    setLoading(true);
    let questionById = {};
    ProposalQuestion.forEach((section, index) => {
      if (index === currentSection) {
        questionById = flattenQuestions(section.question, questionById);
      }
    });

    let questionOptions = [];
    Object.keys(questionById).forEach((item) => {
      if (questionById[item] && formData[item]) {
        if (
          questionById[item]?.questionType === "table" ||
          questionById[item]?.questionType === "check-box"
        ) {
          questionOptions.push(...Object.values(formData[item]));
        } else
          questionOptions.push({
            questionId: parseInt(item),
            answerText: formData[item].name || "",
            answerId: formData[item].value || null,
            anvilIdentifierKey: formData[item].anvilIdentifierKey || "",
          });
      }
    });
    const companyName = searchParam.get("companyName") || "";
    const company_id = searchParam.get("companyId") || "";

    let body = {
      proposalForm: proposalForm.id,
      userId: userId,
      policy: parseInt(policyId),
      companyName: companyName,
      company_id,
      questionOptions: questionOptions,
    };

    if (ProposalQuestion.length === currentSection + 1 && validationAndNextPage)
      body.completed = true;

    if (clientFormId) {
      body.form = clientFormId;
    }

    const sectionName = getSectionName(
      ProposalQuestion[currentSection],
      currentSection,
    );
    const sectionProperties = {
      login_user_id: userId,
      policy_id: policyId,
      "Section Name": sectionName,
      "Section Details": questionOptions,
      ...(clientFormId ? { form_id: clientFormId } : {}),
    };
    const isFinalSubmit =
      ProposalQuestion.length === currentSection + 1 && validationAndNextPage;
    trackDashboardCta(
      isFinalSubmit
        ? MIXPANEL_EVENTS.FILL_PROPOSAL_FORM_FINAL_SUBMITTED
        : MIXPANEL_EVENTS.FILL_PROPOSAL_FORM_SECTION_SUBMITTED,
      sectionProperties,
    );

    let proposalFormRes = await updateProposalFormAnswerAPI(body);

    setClientFormId(proposalFormRes.id);

    if (ProposalQuestion.length > currentSection + 1) {
      if (exitAfterSave) {
        setLoading(false);
        router.push("/dashboard/documents/proposals");
        return;
      }
      if (validationAndNextPage) {
        setCurrentSection((currentSection) => currentSection + 1);
      }
      setLoading(false);
    } else {
      if (validationAndNextPage) {
        setProposalFormFinalRes(proposalFormRes);
        let proposalPdfUrl =
          proposalFormRes?.filledFormPdf || policyDetails?.proposalForm || "";

        if (proposalPdfUrl) {
          try {
            const downloadRes = await downloadFile(proposalPdfUrl);
            proposalPdfUrl = downloadRes?.imageUrl || proposalPdfUrl;
          } catch (error) {
            console.log(
              "[PF] Failed to generate proposal pdf url for signer",
              error,
            );
          }
        }

        setAuthorizationProposalPdfUrl(proposalPdfUrl);
        setShowConsentModal(false);
        setConsentCheck(false);
        setShowAuthorizationFlowModal(true);
        setLoading(false);
      } else {
        if (exitAfterSave) {
          setLoading(false);
          router.push("/dashboard/documents/proposals");
          return;
        }
        setLoading(false);
        downloadFile(proposalFormRes.filledFormPdf).then((res) => {
          setPreviewUrl(res.imageUrl);
        });
      }
    }
  };

  const renderTable = (options, question) => {
    let r = {};
    let c = {};
    let keyTemp = {};
    options.forEach((item) => {
      r[item.value] = "";
      c[item.columnName] = "";
      keyTemp[item.value] = {
        ...keyTemp[item.value],
        [item.columnName]: {
          anvilIdentifierKey: item.anvilIdentifierKey,
          id: item.id,
        },
      };
    });
    let column = Object.keys(c);
    let row = Object.keys(r);
    return (
      <ProposalTableFormRow
        title=""
        subtitle=""
        // placeholder="Enter your Year"
      >
        <Row className="g-3">
          {row.map((subItem, id) => (
            <Col md={12} key={id}>
              <div className={style.tablePersonCard}>
                <div className={style.tablePersonHeader}>
                  <p className="font16-b">{subItem}</p>
                </div>
                <div className={style.tablePersonFields}>
                  {column.map((item, i) =>
                    keyTemp[subItem][item] && keyTemp[subItem][item].id ? (
                      <FloatInput
              legacyFloat
                        key={i}
                        customClass={`${style.textQuestionField} mb-0`}
                        label={`${item}`}
                        isAlwaysFloat={true}
                        name={`table-${question.id}-${keyTemp[subItem][item].id}`}
                        type="text"
                        maxLength={question.options[0]?.maxLength}
                        onChange={(event) => {
                          setFormData({
                            ...formData,
                            [question.id]: {
                              ...formData[question.id],
                              [keyTemp[subItem][item].id]: {
                                questionId: question.id,
                                answerText: event.target.value,
                                answerId: keyTemp[subItem][item].id,
                                anvilIdentifierKey:
                                  keyTemp[subItem][item].anvilIdentifierKey,
                              },
                            },
                          });
                        }}
                        value={
                          (formData[question.id] &&
                            keyTemp[subItem][item] &&
                            keyTemp[subItem][item].id &&
                            formData[question.id][keyTemp[subItem][item].id]
                              ?.answerText) ||
                          ""
                        }
                        placeholder=""
                      />
                    ) : null,
                  )}
                </div>
              </div>
            </Col>
          ))}
        </Row>
      </ProposalTableFormRow>
    );
  };

  const _renderQuestion = (
    question,
    idx,
    childQuestion = false,
    parentId = null,
  ) => {
    return !parentId ||
      (parentId &&
        formData[parentId]?.value == question.enableWhenParentAnswerIs) ? (
      <ProposalQuestionCard
        questionNameClass={"font16-b"}
        customClass={`${style.proposalQuestionCard} ${style.textQuestionCard}`}
        isOptional={question.isOptional}
        childQuestion={childQuestion}
        isReadOnly={question.isReadOnly}
        questionName={`${question.questionLabel}`}
        questionId={question.id}
        option={
          question.questionType === "boolean" ||
          question.questionType === "radio" ||
          question.questionType === "check-box"
            ? question.options?.map((item) => ({
                ...item,
                label: item.value,
              }))
            : []
        }
        isHint="true"
        isNoMore={
          !question.isReadOnly && question.description ? "true" : "false"
        }
        isEditMode="false"
        isTableForm={question.questionType === "table" ? "true" : "False"}
        isMultiSelect={question.questionType === "check-box"}
        knowMoreTitle={question.questionLabel}
        knowMoreContent={question.description}
        onChange={(object) => {
          if (question.questionType === "check-box") {
            if (formData[question.id] && formData[question.id][object.value]) {
              let temp = formData[question.id];
              delete temp[object.value];
              setFormData({
                ...formData,
                [question.id]: {
                  ...temp,
                },
              });
            } else
              setFormData({
                ...formData,
                [question.id]: {
                  ...formData[question.id],
                  questionType: "check-box",
                  [object.value]: {
                    questionId: question.id,
                    answerText: object.label,
                    answerId: object.value,
                    anvilIdentifierKey: object.anvilIdentifierKey,
                  },
                },
              });
          } else
            setFormData({
              ...formData,
              [question.id]: {
                name: object.label,
                value: object.value,
                anvilIdentifierKey: object.anvilIdentifierKey,
              },
            });
        }}
        value={
          question.questionType === "check-box"
            ? formData[question.id]
            : formData[question.id]?.value || ""
        }
        errorText={errors ? errors[question?.id] : ""}
        isError={errors && errors[question?.id]}
      >
        {question.toolTip ? (
          <p style={{ marginBottom: 10 }} aria-label="tooltip">
            {question.toolTip}
          </p>
        ) : null}
        {question.questionType === "drop-down" ? (
          <Form.Group
            className={`selectDropDiv selectDropDivSmall ${
              !formData[question.id]?.name == "" ? "selectedDropDiv" : null
            }`}
          >
            <SelectSearch
              options={question.options?.map((item) => ({
                ...item,
                name: item.value,
              }))}
              name={question.questionLabel}
              placeholder="&nbsp;"
              onChange={(value, option) =>
                setFormData({
                  ...formData,
                  [question.id]: {
                    name: option.name,
                    value: option.id,
                    anvilIdentifierKey: option.anvilIdentifierKey,
                  },
                })
              }
              value={formData[question.id]?.name || ""}
            />
          </Form.Group>
        ) : (!question.isReadOnly && question.questionType === "text") ||
          question.questionType === "text-area" ? (
          <FloatInput
              legacyFloat
            customClass={`${style.textQuestionField} ${
              question.questionType === "text-area"
                ? style.textAreaQuestionField
                : ""
            }`}
            name={`proposal-question-${question.id}`}
            type="text"
            value={formData[question.id]?.name || ""}
            placeholder={
              question.questionType === "text-area"
                ? question.toolTip || ""
                : ""
            }
            disabled={
              parentId
                ? formData[parentId]?.value == question.enableWhenParentAnswerIs
                  ? false
                  : true
                : false
            }
            maxLength={question.options[0]?.maxLength}
            onChange={(event) => {
              setFormData({
                ...formData,
                [question.id]: {
                  name: event.target.value,
                  value: question.options[0].id,
                  anvilIdentifierKey: question.options[0]?.anvilIdentifierKey,
                },
              });
            }}
            {...(question.questionType === "text-area"
              ? { as: "textarea" }
              : {})}
          />
        ) : question.questionType === "date" ? (
          <Form.Group className="dateFormGroup dateFormSmallGroup mb-4">
            <LocalizationProvider
              dateAdapter={AdapterDayjs}
              adapterLocale="en-gb"
            >
              {formData[question.id]?.name ? (
                <DatePicker
                  label={""}
                  value={dayjs(formData[question.id]?.name)}
                  onChange={(value) => {
                    setFormData({
                      ...formData,
                      [question.id]: {
                        name: dayjs(value),
                        value: question.options[0].id,
                        anvilIdentifierKey:
                          question.options[0]?.anvilIdentifierKey,
                      },
                    });
                  }}
                  renderInput={(params) => <TextField {...params} />}
                />
              ) : (
                <DatePicker
                  label={""}
                  // value={
                  //   formData[question.id]?.name
                  // }
                  onChange={(value) => {
                    setFormData({
                      ...formData,
                      [question.id]: {
                        name: dayjs(value),
                        value: question.options[0].id,
                        anvilIdentifierKey:
                          question.options[0]?.anvilIdentifierKey,
                      },
                    });
                  }}
                  renderInput={(params) => <TextField {...params} />}
                />
              )}
            </LocalizationProvider>
          </Form.Group>
        ) : question.questionType === "table" ? (
          renderTable(question.options, question)
        ) : null}

        {question?.children?.length
          ? question?.children?.map((childQuestion, index) =>
              _renderQuestion(
                childQuestion,
                `${idx}_${index}`,
                true,
                question.id,
              ),
            )
          : null}
      </ProposalQuestionCard>
    ) : null;
  };

  const calculateSectionFill = (questions) => {
    const nonOptionalQuestions = questions.filter((q) => !q.isOptional);
    const errors = mandatoryQuestion(nonOptionalQuestions);
    if (Object.keys(errors).length === 0) return "complete";
    if (Object.keys(errors).length < nonOptionalQuestions.length) return "half";
    return "not filled";
  };

  const canNavigateSection = (index) =>
    currentClient?.userType == "client" || index <= currentSection;

  const sectionHasErrors = (questions = [], errorMap = {}) =>
    questions.some((question) => {
      if (errorMap?.[question.id]) return true;
      return sectionHasErrors(question?.children || [], errorMap);
    });

  const handlePendingSectionClick = (sectionIndex) => {
    setShowReviewValidationModal(false);
    setReviewValidationMessage("");
    setReviewValidationSections([]);
    setIsReviewStepActive(false);
    setCurrentSection(sectionIndex);
    sectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const openReviewValidationModal = (message, pendingSections = []) => {
    setReviewValidationMessage(message);
    setReviewValidationSections(pendingSections);
    setShowReviewValidationModal(pendingSections.length > 0);
  };

  const renderSectionIcon = (sectionFill, isActive) => {
    if (isActive)
      return (
        <span className={style.navIconActive}>
          <StarFloatIcon />
        </span>
      );
    if (sectionFill === "complete")
      return (
        <span className={style.navIconComplete}>
          <CheckIcon />
        </span>
      );
    if (sectionFill === "half")
      return (
        <span className={style.navIconHalf}>
          <CheckIcon />
        </span>
      );
    return (
      <span className={style.navIconPending}>
        <CheckIcon />
      </span>
    );
  };

  const policyStatusText =
    policyDetails?.proposal_form_details?.status === PF_STATUS.SIGNED
      ? "Proposal Form Completed"
      : policyDetails?.proposal_form_details?.status === PF_STATUS.FILLED
        ? "Proposal Form Filled"
        : "Proposal Form in Progress";
  const productName =
    policyDetails?.product_data?.product?.name ||
    policyDetails?.product_data?.name ||
    policyDetails?.policyName ||
    "-";
  const insurerName =
    policyDetails?.insurer_data?.fullName ||
    policyDetails?.insurer_data?.name ||
    "-";
  const insurerLogo = policyDetails?.insurer_data.image;
  const policyNumber =
    policyDetails?.insurerPolicyNumber ||
    policyDetails?.internalPolicyNumber ||
    policyDetails?.policyNumber ||
    "-";
  const sumInsuredValue =
    policyDetails?.limitOfLiability || policyDetails?.totalSumInsured || null;
  const premiumValue = policyDetails?.premium ?? null;
  const policyStartDateText = policyDetails?.policyStartDate
    ? dayjs(policyDetails.policyStartDate).format("DD.MM.YY")
    : "-";
  const policyEndDateText = policyDetails?.policyEndDate
    ? dayjs(policyDetails.policyEndDate).format("DD.MM.YY")
    : "-";
  const companyIdentifier =
    Number(companyId) ||
    policyDetails?.companyDetails?.id ||
    policyDetails?.companyDetails?.companyId ||
    policyDetails?.companyId ||
    null;
  const isLastSection = ProposalQuestion.length === currentSection + 1;
  const isReviewNavActive = isLastSection && isReviewStepActive;
  const canNavigateReviewSection =
    currentSection === ProposalQuestion.length - 1;

  return (
    <>
      <Head>
        <title>Online Proposal Form</title>
        <meta name="robots" content="noindex" />
        <meta name="description" content="" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <section className="proposalFormOnlineBlock">
          <div
            className={`${style.onlineFormLayout} ${isSectionNavCollapsed ? style.onlineFormLayoutCollapsed : ""} ${isSectionRightNavCollapsed ? style.onlineFormLayoutRightCollapsed : ""}`}
          >
            {/* Section Left Sidebar */}
            <aside className={style.sectionSidebar}>
              <button
                type="button"
                className={style.sectionSidebarToggle}
                onClick={handleLeftSidebarToggle}
                aria-label={
                  isSectionNavCollapsed
                    ? "Expand section list"
                    : "Collapse section list"
                }
              >
                {isSectionNavCollapsed ? <ArrowRight /> : <ArrowLeft />}
              </button>
              <div className={style.sectionSidebarInner}>
                {ProposalQuestion?.map((item, index) => {
                  const sectionFill = calculateSectionFill(item.question);
                  const isActive =
                    index === currentSection && !isReviewNavActive;
                  const canNavigate = canNavigateSection(index);
                  return (
                    <button
                      key={item.id || `${item.name}-${index}`}
                      type="button"
                      className={`${style.sectionNavItem} ${
                        isActive ? style.sectionNavItemActive : ""
                      } ${!canNavigate ? style.sectionNavItemDisabled : ""}`}
                      onClick={() => {
                        if (!canNavigate || isActive) return;
                        if (isReviewStepActive) {
                          setIsReviewStepActive(false);
                        }
                        setReviewValidationSections([]);
                        handleSave(currentSection);
                        setCurrentSection(index);
                        sectionRef.current?.scrollIntoView({
                          behavior: "smooth",
                        });
                      }}
                      disabled={!canNavigate}
                      title={`${index + 1}. ${item.name}`}
                    >
                      <span className={style.sectionNavItemIcon}>
                        {renderSectionIcon(sectionFill, isActive)}
                      </span>
                      {isSectionNavCollapsed ? null : (
                        <span
                          className={`font16-b ${style.sectionNavItemText}`}
                        >
                          {`${index + 1}. ${item.name}`}
                        </span>
                      )}
                    </button>
                  );
                })}
                {ProposalQuestion?.length > 0 && (
                  <button
                    type="button"
                    className={`${style.sectionNavItem} ${
                      isReviewNavActive ? style.sectionNavItemActive : ""
                    } ${
                      !canNavigateReviewSection
                        ? style.sectionNavItemDisabled
                        : ""
                    }`}
                    onClick={() => {
                      if (!canNavigateReviewSection || isReviewNavActive)
                        return;

                      if (!isLastSection) {
                        setCurrentSection(ProposalQuestion.length - 1);
                      }

                      handleOpenReviewStep();
                    }}
                    disabled={!canNavigateReviewSection}
                    title={`${ProposalQuestion.length + 1}. Review`}
                  >
                    <span className={style.sectionNavItemIcon}>
                      {renderSectionIcon(
                        isReviewStepActive ? "complete" : "not filled",
                        isReviewNavActive,
                      )}
                    </span>
                    {isSectionNavCollapsed ? null : (
                      <span className={`font16-b ${style.sectionNavItemText}`}>
                        {`${ProposalQuestion.length + 1}. Review`}
                      </span>
                    )}
                  </button>
                )}
              </div>
            </aside>

            {/* Form Content Pane */}
            <div className={style.formContentPane}>
              {loading ? (
                <>
                  <Skeleton width={300} height={100} />
                  <Skeleton width={300} height={100} />
                  <Skeleton width={300} height={100} />
                </>
              ) : (
                (() => {
                  const item = ProposalQuestion?.[currentSection];
                  if (!item) return null;
                  const hasCurrentSectionErrors = sectionHasErrors(
                    item.question,
                    errors,
                  );
                  const shouldShowCurrentSectionContent = !(
                    ProposalQuestion.length === currentSection + 1 &&
                    isReviewStepActive
                  );
                  return (
                    <>
                      {shouldShowCurrentSectionContent && item.sectionLabel && (
                        <ProposalQuestionCard
                          customClass={`${style.proposalQuestionCard} ${style.textQuestionCard}`}
                          questionName={item.sectionLabel}
                          questionId={currentSection}
                          option={[
                            {
                              label: "Yes",
                              id: "yes",
                            },
                            {
                              label: "No",
                              id: "no",
                            },
                          ]}
                          isHint="true"
                          isNoMore={"false"}
                          isEditMode="false"
                          isTableForm={"False"}
                          isMultiSelect={false}
                          knowMoreTitle={""}
                          knowMoreContent={""}
                          onChange={(object) => {
                            setSkipSectionObject({
                              ...skipSectionObject,
                              currentSection: object.value,
                            });
                          }}
                          value={skipSectionObject.currentSection}
                        ></ProposalQuestionCard>
                      )}
                      {shouldShowCurrentSectionContent &&
                        (!item.sectionLabel ||
                          (item.sectionLabel &&
                            skipSectionObject.currentSection === "yes")) && (
                          <>
                            {item.question.map((question, idx) =>
                              _renderQuestion(question, idx),
                            )}

                            {hasCurrentSectionErrors &&
                              reviewValidationSections.length === 0 && (
                                <div className="error-message mt-4">
                                  <p
                                    className="m-0"
                                    style={{ color: "var(--error)" }}
                                  >
                                    Please complete all the required fields
                                    before proceeding.
                                  </p>
                                </div>
                              )}
                          </>
                        )}
                      {ProposalQuestion.length === currentSection + 1 &&
                        isReviewStepActive && (
                          <div ref={reviewSectionRef}>
                            <div className={style.reviewIntroWrap}>
                              <h3 className={`font28-b ${style.reviewTitle}`}>
                                Review Your Proposal Form
                              </h3>
                              <p className={`font16-m ${style.reviewDesc}`}>
                                {currentClient?.name ||
                                  currentClient?.fullName ||
                                  "User"}{" "}
                                Please check your details carefully before
                                submitting. This will help us process your
                                policy smoothly without delays.
                              </p>
                              <Form.Group className={style.reviewSearchGroup}>
                                <Form.Control
                                  type="text"
                                  placeholder="Search questions"
                                  value={reviewSearchText}
                                  onChange={(event) =>
                                    setReviewSearchText(event.target.value)
                                  }
                                  className={style.reviewSearchInput}
                                />
                              </Form.Group>
                              <hr className={style.reviewDivider} />
                            </div>
                            {filteredReviewSections.length > 0 ? (
                              <div className={style.reviewQuestionsWrap}>
                                {filteredReviewSections.map(
                                  (section, sectionIndex) => (
                                    <div
                                      key={section.id}
                                      className={style.reviewSectionBlock}
                                    >
                                      {section.questions.map(
                                        (question, questionIndex) =>
                                          _renderQuestion(
                                            question,
                                            `review_${sectionIndex}_${questionIndex}`,
                                          ),
                                      )}
                                    </div>
                                  ),
                                )}
                              </div>
                            ) : (
                              <div className={style.reviewNoResults}>
                                <p className="font14-m mb-0">
                                  No questions found for this search.
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                    </>
                  );
                })()
              )}
            </div>
            <aside className={style.sectionRightSidebar}>
              {isSectionRightNavCollapsed ? (
                <div className={style.helpDeck}>
                  <div className={style.helpDeckHeader}>
                    <p className="font18-m text-gray-light">
                      Your Proposal Form Has:
                    </p>
                    <button
                      type="button"
                      className={style.helpDeckClose}
                      onClick={handleRightSidebarClose}
                      aria-label="Close help panel"
                    >
                      <CrossIcon />
                    </button>
                  </div>
                  <div className={style.helpDeckContent}>
                    <div className={style.helpDeckContentHdr}>
                      <div className={style.helpDeckContentHdrBadge}>
                        <i className="text-green">
                          <CheckBorderIcon />
                        </i>
                        <span className="font14-m">{policyStatusText}</span>
                      </div>
                      <i>
                        <Image
                          src={`https://${NEXT_IMAGE_BASE_URL}/products/DirectorsAndOfficersInsuranceIcon.webp`}
                          width={56}
                          height={56}
                          alt="BK Product Icon"
                        />
                      </i>
                    </div>
                    <div className={style.helpDeckContentBody}>
                      {insurerLogo ? (
                        <i>
                          <Image
                            src={insurerLogo}
                            width={87}
                            height={30}
                            alt={insurerName}
                          />
                        </i>
                      ) : (
                        <h4 className="font14-m text-secondaryLight">
                          {insurerName}
                        </h4>
                      )}
                      <h3 className="font18-b">{productName}</h3>
                      <ul>
                        <li>
                          <span
                            className={`font14-m ${style.helpDeckListLabel}`}
                          >
                            Policy Number
                          </span>
                          <span
                            className={`font16-b text-secondary ${style.helpDeckListValue}`}
                          >
                            {policyNumber}
                          </span>
                        </li>
                        <li>
                          <span
                            className={`font14-m ${style.helpDeckListLabel}`}
                          >
                            Sum Insured
                          </span>
                          <span
                            className={`font16-b text-secondary ${style.helpDeckListValue}`}
                          >
                            {sumInsuredValue
                              ? `₹ ${numberWithCommas(sumInsuredValue)}`
                              : "-"}
                          </span>
                        </li>
                        <li>
                          <span
                            className={`font14-m ${style.helpDeckListLabel}`}
                          >
                            Policy Premium
                          </span>
                          <span
                            className={`font16-b text-secondary ${style.helpDeckListValue}`}
                          >
                            {premiumValue != null
                              ? `₹ ${numberWithCommas(premiumValue)}`
                              : "-"}
                          </span>
                        </li>
                        <li>
                          <span
                            className={`font14-m ${style.helpDeckListLabel}`}
                          >
                            Policy Period
                          </span>
                          <span
                            className={`font16-b text-secondary ${style.helpDeckListValue}`}
                          >
                            {policyStartDateText} - {policyEndDateText}
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              ) : (
                <div className={style.helpDeckButtons}>
                  <button
                    type="button"
                    onClick={handleRightSidebarOpen}
                    aria-label="Open help panel"
                    className={style.helpTriggerBtn}
                  >
                    <HelpIcon />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSupportContactModal(true)}
                    aria-label="Call panel"
                    className={style.callTriggerBtn}
                  >
                    <CallIcon />
                  </button>
                </div>
              )}
            </aside>
            <ProposalQuestionButton customClass={style.fixedQuestionButtons}>
              <div className={style.prpslBtmStepList}>
                <ul>
                  <li className={style.active}>
                    <i>
                      <CheckBorderIcon />
                    </i>
                    <span className="font14-m">Proposal Form</span>
                  </li>
                  <li>
                    <i>
                      <CheckBorderIcon />
                    </i>
                    <span className="font14-m">Mandate Letter</span>
                  </li>
                </ul>
              </div>
              <div className={style.prpslBtmBtns}>
                {!isReviewStepActive && (
                  <ButtonItem
                    title="Exit"
                    type="button"
                    disabled={loading}
                    size="small"
                    variante="ghost"
                    onClick={() => setShowExitConfirmModal(true)}
                  />
                )}
                <div className={style.addCollabBtn}>
                  <button
                    type="button"
                    onClick={() => {
                      setCollaboratorError("");
                      setShowCollaboratorModal(true);
                    }}
                    className="text-secondary"
                  >
                    <CollaborateUserIcon />
                  </button>
                </div>
                {currentSection != 0 && (
                  <ButtonItem
                    title="Back"
                    type="button"
                    size="small"
                    variante="ghost"
                    leftIcon={<ArrowLeft />}
                    onClick={handleBack}
                  />
                )}
                {previewUrl && (
                  <ButtonItem
                    title="Preview Form"
                    type="button"
                    size="small"
                    variante="secondary"
                    rightIcon={<ArrowRight />}
                    onClick={() => {
                      window.open(previewUrl, "_blank");
                    }}
                  />
                )}
                {ProposalQuestion.length === currentSection + 1 ? (
                  isReviewStepActive ? (
                    <ButtonItem
                      title="Submit Form"
                      type="button"
                      disabled={loading}
                      size="small"
                      variante="secondary"
                      rightIcon={<ArrowRight />}
                      onClick={() => setShowConsentModal(true)}
                    />
                  ) : (
                    <ButtonItem
                      title="Review Form"
                      type="button"
                      disabled={loading}
                      size="small"
                      variante="secondary"
                      rightIcon={<ArrowRight />}
                      onClick={handleOpenReviewStep}
                    />
                  )
                ) : (
                  <ButtonItem
                    title="Save and Continue"
                    type="button"
                    disabled={loading}
                    size="small"
                    variante="active"
                    rightIcon={<ArrowRight />}
                    onClick={handleSubmit}
                    className="w-auto"
                  />
                )}
              </div>
            </ProposalQuestionButton>
          </div>
        </section>
      </main>
      <ContentModal
        show={showReviewValidationModal}
        handleClose={() => setShowReviewValidationModal(false)}
        title="Complete Required Sections"
        description={reviewValidationMessage}
        modalClassName={style.reviewValidationModal}
        bodyClassName={style.reviewValidationModalBody}
      >
        <div className={style.reviewValidationModalContent}>
          <div className={style.reviewValidationList}>
            {reviewValidationSections.map((section) => (
              <button
                key={`${section.index}-${section.name}`}
                type="button"
                className={style.reviewValidationSectionBtn}
                onClick={() => handlePendingSectionClick(section.index)}
              >
                {`${section.index + 1}. ${section.name} (${section.missingCount})`}
              </button>
            ))}
          </div>
          <div className={style.reviewValidationFooter}>
            <ButtonItem
              title="Go Back"
              type="button"
              variante="ghost"
              size="medium"
              onClick={() => setShowReviewValidationModal(false)}
              className="m-0"
            />
          </div>
        </div>
      </ContentModal>
      <ContentModal
        show={showExitConfirmModal}
        handleClose={() => setShowExitConfirmModal(false)}
        title="Exit Proposal Form?"
        description="Are you sure you want to exit? Your current progress will be saved and you can continue later."
        modalClassName={style.reviewValidationModal}
        bodyClassName={style.reviewValidationModalBody}
      >
        <div className={style.reviewValidationModalContent}>
          <div className={style.reviewValidationFooter}>
            <ButtonItem
              title="Cancel"
              type="button"
              variante="ghost"
              size="medium"
              onClick={() => setShowExitConfirmModal(false)}
              className="m-0"
            />
            <ButtonItem
              title="Exit"
              type="button"
              variante="secondary"
              size="medium"
              onClick={async () => {
                setShowExitConfirmModal(false);
                await handleSubmit({
                  validationAndNextPage: false,
                  exitAfterSave: true,
                });
              }}
              className="m-0"
            />
          </div>
        </div>
      </ContentModal>
      <ContentModal
        show={showCollaboratorModal}
        handleClose={() => setShowCollaboratorModal(false)}
        modalClassName={style.collabModal}
        bodyClassName={style.collabModalBody}
      >
        <div className={style.collabContent}>
          <div className={style.collabLeftPane}>
            <div className={style.collabHeroIconWrap}>
              <i className={style.collabHeroIconUser}>
                <CollaborateUserIcon />
              </i>
            </div>
            <span className={style.collabTagBtn}>
              <i className="text-black">
                <DocumentIcon />
              </i>
              <span className="font14-m text-secondary">Add Collaborators</span>
            </span>
            <h3 className="font40-b text-secondary">
              Add Collaborators to Help Fill Your Form
            </h3>
            <p className="font16-m">
              Add collaborators to help you complete this proposal form faster.
            </p>
            <p className="font16-m">
              Select from members who already have access to this business.
            </p>
          </div>
          <div className={style.collabRightPane}>
            <div className={style.collabInputWrap}>
              <SelectDropdown
                legacyFloat
                name="collaborator-user-select"
                options={availableCollaborators
                  .filter(
                    (item) =>
                      !selectedCollaborators.some(
                        (selectedItem) =>
                          Number(selectedItem.userId) === Number(item.userId),
                      ),
                  )
                  .map((item) => ({
                    name: `${item.name}${item.email ? ` (${item.email})` : ""}`,
                    value: item.userId,
                  }))}
                label="Select collaborator"
                placeholder="Search by keyword"
                value={selectedCollaboratorId}
                onChange={(value) => {
                  setSelectedCollaboratorId(value);
                  handleAddCollaborator(value);
                  if (collaboratorError) setCollaboratorError("");
                }}
              />
              <button
                type="button"
                className={style.collabInputAction}
                onClick={handleAddCollaborator}
                aria-label="Add collaborator"
              >
                Enter
              </button>
            </div>
            {collaboratorError && (
              <p className={`font12-m ${style.collabErrorText}`}>
                {collaboratorError}
              </p>
            )}
            <p
              className={`font14-m text-secondaryLight ${style.collabHintText}`}
            >
              Choose a member to assign as a collaborator
            </p>
            <div className={style.collabNoAvailableWrap}>
              {availableCollaborators.length === 0 && (
                <p className="font14-m text-secondaryLight m-0">
                  No members available. Add a member to invite them as a
                  collaborator.
                </p>
              )}
              <ButtonItem
                title="Add Member"
                type="button"
                size="small"
                variante="secondary"
                onClick={() => setShowAddPOCModal(true)}
              />
            </div>
            <p className={`font16-m ${style.collabListTitle}`}>
              Collaborators to invite
            </p>
            <ul className={style.collabList}>
              {selectedCollaborators.length > 0 ? (
                selectedCollaborators.map((collaborator) => (
                  <li key={collaborator.userId}>
                    <div>
                      {getCollaboratorAvatarUrl(collaborator) ? (
                        <span className={style.collabAvatar}>
                          <Image
                            src={getCollaboratorAvatarUrl(collaborator)}
                            width={24}
                            height={24}
                            alt={collaborator.name || "Collaborator"}
                            className={style.collabAvatarImg}
                          />
                        </span>
                      ) : (
                        <span className={style.collabAvatar}>
                          {getNameInitials(collaborator.name)}
                        </span>
                      )}
                      <span className="font14-m text-blue">
                        {collaborator.name}{" "}
                        {collaborator.email ? `(${collaborator.email})` : ""}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleRemoveCollaborator(collaborator.userId)
                      }
                      className="text-gray-light"
                      aria-label={`Remove ${collaborator.name}`}
                    >
                      <CricleCrossIcon />
                    </button>
                  </li>
                ))
              ) : (
                <li className={style.collabListEmpty}>
                  <span className="font14-m text-secondaryLight">
                    No collaborators added yet
                  </span>
                </li>
              )}
            </ul>
            <p className={`font16-m ${style.collabListTitle}`}>
              Existing Collaborators
            </p>
            <ul className={style.collabList}>
              {savedCollaborators.length > 0 ? (
                savedCollaborators.map((item) => (
                  <li key={item.id}>
                    <div>
                      {getCollaboratorAvatarUrl(item?.collaborator) ? (
                        <span className={style.collabAvatar}>
                          <Image
                            src={getCollaboratorAvatarUrl(item?.collaborator)}
                            width={24}
                            height={24}
                            alt={item?.collaborator?.name || "Collaborator"}
                            className={style.collabAvatarImg}
                          />
                        </span>
                      ) : (
                        <span className={style.collabAvatar}>
                          {getNameInitials(item?.collaborator?.name)}
                        </span>
                      )}
                      <span className="font14-m text-blue">
                        {item?.collaborator?.name || "-"}{" "}
                        {item?.collaborator?.email
                          ? `(${item.collaborator.email})`
                          : ""}
                      </span>
                    </div>
                    <span
                      className={`font12-m text-capitalize ${style.collabStatusBadge} ${getCollaboratorStatusClassName(item?.status)}`}
                    >
                      {item?.status || "-"}
                    </span>
                  </li>
                ))
              ) : (
                <li className={style.collabListEmpty}>
                  <span className="font14-m text-secondaryLight">
                    No collaborators saved yet.
                  </span>
                </li>
              )}
            </ul>
          </div>
        </div>
        <div className={`justify-content-end ${modalStyles.modalFooter}`}>
          <ButtonItem
            title="Confirm"
            variante="secondary"
            size="medium"
            rightIcon={<ArrowRight />}
            onClick={handleConfirmCollaborators}
            className="m-0"
          />
        </div>
      </ContentModal>
      <ContentModal
        show={showConsentModal}
        handleClose={() => setShowConsentModal(false)}
        title="Authorize your Proposal Form"
        description="Your signed quote is uploaded. Next step: Upload your signed Mandate Letter to get your policy copy."
        modalClassName={style.proposalConsentModal}
        bodyClassName={style.proposalConsentBody}
      >
        <div className={style.proposalConsentContent}>
          <div className={style.proposalConsentImageWrap}>
            <div className={style.proposalConsentShieldIcon}>
              <i>
                <Image
                  src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/shieldPrimaryIcon.svg`}
                  width={80}
                  height={80}
                  alt="Shield Icon"
                />
              </i>
            </div>
          </div>
          <Form.Check
            id="proposal-form-consent-checkbox"
            label="I have reviewed the Proposal Form, and every answer and all information we have reviewed is accurate"
            name="proposalFormConsent"
            type="checkbox"
            checked={consentCheck}
            onChange={() => setConsentCheck(!consentCheck)}
            className={style.proposalConsentCheckbox}
          />
          <div className={style.proposalConsentFooter}>
            <ButtonItem
              title="Submit Proposal Form"
              type="button"
              variante="secondary"
              size="medium"
              disabled={!consentCheck || loading}
              onClick={() => handleSubmit({ validationAndNextPage: true })}
              className="w-100"
            />
          </div>
        </div>
      </ContentModal>
      <ProposalAuthorizationModal
        show={showAuthorizationFlowModal}
        handleClose={() => setShowAuthorizationFlowModal(false)}
        policyId={policyId}
        companyId={companyIdentifier}
        proposalPdfUrl={authorizationProposalPdfUrl}
      />
      <InsurerLoaderPopup show={showPrefillLoader} steps={prefillLoaderSteps} />
      <AddPOCModal
        show={showAddPOCModal}
        defaultCompanyId={companyId}
        hideBusinessInput={true}
        handleClose={() => {
          setShowAddPOCModal(false);
          fetchCollaborators();
        }}
      />
      <SupportContactModal
        show={showSupportContactModal}
        handleClose={() => setShowSupportContactModal(false)}
      />
      <LoginModal />
    </>
  );
}

const HelpIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g clip-path="url(#clip0_4476_94073)">
      <g clip-path="url(#clip1_4476_94073)">
        <path
          d="M10 0.625C8.1458 0.625 6.33324 1.17483 4.79153 2.20497C3.24982 3.23511 2.04821 4.69929 1.33863 6.41234C0.629062 8.1254 0.443406 10.0104 0.805142 11.829C1.16688 13.6475 2.05976 15.318 3.37088 16.6291C4.682 17.9402 6.35246 18.8331 8.17103 19.1949C9.9896 19.5566 11.8746 19.3709 13.5877 18.6614C15.3007 17.9518 16.7649 16.7502 17.795 15.2085C18.8252 13.6668 19.375 11.8542 19.375 10C19.3723 7.51442 18.3837 5.13141 16.6262 3.37384C14.8686 1.61627 12.4856 0.627688 10 0.625ZM10 17.8125C8.45484 17.8125 6.94437 17.3543 5.65961 16.4959C4.37485 15.6374 3.37351 14.4173 2.7822 12.9897C2.19089 11.5622 2.03617 9.99133 2.33762 8.47586C2.63907 6.96038 3.38313 5.56833 4.47573 4.47573C5.56833 3.38313 6.96038 2.63906 8.47586 2.33762C9.99134 2.03617 11.5622 2.19088 12.9897 2.78219C14.4173 3.3735 15.6374 4.37485 16.4959 5.65961C17.3543 6.94437 17.8125 8.45483 17.8125 10C17.8102 12.0713 16.9864 14.0571 15.5218 15.5218C14.0571 16.9864 12.0713 17.8102 10 17.8125Z"
          fill="currentColor"
        />
        <path
          d="M10.5602 4.58186C10.1096 4.49978 9.64657 4.51771 9.20375 4.6344C8.76092 4.75108 8.34915 4.96366 7.99757 5.2571C7.646 5.55054 7.36321 5.91766 7.16923 6.33249C6.97524 6.74731 6.8748 7.1997 6.875 7.65765C6.875 7.86485 6.95731 8.06356 7.10382 8.21007C7.25034 8.35659 7.44905 8.4389 7.65625 8.4389C7.86345 8.4389 8.06216 8.35659 8.20868 8.21007C8.35519 8.06356 8.4375 7.86485 8.4375 7.65765C8.4373 7.42778 8.48783 7.20071 8.58546 6.99261C8.6831 6.78452 8.82545 6.60053 9.00236 6.45376C9.17927 6.307 9.38638 6.20107 9.60893 6.14354C9.83147 6.08601 10.064 6.07829 10.2898 6.12093C10.5985 6.18084 10.8822 6.33138 11.1049 6.55334C11.3275 6.7753 11.479 7.05858 11.5398 7.36702C11.6013 7.69077 11.5589 8.02567 11.4186 8.32385C11.2782 8.62202 11.0472 8.86819 10.7586 9.02718C10.2806 9.3041 9.88562 9.70414 9.61479 10.1856C9.34396 10.6671 9.2072 11.2124 9.21875 11.7647V12.3451C9.21875 12.5523 9.30106 12.7511 9.44757 12.8976C9.59409 13.0441 9.7928 13.1264 10 13.1264C10.2072 13.1264 10.4059 13.0441 10.5524 12.8976C10.6989 12.7511 10.7813 12.5523 10.7813 12.3451V11.7647C10.7714 11.4928 10.8334 11.2232 10.961 10.9829C11.0885 10.7426 11.2771 10.5401 11.5078 10.3959C12.0738 10.085 12.5297 9.60644 12.8126 9.02593C13.0955 8.44542 13.1916 7.79152 13.0877 7.15415C12.9838 6.51678 12.685 5.92725 12.2324 5.46663C11.7798 5.006 11.1956 4.69691 10.5602 4.58186Z"
          fill="currentColor"
        />
        <path
          d="M10.7812 14.6875C10.7812 14.256 10.4315 13.9062 10 13.9062C9.56853 13.9062 9.21875 14.256 9.21875 14.6875C9.21875 15.119 9.56853 15.4688 10 15.4688C10.4315 15.4688 10.7812 15.119 10.7812 14.6875Z"
          fill="currentColor"
        />
      </g>
    </g>
    <defs>
      <clipPath id="clip0_4476_94073">
        <rect width="20" height="20" fill="white" />
      </clipPath>
      <clipPath id="clip1_4476_94073">
        <rect
          width="18.75"
          height="18.75"
          fill="white"
          transform="translate(0.625 0.625)"
        />
      </clipPath>
    </defs>
  </svg>
);

const DocumentIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g clip-path="url(#clip0_4476_96803)">
      <path
        d="M10 9.00001C10 9.13262 9.94732 9.2598 9.85355 9.35356C9.75978 9.44733 9.63261 9.50001 9.5 9.50001H5.5C5.36739 9.50001 5.24021 9.44733 5.14645 9.35356C5.05268 9.2598 5 9.13262 5 9.00001C5 8.8674 5.05268 8.74023 5.14645 8.64646C5.24021 8.55269 5.36739 8.50001 5.5 8.50001H9.5C9.63261 8.50001 9.75978 8.55269 9.85355 8.64646C9.94732 8.74023 10 8.8674 10 9.00001ZM8 10.5H5.5C5.36739 10.5 5.24021 10.5527 5.14645 10.6465C5.05268 10.7402 5 10.8674 5 11C5 11.1326 5.05268 11.2598 5.14645 11.3536C5.24021 11.4473 5.36739 11.5 5.5 11.5H8C8.13261 11.5 8.25978 11.4473 8.35355 11.3536C8.44732 11.2598 8.5 11.1326 8.5 11C8.5 10.8674 8.44732 10.7402 8.35355 10.6465C8.25978 10.5527 8.13261 10.5 8 10.5ZM12.5 7.24251V11.5C12.4992 12.1628 12.2356 12.7982 11.7669 13.2669C11.2982 13.7356 10.6628 13.9992 10 14H5C4.3372 13.9992 3.70178 13.7356 3.23311 13.2669C2.76444 12.7982 2.50079 12.1628 2.5 11.5V4.50001C2.50079 3.83721 2.76444 3.20179 3.23311 2.73312C3.70178 2.26445 4.3372 2.00081 5 2.00001H7.2575C7.71731 1.99883 8.17279 2.08881 8.59761 2.26474C9.02243 2.44068 9.40816 2.69908 9.7325 3.02501L11.4745 4.76801C11.8006 5.09213 12.0592 5.47774 12.2352 5.9025C12.4112 6.32726 12.5012 6.78272 12.5 7.24251ZM9.0255 3.73201C8.86814 3.57959 8.69147 3.44847 8.5 3.34201V5.50001C8.5 5.63262 8.55268 5.7598 8.64645 5.85356C8.74021 5.94733 8.86739 6.00001 9 6.00001H11.158C11.0515 5.80861 10.9202 5.63208 10.7675 5.47501L9.0255 3.73201ZM11.5 7.24251C11.5 7.16001 11.484 7.08101 11.4765 7.00001H9C8.60217 7.00001 8.22064 6.84198 7.93934 6.56067C7.65803 6.27937 7.5 5.89784 7.5 5.50001V3.02351C7.419 3.01601 7.3395 3.00001 7.2575 3.00001H5C4.60217 3.00001 4.22064 3.15805 3.93934 3.43935C3.65804 3.72066 3.5 4.10219 3.5 4.50001V11.5C3.5 11.8978 3.65804 12.2794 3.93934 12.5607C4.22064 12.842 4.60217 13 5 13H10C10.3978 13 10.7794 12.842 11.0607 12.5607C11.342 12.2794 11.5 11.8978 11.5 11.5V7.24251Z"
        fill="currentColor"
      />
    </g>
    <defs>
      <clipPath id="clip0_4476_96803">
        <rect
          width="12"
          height="12"
          fill="white"
          transform="translate(1.5 2)"
        />
      </clipPath>
    </defs>
  </svg>
);

const CollaborateUserIcon = () => (
  <svg
    width="48"
    height="48"
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M44.5139 22.4993H41.5144V19.4997C41.5144 18.6714 40.8429 18 40.0146 18C39.1863 18 38.5149 18.6714 38.5149 19.4997V22.4993H35.5154C34.6871 22.4993 34.0156 23.1707 34.0156 23.999C34.0156 24.8273 34.6871 25.4988 35.5154 25.4988H38.5149V28.4983C38.5149 29.3266 39.1863 29.998 40.0146 29.998C40.8429 29.998 41.5144 29.3266 41.5144 28.4983V25.4988H44.5139C45.3422 25.4988 46.0137 24.8273 46.0137 23.999C46.0137 23.1707 45.3422 22.4993 44.5139 22.4993Z"
      fill="currentColor"
    />
    <path
      d="M23.4986 23.9971C28.4683 23.9971 32.4971 19.9683 32.4971 14.9986C32.4971 10.0288 28.4683 6 23.4986 6C18.5288 6 14.5 10.0288 14.5 14.9986C14.5 19.9683 18.5288 23.9971 23.4986 23.9971Z"
      fill="currentColor"
    />
    <path
      d="M23.4978 27C16.0466 27.0083 10.0083 33.0466 10 40.4978C10 41.3261 10.6714 41.9976 11.4997 41.9976H35.4959C36.3242 41.9976 36.9956 41.3261 36.9956 40.4978C36.9874 33.0466 30.9491 27.0082 23.4978 27Z"
      fill="currentColor"
    />
  </svg>
);
const CricleCrossIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M5.84472 5.07329C5.63171 4.86028 5.28635 4.86028 5.07333 5.07329C4.86032 5.2863 4.86032 5.63167 5.07333 5.84468L7.22855 7.99989L5.07333 10.1551C4.86032 10.3681 4.86032 10.7135 5.07333 10.9265C5.28635 11.1395 5.63171 11.1395 5.84472 10.9265L7.99994 8.77128L10.1552 10.9265C10.3682 11.1395 10.7135 11.1395 10.9265 10.9265C11.1396 10.7135 11.1396 10.3681 10.9265 10.1551L8.77133 7.99989L10.9265 5.84468C11.1396 5.63167 11.1396 5.2863 10.9265 5.07329C10.7135 4.86028 10.3682 4.86028 10.1552 5.07329L7.99994 7.2285L5.84472 5.07329Z"
      fill="currentColor"
    />
    <path
      fill-rule="evenodd"
      clip-rule="evenodd"
      d="M8 0C3.58172 0 0 3.58172 0 8C0 12.4183 3.58172 16 8 16C12.4183 16 16 12.4183 16 8C16 3.58172 12.4183 0 8 0ZM1.09091 8C1.09091 4.18421 4.18421 1.09091 8 1.09091C11.8158 1.09091 14.9091 4.18421 14.9091 8C14.9091 11.8158 11.8158 14.9091 8 14.9091C4.18421 14.9091 1.09091 11.8158 1.09091 8Z"
      fill="currentColor"
    />
  </svg>
);
