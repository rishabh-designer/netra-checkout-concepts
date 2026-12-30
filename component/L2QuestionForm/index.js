import React, { useEffect, useState, useContext, useMemo } from "react";
import { useRouter } from "next/router";
import {
  getL2AnswerByProductId,
  updateL2Answer,
} from "@/services/questionService";
import { orderBy, resolveCompanyUuid, resolveQuoteUuid } from "@/utils";
import StateContext from "@/StateContext";

import { Row, Col, Form, ProgressBar, FloatingLabel } from "react-bootstrap";

import FormCard from "@/component/v3/FormElements/FormCard";
import FormBody from "@/component/v3/FormElements/FormBody";
import ButtonItem from "@/component/v3/Button";

import ArrowRight from "@/component/v3/Icons/ArrowRight";

import progress from "@/assets/css/progress.module.css";
import { useSearchParams } from "next/navigation";
import DropDownQuestion from "../L2Question/DropDownQuestion";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { TextField } from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

import form from "@/assets/css/form.module.css";
import BooleanRadio from "../v4/FormElements/BooleanRadio";
import FloatInput from "../v3/FormElements/FloatInput";
import BusinessLocationNameQuestion from "../L1QuestionForm/BusinessLocationNameQuestion";
import SelectDropdown from "../v4/FormElements/SelectDropdown";
import QuestionInfo from "../FormElements/QuestionInfo";
import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";
import { trackL2QuestionsSubmitted } from "@/utils/analytics/mixpanel";

