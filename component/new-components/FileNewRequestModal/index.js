import React, { useContext, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import Image from "next/image";

import {
  createPolicyRequestForm,
  downloadFile,
  getPolicyRequestFieldQueriesByRequestId,
  getPolicyRequestQuestionList,
  getPolicyRequestType,
  savePolicyRequestAnswers,
  submitPolicyRequestForm,
  uploadPolicyRequestFile,
} from "@/services/dashboardService";
import { getStatus } from "@/utils";

import StateContext from "@/StateContext";

import ContentModal from "@/component/new-components/ContentModal";
import NoItemFormCard from "@/component/BIDashboard/DashboardElements/NoItemCard";
import ButtonItem from "@/component/v3/Button";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import ImageUpload from "@/component/v4/FormElements/ImageUpload";
import BooleanRadio from "@/component/v4/FormElements/BooleanRadio";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import ChipRadio from "@/component/v4/FormElements/ChipRadio";

import ArrowRight from "@/component/v3/Icons/ArrowRight";
import CheckBorderIcon from "@/component/v4/Icons/CheckBorderIcon";
import CheckIcon from "@/component/v4/Icons/CheckIcon";
import DownloadIcon from "@/component/v3/Icons/DownloadIcon";

import modalStyles from "@/component/new-components/ContentModal/style.module.css";
import style from "./style.module.css";
import { buildReInfoRequestState } from "./reinfoModel";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

const getQuestionType = (question) =>
  String(question?.question_type || "")
    .toLowerCase()
    .replace("chip-radio-with-dropdown", "chip-radio");

const isRequiredQuestion = (question) =>
  !question?.is_optional;

const getQuestionLabel = (question) =>
  question?.reinfo_reason
    ? `${question?.question_label || "Question"} (${question.reinfo_reason})`
    : question?.question_label || "Question";

const getOptionLabel = (option) =>
  option?.displayValue ||
  option?.value ||
  option?.fullName ||
  option?.name ||
  "";

const isFileQuestionType = (questionType) =>
  questionType === "file" || questionType === "file-with-template";

const getQuestionSampleFileUrl = (question) =>
  question?.sample_file_url || "";

const getQuestionSampleFileName = (question) =>
  question?.sample_file_name || "Download template";

const getFileAcceptFromName = (fileName = "") => {
  const normalizedFileName = String(fileName || "").split("?")[0];
  const extension = normalizedFileName.split(".").pop();
  return extension && extension !== normalizedFileName
    ? `.${extension}`
    : undefined;
};

const getValidFileExtensionsFromName = (fileName = "") => {
  const extension = getFileAcceptFromName(fileName);
  return extension ? [extension.toLowerCase()] : [".pdf", ".doc", ".docx"];
};

const getQuestionId = (question) =>
  question?.id;

const getQuestionParentId = (question) =>
  question?.parent_id ??
  null;

const sortQuestionsBySequence = (questions = []) =>
  [...questions].sort(
    (a, b) => Number(a?.sequence || 0) - Number(b?.sequence || 0),
  );

const normalizeSectionQuestionTree = (questions = []) => {
  const normalizedQuestions = (Array.isArray(questions) ? questions : [])
    .filter((question) => question?.enabled !== false && getQuestionId(question))
    .map((question) => ({
      ...question,
      id: getQuestionId(question),
      children: normalizeSectionQuestionTree(question?.children || []),
    }));

  const questionById = new Map(
    normalizedQuestions.map((question) => [String(question.id), question]),
  );
  const childQuestionIds = new Set();

  normalizedQuestions.forEach((question) => {
    question.children.forEach((child) => {
      if (child?.id) childQuestionIds.add(String(child.id));
    });

    const parentId = getQuestionParentId(question);
    if (
      parentId === null ||
      parentId === undefined ||
      String(parentId) === String(question.id)
    ) {
      return;
    }

    const parentQuestion = questionById.get(String(parentId));
    if (!parentQuestion) return;

    const isAlreadyNested = parentQuestion.children.some(
      (child) => String(child?.id) === String(question.id),
    );
    if (!isAlreadyNested) parentQuestion.children.push(question);
    childQuestionIds.add(String(question.id));
  });

  normalizedQuestions.forEach((question) => {
    question.children = sortQuestionsBySequence(question.children);
  });

  const rootQuestions = normalizedQuestions.filter(
    (question) => !childQuestionIds.has(String(question.id)),
  );

  return sortQuestionsBySequence(
    rootQuestions.length ? rootQuestions : normalizedQuestions,
  );
};

const getQuestionChildren = (question, parentAnswerId = null) => {
  const children = sortQuestionsBySequence(
    Array.isArray(question?.children) ? question.children : [],
  );
  if (
    parentAnswerId === null ||
    parentAnswerId === undefined ||
    parentAnswerId === ""
  ) {
    return [];
  }

  return children.filter((child) => {
    const enableWhen = getEnableWhenParentAnswerIs(child);
    return String(enableWhen) === String(parentAnswerId);
  });
};

const getQuestionDescendantIds = (question) => {
  const children = Array.isArray(question?.children) ? question.children : [];

  return children.reduce((acc, child) => {
    const childId = getQuestionId(child);
    if (childId) acc.push(childId);
    acc.push(...getQuestionDescendantIds(child));
    return acc;
  }, []);
};

const getEnableWhenParentAnswerIs = (question) =>
  question?.enable_when_parent_answer_is ??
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

const getSubmittedRequestId = (submittedForm, fallbackId = "") =>
  submittedForm?.requestNumber ||
  submittedForm?.request_number ||
  submittedForm?.id ||
  fallbackId ||
  "";

export default function FileNewRequestModal({
  show,
  handleClose,
  backButtonClick,
  title = "Tell Us What Happened",
  userPolicyList = [],
  initialPolicyId = null,
  hasPermission = true,
  initialDraftRequest = null,
  flowType = "default",
  submitAction = "Submit",
  onSuccess,
}) {
  const { currentClient, currentClientId } = useContext(StateContext);

  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [selectedRequestType, setSelectedRequestType] = useState(null);
  const [requestTypeOptions, setRequestTypeOptions] = useState([]);
  const [sections, setSections] = useState([]);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [requestMeta, setRequestMeta] = useState({
    request_form_uuid: "",
    id: null,
  });
  const [sectionCountBySelection, setSectionCountBySelection] = useState({});

  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [uploadingByQuestion, setUploadingByQuestion] = useState({});
  const [downloadedTemplateByQuestion, setDownloadedTemplateByQuestion] =
    useState({});

  const [isLoading, setIsLoading] = useState(false);
  const [isRequestTypeLoading, setIsRequestTypeLoading] = useState(false);
  const [isDraftHydrating, setIsDraftHydrating] = useState(
    Boolean(initialDraftRequest?.id),
  );
  const isReInfoFlow = flowType === "reinfo";
  const modalTitle = isReInfoFlow ? "Provide Requested Information" : title;

  const selectedProductId = selectedPolicy?.product_data?.id;
  const selectedRequestTypeId = selectedRequestType?.id;
  const selectionKey =
    selectedProductId && selectedRequestTypeId
      ? `${selectedProductId}:${selectedRequestTypeId}`
      : null;
  const previewSectionCount =
    selectionKey && !sections.length
      ? sectionCountBySelection[selectionKey] || 0
      : 0;
  const effectiveSectionCount = sections.length || previewSectionCount;
  const isQuestionStep = isReInfoFlow
    ? sections.length > 0
    : Boolean(requestMeta?.request_form_uuid);
  const isPolicyStep = !isReInfoFlow && !selectedPolicy?.id;
  const isRequestTypeStep = !isReInfoFlow && Boolean(selectedPolicy?.id) && !isQuestionStep;
  const currentStep = isReInfoFlow
    ? sections.length
      ? currentSectionIndex + 1
      : 1
    : isPolicyStep
      ? 1
      : isRequestTypeStep
        ? 2
        : currentSectionIndex + 3;
  const totalSteps = isReInfoFlow ? effectiveSectionCount : effectiveSectionCount + 2;

  const availablePolicies = useMemo(
    () => userPolicyList?.filter((item) => getStatus(item) !== "expired") || [],
    [userPolicyList],
  );
  const hasMoreThanSixPolicies = availablePolicies.length > 6;

  const currentSection = sections[currentSectionIndex];
  const isLastQuestionStep =
    isQuestionStep && currentSectionIndex === sections.length - 1;
  const canGoBack = (!isPolicyStep && !isReInfoFlow) || isReInfoFlow;

  const resetState = () => {
    setSelectedPolicy(null);
    setSelectedRequestType(null);
    setRequestTypeOptions([]);
    setSections([]);
    setCurrentSectionIndex(0);
    setRequestMeta({ request_form_uuid: "", id: null });
    setSectionCountBySelection({});
    setAnswers({});
    setErrors({});
    setUploadingByQuestion({});
    setDownloadedTemplateByQuestion({});
    setIsLoading(false);
    setIsRequestTypeLoading(false);
    setIsDraftHydrating(false);
  };

  useEffect(() => {
    if (!show) resetState();
  }, [show]);

  useEffect(() => {
    if (show) {
      setIsDraftHydrating(Boolean(initialDraftRequest?.id));
    }
  }, [show, initialDraftRequest?.id]);

  useEffect(() => {
    if (!show || initialDraftRequest?.id || !initialPolicyId) return;

    const preselectedPolicy = availablePolicies.find(
      (policy) => String(policy?.id) === String(initialPolicyId),
    );

    if (!preselectedPolicy) return;

    setSelectedPolicy(preselectedPolicy);
    setErrors((prev) => ({ ...prev, policy: false }));
  }, [availablePolicies, initialDraftRequest?.id, initialPolicyId, show]);

  const hasAnswerValue = (question, answer) => {
    if (!answer) return false;
    const questionType = getQuestionType(question);

    if (isFileQuestionType(questionType)) return Boolean(answer.file_url);
    if (
      questionType === "drop-down" ||
      questionType === "boolean" ||
      questionType === "chip-radio"
    ) {
      return answer.answer_id === 0 || Boolean(answer.answer_id);
    }
    return Boolean(String(answer.answer_value || "").trim());
  };

  const getDraftQuestionId = (answerItem) =>
    answerItem?.policy_request_question_id ??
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
      const visibleQuestions = getVisibleSectionQuestions(
        section?.questions || [],
        mappedAnswers,
      );
      const hasMissingRequiredQuestion = visibleQuestions.some(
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

  const getSectionRootQuestions = (sectionQuestions = []) => {
    const childQuestionIds = new Set();

    const collectChildIds = (question) => {
      const nestedChildren = Array.isArray(question?.children)
        ? question.children
        : [];
      nestedChildren.forEach((child) => {
        if (child?.id) childQuestionIds.add(String(child.id));
        collectChildIds(child);
      });
    };

    sectionQuestions.forEach(collectChildIds);
    const rootQuestions = sectionQuestions.filter(
      (question) => question?.id && !childQuestionIds.has(String(question.id)),
    );

    return sortQuestionsBySequence(
      rootQuestions.length ? rootQuestions : sectionQuestions,
    );
  };

  const getVisibleSectionQuestions = (
    sectionQuestions = [],
    answerSource = answers,
  ) => {
    const visibleQuestions = [];
    const renderedIds = new Set();
    const rootQuestions = getSectionRootQuestions(sectionQuestions);

    const traverse = (question, parentAnswerId = null, isChild = false) => {
      if (!question?.id || renderedIds.has(String(question.id))) return;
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

      renderedIds.add(String(question.id));
      visibleQuestions.push(question);

      const answerId = answerSource[question.id]?.answer_id;
      getQuestionChildren(question, answerId).forEach((child) =>
        traverse(child, answerId, true),
      );
    };

    rootQuestions.forEach((question) => traverse(question));
    return visibleQuestions;
  };

  const mapSectionQuestions = (questions = []) => {
    const enabledQuestions = normalizeSectionQuestionTree(questions);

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
        questions: normalizeSectionQuestionTree(section.questions),
      }));
  };

  const preloadSectionCountForSelection = async (policy, requestType) => {
    const productId = policy?.product_data?.id;
    const requestTypeId = requestType?.id;
    const nextSelectionKey =
      productId && requestTypeId ? `${productId}:${requestTypeId}` : null;
    if (!productId || !requestTypeId || !nextSelectionKey) return;
    if (sectionCountBySelection[nextSelectionKey] !== undefined) return;
    try {
      const questionRes = await getPolicyRequestQuestionList({
        productId,
        requestTypeId,
      });
      const mappedSections = mapSectionQuestions(questionRes || []);
      setSectionCountBySelection((prev) => ({
        ...prev,
        [nextSelectionKey]: mappedSections.length,
      }));
    } catch (error) {
      console.error(error);
    }
  };

  const loadRequestTypesForPolicy = async (policy) => {
    const productId = policy?.product_data?.id;
    if (!productId) {
      setRequestTypeOptions([]);
      return [];
    }

    try {
      setIsRequestTypeLoading(true);
      const response = await getPolicyRequestType({ productId });
      const normalizedTypes = Array.isArray(response)
        ? response.filter((item) => item?.enabled !== false)
        : [];
      setRequestTypeOptions(normalizedTypes);
      return normalizedTypes;
    } catch (error) {
      console.error(error);
      toast.error("Unable to load request types. Please try again.");
      setRequestTypeOptions([]);
      return [];
    } finally {
      setIsRequestTypeLoading(false);
    }
  };

  const submitRequestWithoutQuestions = async (formUuid) => {
    if (!formUuid) {
      throw new Error("Request form UUID missing from response");
    }

    trackDashboardCta(MIXPANEL_EVENTS.REQUEST_FORM_SUBMITTED, {
      user_id: getUserId(),
      policy_id: selectedPolicy?.id,
      ...getPolicyAnalyticsProperties(selectedPolicy),
    });
    const submittedForm = await submitPolicyRequestForm({
      formUuid,
      action: submitAction,
    });
    const requestId = getSubmittedRequestId(submittedForm, formUuid);
    trackDashboardCta(MIXPANEL_EVENTS.REQUEST_SUBMISSION_SUCCESS, {
      request_id: requestId,
      user_id: getUserId(),
      policy_id: selectedPolicy?.id,
      ...getPolicyAnalyticsProperties(selectedPolicy),
    });
    onSuccess?.({
      trackingId: requestId,
      id: submittedForm?.id || requestMeta?.id || null,
    });
  };

  useEffect(() => {
    if (!show || !initialDraftRequest?.id) return;

    const hydrateDraft = async () => {
      try {
        setIsDraftHydrating(true);
        setIsLoading(true);
        setErrors({});

        if (isReInfoFlow) {
          const requestFormUuid = initialDraftRequest?.request_form_uuid;
          if (!requestFormUuid) {
            throw new Error("Request form uuid missing");
          }

          const fieldQueries = await getPolicyRequestFieldQueriesByRequestId({
            requestFormUuid,
            status: "PENDING",
          });
          const normalizedReInfoState = buildReInfoRequestState(
            fieldQueries || [],
            mapSectionQuestions,
            {
              singleSection: true,
              sectionTitle: "Information Required",
            },
          );
          const mappedSections = normalizedReInfoState.sections || [];
          if (!mappedSections.length) {
            await submitRequestWithoutQuestions(requestFormUuid);
            return;
          }

          setRequestMeta({
            request_form_uuid: requestFormUuid,
            id: initialDraftRequest?.id || null,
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
              String(policy?.id) === String(initialDraftRequest?.policy?.id),
          ) ||
          (initialDraftRequest?.policy
            ? {
              ...initialDraftRequest.policy,
              product_data: {
                ...(initialDraftRequest.policy?.product_data || {}),
                ...(initialDraftRequest?.product_data || {}),
                id:
                  initialDraftRequest?.product_data?.id ??
                  initialDraftRequest?.policy?.product ??
                  null,
              },
            }
            : null);

        const productId =
          draftPolicy?.product_data?.id ??
          initialDraftRequest?.product_data?.id ??
          initialDraftRequest?.product ??
          initialDraftRequest?.policy?.product;

        if (!productId) {
          throw new Error("Product id missing in draft request");
        }

        setSelectedPolicy(draftPolicy);
        const normalizedRequestType =
          initialDraftRequest?.requestType ||
          (initialDraftRequest?.request_type_id
            ? { id: initialDraftRequest.request_type_id }
            : null);
        setSelectedRequestType(normalizedRequestType);

        const [requestTypesRes, questionRes] = await Promise.all([
          getPolicyRequestType({ productId }).catch(() => []),
          getPolicyRequestQuestionList({
            productId,
            requestTypeId: normalizedRequestType?.id,
          }),
        ]);
        setRequestTypeOptions(
          Array.isArray(requestTypesRes)
            ? requestTypesRes.filter((item) => item?.enabled !== false)
            : [],
        );
        const mappedSections = mapSectionQuestions(questionRes || []);
        if (!mappedSections.length) {
          await submitRequestWithoutQuestions(
            initialDraftRequest?.request_form_uuid || "",
          );
          return;
        }

        const flatQuestions = mappedSections.flatMap(
          (section) => section.questions || [],
        );
        const mappedAnswers = {};

        (initialDraftRequest?.answers || []).forEach((answerItem, index) => {
          const derivedQuestionId =
            getDraftQuestionId(answerItem) || flatQuestions[index]?.id;

          if (!derivedQuestionId) return;

          mappedAnswers[derivedQuestionId] = {
            answer_id: answerItem?.answer_id ?? null,
            answer_value: getAnswerValueFromDraft(answerItem),
            file_url: answerItem?.file_url ?? null,
          };
        });

        setRequestMeta({
          request_form_uuid: initialDraftRequest?.request_form_uuid || "",
          id: initialDraftRequest?.id || null,
        });
        if (productId && normalizedRequestType?.id) {
          setSectionCountBySelection((prev) => ({
            ...prev,
            [`${productId}:${normalizedRequestType.id}`]: mappedSections.length,
          }));
        }
        setSections(mappedSections);
        setAnswers(mappedAnswers);
        setCurrentSectionIndex(
          getResumeSectionIndex(mappedSections, mappedAnswers),
        );
      } catch (error) {
        console.error(error);
        toast.error("Unable to load draft request. Please try again.");
      } finally {
        setIsLoading(false);
        setIsDraftHydrating(false);
      }
    };

    hydrateDraft();
  }, [show, initialDraftRequest?.id, availablePolicies, isReInfoFlow]);

  useEffect(() => {
    if (!show || isReInfoFlow || !selectedPolicy?.id) return;

    loadRequestTypesForPolicy(selectedPolicy);
  }, [show, isReInfoFlow, selectedPolicy?.id]);

  const handlePolicyContinue = async () => {
    if (!selectedPolicy?.id || !selectedPolicy?.product_data?.id) {
      setErrors({ policy: true });
      return;
    }

    setErrors({});
  };

  const handleRequestTypeContinue = async () => {
    if (!selectedPolicy?.id || !selectedPolicy?.product_data?.id) {
      setErrors({ policy: true });
      return;
    }
    if (!selectedRequestType?.id) {
      setErrors({ requestType: true });
      return;
    }

    const userId = getUserId();
    if (!userId) {
      toast.error("Unable to identify user. Please login again.");
      return;
    }

    try {
      setIsLoading(true);
      setErrors({});

      const [formRes, questionRes] = await Promise.all([
        createPolicyRequestForm({
          policy_id: selectedPolicy.id,
          product: selectedPolicy.product_data.id,
          user_id: userId,
          request_type_id: selectedRequestType.id,
        }),
        getPolicyRequestQuestionList({
          productId: selectedPolicy.product_data.id,
          requestTypeId: selectedRequestType.id,
        }),
      ]);

      if (!formRes?.request_form_uuid) {
        throw new Error("Request form UUID missing from response");
      }

      const mappedSections = mapSectionQuestions(questionRes || []);
      if (!mappedSections.length) {
        await submitRequestWithoutQuestions(formRes.request_form_uuid);
        return;
      }

      setRequestMeta({
        request_form_uuid: formRes.request_form_uuid,
        id: formRes.id,
      });
      setSectionCountBySelection((prev) => ({
        ...prev,
        [`${selectedPolicy.product_data.id}:${selectedRequestType.id}`]:
          mappedSections.length,
      }));
      setSections(mappedSections);
      setCurrentSectionIndex(0);
    } catch (error) {
      console.error(error);
      toast.error("Unable to start request flow. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerChange = (question, payload) => {
    const questionId = question?.id;
    if (!questionId) return;

    const descendantIds = getQuestionDescendantIds(question);

    setAnswers((prev) => {
      const nextAnswers = { ...prev };
      const parentAnswerChanged =
        Object.prototype.hasOwnProperty.call(payload, "answer_id") &&
        String(prev[questionId]?.answer_id ?? "") !==
          String(payload?.answer_id ?? "");

      if (parentAnswerChanged) {
        descendantIds.forEach((descendantId) => {
          delete nextAnswers[descendantId];
        });
      }

      nextAnswers[questionId] = {
        answer_id: null,
        answer_value: "",
        file_url: null,
        ...prev[questionId],
        ...payload,
      };

      return nextAnswers;
    });

    setErrors((prev) => {
      const nextErrors = { ...prev, [questionId]: false };
      descendantIds.forEach((descendantId) => {
        delete nextErrors[descendantId];
      });
      return nextErrors;
    });
  };

  const handleRequestFileUpload = async (questionId, file) => {
    if (!requestMeta?.request_form_uuid || !requestMeta?.id) {
      toast.error("Request form is not initialized yet.");
      return null;
    }

    try {
      setUploadingByQuestion((prev) => ({ ...prev, [questionId]: true }));

      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await uploadPolicyRequestFile(formData);
      const uploadedUrl = uploadRes?.imageUrl || uploadRes?.fileUrl;
      if (!uploadedUrl) {
        throw new Error("imageUrl missing in upload response");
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

  const handleTemplateDownload = async (question, fileUrl) => {
    await handleOpenExistingFile(fileUrl);
    if (question?.id) {
      setDownloadedTemplateByQuestion((prev) => ({
        ...prev,
        [question.id]: true,
      }));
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

      if (isFileQuestionType(questionType)) {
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
          policy_request_question_id: question.id,
          answer_id: answer.answer_id ?? null,
          answer_value: answer.answer_value ?? null,
          file_url: answer.file_url ?? null,
        };
      })
      .filter(Boolean);
  };

  const handleQuestionStepContinue = async () => {
    if (!requestMeta?.request_form_uuid) {
      toast.error("Request form is not initialized yet.");
      return;
    }

    if (!validateCurrentSection()) return;

    const payloadAnswers = getCurrentSectionAnswerPayload();

    try {
      setIsLoading(true);
      await savePolicyRequestAnswers({
        request_form_uuid: requestMeta.request_form_uuid,
        answers: payloadAnswers,
      });

      if (isLastQuestionStep) {
        trackDashboardCta(MIXPANEL_EVENTS.REQUEST_FORM_SUBMITTED, {
          user_id: getUserId(),
          policy_id: selectedPolicy?.id,
          ...getPolicyAnalyticsProperties(selectedPolicy),
        });
        const submittedForm = await submitPolicyRequestForm({
          formUuid: requestMeta.request_form_uuid,
          action: submitAction,
        });
        const requestId = getSubmittedRequestId(
          submittedForm,
          requestMeta.request_form_uuid,
        );
        trackDashboardCta(MIXPANEL_EVENTS.REQUEST_SUBMISSION_SUCCESS, {
          request_id: requestId,
          user_id: getUserId(),
          policy_id: selectedPolicy?.id,
          ...getPolicyAnalyticsProperties(selectedPolicy),
        });
        onSuccess?.({
          trackingId: requestId,
          id: submittedForm?.id || requestMeta.id || null,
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
    if (isRequestTypeStep) {
      await handleRequestTypeContinue();
      return;
    }

    await handleQuestionStepContinue();
  };

  const handleStepBack = () => {
    if (canGoBack) {
      if (isRequestTypeStep) {
        setSelectedPolicy(null);
        setSelectedRequestType(null);
        setRequestTypeOptions([]);
        setErrors({});
        return;
      }

      if (currentSectionIndex === 0) {
        if (isReInfoFlow) {
          handleClose?.();
          return;
        }
        setRequestMeta({ request_form_uuid: "", id: null });
        setAnswers({});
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
          key={`request-question-${questionId}`}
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

    if (isFileQuestionType(questionType)) {
      const sampleFileUrl = getQuestionSampleFileUrl(question);
      const sampleFileName = getQuestionSampleFileName(question);
      const uploadedFileName = answer?.answer_value || "";
      const hasDownloadedTemplate = downloadedTemplateByQuestion[questionId];

      return (
        <>
          <span className={style.questionLabel}>
            {getQuestionLabel(question)}
            {isRequiredQuestion(question) ? " *" : ""}
          </span>
          {questionType === "file-with-template" && sampleFileUrl ? (
            <ButtonItem
              title={`Download ${
                hasDownloadedTemplate ? `${sampleFileName} Again` : sampleFileName
              }`}
              variante={hasDownloadedTemplate ? "active" : "primary"}
              size="medium"
              rightIcon={<DownloadIcon />}
              disabled={!hasPermission || isLoading}
              onClick={() => handleTemplateDownload(question, sampleFileUrl)}
              className="mt-3 w-md-auto"
            />
          ) : null}
          <p className="font14-m text-gray-light mt-3 mb-0">
            {questionType === "file-with-template"
              ? `Please upload the filled ${sampleFileName}`
              : `Please upload ${getQuestionLabel(question)}`}
          </p>
          <hr className="mt-1" />
          <ImageUpload
            fileName={uploadedFileName}
            fileKey={`request-question-${questionId}`}
            onUpload={async (files) => {
              const file = files?.[0];
              if (!file) return;

              const res = await handleRequestFileUpload(questionId, file);
              if (!res) return;

              handleAnswerChange(question, {
                answer_id: null,
                answer_value: res?.fileName || "",
                file_url: res?.imageUrl || null,
              });
            }}
            onRemove={() => {
              handleAnswerChange(question, {
                answer_id: null,
                answer_value: "",
                file_url: null,
              });
            }}
            label={
              questionType === "file-with-template"
                ? `Filled ${sampleFileName}`
                : getQuestionLabel(question)
            }
            validExtensions={
              questionType === "file-with-template"
                ? getValidFileExtensionsFromName(
                    sampleFileUrl || sampleFileName,
                  )
                : [".pdf", ".png", ".jpg", ".jpeg", ".webp", ".doc", ".docx"]
            }
            disabled={
              !hasPermission || isLoading || uploadingByQuestion[questionId]
            }
          />
          {uploadingByQuestion[questionId] ? (
            <span className="small text-muted">Uploading...</span>
          ) : null}
          {questionError ? (
            <span className="small text-danger">* {questionError}</span>
          ) : null}
          {answer?.file_url ? (
            <button
              type="button"
              className="btn btn-link p-0 mt-2"
              onClick={() => handleOpenExistingFile(answer.file_url)}
            >
              View current file
            </button>
          ) : null}
        </>
      );
    }

    if (questionType === "text-area") {
      return (
        <FloatInput
          key={`request-question-${questionId}`}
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
        <FloatInput
          key={`request-question-${questionId}`}
          id={questionId}
          name={questionId}
          label={getQuestionLabel(question)}
          type="date"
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

    if (questionType === "number-currency") {
      return (
        <FloatInput
          key={`request-question-${questionId}`}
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
        key={`request-question-${questionId}`}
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
    const sectionQuestions = getVisibleSectionQuestions(
      currentSection?.questions || [],
    );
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

    return sectionQuestions.map((question, idx) => (
      <div key={`request-question-${question?.id ?? idx}`} className="claim-question-row">
        {renderQuestion(question)}
      </div>
    ));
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
                    {isReInfoFlow
                      ? "Loading requested information..."
                      : "Loading draft request..."}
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
                          setSelectedRequestType(null);
                          setRequestTypeOptions([]);
                          setErrors({});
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
              ) : isRequestTypeStep ? (
                <div className={style.policyStepForm}>
                  <h4 className={`font20-b text-secondary ${style.sectionTitle}`}>
                    Select Request Type
                  </h4>
                  {isRequestTypeLoading ? (
                    <div className={style.loadingState}>
                      <div className="spinner-border text-secondary" role="status" />
                      <p className="font14-m text-secondaryLight mb-0 mt-3">
                        Loading request types...
                      </p>
                    </div>
                  ) : requestTypeOptions.length === 0 ? (
                    <FloatInput
                      label="No request type configured for this policy"
                      type="text"
                      value=""
                      disabled
                      isValidateIcon={false}
                      customClass="mb-0"
                    />
                  ) : (
                    <>
                      <SelectDropdown
                        id="request-type"
                        label="Request Type"
                        options={requestTypeOptions.map((item) => ({
                          ...item,
                          value: item.id,
                          name: item?.name || "",
                        }))}
                        value={selectedRequestType?.id ?? null}
                        name="request-type"
                        placeholder="Search by keyword"
                        onChange={(_, selectedOption) => {
                          setSelectedRequestType(selectedOption || null);
                          setErrors((prev) => ({ ...prev, requestType: false }));
                          if (selectedPolicy && selectedOption) {
                            preloadSectionCountForSelection(
                              selectedPolicy,
                              selectedOption,
                            );
                          }
                        }}
                        search
                        required
                        error={
                          errors.requestType
                            ? "Please select a request type"
                            : null
                        }
                        customClass="mb-0"
                        disabled={!hasPermission || isLoading}
                      />
                      {selectedRequestType?.fieldLabel ||
                      selectedRequestType?.placeholder ? (
                        <p className="font14-m text-secondaryLight mt-3 mb-0">
                          {selectedRequestType?.fieldLabel ||
                            selectedRequestType?.placeholder}
                        </p>
                      ) : null}
                    </>
                  )}
                </div>
              ) : (
                <div className={style.policyStepForm}>
                  <h4 className={`font20-b text-secondary ${style.sectionTitle}`}>
                    {currentSection?.title ||
                      `Section ${currentSection?.id || ""}`}
                  </h4>
                  <div>{renderSectionQuestions()}</div>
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
              title={isLastQuestionStep ? "Submit Request" : "Continue"}
              variante={isLastQuestionStep ? "orange" : "voilot"}
              size="medium"
              rightIcon={<ArrowRight />}
              loading={isLoading || isDraftHydrating}
              onClick={handleContinue}
              disabled={
                !hasPermission ||
                isLoading ||
                isRequestTypeLoading ||
                isDraftHydrating ||
                (isPolicyStep && !selectedPolicy?.id) ||
                (isRequestTypeStep && !selectedRequestType?.id)
              }
              className="m-0"
            />
          </div>
        </>
      )}
    </ContentModal>
  );
}
