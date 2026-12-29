import { SUPPORT_PHONE, SUPPORT_PHONE_LINK } from "@/constant";
import React, { useContext, useState, useEffect, useRef, forwardRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import StateContext from "@/StateContext";
import { readRefreshToken, readToken } from "@/services/clientService";

import { Container, Row, Col } from "react-bootstrap";

import MarqueeSection from "@/component/v4/Homepage/MarqueeSection";
import FooterInfo from "./FooterInfo";
import FooterWidget from "./FooterWidget";
import { trackCareerPageClicked } from "@/utils/analytics/mixpanel";

import ArrowRight from "@/component/v3/Icons/ArrowRight";

import style from "./style.module.css";

const Footer = forwardRef((props, ref) => {
  const { productGroups, URL, currentClientId } = useContext(StateContext);
  const [hasStoredDashboardSession, setHasStoredDashboardSession] =
    useState(false);
  const canOpenDashboard = Boolean(currentClientId || hasStoredDashboardSession);

  /* Lazy-load the bg video only once the footer scrolls into view; the
     observer watches the video wrapper and sets the src on first intersection. */
  const videoWrapRef = useRef(null);
  const [videoSrc, setVideoSrc] = useState(null);

  useEffect(() => {
    setHasStoredDashboardSession(Boolean(readToken() || readRefreshToken()));
  }, [currentClientId]);

  useEffect(() => {
    if (!videoWrapRef.current || typeof IntersectionObserver === "undefined") return;
    const node = videoWrapRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVideoSrc(`https://${NEXT_IMAGE_BASE_URL}/2026/common/footer/ascii-animation.mp4`);
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const bestbaked = [
    {
      id: "b1",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/Footer/backBestWhite3.webp`,
      width: "72",
      height: "32",
      altText: "Arali Ventures BimaKavach",
    },
    {
      id: "b2",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/Footer/backBestWhite4.webp`,
      width: "78",
      height: "32",
      altText: "Eximus Ventures BimaKavach",
    },
    {
      id: "b3",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/Footer/backBestWhite1.webp`,
      width: "72",
      height: "37",
      altText: "Waterbridge Ventures BimaKavach",
    },
    {
      id: "b4",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/Footer/backBestWhite2.webp`,
      width: "86",
      height: "29",
      altText: "Blume Ventures BimaKavach",
    }
  ];

  return (
    <>
      <footer className={style.footerBlock} ref={ref}>
      <div className={style.ftrContainer}>
        <Container className={`containerNew ${style.ftrContainerInner}`}>
          <div className={style.ftrTopDiv}>
            <Row className="g-4 g-xl-5">
              <Col md={12} xl={8}>
                <Row className="g-4">
                  {/* Column 1: productGroups[0], productGroups[1] */}
                  <Col md={4} lg={4} className="fade-in">
                    {[0, 2].map((i) => (
                      <FooterWidget
                        key={`group-${i}`}
                        widgetKey={`group-${i}`}
                        group={productGroups[i]}
                        URL={URL}
                      />
                    ))}
                  </Col>
                  {/* Column 2: productGroups[2], productGroups[3], productGroups[4] */}
                  <Col md={4} lg={4} className="fade-in">
                    {[1, 4, 3].map((i) => (
                      <FooterWidget
                        key={`group-${i}`}
                        widgetKey={`group-${i}`}
                        group={productGroups[i]}
                        URL={URL}
                      />
                    ))}
                  </Col>
                  {/* Column 3: Useful Links + Know More (merged) */}
                  <Col md={12} lg={4} className="fade-in">
                    <div className={style.ftrWdgt}>
                      <h3 className="font14-b text-ftrHeading">Useful Links</h3>
                      <ul>
                        <li>
                          {canOpenDashboard ? (
                            <Link className="font16-m text-ftrLink" href="/dashboard">
                              Dashboard
                              <i><ArrowRight /></i>
                            </Link>
                          ) : (
                            <Link className="font16-m text-ftrLink" href="/dashboard/login">
                              Dashboard Login
                              <i><ArrowRight /></i>
                            </Link>
                          )}
                        </li>
                        <li>
                          <Link className="font16-m text-ftrLink" href="/claims">
                            Claims Checklist
                            <i><ArrowRight /></i>
                          </Link>
                        </li>
                        <li>
                          <Link className="font16-m text-ftrLink" href="/faq">
                            FAQ Centre
                            <i><ArrowRight /></i>
                          </Link>
                        </li>
                        {/* <li>
                          <Link className="font16-m text-ftrLink" href="/bima-salaah">
                            Bima Intelligence
                            <i><ArrowRight /></i>
                          </Link>
                        </li> */}
                      </ul>
                    </div>
                    <div className={style.ftrWdgt}>
                      <h3 className="font14-b text-ftrHeading">Know More</h3>
                      <ul>
                        <li>
                          <Link className="font16-m text-ftrLink" href="/terms-and-conditions">
                            Terms &amp; Conditions
                            <i><ArrowRight /></i>
                          </Link>
                        </li>
                        <li>
                          <Link className="font16-m text-ftrLink" href="/privacy-policy">
                            Privacy Policy
                            <i><ArrowRight /></i>
                          </Link>
                        </li>
                        <li>
                          <Link className="font16-m text-ftrLink" target="_blank" href="https://www.bimakavach.com/blog/">
                            Read our Blog
                            <i><ArrowRight /></i>
                          </Link>
                        </li>
                        <li>
                          <Link className="font16-m text-ftrLink" href="/about">
                            Read about Us
                            <i><ArrowRight /></i>
                          </Link>
                        </li>
                        <li>
                          <Link className="font16-m text-ftrLink" href="/contact">
                            Contact Us
                            <i><ArrowRight /></i>
                          </Link>
                        </li>
                        <li>
                          <Link
                            className="font16-m text-ftrLink"
                            target="_blank"
                            href="https://bimakavach.keka.com/careers"
                            onClick={trackCareerPageClicked}
                          >
                            Careers
                            <i><ArrowRight /></i>
                          </Link>
                        </li>
                      </ul>
                    </div>
                  </Col>
                </Row>
              </Col>

              {/* Right column: brand block (logo + address + backed-by + disclaimer) */}
              <Col md={12} xl={4} className="fade-in">
                <div className={style.ftrBrandCol}>
                  <FooterInfo />
                  <div className={style.ftrClntDiv}>
                    <p className="font12-b text-ftrHeading m-0">Backed by</p>
                    <div className={style.ftrClntSldr}>
                      {bestbaked.map((item) => (
                        <div className={style.ftrBstBkdCol} key={item.id}>
                          <Image
                            src={item.img}
                            width={item.width}
                            height={item.height}
                            alt={item.altText}
                            loading="lazy"
                            fetchPriority="low"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className={style.ftrDsclmr}>
                    <p className="font12-b text-ftrHeading m-0">Disclaimer:</p>
                    <p className="font12-m text-ftrLink m-0">
                      BimaKavach Insurance Broking Pvt. Ltd. | CIN- BimaKavach Insurance Broking Pvt. Ltd. CIN: U66010MP2022PTC059393 Registered Office: No. 601, Plot No. RCM-09, Scheme No. 140, Sector-E, Shanti Dazzle Building, Indore, Madhya Pradesh – 452016.
                    </p>
                    <p className="font12-m text-ftrLink m-0">
                      Phone No.-{" "}
                      <Link className="text-ftrLink" href={SUPPORT_PHONE_LINK} alt="Call Us">{SUPPORT_PHONE}</Link> | Email-{" "}
                      <Link className="text-ftrLink" href="mailto:namaste@bimakavach.com" alt="Write to Us">
                        namaste@bimakavach.com
                      </Link>.
                    </p>   
                    <p className="font12-m text-ftrLink m-0">
                     BimaKavach Insurance Broking Pvt. Ltd. is registered with the Insurance Regulatory and Development Authority of India (IRDAI) as a Direct Insurance Broker (General) bearing Certificate of Registration No. 901 and Registration Code No. IRDAI/DB 985/2022. 
                    </p>
                    <p className="font12-m text-ftrLink m-0">
                      The Company holds a Perpetual Certificate of Registration, subject to continued compliance with the Insurance Act, 1938, the applicable IRDAI Regulations, as amended from time to time, and payment of the prescribed annual regulatory fees.
                    </p>
                    <p className="font12-m text-ftrLink m-0">
                      By submitting information through this website, you expressly authorize BimaKavach Insurance Broking Pvt. Ltd. to collect, process, verify and share such information with insurers, service providers and other authorised entities solely for the purpose of providing insurance quotations, policy issuance, policy servicing and claims assistance, in accordance with applicable laws and our Privacy Policy.
                    </p>
                    <p className="font12-m text-ftrLink m-0">
                      The information, quotations, premiums and policy terms displayed on this website are based on information provided by insurers. Final acceptance of risk, premium determination, policy issuance and coverage remain subject to the underwriting guidelines, risk assessment and approval of the respective insurer.
                    </p>
                    <p className="font12-m text-ftrLink m-0">
                      Premiums displayed are indicative unless expressly confirmed by the insurer. Certain proposals may require additional information, medical examination, inspection or underwriting review, which may result in revised terms, conditions or premium. 
                    </p>
                  </div>
                </div>
              </Col>
            </Row>
          </div>

          <div className={style.ftrBtmDivider}>
            <svg
              className={style.ftrBtmDividerIcon}
              width="15"
              height="6"
              viewBox="0 0 12 5"
              fill="none"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M2.12102 1.86351C2.38764 1.86351 2.60377 1.64737 2.60377 1.38075C2.60377 1.11413 2.81991 0.897989 3.08653 0.897989L4.13663 0.897989C4.38421 0.897989 4.58491 0.697289 4.58491 0.449713C4.58491 0.202137 4.78561 0.00143671 5.03318 0.00143671H6.96682C7.21439 0.00143671 7.41509 0.202137 7.41509 0.449713C7.41509 0.697289 7.61579 0.897989 7.86337 0.897989H9.13988C9.4065 0.897989 9.62264 1.11413 9.62264 1.38075C9.62264 1.64737 9.83878 1.86351 10.1054 1.86351L11.4253 1.86351C11.7427 1.86351 12 2.12081 12 2.43822C12 2.75562 11.7427 3.01293 11.4253 3.01293H10.1054C9.83878 3.01293 9.62264 3.22907 9.62264 3.49569C9.62264 3.76231 9.4065 3.97845 9.13988 3.97845H7.86337C7.61579 3.97845 7.41509 4.17915 7.41509 4.42672C7.41509 4.6743 7.21439 4.875 6.96682 4.875H5.03318C4.78561 4.875 4.58491 4.6743 4.58491 4.42672C4.58491 4.17915 4.38421 3.97845 4.13663 3.97845H3.08653C2.81991 3.97845 2.60377 3.76231 2.60377 3.49569C2.60377 3.22907 2.38764 3.01293 2.12102 3.01293H0.574713C0.257307 3.01293 0 2.75562 0 2.43822C0 2.12081 0.257308 1.86351 0.574713 1.86351H2.12102ZM4.86792 2.4269C4.86792 2.69977 5.08913 2.92098 5.362 2.92098L6.69461 2.92098C6.96748 2.92098 7.18868 2.69977 7.18868 2.4269C7.18868 2.15403 6.96748 1.93283 6.69461 1.93283H5.362C5.08913 1.93283 4.86792 2.15403 4.86792 2.4269Z"
                fill="currentColor"
              />
            </svg>
          </div>
        </Container>
      </div>
      <div className={style.footerVideoBg} ref={videoWrapRef} aria-hidden="true">
        {videoSrc && (
          <video
            className={style.footerVideo}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          >
            <source src={videoSrc} type="video/mp4" />
          </video>
        )}
      </div>
      </footer>
    </>
  );
});

Footer.displayName = "Footer";

export default Footer;
