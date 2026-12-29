import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/router";
import {
  Row,
  Col,
  Form,
  FloatingLabel,
  Button,
  ProgressBar,
} from "react-bootstrap";
import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;
import QuestionInfo from "@/component/FormElements/QuestionInfo";
import QuestionAlert from "@/component/FormElements/QuestionAlert";
import form from "@/assets/css/form.module.css";
import StateContext from "@/StateContext";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import {
  getClientFromDetails,
  updateClientFromDetails,
} from "@/services/questionService";
import { Skeleton } from "@mui/material";
import BusinessLocationNameQuestion from "../BusinessLocationNameQuestion";
import progress from "@/assets/css/progress.module.css";
import { orderBy } from "@/utils";
import ProjectValue from "../ProjectValue";
import WorkmenDetails from "../WorkmenDetails";
import SectionContent from "../SectionContent";
import BuildingTypeValue from "../BuildingTypeValue";
import FLOPStock from "../FLOPStock";
import desCheckStyle from "@/assets/css/descriptionCheckbox.module.css";

const FLOP = [
  [
    {
      id: 1,
      sequence: 1,
      section: 1,
      questionLabel: "Pin Code",
      questionType: "text",
      optionType: "custom",
      options: [],
    },
    {
      id: 2,
      sequence: 2,
      section: 1,
      questionLabel: "Building",
      questionType: "fire-building",
      optionType: "custom",
      options: [],
    },
  ],
  [
    {
      id: 3,
      sequence: 3,
      section: 2,
      questionLabel: "Fire Content",
      questionType: "fire-content",
      optionType: "custom",
      options: [],
    },
  ],
  [
    {
      id: 3,
      sequence: 3,
      section: 3,
      questionLabel: "Fire Stock",
      questionType: "fire-stock",
      optionType: "custom",
      options: [],
    },
  ],
];
const MLOP = [
  [
    // {
    //   id: 1,
    //   sequence: 1,
    //   section: 1,
    //   questionLabel: "Industry type",
    //   questionType: "drop-down",
    //   optionType: "custom",
    //   options: [],
    // },
    {
      id: 2,
      sequence: 2,
      section: 1,
      questionLabel: "machinery-value",
      questionType: "machinery-value",
      optionType: "custom",
      options: [],
    },
  ],
  [
    {
      id: 3,
      sequence: 3,
      section: 2,
      questionLabel: "Do you want to opt for Air Freight cover?",
      questionType: "boolean",
      optionType: "custom",
      options: [
        {
          createdAt: "2023-09-28T00:16:19.022Z",
          updatedAt: "2023-10-03T23:41:21.320Z",
          enabled: true,
          updatedBy: null,
          id: 1,
          sequence: 1,
          value: "Yes",
          showText: null,
          noQuote: true,
          insurers: [],
        },
        {
          createdAt: "2023-09-28T00:16:19.028Z",
          updatedAt: "2023-10-03T23:41:21.327Z",
          enabled: true,
          updatedBy: null,
          id: 2,
          sequence: 2,
          value: "No",
          showText: null,
          noQuote: true,
          insurers: [],
        },
      ],
    },
    {
      id: 4,
      sequence: 4,
      section: 2,
      questionLabel: "Do you want to opt for Custom Duty cover?",
      questionType: "boolean",
      optionType: "custom",
      options: [
        {
          createdAt: "2023-09-28T00:16:19.022Z",
          updatedAt: "2023-10-03T23:41:21.320Z",
          enabled: true,
          updatedBy: null,
          id: 3,
          sequence: 1,
          value: "Yes",
          showText: null,
          noQuote: true,
          insurers: [],
        },
        {
          createdAt: "2023-09-28T00:16:19.028Z",
          updatedAt: "2023-10-03T23:41:21.327Z",
          enabled: true,
          updatedBy: null,
          id: 4,
          sequence: 2,
          value: "No",
          showText: null,
          noQuote: true,
          insurers: [],
        },
      ],
    },
  ],
];

/** The Fill Form's questions by product, one list per section (also drawn inline by the BimaNetra onboarding). */
export const FIRE_FORM_SECTIONS = { FLOP, MLOP };

