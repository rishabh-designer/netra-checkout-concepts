const getQuestionIdFromFieldQuery = (fieldQuery = {}) =>
  fieldQuery?.policy_request_question_id ??
  fieldQuery?.question?.id ??
  fieldQuery?.request_answer?.question?.id ??
  null;

const getAnswerValueFromRequestAnswer = (requestAnswer = {}) => {
  if (requestAnswer?.answer_value) return requestAnswer.answer_value;
  if (!requestAnswer?.file_url) return "";
  const filePart = String(requestAnswer.file_url).split("/").pop();
  return filePart || "";
};

const normalizeQuestionOptions = (options = []) =>
  (Array.isArray(options) ? options : [])
    .filter((item) => item?.id)
    .sort((a, b) => Number(a?.sequence || 0) - Number(b?.sequence || 0));

const buildQuestionFromFieldQuery = (fieldQuery = {}) => {
  const directQuestion = fieldQuery?.question || {};
  const answerQuestion = fieldQuery?.request_answer?.question || {};
  const questionId = getQuestionIdFromFieldQuery(fieldQuery);

  if (!questionId) return null;

  return {
    ...answerQuestion,
    ...directQuestion,
    id: questionId,
    options: normalizeQuestionOptions(
      directQuestion?.options?.length
        ? directQuestion.options
        : answerQuestion?.options,
    ),
  };
};

export const buildReInfoRequestState = (
  fieldQueries = [],
  mapSectionQuestions,
  options = {},
) => {
  const { singleSection = false, sectionTitle = "Information Required" } =
    options;
  const questionMap = new Map();
  const mappedAnswers = {};

  (Array.isArray(fieldQueries) ? fieldQueries : []).forEach((queryItem) => {
    const question = buildQuestionFromFieldQuery(queryItem);
    const questionId = question?.id;
    if (!questionId) return;

    const reason = String(queryItem?.reason || "").trim();
    const existing = questionMap.get(questionId);

    if (!existing) {
      questionMap.set(questionId, {
        ...question,
        reinfo_reason: reason,
      });
    } else if (reason) {
      const existingReasons = String(existing.reinfo_reason || "")
        .split(";")
        .map((item) => item.trim())
        .filter(Boolean);
      if (!existingReasons.includes(reason)) {
        existing.reinfo_reason = [...existingReasons, reason].join("; ");
      }
    }

    if (!mappedAnswers[questionId]) {
      const requestAnswer = queryItem?.request_answer || {};
      mappedAnswers[questionId] = {
        answer_id: requestAnswer?.answer_id ?? null,
        answer_value: getAnswerValueFromRequestAnswer(requestAnswer),
        file_url: requestAnswer?.file_url ?? null,
      };
    }
  });

  const reInfoQuestions = Array.from(questionMap.values());
  let sections =
    typeof mapSectionQuestions === "function"
      ? mapSectionQuestions(reInfoQuestions)
      : [];

  if (singleSection) {
    const flattenedQuestions = (Array.isArray(sections) ? sections : [])
      .flatMap((section) => section?.questions || [])
      .sort((a, b) => Number(a?.sequence || 0) - Number(b?.sequence || 0));

    sections = flattenedQuestions.length
      ? [
          {
            id: 1,
            title: sectionTitle,
            questions: flattenedQuestions,
          },
        ]
      : [];
  }

  return {
    sections,
    answers: mappedAnswers,
  };
};
