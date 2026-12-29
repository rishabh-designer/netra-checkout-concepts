import React, { useContext, useEffect, useMemo, useState } from "react";
import { Form } from "react-bootstrap";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import Image from "next/image";

import {
  createPolicyClaimForm,
  downloadFile,
  getPolicyClaimFieldQueriesByClaimId,
  getPolicyClaimQuestionList,
  savePolicyClaimAnswers,
  submitPolicyClaimForm,
  uploadPolicyClaimFile,
} from "@/services/dashboardService";
import { getStatus } from "@/utils";

import StateContext from "@/StateContext";

import ContentModal from "@/component/new-components/ContentModal";
import NoItemFormCard from "@/component/BIDashboard/DashboardElements/NoItemCard";
import ButtonItem from "@/component/v3/Button";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import DateInput from "@/component/v4/FormElements/DateInput";
import BooleanRadio from "@/component/v4/FormElements/BooleanRadio";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import ChipRadio from "@/component/v4/FormElements/ChipRadio";
import ImageUpload from "@/component/v4/FormElements/ImageUpload";

import ArrowRight from "@/component/v3/Icons/ArrowRight";
import CheckBorderIcon from "@/component/v4/Icons/CheckBorderIcon";
import CheckIcon from "@/component/v4/Icons/CheckIcon";

import modalStyles from "@/component/new-components/ContentModal/style.module.css";
import style from "./style.module.css";
import { buildReInfoClaimState } from "./reinfoModel";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

const getQuestionType = (question) =>
  String(question?.question_type || question?.questionType || "")
    .toLowerCase()
    .replace("chip-radio-with-dropdown", "chip-radio");

const isRequiredQuestion = (question) =>
  !(question?.is_optional || question?.isOptional);

const getQuestionLabel = (question) =>
  question?.reinfo_reason
    ? `${
        question?.question_label || question?.questionLabel || "Question"
      } (${question.reinfo_reason})`
    : question?.question_label || question?.questionLabel || "Question";

const getOptionLabel = (option) =>
  option?.displayValue ||
  option?.value ||
  option?.fullName ||
  option?.name ||
  "";

const getQuestionChildren = (question, parentAnswerId = null) => {
  const children = Array.isArray(question?.children) ? question.children : [];
  if (parentAnswerId === null || parentAnswerId === undefined || parentAnswerId === "") {
    return [];
  }

  return children.filter((child) => {
    const enableWhen = getEnableWhenParentAnswerIs(child);
    return String(enableWhen) === String(parentAnswerId);
  });
};

const getEnableWhenParentAnswerIs = (question) =>
  question?.enable_when_parent_answer_is ??
  question?.enableWhenParentAnswerIs ??
  question?.enable_when_parent_answer ??
  question?.enableWhenParentAnswer ??
  null;

const getPolicyCompanyName = (policy) =>
  policy?.companyName ||
  policy?.companyDetails?.companyName ||
  policy?.companyDetails?.name ||
  "";

const getPolicyAnalyticsProperties = (policy = {}) => ({
  "Product Name":
    policy?.product_data?.product?.name ||
    policy?.product_data?.name ||
    policy?.policyName ||
    "",
  "Insurer Name":
    policy?.insurer_data?.name ||
    policy?.insurerName ||
    policy?.insurer_name ||
    "",
});

const getSubmittedClaimId = (submittedForm, fallbackId = "") =>
  submittedForm?.claimNumber ||
  submittedForm?.claim_number ||
  submittedForm?.id ||
  fallbackId ||
  "";

