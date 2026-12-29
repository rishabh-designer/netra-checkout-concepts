import React, { useContext, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { Form } from "react-bootstrap";

import FormCard from "@/component/v3/FormElements/FormCard";
import FormHeader from "@/component/v3/FormElements/FormHeader";
import FormBody from "@/component/v3/FormElements/FormBody";
import FormFooter from "@/component/v3/FormElements/FormFooter";
import BackButton from "@/component/v3/FormElements/BackButton";
import SectionHeading from "@/component/v3/SectionHeader";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import ButtonItem from "@/component/v3/Button";

import CloseIcon from "@/component/v3/Icons/CloseIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

import style from "./style.module.css";
import { sendCaseStudy } from "@/services/emailVerfily";

export default function CaseStudyForm({ handleClose, case_study_details_id }) {
  const [email, setEmail] = useState("");
  const [isSubmitSuccesfully, setIsSubmitSuccesfully] = useState(false);

  const handleNewLatter = () => {
    if (!email) {
      setEmail("Email is required");
      return;
    }

    sendCaseStudy({
      email,
      case_study_details_id,
    }).then((res) => {
      if (res.status) setIsSubmitSuccesfully(true);
    });

  };
  return (
    <FormCard>
      <BackButton
        icon={<CloseIcon />}
        closeButton={true}
        position="right"
        onClick={handleClose}
      />
      <FormHeader>
        <SectionHeading
          heading={`Stay up to date <br/><span>Send it straight to your inbox</span>`}
          size="medium"
        />
        <div className={style.cnfrmHdng}>
          {!isSubmitSuccesfully ? (
            <p>Please enter your email address</p>
          ) : (
            <p>
              Congratulations! The Case study is sent to{" "}
              <Link href="#">
                {email}
              </Link>
            </p>
          )}
        </div>
      </FormHeader>
      <FormBody>
        <div className={style.formMinHeight}>
          {!isSubmitSuccesfully ? (
            <Form id="caseStudyForm">
              <FloatInput
                id="inputEmail"
                name="name"
                label="Email Address"
                type="email"
                required={true}
                onChange={(event) => setEmail(event.target.value)}
                customClass="mb-4"
              />
              <ButtonItem
                title="Continue"
                variante="secondary"
                size="medium"
                rightIcon={<ArrowRight />}
                onClick={handleNewLatter}
                className="w-100"
              />
            </Form>
          ) : null}
        </div>
      </FormBody>
      <FormFooter now={isSubmitSuccesfully ? 100 : 40} />
    </FormCard>
  );
}
