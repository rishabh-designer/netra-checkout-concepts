import { SUPPORT_PHONE_LINK } from "@/constant";
import React, { useContext, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import StateContext from "@/StateContext";

import GetPaymentLinkButton from "@/component/v4/CommonButtons/GetPaymentLinkButton";
import ButtonItem from "@/component/v3/Button";
import WhyBuyFromBimaKavach from "@/component/v4/WhyBuyFromBimaKavach";
import ArrowRightIcon from "../Icons/ArrowRightIcon";
import Breadcrumbs from "@/component/v3/Breadcrumbs";

import style from "./style.module.css";
import { useRouter } from "next/router";
import {
  MIXPANEL_THANK_YOU_ACTIONS,
  trackThankYouPageAction,
} from "@/utils/analytics/mixpanel";

const ThankYouCard = ({
  title = "Quote Selected! Sit Back While We Call You.",
  description = "Thanks. We have saved your quote. Here is what is next:",
  contactEmail = "namaste@bimakavach.com",
  showInsurer = false,
  insurerData,
  productData,
  showWhyBuy = true,
  enforceProductRedirect = true,
  className = "",
  journeyType = "",
  children,
}) => {
  const router = useRouter();
  const { selectedInsurer, currentProduct } = useContext(StateContext);
  const insurerDetails = insurerData || selectedInsurer || {};
  const activeProduct = productData || currentProduct;
  const hasInsurer = Boolean(insurerDetails?.name);
  const helpTextLabel = insurerDetails?.helpText;
  const helpTextValue = insurerDetails?.helpTextValue;
  const isRmContact =
    router.query.status === "progress" && router.query.next === "rm_contact";

  useEffect(() => {
    if (enforceProductRedirect && !activeProduct) {
      router.push("/");
    }
  }, [activeProduct, enforceProductRedirect, router]);

  const steps = showInsurer && !isRmContact
    ? [
        "Your quote will be locked for 45 days",
        "You can request for a payment link to pay & buy the policy now",
        "Our IRDAI-certified expert will call to guide you & answer questions",
      ]
    : [
        "Your quote will be locked for 45 days",
        "We will finalise your quote with the insurance company",
        "Our IRDAI-certified expert will call you to complete your purchase",
      ];

  const displayTitle = selectedInsurer?.name ? title : "Sit Back, We Will Call You!";
  const displayDesc = selectedInsurer?.name
    ? description
    : "Thanks. We have saved your details. An IRDAI-certified expert from our team will call to help you proceed with this quote.";

  return (
    <>
      <div className={`${style.tyCol} ${showInsurer ? style.tyColInsurer : ""} ${selectedInsurer?.image ? style.tyColWithLogo : ""}`}>

        {/* ── Section 1: Content ── */}
        <div className={style.tyContent}>

          {/* Back button (mobile only, passed as children) */}
          {children}

          {/* Breadcrumb */}
          <Breadcrumbs
            breadcrumbs={[
              { label: "Home", href: "/" },
              { label: currentProduct?.name || "Insurance", href: "#" },
              { label: "Quotes", href: "#" },
              { label: "Thank You" },
            ]}
          />

          {/* Heading */}
          <div className={style.tyHeading}>
            <h2 className={style.tyTitle}>{displayTitle}</h2>
            <p className={style.tySubtitle}>{displayDesc}</p>
          </div>

          {/* Steps + contact bar */}
          {selectedInsurer?.name && (
            <div className={style.tySteps}>
              <ul className={style.tyStepList}>
                {steps.map((point, index) => (
                  <li key={index} className={style.tyStepItem}>
                    <i className={style.tyTicker}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 12 12" fill="none">
                        <path fillRule="evenodd" clipRule="evenodd" d="M0 6C0 2.68629 2.68629 0 6 0C9.31371 0 12 2.68629 12 6C12 9.31371 9.31371 12 6 12C2.68629 12 0 9.31371 0 6ZM8.88018 4.51654C9.03994 4.35678 9.03994 4.09776 8.88018 3.938C8.72042 3.77824 8.4614 3.77824 8.30164 3.938L5.04545 7.19419L3.69836 5.84709C3.5386 5.68733 3.27958 5.68733 3.11982 5.84709C2.96006 6.00685 2.96006 6.26587 3.11982 6.42563L4.75618 8.062C4.91594 8.22176 5.17497 8.22176 5.33473 8.062L8.88018 4.51654Z" fill="#00B200"/>
                      </svg>
                    </i>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              {/* Contact bar */}
              <div className={style.tyContact}>
                <p className={style.tyContactText}>
                  Have questions? Reach out to us on{" "}
                  <Link href={`mailto:${contactEmail}`} className={style.tyContactLink}>
                    {contactEmail}
                  </Link>
                  <ArrowRightIcon />
                </p>
              </div>
            </div>
          )}
        </div>

        {isRmContact && (
          <div className={style.tyContent}>
            <p className="font16-r m-0">
              Our team will review your company&apos;s details and contact you
              shortly.
            </p>
          </div>
        )}

        {/* ── Section 2: Insurer info ── */}
        {selectedInsurer?.image && (
          <div className={style.tyInsurer}>

            {/* Insurer logo banner */}
            <div className={style.tyInsurerLogo}>
              <Image
                src={selectedInsurer.image}
                width={200}
                height={56}
                alt={selectedInsurer?.name || ""}
                className={style.tyInsurerLogoImg}
                unoptimized
              />
            </div>

            {/* Info fields + CTA */}
            <div className={style.tyInsurerRow}>
              <div className={style.tyInsurerInfo}>
                {selectedInsurer?.name && (
                  <div className={style.tyInfoField}>
                    <span className={style.tyInfoLabel}>Insurance Company</span>
                    <span className={style.tyInfoValue}>{selectedInsurer.name}</span>
                  </div>
                )}
                <div className={style.tyInfoField}>
                  <span className={style.tyInfoLabel}>Insurance Policy</span>
                  <span className={style.tyInfoValue}>{currentProduct?.name}</span>
                </div>
                <div className={style.tyInfoField}>
                  <span className={style.tyInfoLabel}>{selectedInsurer.helpText}</span>
                  <span className={style.tyInfoValue}>{selectedInsurer.helpTextValue}</span>
                </div>
              </div>

              <div className={style.tyActnBtn}>
                {isRmContact ? null : showInsurer ? (
                  <GetPaymentLinkButton />
                ) : (
                  <ButtonItem
                    title="Speak To An Expert"
                    onClick={() => window.location.href = SUPPORT_PHONE_LINK}
                    size="medium"
                    variante="violet"
                    rightIcon={<ArrowRightIcon />}
                  />
                )}
              </div>
              {/* {hasInsurer && (helpTextLabel || helpTextValue) ? (
                <div>
                  <span className={"font14-m text-secondaryLight"}>
                    {helpTextLabel}
                  </span>
                  <p className="font18-b text-secondary m-0">
                    {helpTextValue}
                  </p>
                </div>
              ) : null} */}
            </div>
          </div>
        )}
      </div>

      {!selectedInsurer?.name && <WhyBuyFromBimaKavach customClass="mt-4" />}
    </>
  );
};

export default ThankYouCard;
