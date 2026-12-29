import React, { useRef, useState, useEffect, useMemo, useContext } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import StateContext from "@/StateContext";
import { emailQuoteComparison } from "@/services/quoteService";
import { toast } from "react-toastify";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper";
import "swiper/css";
import "swiper/css/navigation";

import { Container, Row, Col, Form } from "react-bootstrap";

import BackButton from "@/component/v3/FormElements/BackButton";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import SwitchFilterButton from "@/component/v4/FormElements/Filters/SwitchFilterButton";
import ButtonItem from "@/component/v3/Button";
import QuoteItemCard from "@/component/v4/QuoteItemCard";
import ReviewConfirmModal from "@/component/v3/Modal/ReviewConfirmModal";

import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

import style from "./style.module.css";

export default function QuoteComparisonSection() {
  const router = useRouter();
  const { currentClient, compareItems, setCurrentClient, currentProduct } =
    useContext(StateContext);
  const [contact, setContact] = useState(currentClient?.email);
  const [teamEmails, setTeamEmails] = useState(["", "", "", "", ""]);
  const [addTeam, setAddTeam] = useState(false);
  const searchParams = useSearchParams();

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState({ emailAddress: true });
  const [showEmailVerify, setShowEmailVerify] = useState(false);

  const isValidation = (name, value) => {
    let error = "";

    if (name === "emailAddress" || name.startsWith("teamEmail")) {
      if (!value.trim()) {
        error =
          name === "emailAddress"
            ? "Email is required"
            : "Team email is required";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        error = "Please enter valid email";
      }
    }

    return error;
  };

  const sendEmailQuote = async () => {
    try {
      setLoading(true);

      const quote_uuid = searchParams.get("quote_uuid");

      // Prepare payload
      const payload = {
        insurers:
          compareItems?.map((item) => ({
            logo: item.insurer?.image,
            name: item.insurer?.fullName,
            price: item.premium,
            id: item.insurer?.id,
          })) || [],
        quote_uuid,
        is_admin: false,
        poc_emails: addTeam ? teamEmails.filter((email) => email.trim()) : [],
      };

      const response = await emailQuoteComparison(payload);

      if (response) {
        router.push("/quote-comparison/success?quote_uuid=" + quote_uuid);
      } else {
        toast.error(
          response.message ||
          "Failed to send quote comparison. Please try again."
        );
      }
    } catch (error) {
      console.error("Error sending quote comparison:", error);
      toast.error("Failed to send quote comparison. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReviewConfirm = async ({ isEmailVerified }) => {
    setShowEmailVerify(false);
    if (isEmailVerified) {
      // After email verification, send the quote email
      await sendEmailQuote();
    }
  };

  const handleSendQuotes = async () => {
    // Validate primary email
    const emailError = isValidation("emailAddress", contact);
    if (emailError) {
      setErrors({ ...errors, emailAddress: emailError });
      setIsValid({ ...isValid, emailAddress: false });
      return;
    }

    if (!currentClient?.isEmailVerified) {
      setCurrentClient({
        ...currentClient,
        email: contact,
      });
      setShowEmailVerify(true);
      return;
    }

    // Validate team emails if addTeam is true
    const teamEmailErrors = {};
    const teamEmailValidations = {};
    if (addTeam) {
      teamEmails.forEach((email, index) => {
        if (email.trim()) {
          // Only validate non-empty team emails
          const error = isValidation(`teamEmail${index}`, email);
          if (error) {
            teamEmailErrors[`teamEmail${index}`] = error;
            teamEmailValidations[`teamEmail${index}`] = false;
          } else {
            teamEmailValidations[`teamEmail${index}`] = true;
          }
        }
      });
    }

    if (Object.keys(teamEmailErrors).length > 0) {
      setErrors({ ...errors, ...teamEmailErrors });
      setIsValid({ ...isValid, ...teamEmailValidations });
      return;
    }

    await sendEmailQuote();
  };

  const prevRef = useRef(null);
  const nextRef = useRef(null);

  const [isSwiperReady, setSwiperReady] = useState(false);
  useEffect(() => {
    setSwiperReady(true);
  }, []);

  const swiperSettings = useMemo(
    () => ({
      modules: [Navigation, Autoplay],
      spaceBetween: 24,
      loop: true,
      speed: 1500,
      autoplay: {
        delay: 3000,
        disableOnInteraction: false,
      },
      breakpoints: {
        320: { slidesPerView: 1 },
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 2 },
        1200: { slidesPerView: 3 },
      },
      navigation: {
        prevEl: prevRef.current,
        nextEl: nextRef.current,
      },
      onSwiper: (swiper) => {
        setTimeout(() => {
          swiper.params.navigation.prevEl = prevRef.current;
          swiper.params.navigation.nextEl = nextRef.current;

          swiper.navigation.init();
          swiper.navigation.update();
        });
      },
    }),
    []
  );
  return (
    <section className={style.quoteCompareBlock}>
      <Container>
        <div className={style.quoteCompareRow}>
          <div className={style.quoteCompareLeft}>
            <BackButton
              icon={<ArrowLeft />}
              title="Back to Quotes"
              onClick={() => router.back()}
              customClass="position-static mb-4"
            />
            <nav className={style.quoteBreadcrumb}>
              <Link href="/" className={style.breadcrumbItem}>HOME</Link>
              <span className={style.breadcrumbSep}>/</span>
              <span className={style.breadcrumbItem}>{currentProduct?.name?.toUpperCase() || "INSURANCE"}</span>
              <span className={style.breadcrumbSep}>/</span>
              <Link href={`/quotes?quote_uuid=${searchParams.get("quote_uuid")}`} className={style.breadcrumbItem}>QUOTES</Link>
              <span className={style.breadcrumbSep}>/</span>
              <span className={`${style.breadcrumbItem} ${style.breadcrumbCurrent}`}>EMAIL QUOTES</span>
            </nav>
            <div className={style.quoteCompareImg}>
              <Image
                src="/images/v4/pages/quote-compairsion/email-qcr.webp"
                width={1380}
                height={450}
                alt="Quote Comparison Report"
                loading="lazy"
                fetchPriority="low"
              />
            </div>
            <div className={style.quoteCompareForm}>
              <h1 className={style.quoteCompareHeading}>
                Get Quote Comparison by Email
              </h1>
              <p className={style.quoteCompareDesc}>
                Get your full quote report by email & share it with your team.
                {!currentClient?.email || !currentClient?.isEmailVerified
                  ? "Just verify your email first."
                  : ""}
              </p>
              <Form
                id="geQuoteComparisonEmailForm"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendQuotes();
                }}
              >
                <Row className="align-items-center justify-content-between g-4 mb-4">
                  <Col md={7} xl={6}>
                    {/* Primary email */}
                    <FloatInput
                      name="email"
                      label="Email Address"
                      type="email"
                      value={contact}
                      required={true}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleSendQuotes();
                        }
                      }}
                      onChange={(event) => {
                        const error = isValidation(
                          "emailAddress",
                          event.target.value
                        );
                        setIsValid({ ...isValid, emailAddress: !error });
                        setErrors({ ...errors, emailAddress: error });
                        setContact(event.target.value);
                      }}
                      placeholder="name@companyname.com"
                      isValid={isValid.emailAddress}
                      errors={errors.emailAddress}
                      customClass="mb-0"
                      disabled={currentClient?.email}
                    />
                  </Col>
                  <Col md="auto" className="text-end">
                    <SwitchFilterButton
                      id="addYourTeam"
                      label="Add your Team"
                      onChange={() => setAddTeam(!addTeam)}
                      value={addTeam}
                      variant={2}
                    />
                  </Col>
                </Row>
                <Row className="align-items-center g-4">
                  <Col md={7} xl={6}>
                    {/* Conditional Team Emails */}
                    {addTeam &&
                      teamEmails.map((email, i) => {
                        const fieldName = `teamEmail${i}`;
                        return (
                          <FloatInput
                            key={i}
                            name={fieldName}
                            label={`Team Member's Email Address`}
                            type="email"
                            value={email}
                            onChange={(event) => {
                              const newEmails = [...teamEmails];
                              newEmails[i] = event.target.value;
                              setTeamEmails(newEmails);

                              // Validate if email is not empty
                              if (event.target.value.trim()) {
                                const error = isValidation(
                                  fieldName,
                                  event.target.value
                                );
                                setIsValid({ ...isValid, [fieldName]: !error });
                                setErrors({ ...errors, [fieldName]: error });
                              } else {
                                // Clear validation for empty fields
                                const newErrors = { ...errors };
                                const newValid = { ...isValid };
                                delete newErrors[fieldName];
                                delete newValid[fieldName];
                                setErrors(newErrors);
                                setIsValid(newValid);
                              }
                            }}
                            placeholder="Enter Team Member's Email Address"
                            isValid={isValid[fieldName]}
                            errors={errors[fieldName]}
                            customClass="mb-4"
                          />
                        );
                      })}
                  </Col>
                </Row>
                <hr className="mt-0 mb-4"></hr>
                <div className="d-flex justify-content-end">
                  <ButtonItem
                    title="Send Quotes"
                    size="medium"
                    variante="orange"
                    rightIcon={<ArrowRight />}
                    onClick={handleSendQuotes}
                    loading={loading}
                    disabled={loading || !contact}
                  />
                </div>
              </Form>
            </div>
          </div>
          <div className={style.quoteCompareRight}>
            <h4 className="font20-b text-secondaryLight mb-4">
              Your Selected Quotes
            </h4>
            <Row className="g-4 d-none d-lg-flex">
              {compareItems?.map((item, index) => (
                <Col key={`${item.insurer?.fullName}-${index}`} xs={12}>
                  <QuoteItemCard
                    policyLogo={item.insurer?.image}
                    title={item.insurer?.fullName}
                    helpLabel={item.helpText}
                    helpValue={item.helpTextValue}
                    priceAmount={item.premium?.toLocaleString("en-IN")}
                    price={item.premium ? "show" : "noquote"}
                    instant={item.isImmediatePurchaseAvailable || false}
                    small
                    onClick={() => { }}
                  />
                </Col>
              ))}
            </Row>
            <div className={`d-lg-none ${style.compareQuoteSldrOuter}`}>
              <div className={`cmnSctnSldr1 ${style.compareQuoteSldr}`}>
                {isSwiperReady && (
                  <Swiper {...swiperSettings}>
                    {compareItems.map((item, index) => (
                      <SwiperSlide key={`${item.nameOfInsurer}-${index}`}>
                        <QuoteItemCard
                          policyLogo={item.insurer?.image}
                          title={item.insurer?.fullName}
                          helpLabel={item.helpText}
                          helpValue={item.helpTextValue}
                          priceAmount={item.premium?.toLocaleString("en-IN")}
                          price={item.premium ? "show" : "noquote"}
                          instant={item.isImmediatePurchaseAvailable || false}
                          small
                          onClick={item.onClick || (() => {})}
                        />
                      </SwiperSlide>
                    ))}
                  </Swiper>
                )}
              </div>
              {/* Navigation */}
              <div
                className={`swiperNavigation d-md-none ${style.swiperNavigation}`}
              >
                <button ref={prevRef} className="swiperPrevBtn" aria-label="Previous slide">
                  <ArrowLeft />
                </button>
                <button ref={nextRef} className="swiperNextBtn" aria-label="Next slide">
                  <ArrowRight />
                </button>
              </div>
            </div>
          </div>
        </div>
      </Container>

      <ReviewConfirmModal
        show={showEmailVerify}
        handleClose={() => setShowEmailVerify(false)}
        handleSubmit={handleSubmitReviewConfirm}
      />
    </section>
  );
}