export default function FileNewClaimModal({
  show,
  handleClose,
  backButtonClick,
  title = "Tell Us What Happened",
  userPolicyList = [],
  initialPolicyId = null,
  hasPermission = true,
  initialDraftClaim = null,
  flowType = "default",
  submitAction = "Submit",
  onSuccess,
}) {
  const { currentClient, currentClientId } = useContext(StateContext);

  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [sections, setSections] = useState([]);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [claimMeta, setClaimMeta] = useState({ claim_form_uuid: "", id: null });
  const [policyStepCountByProduct, setPolicyStepCountByProduct] = useState({});

  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [uploadingByQuestion, setUploadingByQuestion] = useState({});

  const [isLoading, setIsLoading] = useState(false);
  const [isDraftHydrating, setIsDraftHydrating] = useState(
    Boolean(initialDraftClaim?.id),
  );
  const isReInfoFlow = flowType === "reinfo";
  const modalTitle = isReInfoFlow ? "Provide Requested Information" : title;

  const selectedProductId = selectedPolicy?.product_data?.id;
  const previewSectionCount =
    selectedProductId && !sections.length
      ? policyStepCountByProduct[selectedProductId] || 0
      : 0;
  const effectiveSectionCount = sections.length || previewSectionCount;
  const currentStep = sections.length
    ? currentSectionIndex + (isReInfoFlow ? 1 : 2)
    : 1;
  const totalSteps = effectiveSectionCount + (isReInfoFlow ? 0 : 1);

  const availablePolicies = useMemo(
    () => userPolicyList?.filter((item) => getStatus(item) !== "expired") || [],
    [userPolicyList],
  );
  const hasMoreThanSixPolicies = availablePolicies.length > 6;

  const currentSection = sections[currentSectionIndex];
  const isPolicyStep = !isReInfoFlow && currentStep === 1;
  const isLastQuestionStep =
    !isPolicyStep && currentSectionIndex === sections.length - 1;
  const canGoBack = !isPolicyStep && !isReInfoFlow;

  const resetState = () => {
    setSelectedPolicy(null);
    setSections([]);
    setCurrentSectionIndex(0);
    setClaimMeta({ claim_form_uuid: "", id: null });
    setPolicyStepCountByProduct({});
    setAnswers({});
    setErrors({});
    setUploadingByQuestion({});
    setIsLoading(false);
    setIsDraftHydrating(false);
  };

  useEffect(() => {
    if (!show) resetState();
  }, [show]);

  useEffect(() => {
    if (show) {
      setIsDraftHydrating(Boolean(initialDraftClaim?.id));
    }
  }, [show, initialDraftClaim?.id]);

  useEffect(() => {
    if (!show || initialDraftClaim?.id || !initialPolicyId) return;

    const preselectedPolicy = availablePolicies.find(
      (policy) => String(policy?.id) === String(initialPolicyId),
    );

    if (!preselectedPolicy) return;

    setSelectedPolicy(preselectedPolicy);
    setErrors((prev) => ({ ...prev, policy: false }));
    preloadSectionCountForPolicy(preselectedPolicy);
  }, [availablePolicies, initialDraftClaim?.id, initialPolicyId, show]);

  const hasAnswerValue = (question, answer) => {
    if (!answer) return false;
    const questionType = getQuestionType(question);

    if (questionType === "file") return Boolean(answer.file_url);
    if (
      questionType === "drop-down" ||
      questionType === "boolean" ||
      questionType === "chip-radio"
    ) {
      return answer.answer_id === 0 || Boolean(answer.answer_id);
    }
    return Boolean(String(answer.answer_value || "").trim());
  };

  const getSectionRootQuestions = (sectionQuestions = []) => {
    const childQuestionIds = new Set();

    const collectChildIds = (question) => {
      const nestedChildren = Array.isArray(question?.children) ? question.children : [];
      nestedChildren.forEach((child) => {
        if (child?.id) childQuestionIds.add(child.id);
        collectChildIds(child);
      });
    };

    sectionQuestions.forEach(collectChildIds);
    const rootQuestions = sectionQuestions.filter(
      (question) => question?.id && !childQuestionIds.has(question.id),
    );

    return rootQuestions.length ? rootQuestions : sectionQuestions;
  };

  const getVisibleSectionQuestions = (sectionQuestions = []) => {
    const visibleQuestions = [];
    const renderedIds = new Set();
    const rootQuestions = getSectionRootQuestions(sectionQuestions);

    const traverse = (question, parentAnswerId = null, isChild = false) => {
      if (!question?.id || renderedIds.has(question.id)) return;
      if (isChild) {
        const enableWhen = getEnableWhenParentAnswerIs(question);
        if (
          parentAnswerId === null ||
          parentAnswerId === undefined ||
          parentAnswerId === "" ||
          String(enableWhen ?? "") !== String(parentAnswerId)
        ) {
          return;
        }
      }

      renderedIds.add(question.id);
      visibleQuestions.push(question);

      const answerId = answers[question.id]?.answer_id;
      getQuestionChildren(question, answerId).forEach((child) =>
        traverse(child, answerId, true),
      );
    };

    rootQuestions.forEach((question) => traverse(question));
    return visibleQuestions;
  };

  const getDraftQuestionId = (answerItem) =>
    answerItem?.policy_claim_question_id ??
    answerItem?.policyClaimQuestionId ??
    answerItem?.question_id ??
    answerItem?.questionId ??
    answerItem?.policy_claim_question?.id ??
    answerItem?.question?.id ??
    null;

  const getAnswerValueFromDraft = (answerItem) => {
    if (answerItem?.answer_value) return answerItem.answer_value;
    if (!answerItem?.file_url) return "";
    const filePart = String(answerItem.file_url).split("/").pop();
    return filePart || "";
  };

  const getResumeSectionIndex = (mappedSections, mappedAnswers) => {
    for (let index = 0; index < mappedSections.length; index += 1) {
      const section = mappedSections[index];
      const hasMissingRequiredQuestion = (section?.questions || []).some(
        (question) =>
          isRequiredQuestion(question) &&
          !hasAnswerValue(question, mappedAnswers[question.id]),
      );

      if (hasMissingRequiredQuestion) return index;
    }

    return Math.max(mappedSections.length - 1, 0);
  };

  const getUserId = () => {
    if (currentClientId) return currentClientId;
    if (currentClient?.id) return currentClient.id;

    const sessionClient = sessionStorage.getItem("currentClient");
    if (sessionClient) {
      try {
        return JSON.parse(sessionClient)?.id;
      } catch (error) {
        return null;
      }
    }

    return null;
  };

  const mapSectionQuestions = (questions = []) => {
    const enabledQuestions = questions.filter(
      (item) => item?.enabled !== false,
    );

    const grouped = enabledQuestions.reduce((acc, question) => {
      const sectionId = Number(question?.section || 1);
      if (!acc[sectionId]) {
        acc[sectionId] = {
          id: sectionId,
          title: question?.section_title || `Section ${sectionId}`,
          questions: [],
        };
      }
      acc[sectionId].questions.push(question);
      return acc;
    }, {});

    return Object.values(grouped)
      .sort((a, b) => a.id - b.id)
      .map((section) => ({
        ...section,
        questions: [...section.questions].sort(
          (a, b) => Number(a?.sequence || 0) - Number(b?.sequence || 0),
        ),
      }));
  };

  const preloadSectionCountForPolicy = async (policy) => {
    const productId = policy?.product_data?.id;
    if (!productId || policyStepCountByProduct[productId] !== undefined) return;

    try {
      const questionRes = await getPolicyClaimQuestionList({ productId });
      const mappedSections = mapSectionQuestions(questionRes || []);
      setPolicyStepCountByProduct((prev) => ({
        ...prev,
        [productId]: mappedSections.length,
      }));
    } catch (error) {
      console.error(error);
    }
  };

  const initializeClaimForm = async () => {
    if (claimMeta?.claim_form_uuid && claimMeta?.id) {
      return claimMeta;
    }

    if (!selectedPolicy?.id || !selectedPolicy?.product_data?.id) {
      throw new Error("Selected policy is missing");
    }

    const userId = getUserId();
    if (!userId) {
      throw new Error("Unable to identify user");
    }

    const formRes = await createPolicyClaimForm({
      policy_id: selectedPolicy.id,
      product: selectedPolicy.product_data.id,
      user_id: userId,
    });

    if (!formRes?.claim_form_uuid) {
      throw new Error("Claim form UUID missing from response");
    }

    const nextClaimMeta = {
      claim_form_uuid: formRes.claim_form_uuid,
      id: formRes.id,
    };

    setClaimMeta(nextClaimMeta);
    return nextClaimMeta;
  };

  const submitClaimWithoutQuestions = async (claimFormUuid) => {
    if (!claimFormUuid) {
      throw new Error("Claim form UUID missing from response");
    }

    trackDashboardCta(MIXPANEL_EVENTS.CLAIM_FORM_SUBMITTED, {
      user_id: getUserId(),
      policy_id: selectedPolicy?.id,
      ...getPolicyAnalyticsProperties(selectedPolicy),
    });
    const submittedForm = await submitPolicyClaimForm({
      claimFormUuid,
      action: submitAction,
    });
    const claimId = getSubmittedClaimId(submittedForm, claimFormUuid);
    trackDashboardCta(MIXPANEL_EVENTS.CLAIM_SUBMISSION_SUCCESS, {
      claim_id: claimId,
      user_id: getUserId(),
      policy_id: selectedPolicy?.id,
      ...getPolicyAnalyticsProperties(selectedPolicy),
    });
    onSuccess?.({
      trackingId: claimId,
      id: submittedForm?.id || claimMeta?.id || null,
    });
  };

  useEffect(() => {
    if (!show || !initialDraftClaim?.id) return;

    const hydrateDraft = async () => {
      try {
        setIsDraftHydrating(true);
        setIsLoading(true);
        setErrors({});

        if (isReInfoFlow) {
          const claimFormUuid = initialDraftClaim?.claim_form_uuid;
          if (!claimFormUuid) {
            throw new Error("Claim form uuid missing");
          }
          const fieldQueries = await getPolicyClaimFieldQueriesByClaimId({
            claimFormUuid,
            status: "PENDING",
          });
          const normalizedReInfoState = buildReInfoClaimState(
            fieldQueries || [],
            mapSectionQuestions,
            {
              singleSection: true,
              sectionTitle: "Information Required",
            },
          );
          const mappedSections = normalizedReInfoState.sections || [];
          if (!mappedSections.length) {
            await submitClaimWithoutQuestions(claimFormUuid);
            return;
          }

          setClaimMeta({
            claim_form_uuid: claimFormUuid,
            id: initialDraftClaim?.id || null,
          });
          setSections(mappedSections);
          setAnswers(normalizedReInfoState.answers || {});
          setCurrentSectionIndex(
            getResumeSectionIndex(
              mappedSections,
              normalizedReInfoState.answers || {},
            ),
          );
          return;
        }

        const draftPolicy =
          availablePolicies.find(
            (policy) =>
              String(policy?.id) === String(initialDraftClaim?.policy?.id),
          ) ||
          (initialDraftClaim?.policy
            ? {
              ...initialDraftClaim.policy,
              product_data: {
                ...(initialDraftClaim.policy?.product_data || {}),
                ...(initialDraftClaim?.product_data || {}),
                id:
                  initialDraftClaim?.product_data?.id ??
                  initialDraftClaim?.policy?.product ??
                  null,
              },
            }
            : null);

        const productId =
          draftPolicy?.product_data?.id ??
          initialDraftClaim?.product_data?.id ??
          initialDraftClaim?.product ??
          initialDraftClaim?.policy?.product;

        if (!productId) {
          throw new Error("Product id missing in draft claim");
        }

        setSelectedPolicy(draftPolicy);

        const questionRes = await getPolicyClaimQuestionList({ productId });
        const mappedSections = mapSectionQuestions(questionRes || []);
        if (!mappedSections.length) {
          await submitClaimWithoutQuestions(
            initialDraftClaim?.claim_form_uuid || "",
          );
          return;
        }

        const flatQuestions = mappedSections.flatMap(
          (section) => section.questions || [],
        );
        const mappedAnswers = {};

        (initialDraftClaim?.answers || []).forEach((answerItem, index) => {
          const derivedQuestionId =
            getDraftQuestionId(answerItem) || flatQuestions[index]?.id;

          if (!derivedQuestionId) return;

          mappedAnswers[derivedQuestionId] = {
            answer_id: answerItem?.answer_id ?? null,
            answer_value: getAnswerValueFromDraft(answerItem),
            file_url: answerItem?.file_url ?? null,
          };
        });

        setClaimMeta({
          claim_form_uuid: initialDraftClaim?.claim_form_uuid || "",
          id: initialDraftClaim?.id || null,
        });
        if (productId) {
          setPolicyStepCountByProduct((prev) => ({
            ...prev,
            [productId]: mappedSections.length,
          }));
        }
        setSections(mappedSections);
        setAnswers(mappedAnswers);
        setCurrentSectionIndex(
          getResumeSectionIndex(mappedSections, mappedAnswers),
        );
      } catch (error) {
        console.error(error);
        toast.error("Unable to load draft claim. Please try again.");
      } finally {
        setIsLoading(false);
        setIsDraftHydrating(false);
      }
    };

    hydrateDraft();
  }, [show, initialDraftClaim?.id, availablePolicies, isReInfoFlow]);

  const handlePolicyContinue = async () => {
    if (!selectedPolicy?.id || !selectedPolicy?.product_data?.id) {
      setErrors({ policy: true });
      return;
    }

    try {
      setIsLoading(true);
      setErrors({});

      const questionRes = await getPolicyClaimQuestionList({
        productId: selectedPolicy.product_data.id,
      });

      const mappedSections = mapSectionQuestions(questionRes || []);
      if (!mappedSections.length) {
        const nextClaimMeta = await initializeClaimForm();
        await submitClaimWithoutQuestions(nextClaimMeta.claim_form_uuid);
        return;
      }

      setPolicyStepCountByProduct((prev) => ({
        ...prev,
        [selectedPolicy.product_data.id]: mappedSections.length,
      }));
      setSections(mappedSections);
      setCurrentSectionIndex(0);
    } catch (error) {
      console.error(error);
      toast.error("Unable to start claim flow. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const setQuestionError = (questionId, value) => {
    setErrors((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleAnswerChange = (question, payload) => {
    const questionId = question?.id;
    if (!questionId) return;

    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        answer_id: null,
        answer_value: "",
        file_url: null,
        ...prev[questionId],
        ...payload,
      },
    }));
    setQuestionError(questionId, false);
  };

  const handleClaimFileUpload = async (questionId, file) => {
    try {
      setUploadingByQuestion((prev) => ({ ...prev, [questionId]: true }));
      const nextClaimMeta = await initializeClaimForm();

      const formData = new FormData();
      formData.append("file", file);
      formData.append("claim_form_uuid", nextClaimMeta.claim_form_uuid);
      formData.append("id", nextClaimMeta.id);

      const uploadRes = await uploadPolicyClaimFile(formData);
      const uploadedUrl = uploadRes?.fileUrl || uploadRes?.imageUrl;
      if (!uploadedUrl) {
        throw new Error("fileUrl/imageUrl missing in upload response");
      }

      return {
        imageUrl: uploadedUrl,
        fileName: file.name,
      };
    } catch (error) {
      console.error(error);
      toast.error("File upload failed. Please try again.");
      return null;
    } finally {
      setUploadingByQuestion((prev) => ({ ...prev, [questionId]: false }));
    }
  };

  const handleOpenExistingFile = async (fileUrl) => {
    const normalizedUrl = String(fileUrl || "").trim();
    if (!normalizedUrl) {
      toast.error("File URL not found.");
      return;
    }

    try {
      const response = await downloadFile(normalizedUrl);
      window.open(
        response?.imageUrl || normalizedUrl,
        "_blank",
        "noopener,noreferrer",
      );
    } catch (error) {
      console.error(error);
      toast.error("Unable to open file. Please try again.");
    }
  };

  const validateCurrentSection = () => {
    if (!currentSection?.questions?.length) return true;

    const nextErrors = {};
    const visibleQuestions = getVisibleSectionQuestions(currentSection.questions || []);

    visibleQuestions.forEach((question) => {
      if (!isRequiredQuestion(question)) return;

      const questionId = question?.id;
      const answer = answers[questionId] || {};
      const questionType = getQuestionType(question);

      if (questionType === "file") {
        if (!answer.file_url) nextErrors[questionId] = "This field is required";
        return;
      }

      if (
        questionType === "drop-down" ||
        questionType === "boolean" ||
        questionType === "chip-radio"
      ) {
        if (!answer.answer_id && answer.answer_id !== 0)
          nextErrors[questionId] = "This field is required";
        return;
      }

      if (!String(answer.answer_value || "").trim())
        nextErrors[questionId] = "This field is required";
    });

    setErrors((prev) => ({ ...prev, ...nextErrors }));
    return Object.keys(nextErrors).length === 0;
  };

  const getCurrentSectionAnswerPayload = () => {
    if (!currentSection?.questions?.length) return [];

    const visibleQuestions = getVisibleSectionQuestions(currentSection.questions || []);

    return visibleQuestions
      .map((question) => {
        const answer = answers[question.id];
        if (!answer) return null;

        const hasAnyValue =
          answer.file_url ||
          String(answer.answer_value || "").trim() ||
          answer.answer_id ||
          answer.answer_id === 0;

        if (!hasAnyValue) return null;

        return {
          policy_claim_question_id: question.id,
          answer_id: answer.answer_id ?? null,
          answer_value: answer.answer_value ?? null,
          file_url: answer.file_url ?? null,
        };
      })
      .filter(Boolean);
  };

  const handleQuestionStepContinue = async () => {
    if (!validateCurrentSection()) return;

    const payloadAnswers = getCurrentSectionAnswerPayload();

    try {
      setIsLoading(true);
      const nextClaimMeta = await initializeClaimForm();
      await savePolicyClaimAnswers({
        claim_form_uuid: nextClaimMeta.claim_form_uuid,
        answers: payloadAnswers,
      });

      if (isLastQuestionStep) {
        trackDashboardCta(MIXPANEL_EVENTS.CLAIM_FORM_SUBMITTED, {
          user_id: getUserId(),
          policy_id: selectedPolicy?.id,
          ...getPolicyAnalyticsProperties(selectedPolicy),
        });
        const submittedForm = await submitPolicyClaimForm({
          claimFormUuid: nextClaimMeta.claim_form_uuid,
          action: submitAction,
        });
        const claimId = getSubmittedClaimId(
          submittedForm,
          nextClaimMeta.claim_form_uuid,
        );
        trackDashboardCta(MIXPANEL_EVENTS.CLAIM_SUBMISSION_SUCCESS, {
          claim_id: claimId,
          user_id: getUserId(),
          policy_id: selectedPolicy?.id,
          ...getPolicyAnalyticsProperties(selectedPolicy),
        });
        onSuccess?.({
          trackingId: claimId,
          id: submittedForm?.id || nextClaimMeta.id || null,
        });
        return;
      }

      setCurrentSectionIndex((prev) => prev + 1);
      setErrors({});
    } catch (error) {
      console.error(error);
      toast.error("Unable to save answers. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinue = async () => {
    if (isPolicyStep) {
      await handlePolicyContinue();
      return;
    }

    await handleQuestionStepContinue();
  };

  const handleStepBack = () => {
    if (canGoBack) {
      if (currentSectionIndex === 0) {
        if (isReInfoFlow) {
          handleClose?.();
          return;
        }
        setSections([]);
        setCurrentSectionIndex(0);
        setErrors({});
        return;
      }

      setCurrentSectionIndex((prev) => Math.max(prev - 1, 0));
      setErrors({});
      return;
    }

    if (typeof backButtonClick === "function") {
      backButtonClick();
      return;
    }

    handleClose?.();
  };

  const renderQuestion = (question) => {
    const questionType = getQuestionType(question);
    const questionId = question?.id;
    const answer = answers[questionId] || {};
    const questionError = errors[questionId];
    const mappedOptions = (question.options || []).map((option) => ({
      ...option,
      value: option.id,
      name: getOptionLabel(option),
    }));

    if (questionType === "drop-down") {
      return (
        <SelectDropdown
          id={questionId}
          key={`claim-question-${questionId}`}
          label={getQuestionLabel(question)}
          options={mappedOptions}
          value={answer.answer_id ?? null}
          name={questionId}
          placeholder="Search by keyword"
          onChange={(selectedValue, selectedOption) => {
            handleAnswerChange(question, {
              answer_id: selectedOption?.id ?? null,
              answer_value: selectedOption ? selectedOption.name : "",
              file_url: null,
            });
          }}
          search
          required={isRequiredQuestion(question)}
          error={questionError}
          customClass="mb-4"
          disabled={!hasPermission || isLoading}
        />
      );
    }

    if (questionType === "boolean") {
      return (
        <BooleanRadio
          label={getQuestionLabel(question)}
          name={questionId}
          options={mappedOptions}
          selectedValue={answer.answer_id ?? null}
          required={isRequiredQuestion(question)}
          optionField="name"
          onChange={(option) => {
            handleAnswerChange(question, {
              answer_id: option.id,
              answer_value: option.name,
              file_url: null,
            });
          }}
          error={questionError}
        />
      );
    }

    if (questionType === "chip-radio") {
      return (
        <ChipRadio
          label={getQuestionLabel(question)}
          name={questionId}
          options={mappedOptions}
          selectedValue={answer.answer_id ?? null}
          required={isRequiredQuestion(question)}
          optionField="name"
          onChange={(option) => {
            handleAnswerChange(question, {
              answer_id: option.id,
              answer_value: option.name,
              file_url: null,
            });
          }}
          error={questionError}
        />
      );
    }

    if (questionType === "file") {
      return (
        <div className="mb-4">
          <p className="font16-b mt-3 mb-0">
            {getQuestionLabel(question)}
            {isRequiredQuestion(question) ? (
              <span className="text-red"> *</span>
            ) : null}
          </p>
          <hr className="mt-1 mb-2" />
          <ImageUpload
            fileName={answer?.answer_value || ""}
            fileKey={`claim-file-${questionId}`}
            label="Document"
            onUpload={async (files) => {
              if (!hasPermission || isLoading || uploadingByQuestion[questionId]) {
                return;
              }

              const file = files?.[0];
              if (!file) return;

              const uploadRes = await handleClaimFileUpload(questionId, file);
              if (!uploadRes) return;

              handleAnswerChange(question, {
                answer_id: null,
                answer_value: uploadRes?.fileName || "",
                file_url: uploadRes?.imageUrl || null,
              });
            }}
            onRemove={() => {
              if (!hasPermission || isLoading || uploadingByQuestion[questionId]) {
                return;
              }
              handleAnswerChange(question, {
                answer_id: null,
                answer_value: "",
                file_url: null,
              });
            }}
          />
          {answer?.file_url ? (
            <button
              type="button"
              className="btn btn-link p-0 mt-2"
              onClick={() => handleOpenExistingFile(answer.file_url)}
            >
              View current file
            </button>
          ) : null}
          {questionError ? (
            <span className="small text-danger d-inline-block mt-1">
              * {questionError}
            </span>
          ) : null}
        </div>
      );
    }

    if (questionType === "text-area") {
      return (
        <FloatInput
          key={`claim-question-${questionId}`}
          id={questionId}
          name={questionId}
          label={getQuestionLabel(question)}
          type="text"
          as="textarea"
          placeholder="&nbsp;"
          required={isRequiredQuestion(question)}
          value={answer.answer_value || ""}
          onChange={(event) =>
            handleAnswerChange(question, {
              answer_id: null,
              answer_value: event.target.value,
              file_url: null,
            })
          }
          errors={questionError}
          disabled={!hasPermission || isLoading}
        />
      );
    }

    if (questionType === "date") {
      return (
        <DateInput
          key={`claim-question-${questionId}`}
          label={getQuestionLabel(question)}
          required={isRequiredQuestion(question)}
          value={answer.answer_value || ""}
          onChange={(val) =>
            handleAnswerChange(question, {
              answer_id: null,
              answer_value: val ? val.format("YYYY-MM-DD") : "",
              file_url: null,
            })
          }
          errors={questionError}
          disabled={!hasPermission || isLoading}
        />
      );
    }

    if (questionType === "number-currency") {
      return (
        <FloatInput
          key={`claim-question-${questionId}`}
          id={questionId}
          name={questionId}
          label={getQuestionLabel(question)}
          type="number"
          placeholder="&nbsp;"
          required={isRequiredQuestion(question)}
          prefix="₹"
          value={answer.answer_value || ""}
          onChange={(event) =>
            handleAnswerChange(question, {
              answer_id: null,
              answer_value: event.target.value,
              file_url: null,
            })
          }
          errors={questionError}
          disabled={!hasPermission || isLoading}
          showNumberInWords
        />
      );
    }

    return (
      <FloatInput
        key={`claim-question-${questionId}`}
        id={questionId}
        name={questionId}
        label={getQuestionLabel(question)}
        type="text"
        placeholder="&nbsp;"
        required={isRequiredQuestion(question)}
        value={answer.answer_value || ""}
        onChange={(event) =>
          handleAnswerChange(question, {
            answer_id: null,
            answer_value: event.target.value,
            file_url: null,
          })
        }
        errors={questionError}
        disabled={!hasPermission || isLoading}
      />
    );
  };

  const renderSectionQuestions = () => {
    const sectionQuestions = currentSection?.questions || [];
    if (!sectionQuestions.length) {
      return (
        <FloatInput
          label="No question configured for this section"
          type="text"
          value=""
          disabled
          isValidateIcon={false}
          customClass="mb-0"
        />
      );
    }

    const rootQuestions = getSectionRootQuestions(sectionQuestions);
    const renderQuestionTree = (question, parentAnswerId = null, isChild = false) => {
      if (isChild) {
        const enableWhen = getEnableWhenParentAnswerIs(question);
        if (
          parentAnswerId === null ||
          parentAnswerId === undefined ||
          parentAnswerId === "" ||
          String(enableWhen ?? "") !== String(parentAnswerId)
        ) {
          return null;
        }
      }

      const currentAnswerId = answers[question?.id]?.answer_id;
      return (
        <React.Fragment key={`claim-question-${question.id}`}>
          <div className="claim-question-row">{renderQuestion(question)}</div>
          {getQuestionChildren(question, currentAnswerId).map((child) =>
            renderQuestionTree(child, currentAnswerId, true),
          )}
        </React.Fragment>
      );
    };

    return rootQuestions.map((question) => renderQuestionTree(question)).filter(Boolean);
  };

  return (
    <ContentModal
      show={show}
      handleClose={handleClose}
      backButtonClick={canGoBack || backButtonClick ? handleStepBack : null}
      title={modalTitle}
      modalClassName={modalStyles.claimRequestModal}
    >
      {userPolicyList.length === 0 ? (
        <NoItemFormCard
          title="Please Purchase a Policy first"
          subTitle="In order to raise any claims or requests, you will need to purchase a policy from us first. Choose from a variety of Products from our Shop, and get shielded today."
          button="true"
          buttonColor="yellow"
        />
      ) : (
        <>
          <div className={style.stepWrap}>
            <div className={style.stepScroll}>
              {isDraftHydrating ? (
                <div className={style.loadingState}>
                  <div className="spinner-border text-secondary" role="status" />
                  <p className="font14-m text-secondaryLight mb-0 mt-3">
                    Loading draft claim...
                  </p>
                </div>
              ) : isPolicyStep ? (
                <div className={`${style.policyGrid} ${hasMoreThanSixPolicies ? style.policyGridList : ""}`}>
                  {availablePolicies.map((policy) => {
                    const isSelected =
                      String(selectedPolicy?.id || "") === String(policy.id);
                    const companyName = getPolicyCompanyName(policy);
                    const policyNumber =
                      policy?.insurerPolicyNumber ||
                      policy?.internalPolicyNumber ||
                      "-";
                    const startDate = policy?.policyStartDate
                      ? dayjs(policy.policyStartDate).format("DD MMM YYYY")
                      : "-";
                    const endDate = policy?.policyEndDate
                      ? dayjs(policy.policyEndDate).format("DD MMM YYYY")
                      : "-";

                    return (
                      <button
                        key={policy.id}
                        type="button"
                        className={`${style.policyCard} ${isSelected ? style.policyCardSelected : ""
                          }`}
                        onClick={() => {
                          setSelectedPolicy(policy);
                          setErrors({});
                          preloadSectionCountForPolicy(policy);
                        }}
                        disabled={!hasPermission || isLoading}
                      >
                        <span className={style.policyTop}>
                          <span className={`${style.selectCircle} ${isSelected ? style.selectCircleActive : ""}`}>
                            {isSelected ? (
                              <CheckIcon />
                            ) : (
                              <CheckBorderIcon />
                            )}
                          </span>
                          {policy?.product_data?.image ? (
                            <Image
                              src={policy.product_data.image}
                              alt={policy?.product_data?.name || "Policy"}
                              className={style.policyImage}
                              width={hasMoreThanSixPolicies ? 40 : 64}
                              height={hasMoreThanSixPolicies ? 40 : 64}
                            />
                          ) : null}
                          <span className={style.policyText}>
                            <p className={`${hasMoreThanSixPolicies ? "font16-b" : "font18-b"}  ${style.policyName}`}>
                              {policy?.product_data?.name || "Policy"}
                            </p>
                            {companyName ? (
                              <p className={`font14-m text-gray-light ${style.policyCompanyName}`}>
                                {companyName}
                              </p>
                            ) : null}
                          </span>
                        </span>

                        <span className={style.policyMetaWrap}>
                          <p className={`font14-m text-blue ${style.policyMeta}`}>
                            {policyNumber}
                          </p>
                          <p className={`font14-m text-gray-light ${style.policyMeta}`}>
                            {startDate} - {endDate}
                          </p>
                          
                        </span>
                      </button>
                    );
                  })}

                  {errors.policy ? (
                    <span className="small text-danger">
                      Please select a policy.
                    </span>
                  ) : null}
                </div>
              ) : (
                <div className={style.policyStepForm}>
                  <h4 className={`font20-b text-secondary ${style.sectionTitle}`}>
                    {currentSection?.title ||
                      `Section ${currentSection?.id || ""}`}
                  </h4>
                  <Form>{renderSectionQuestions()}</Form>
                </div>
              )}
            </div>
          </div>
          <div className={`justify-content-between ${modalStyles.modalFooter}`}>
            <div className={modalStyles.modalStepIndicatorWrap}>
              <div className={modalStyles.modalStepIndicatorTrack}>
                {Array.from({ length: totalSteps }).map((_, index) => {
                  const stepIndex = index + 1;
                  const isCompleted = stepIndex < currentStep;
                  const isActive = stepIndex === currentStep;
                  const dotClass = isCompleted
                    ? modalStyles.modalStepDotCompleted
                    : isActive
                      ? modalStyles.modalStepDotActive
                      : modalStyles.modalStepDotPending;

                  return (
                    <React.Fragment key={`request-step-dot-${stepIndex}`}>
                      <span className={`${modalStyles.modalStepDot} ${dotClass}`}><i></i></span>
                      {stepIndex < totalSteps ? (
                        <span className={modalStyles.modalStepConnector} />
                      ) : null}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
            <ButtonItem
              title={isLastQuestionStep ? "Submit Claim" : "Continue"}
              variante={isLastQuestionStep ? "orange" : "voilot"}
              size="medium"
              rightIcon={<ArrowRight />}
              loading={isLoading || isDraftHydrating}
              onClick={handleContinue}
              disabled={
                !hasPermission ||
                isLoading ||
                isDraftHydrating ||
                (isPolicyStep && !selectedPolicy?.id)
              }
              className="m-0"
            />
          </div>
        </>
      )}
    </ContentModal>
  );
}