export const FireForm = (props) => {
  const router = useRouter();
  const {
    currentClient,
    currentClientId,
    currentProduct,
    setLimitOfLiabilityValue,
    setSelectedInsurer,
    setInsurerQuote,
    setInsurerNoQuotes,
  } = useContext(StateContext);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({});
  const [clientFormId, setClientFormId] = useState(null);
  const [L1Questions, setL1Questions] = useState([]);
  const [currentSection, setCurrentSection] = useState(1);
  const [questionLoading, setQuestionLoading] = useState(true);
  const [isShowText, setIsShowText] = useState("");
  const [sectionWiseQuestion, setSectionWiseQuestion] = useState([]);

  useEffect(() => {
    let section = FIRE_FORM_SECTIONS;
    setSectionWiseQuestion(section[currentProduct.shortName]);

    if (section[currentProduct.shortName].length) {
      let questions = section[currentProduct.shortName][0];
      setL1Questions(questions);
      setCurrentSection(1);
    }
    setQuestionLoading(false);
  }, []);

  useEffect(() => {
    (async () => {
      if (currentProduct.id && currentClient) {
        const data = await getClientFromDetails({
          productId: currentProduct.id,
          userId: currentClientId,
          companyName: currentClient.companyName,
        });
        const answerFrom = {};

        data.forEach((item) => {
          answerFrom[item.section] = {};
          let answerArr = JSON.parse(item?.answers || []);

          answerArr.forEach((answerItem) => {
            answerFrom[item.section][answerItem.questionId] = {
              name: answerItem.answerText,
              value: answerItem.answerId,
            };
          });
        });

        setFormData(answerFrom);
      }
    })();
  }, [currentProduct.id, currentClient]);

  function handleChange(question, id, selectedOption) {
    let formDataUpdate = formData;
    if (
      question?.questionType === "boolean" &&
      selectedOption?.name?.toLowerCase() != "yes" &&
      question?.children
    ) {
      question?.children?.forEach((item) => {
        if (formDataUpdate[currentSection])
          formDataUpdate[currentSection][item.id] = { value: null, name: "" };
        else
          formDataUpdate[currentSection] = {
            [item.id]: { value: null, name: "" },
          };
      });
    }

    if (formDataUpdate[currentSection])
      formDataUpdate[currentSection][id] = selectedOption;
    else
      formDataUpdate[currentSection] = {
        [id]: selectedOption,
      };
    setFormData({
      ...formDataUpdate,
    });
  }

  async function postL1Answer() {
    // let _errors = {};
    // let isError = false;

    // L1Questions.forEach((question) => {
    //   if (!formData[currentSection] || !formData[currentSection][question.id]) {
    //     _errors[question.id] = "This field is required!";
    //     isError = true;
    //   }
    // });
    // setErrors(_errors);

    // if (Object.keys(_errors).length > 0) {
    //   return;
    // }

    let questionOptions =
      formData[currentSection] &&
      Object.keys(formData[currentSection]).map((item) => ({
        questionId: item,
        answerText: formData[currentSection][item].name,
        answerId: formData[currentSection][item].value,
      }));

    let body = {
      product: currentProduct.id,
      userId: currentClientId,
      companyName: currentClient.companyName,
      section: currentSection,
      answers: JSON.stringify(questionOptions),
    };
    if (sectionWiseQuestion.length === currentSection) body.completed = true;

    let l1AnswersRes = await updateClientFromDetails(body);

    if (sectionWiseQuestion.length > currentSection) {
      let questions = orderBy(sectionWiseQuestion[currentSection], "sequence");
      setL1Questions(questions);
      setCurrentSection((currentSection) => currentSection + 1);
    } else {
      props.handleSubmit(true);
    }
  }

  const renderQuestion = (questions) => {
    return questions.map((question) =>
      question.questionType === "machinery-value" ? (
        <SectionContent
          key={question.questionType}
          type="MBP"
          questionAnswer={
            formData[currentSection]
              ? formData[currentSection][question.id]
              : { name: {}, value: null }
          }
          question={question}
          handleChangeAnswer={handleChange}
        />
      ) : question.questionType === "marine-annual-turnover" ? (
        <SectionContent
          type="STOP"
          questionAnswer={
            formData[currentSection]
              ? formData[currentSection][question.id]
              : { name: {}, value: null }
          }
          question={question}
          handleChangeAnswer={handleChange}
        />
      ) : question.questionType === "fire-content" ? (
        <SectionContent
          type="FLOP"
          questionAnswer={
            formData[currentSection]
              ? formData[currentSection][question.id]
              : { name: {}, value: null }
          }
          question={question}
          handleChangeAnswer={handleChange}
        />
      ) : question.questionType === "fire-stock" ? (
        <FLOPStock
          questionAnswer={
            formData[currentSection]
              ? formData[currentSection][question.id]
              : { name: {}, value: null }
          }
          question={question}
          handleChangeAnswer={handleChange}
        />
      ) : question.questionType === "fire-building" ? (
        <BuildingTypeValue
          questionAnswer={
            formData[currentSection]
              ? formData[currentSection][question.id]
              : { name: {}, value: null }
          }
          question={question}
          handleChangeAnswer={handleChange}
        />
      ) : question.questionType === "employee-details" ? (
        <WorkmenDetails
          questionAnswer={
            formData[currentSection]
              ? formData[currentSection][question.id]
              : { name: {}, value: null }
          }
          question={question}
          handleChangeAnswer={handleChange}
        />
      ) : question.questionType === "project-value" ? (
        <ProjectValue
          questionAnswer={
            formData[currentSection]
              ? formData[currentSection][question.id]
              : { name: {}, value: null }
          }
          question={question}
          handleChangeAnswer={handleChange}
        />
      ) : question.questionType === "text" ? (
        <Form.Group className="floatFormGroup mb-4">
          <FloatingLabel
            controlId={question.questionLabel}
            label={question.questionLabel}
          >
            <Form.Control
              className={`${form.formInput}`}
              type="text"
              placeholder="&nbsp;"
              required
              value={
                formData[currentSection]
                  ? formData[currentSection][question.id]?.name
                  : ""
              }
              onChange={(event) =>
                handleChange(question, question.id, {
                  name: event.target.value,
                  id: null,
                })
              }
            />
          </FloatingLabel>
          {errors[question.id] && (
            <span className="small text-danger">* {errors[question.id]}</span>
          )}

          {question?.description && (
            <QuestionInfo>{question?.description}</QuestionInfo>
          )}
        </Form.Group>
      ) : question.questionType === "drop-down" ? (
        question?.optionType === "businessLocationName" ? (
          <BusinessLocationNameQuestion
            question={question}
            handleChange={handleChange}
            value={
              formData[currentSection]
                ? formData[currentSection][question.id]
                : {}
            }
          />
        ) : question?.optionType === "subsidiaryName" ? (
          <BusinessLocationNameQuestion
            question={question}
            handleChange={handleChange}
            value={
              formData[currentSection]
                ? formData[currentSection][question.id]
                : {}
            }
          />
        ) : (
          <>
            <Form.Group
              className={`selectDropDiv searchDropDiv mb-4 ${
                formData[currentSection] &&
                !formData[currentSection][question.id]?.value == ""
                  ? "selectedDropDiv"
                  : null
              }`}
            >
              <SelectSearch
                id={question.id}
                options={question.options.map((item) => ({
                  value: item.id,
                  name: item.value || item.name,
                }))}
                name={question.optionType}
                placeholder="Search by keyword"
                onChange={(selectedValue, selectedOption) => {
                  question.optionType === "industry" &&
                    setIndustryValue(selectedOption);
                  question.optionType === "limitOfLiability" &&
                    setLimitOfLiabilityValue(selectedOption);
                  handleChange(question, question.id, selectedOption);
                }}
                search
                value={
                  formData[currentSection]
                    ? formData[currentSection][question.id]?.value
                    : ""
                }
                required
              />
              <label>{question.questionLabel}</label>
              {errors[question.id] && (
                <span className="small text-danger">
                  * {errors[question.id]}
                </span>
              )}
            </Form.Group>

            {question?.description && (
              <QuestionInfo>{question?.description}</QuestionInfo>
            )}

            {question?.children &&
              formData[currentSection] &&
              formData[currentSection][question.id]?.name?.toLowerCase() ===
                "yes" &&
              renderQuestion(question.children)}
          </>
        )
      ) : question.questionType === "boolean" ? (
        <>
          <Form.Group className="mb-4">
            <Form.Label
              htmlFor={question.questionLabel}
              className={`${form.formLabel}`}
            >
              {question.questionLabel}
            </Form.Label>
            {question?.options?.map((option) => (
              <Form.Check
                key={option.id}
                onClick={() => {
                  option.showText && setIsShowText(option.showText);
                  handleChange(question, question.id, {
                    value: option.id,
                    name: option.value,
                  });
                }}
                inline
                type="radio"
                id={option.id}
                name={question.questionLabel}
                checked={
                  (formData[currentSection] &&
                    formData[currentSection][question.id]?.name) ===
                  option.value
                }
                label={option.value}
                value={option.value}
                className={`${form.formCheckRadio}`}
              />
            ))}
            {errors[question.id] && (
              <span className="small text-danger">* {errors[question.id]}</span>
            )}
          </Form.Group>

          {question?.description && (
            <QuestionInfo>{question?.description}</QuestionInfo>
          )}

          {isShowText != "" &&
            formData[currentSection] &&
            formData[currentSection][question.id]?.name && (
              <QuestionAlert
                value={
                  (formData[currentSection] &&
                    formData[currentSection][
                      question.id
                    ]?.name?.toLowerCase()) === "yes"
                    ? "success"
                    : "error"
                }
                text={isShowText}
              />
            )}

          {question?.children &&
            formData[currentSection] &&
            formData[currentSection][question.id]?.name?.toLowerCase() ===
              "yes" &&
            renderQuestion(question.children)}
        </>
      ) : question.questionType === "number" ? (
        <Form.Group
          className={`floatFormGroup floatRuppeIconGroup ${
            formData[currentSection] && formData[currentSection][question.id]
              ? desCheckStyle.active
              : null
          }`}
        >
          <FloatingLabel
            controlId={question.questionLabel}
            label={question.questionLabel}
          >
            <Form.Control
              className={`${form.formInput}`}
              type="number"
              inputMode="numeric"
              placeholder="&nbsp;"
              required
              onWheel={(e) => e.currentTarget.blur()}
              onChange={(event) => {
                handleChange(question, question.id, {
                  name: event.target.value,
                  id: null,
                });
              }}
            />
          </FloatingLabel>
        </Form.Group>
      ) : null
    );
  };

  return (
    <div className={`${form.entrDtlsFormFirst}`}>
      <div className={`${form.frmBack}`}>
        <Row className="align-items-center gap-4 gap-lg-2">
          <Col>
            <span
              className={`${form.frmBackLink}`}
              onClick={() => {
                if (currentSection > 1) {
                  let questions = sectionWiseQuestion[currentSection - 2];
                  setCurrentSection(currentSection - 1);
                  setL1Questions(questions);
                } else {
                  props.handleSubmit(false);
                }
              }}
            >
              {
                <Image
                  src={`https://${NEXT_IMAGE_BASE_URL}/icons/arrowBack.svg`}
                  width={27}
                  height={16}
                  alt="Back Arrow"
                />
              }
              Fire Policy Form
            </span>
          </Col>
          <Col md="auto">
            <div
              className={`${progress.progressDiv} ${progress.smallProgress} ${progress.noRadiusProgress} ${progress.noLabel} ${progress.warning}`}
            >
              <ProgressBar
                style={{ color: "red" }}
                now={((currentSection + 1) / sectionWiseQuestion.length) * 100}
              />
            </div>
          </Col>
        </Row>
      </div>
      <Form id="fireForm">
        {questionLoading && (
          <>
            <Skeleton
              variant="rectangular"
              width={435}
              height={56}
              className="mb-4"
            />
            <Skeleton
              variant="rectangular"
              width={435}
              height={56}
              className="mb-4"
            />
            <Skeleton
              variant="rectangular"
              width={435}
              height={56}
              className="mb-4"
            />
            <Skeleton
              variant="rectangular"
              width={435}
              height={56}
              className="mb-4"
            />
          </>
        )}

        {renderQuestion(L1Questions)}

        <div className={`${form.fromButtonDiv} d-sm-flex`}>
          <Button
            variant="primary"
            className={`btnCommon yellowBtn ${form.formBtn} `}
            style={{
              backgroundColor: "#E7EAF1",
              border: "0px solid #0E2B72",
              width: "100%",
              boxShadow: "0px 0px 0px",
              textAlign: "center",
              margin: "0px 10px",
              display: "flex",
              fontWeight: 600,
              justifyContent: "center",
            }}
            type="button"
            onClick={postL1Answer}
          >
            Continue
          </Button>
        </div>
      </Form>
    </div>
  );
};