export default function L2QuestionForm(props) {
  const {
    formCardClass,
    formBodyClass,
    fromProgressClass,
    formButtonClass,
    editL2Question,
    closeModal,
    onImmediatePurchaseSubmit,
    enableMixpanelTracking = false,
    // Optional: the new UI draws the questions with its own controls (same props as the classic ones) and its own
    // layout; the answers, validation and saving stay here. Question types it has no control for (locations; dates unless it gives a DateField)
    // render classic inside its Island.
    controls,
    Layout,
  } = props;
  const Controls = { BooleanRadio, FloatInput, SelectDropdown, ...controls };
  const Island = controls?.Island ?? React.Fragment;
  const LocationQuestion =
    Controls.LocationCounts || BusinessLocationNameQuestion;
  const LocationShell = Controls.LocationCounts ? React.Fragment : Island;
  const searchParams = useSearchParams();
  const { selectedInsurer, currentClient, insurerQuoteDetails } =
    useContext(StateContext);
  const { currentProduct } = useContext(StateContext);
  const { currentClientId, l2QuestionList } = useContext(StateContext);

  const { setIsSoleProprietor, setIsSoleHaveGST } = usePurchaseFlow();

  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [hasValidationErrors, setHasValidationErrors] = useState(false);
  const [gotoThanks, setGotoThanks] = useState(false);

  const [clientFormId, setClientFormId] = useState(null);
  const [currentSection, setCurrentSection] = useState(0);
  const [sectionWiseQuestion, setSectionWiseQuestion] = useState([]);
  const [l2Questions, setL2Questions] = useState([]);
  const [isLoadingQuestion, setIsLoadingQuestion] = useState(true);

  const router = useRouter();

  const navigateToThankYou = (url) => {
    if (router.pathname === "/thank-you") {
      router.replace(url);
      return;
    }

    router.push(url);
  };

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
      const question = findQuestionById(l2QuestionList, item.questionId);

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

  useEffect(() => {
    (async () => {
      if (currentProduct.id && selectedInsurer.id) {
        setIsLoadingQuestion(false);
        let section = {};

        l2QuestionList.forEach((element) => {
          if (section[element.section]) {
            section[element.section].push(element);
          } else {
            section[element.section] = [element];
          }
        });

        setSectionWiseQuestion(Object.values(section));

        if (Object.values(section).length) {
          let questions = orderBy(Object.values(section)[0], "sequence");
          setL2Questions(questions);
          setCurrentSection(0);
        }
      } else {
      }
    })();
  }, [currentProduct.id, selectedInsurer]);

  const handleChange = (questionId, selectedOption) => {
    setFormData({
      ...formData,
      [questionId]: selectedOption,
    });
  };

  const handleBack = () => {
    if (currentSection > 0) {
      setCurrentSection((currentSection) => currentSection - 1);
      let questions = orderBy(
        sectionWiseQuestion[currentSection - 1],
        "sequence",
      );
      setL2Questions(questions);
    }
  };

  // Check if there are any required questions without answers
  const hasRequiredQuestionsWithoutAnswers = useMemo(() => {
    // Function to check if a question is required and has no answer
    const isRequiredQuestionWithoutAnswer = (question) => {
      // Check if the question is required (assuming required questions don't have is_optional set to true)
      const isRequired = !question.is_optional;

      // Check if the question has an answer in formData
      const hasAnswer =
        formData[question.id] &&
        (formData[question.id].name || formData[question.id].value);

      // Return true if the question is required but has no answer
      return isRequired && !hasAnswer;
    };

    // Recursive function to check questions and their children
    const checkQuestions = (questions) => {
      for (const question of questions) {
        // Check if this question is required and has no answer
        if (isRequiredQuestionWithoutAnswer(question)) {
          return true;
        }

        // Check children questions if they exist and are enabled
        if (question.children?.length > 0) {
          const enabledChildren = question.children.filter(
            (item) =>
              item?.enableWhenParentAnswerIs == formData[question.id]?.value,
          );

          if (enabledChildren.length > 0) {
            if (checkQuestions(enabledChildren)) {
              return true;
            }
          }
        }
      }
      return false;
    };

    return checkQuestions(l2Questions);
  }, [formData, l2Questions]);

  const handleContinue = async () => {
    let _errors = {};
    let isError = false;

    let formDataTemp = {};

    function validateQuestions(questions) {
      questions.forEach((question) => {
        if (question.leadSchemaName === "mx_sole_proprietor") {
          let isSoleProprietor =
            question && formData[question.id]?.name.toLowerCase() === "yes";

          sessionStorage.setItem(
            "isSoleProprietor",
            JSON.stringify(isSoleProprietor ? true : false),
          );
          setIsSoleProprietor(isSoleProprietor);
        }

        if (question.leadSchemaName === "mx_gst_registration_certificate") {
          let gst_registration_certificate =
            question && formData[question.id]?.name.toLowerCase() === "yes";

          sessionStorage.setItem(
            "mx_gst_registration_certificate",
            JSON.stringify(gst_registration_certificate ? true : false),
          );
          setIsSoleHaveGST(gst_registration_certificate);
        }

        // Check if question is required and has no answer
        if (!question.is_optional && !formData[question.id]) {
          _errors[question.id] = "This field is required!";
          isError = true;
        }

        // YYYY-MM-DD format
        if (question.questionType == "date" && formData[question.id]?.name) {
          const date = dayjs(formData[question.id].name);
          if (!date.isValid()) {
            _errors[question.id] = "Invalid date format!";
            isError = true;
          } else {
            formDataTemp[question.id] = date.format("YYYY-MM-DD");
          }
        }

        // Validate children if present and enabled
        if (question.children?.length > 0) {
          const enabledChildren = question.children.filter(
            (item) =>
              item?.enableWhenParentAnswerIs == formData[question.id]?.value,
          );
          if (enabledChildren.length > 0) {
            validateQuestions(enabledChildren);
          }
        }
      });
    }

    validateQuestions(l2Questions);
    setErrors(_errors);
    setHasValidationErrors(isError);

    if (isError) {
      return;
    }

    let questionOptions = Object.keys(formData).map((item) => ({
      questionId: item,
      answerText: formDataTemp[item] ? formDataTemp[item] : formData[item].name,
      answerId: formData[item].value,
    }));

    const _selected_quote = JSON.parse(
      sessionStorage.getItem("_selected_quote"),
    );

    let body = {
      productId: currentProduct.id,
      userId: currentClientId,
      company_id: currentClient.company_id,
      companyName: currentClient.companyName,
      questionOptions: questionOptions,
      quote_item_uuid: _selected_quote?.quote_item_uuid,
    };

    if (sectionWiseQuestion.length === currentSection + 1)
      body.completed = true;

    if (clientFormId) {
      body.clientFormId = clientFormId;
    }
    const quote_uuid = resolveQuoteUuid(
      searchParams.get("quote_uuid"),
      insurerQuoteDetails?.quote_uuid,
    );
    const company_uuid = resolveCompanyUuid(
      searchParams.get("company_uuid"),
      currentClient?.company_uuid,
    );

    let l1AnswersRes = await updateL2Answer(body);
    if (l1AnswersRes?.id) {
      setClientFormId(l1AnswersRes.id);
    }
    let no_quote = l1AnswersRes.no_quote;

    if (enableMixpanelTracking) {
      trackL2QuestionsSubmitted({
        product: currentProduct,
        insurer: selectedInsurer,
        questionAnswers: getAnalyticsQuestionAnswers(questionOptions),
      });
    }

    if (sectionWiseQuestion.length > currentSection + 1) {
      setCurrentSection((currentSection) => currentSection + 1);
      let questions = orderBy(
        sectionWiseQuestion[currentSection + 1],
        "sequence",
      );
      setL2Questions(questions);
    } else {
      if (no_quote) {
        closeModal?.();
        navigateToThankYou("/thank-you?status=failed");
      } else if (selectedInsurer.isImmediatePurchaseAvailable) {
        if (onImmediatePurchaseSubmit) {
          closeModal?.();
          onImmediatePurchaseSubmit({ quote_uuid, company_uuid });
        } else {
          closeModal?.();
          const params = new URLSearchParams();
          if (quote_uuid) params.set("quote_uuid", quote_uuid);
          if (company_uuid) params.set("company_uuid", company_uuid);
          router.replace(`/quotes/purchase-flow?${params.toString()}`);
        }
      } else {
        closeModal?.();
        if (no_quote) {
          navigateToThankYou(
            `/thank-you?status=failed&quote_uuid=${quote_uuid}&quote_item_uuid=${_selected_quote?.quote_item_uuid}`,
          );
        } else
          navigateToThankYou(
            `/thank-you?status=progress&quote_uuid=${quote_uuid}&quote_item_uuid=${_selected_quote?.quote_item_uuid}`,
          );
      }
    }
  };

  useEffect(() => {
    (async () => {
      const _selected_quote = JSON.parse(
        sessionStorage.getItem("_selected_quote"),
      );
      const { userId, company_id, product } = insurerQuoteDetails;

      if (currentProduct.id && currentClient) {
        const data = await getL2AnswerByProductId({
          productId: currentProduct.id || product,
          userId: currentClientId || userId,
          company_id: currentClient.company_id || company_id,
          quote_item_uuid: _selected_quote?.quote_item_uuid,
        });

        if (data && data?.questionAnswers) {
          setClientFormId(data.id || null);
          const answerFrom = {};

          data.questionAnswers.forEach((item) => {
            answerFrom[item.question.id] = {
              value: item.answerId,
              name: JSON.parse(item.answerText),
            };
          });

          setFormData(answerFrom);
        } else {
          setClientFormId(null);
          setFormData({});
        }
      }
    })();
  }, [currentProduct.id, currentClient]);

  const renderQuestions = (questions) => {
    return questions.map((question) => {
      return (
        <>
          {question.questionType === "boolean" ? (
            <Controls.BooleanRadio
              label={question.questionLabel}
              tooltip={question.tool_tip}
              name={question.id}
              options={question?.options}
              image={question?.image}
              selectedValue={
                formData[question.id]?.name ? formData[question.id].name : null
              }
              required={question.is_optional}
              onChange={(option) => {
                handleChange(question.id, {
                  value: option.id,
                  name: option.value,
                });
              }}
              error={errors[question.id]}
            />
          ) : question.questionType === "text" ? (
            <Controls.FloatInput
              id={question.questionLabel}
              label={question.questionLabel}
              tooltip={question.tool_tip}
              type="text"
              placeholder="&nbsp;"
              required
              key={question.id}
              value={formData[question.id]?.name || ""}
              onChange={(event) => {
                handleChange(question.id, {
                  value: null,
                  name: event.target.value,
                });
              }}
              errors={errors[question.id]}
            />
          ) : question.questionType === "drop-down" ? (
            question?.optionType === "businessLocationName" ? (
              <LocationShell>
                <LocationQuestion
                  question={question}
                  handleChange={(x, id, value) => handleChange(id, value)}
                  value={formData[question.id] || {}}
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
              </LocationShell>
            ) : question?.optionType === "subsidiaryName" ? (
              <LocationShell>
                <LocationQuestion
                  question={question}
                  handleChange={(x, id, value) => handleChange(id, value)}
                  value={formData[question.id] || {}}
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
              </LocationShell>
            ) : (
              <>
                <Controls.SelectDropdown
                  id={question.id}
                  label={question.questionLabel}
                  options={question.options.map((item) => ({
                    ...item,
                    value: item.id,
                    storedValue: item.storedValue,
                    name:
                      item.displayValue ||
                      item.value ||
                      item.fullName ||
                      item.name,
                  }))}
                  getOptions={(query) => {
                    if (query) {
                      return question.options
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
                      return question.options.map((item) => ({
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
                    handleChange(question.id, selectedOption);
                  }}
                  search
                  value={formData[question.id]}
                  required
                  tooltip={question.tool_tip}
                  error={errors[question.id]}
                  customClass="mb-4"
                />

                {question?.description && (
                  <QuestionInfo text={question?.description} />
                )}
              </>
            )
          ) : question.questionType === "date" && Controls.DateField ? (
            <Controls.DateField
              label={question.questionLabel}
              tooltip={question.tool_tip}
              required={!question.is_optional}
              value={formData[question.id]?.name}
              onChange={(iso) => {
                handleChange(question.id, { value: null, name: iso });
              }}
              error={errors[question.id]}
            />
          ) : question.questionType === "date" ? (
            <Island>
              <Form.Group className="dateFormGroup mb-4">
                <LocalizationProvider
                  dateAdapter={AdapterDayjs}
                  adapterLocale="en-gb"
                >
                  <DatePicker
                    label={question.questionLabel}
                    value={
                      formData[question.id]?.name
                        ? dayjs(formData[question.id].name)
                        : null
                    }
                    onChange={(value) => {
                      handleChange(question.id, { value: null, name: value });
                    }}
                    style={{ borderRadius: 10 }}
                    renderInput={(params) => <TextField {...params} />}
                  />
                </LocalizationProvider>
                {errors[question.id] && (
                  <span className="small text-danger">
                    * {errors[question.id]}
                  </span>
                )}
              </Form.Group>
            </Island>
          ) : null}
          {question.children?.length > 0 &&
            renderQuestions(
              question.children.filter(
                (item) =>
                  item?.enableWhenParentAnswerIs ==
                  formData[question.id]?.value,
              ),
            )}
        </>
      );
    });
  };

  if (Layout) {
    return (
      <Layout submit={{ onClick: handleContinue, disabled: hasRequiredQuestionsWithoutAnswers }}>
        {renderQuestions(l2Questions)}
      </Layout>
    );
  }

  return (
    <FormCard customClass={formCardClass}>
      {editL2Question === true ? null : (
        <div
          className={`${progress.progressDiv} ${progress.editProgress} ${progress.smallProgress} ${progress.noLabel} ${progress.warning} ${fromProgressClass}`}
        >
          <ProgressBar now={50} />
        </div>
      )}
      <FormBody customClass={formBodyClass}>
        <Form>
          <div className={form.commonForm}>
            {renderQuestions(l2Questions)}
            <div className={formButtonClass}>
              <Row className="align-items-center">
                <Col md={12}>
                  <ButtonItem
                    id="l2-question-continue-btn"
                    title="Continue"
                    variante="orange"
                    size="medium"
                    rightIcon={<ArrowRight />}
                    className="w-100"
                    onClick={handleContinue}
                    disabled={hasRequiredQuestionsWithoutAnswers}
                  />
                </Col>
              </Row>
            </div>
          </div>
        </Form>
        {/*<FormLoader />*/}
      </FormBody>
    </FormCard>
  );
}
