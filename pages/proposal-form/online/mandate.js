import React, { useContext, useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import {
  NEXT_IMAGE_BASE_URL,
  PF_STATUS,
  popupOpenWithCheckingPermission,
} from "@/utils";

import { Container, Row, Col, Form } from "react-bootstrap";

import HeaderPlain from "@/component/v3/HeaderPlain";
import FooterPlain from "@/component/v3/Footer";

import dayjs from "dayjs";
import "dayjs/locale/en-gb";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import TextField from "@mui/material/TextField";

import ProposalFormNav from "@/component/ProposalFormElements/ProposalFormNav";
import TextImageCard from "@/component/ProposalFormElements/TextImageCard";
import MandateLetterCard from "@/component/ProposalFormElements/MandateLetterCard";
import ProposalUploadButton from "@/component/ProposalFormElements/ProposalUploadButton";
import ButtonItem from "@/component/BIDashboard/DashboardElements/ButtonItem";

import ArrowForwardIcon from "@/component/Icons/ArrowForward";
import CheckFillIcon from "@/component/Icons/CheckFill";

import buttonStyle from "@/component/BIDashboard/DashboardElements/ButtonItem/style.module.css";
import StateContext from "@/StateContext";
import {
  updateProposalFileAnswer,
  updateUserProposalForm,
} from "@/services/clientService";
import { toast } from "react-toastify";
import { getPolicyWordings } from "@/services/productService";
import ProposalFormHeading from "@/component/ProposalFormElements/ProposalFormHeading";
import style from "./style.module.css";
import ProposalQuestionCard from "@/component/ProposalFormElements/ProposalQuestionCard";
import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;
import form from "@/assets/css/form.module.css";
import { useSearchParams } from "next/navigation";
import {
  downloadFile,
  getPolicyDetails,
  getProposalFormAnswerAPI,
} from "@/services/dashboardService";
import ProposalUploadAlert from "@/component/ProposalFormElements/ProposalUploadAlert";

export default function ProposalFormOnlineMandate() {
  const router = useRouter();
  const { ProposalQuestion, currentClientId, proposalForm } =
    useContext(StateContext);
  const [isSuccessFileUpload, setIsSuccessFileUpload] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [body, setBody] = useState({});
  const [fileName, setFileName] = useState("");
  const [downloadPFLink, setDownloadPFLink] = useState("");
  const [policyDetails, setPolicyDetails] = useState({});

  const searchParam = useSearchParams();
  const policyId = searchParam.get("policyId") || "";
  const companyName = searchParam.get("companyName") || "";
  const companyId = searchParam.get("companyId") || "";
  const userId = searchParam.get("userId") || currentClientId;

  function hasFileRequiredQuestion(sections) {
    return sections.some((section) =>
      section.question.some((qes) => qes.isFileRequired)
    );
  }

  const goToNextPage = () => {
    if (!policyDetails?.mandateLetter)
      router.push(`/dashboard/sign-mandate-letter?policyId=${policyId}`);
    else {
      router.push("/proposal-form/end?mode=online");
    }
  };

  useEffect(() => {
    (async () => {
      if (policyId) {
        const res = await getPolicyDetails({ policyId });
        if (res.status == 401) {
          router.push("/dashboard/login");
        } else if (res.status === 200) {
          const data = await res.json();
          setPolicyDetails(data);
          setDownloadPFLink(data.proposalForm);
        }
      }
    })();
  }, [policyId]);

  const handleDownload = () => {
    downloadFile(downloadPFLink).then((res) =>
      popupOpenWithCheckingPermission(res.imageUrl, "_blank")
    );
  };

  const handleFileUpload = async (event, additionalFile) => {
    if (event.target.files?.length && policyId) {
      setFileName(event.target.files[0].name);
      const formData = new FormData();
      formData.append("file", event.target.files[0]);
      formData.append("policyId", policyId);

      if (additionalFile) formData.append("additionalFile", additionalFile);

      const res = await updateUserProposalForm(formData);

      if (additionalFile) {
        return res;
      }

      if (res.message) {
        toast.success(res.message);
      }
    }
  };

  const handleProposalUpload = (event) => {
    // signed pf file upload
    setIsSuccessFileUpload(true);
    handleFileUpload(event, false);
  };

  const uploadQuestionFile = async (event, questionId, questionLabel) => {
    if (event.target.files) {
      const res = await handleFileUpload(event, true);
      setBody({
        ...body,
        [questionId]: {
          file: res.imageUrl,
          name: event.target.files[0].name,
          policyId: policyId,
          proposalFormQuestionId: questionId,
        },
      });
    }
  };

  const handleDocumentsSubmit = async () => {
    let obj = Object.values(body);
    const res = await updateProposalFileAnswer(obj);
    if (res) {
      setIsSuccess(true);
    }
  };

  useEffect(() => {
    (async () => {
      if (proposalForm?.id && userId) {
        const res = await getProposalFormAnswerAPI({
          userId: userId,
          companyName: companyName,
          proposalFormId: proposalForm?.id,
          policyId: parseInt(policyId),
          company_id: companyId,
        });
        let formDataTemp = {};
        let formDataTable = {};
        res?.answers?.forEach((answer) => {
          if (answer.question.questionType === "table") {
            formDataTable[answer.answerId] = {
              questionId: answer.question.id,
              answerText: JSON.parse(answer.answerText),
              answerId: answer.answerId,
              anvilIdentifierKey: answer.anvilKey,
            };
            formDataTemp[answer.question.id] = formDataTable;
          } else
            formDataTemp[answer.question.id] = {
              name: JSON.parse(answer.answerText),
              value: answer.answerId,
              anvilIdentifierKey: answer.anvilKey,
            };
        });
        setFormData(formDataTemp);
      }
    })();
  }, [proposalForm?.id, userId]);

  const _renderQuestion = (
    question,
    idx,
    childQuestion = false,
    parentId = null
  ) => {
    return question.isFileRequired &&
      (!parentId ||
        (parentId &&
          formData[parentId]?.value == question.enableWhenParentAnswerIs)) ? (
      <ProposalQuestionCard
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
        onChange={(object) => {}}
        value={
          question.questionType === "check-box"
            ? formData[question.id]
            : formData[question.id]?.value || ""
        }
        errorText={errors ? errors[question?.id] : ""}
        isError={errors && errors[question?.id]}
      >
        {question.toolTip ? (
          <p style={{ marginBottom: 10 }}>{question.toolTip}</p>
        ) : null}
        {
          question.questionType === "drop-down" ? (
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
                onChange={(value, option) => {}}
                value={formData[question.id]?.name || ""}
                required
              />
            </Form.Group>
          ) : (!question.isReadOnly && question.questionType === "text") ||
            question.questionType === "text-area" ? (
            <Form.Group className="floatFormGroup">
              <Form.Control
                className={`${form.formInput}`}
                type="text"
                placeholder="&nbsp;"
                required
                disabled={true}
                maxLength={question.options[0]?.maxLength}
                onChange={(event) => {}}
                value={formData[question.id]?.name || ""}
                {...(question.questionType === "text-area"
                  ? { as: "textarea" }
                  : {})}
              />
            </Form.Group>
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
                    onChange={(value) => {}}
                    renderInput={(params) => <TextField {...params} />}
                  />
                ) : (
                  <DatePicker
                    label={""}
                    onChange={(value) => {}}
                    renderInput={(params) => <TextField {...params} />}
                  />
                )}
              </LocalizationProvider>
            </Form.Group>
          ) : question.questionType === "table" ? null : null //   renderTable(question.options, question)
        }

        <ProposalUploadButton
          title=""
          btnText="Upload File"
          uploadFileName={body[question?.id]?.name}
          onClick={(e) =>
            uploadQuestionFile(e, question.id, question.questionLabel)
          }
        />

        {question?.children?.length
          ? question?.children?.map((childQuestion, index) =>
              _renderQuestion(
                childQuestion,
                `${idx}_${index}`,
                true,
                question.id
              )
            )
          : null}
      </ProposalQuestionCard>
    ) : null;
  };

  return (
    <>
      <Head>
        <title>Mandate Letter | Online Proposal Form</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <HeaderPlain talkExpert="true" />
      <section className="proposalFormMandateBlock sectionPadding py-4 py-md-5">
        <Container>
          <Row className="justify-content-center">
            <Col xl={11} xxl={11}>
              <ProposalFormNav page="3.1.3" />
              {/* Download Proposal Form */}
              {policyDetails?.proposal_form_details?.status !=
                PF_STATUS.SIGNED && (
                <Row className="g-4 g-xl-5">
                  <Col lg={12}>
                    <TextImageCard
                      icon={<CheckFillIcon iconColor="yellow" />}
                      title="We're almost there!"
                      description={[
                        "Great! You’ve filled your proposal form and are one step closer to shielding your business. Please download the confirmed proposal form, sign it  This will help authorise and authenticate the form from your end.",
                      ]}
                      imgSrc={`https://${NEXT_IMAGE_BASE_URL}/proposalForm/almostDoneImg.svg`}
                      imgPosition="right"
                      width={300}
                      height={264}
                    />
                  </Col>
                  <Col lg={7} xxl={6}>
                    <ButtonItem
                      title="Download Proposal Form"
                      type="button"
                      customClass={` m-0 mb-4 px-2 ${buttonStyle.btnBlue} ${buttonStyle.btnBig}`}
                      onClick={handleDownload}
                    />
                    <ProposalUploadButton
                      uploadFileName={fileName}
                      title="Already Downloaded and signed the Proposal Form? Upload it here:"
                      btnText="Upload Proposal Form"
                      onClick={handleProposalUpload}
                    />
                  </Col>
                </Row>
              )}

              {/* Additional Document Proof */}
              {hasFileRequiredQuestion(ProposalQuestion) && (
                <section className="proposalFormOnlineBlock sectionPadding py-4 py-md-5">
                  <ProposalFormHeading title={"Additional Document Proof"} />
                  <p className={`${style.subtitle} mt-3 mb-5`}>
                    Great! You’ve filled your proposal form and are one step
                    closer to shielding your business. Some questions you
                    answered require a document of authetication. This will help
                    verify the details in order to provide a faster policy.
                  </p>
                  {ProposalQuestion?.map((item, index) => {
                    return item.question.map((question, idx) =>
                      _renderQuestion(question, idx)
                    );
                  })}
                  <ButtonItem
                    title="Documents Confirmed"
                    type="button"
                    iconPosition="right"
                    customClass={`m-0 mt-4 px-2 ${buttonStyle.btnDark} ${buttonStyle.btnBig}`}
                    onClick={handleDocumentsSubmit}
                  ></ButtonItem>
                  {isSuccess && (
                    <p className={`${style.subtitleGreen} mt-4`}>
                      Congratulations! You have submitted all your documents. In
                      case of any discrepancy, our Customer Success Team will
                      reach out to you. In case there is any change you want to
                      make, you can mail us on the same.
                    </p>
                  )}
                </section>
              )}

              {/* Download Mandate Letter */}
              {/* <Row className="g-4 g-xl-5">
                <Col lg={12}>
                  {!policyDetails.mandateLetter && (
                    <MandateLetterCard
                      cardType="Online"
                      customClass="mt-4 mt-xl-5"
                    >
                      <ProposalUploadButton
                        title="Already Downloaded and signed the document? Upload it here:"
                        btnText="Upload Mandate Letter"
                        setIsSuccessFileUpload={setIsSuccessFileUpload}
                      />
                    </MandateLetterCard>
                  )}
                  <ButtonItem
                    title="Final Submission"
                    type="button"
                    iconPosition="right"
                    customClass={`m-0 mt-4 px-2 ${buttonStyle.btnDark} ${buttonStyle.btnBig}`}
                    onClick={goToNextPage}
                    disabled={!isSuccessFileUpload}
                  >
                    <ArrowForwardIcon />
                  </ButtonItem>
                </Col>
              </Row> */}
              <Row className="g-4 g-xl-5">
                <Col lg={12}>
                  <ButtonItem
                    title={
                      !policyDetails?.mandateLetter
                        ? "Sign Mandate Letter"
                        : "Final Submission"
                    }
                    type="button"
                    iconPosition="right"
                    customClass={`m-0 mt-4 px-2 ${buttonStyle.btnDark} ${buttonStyle.btnBig}`}
                    onClick={goToNextPage}
                    disabled={!isSuccessFileUpload}
                  >
                    <ArrowForwardIcon />
                  </ButtonItem>
                </Col>
              </Row>
            </Col>
          </Row>
        </Container>
      </section>
      <FooterPlain />
    </>
  );
}
