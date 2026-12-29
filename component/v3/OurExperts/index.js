import { SUPPORT_PHONE_DISPLAY, SUPPORT_PHONE_LINK, SUPPORT_WHATSAPP_LINK } from "@/constant";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import { Col, Container, Row } from "react-bootstrap";

import SectionSubHeader from "@/component/v3/SectionSubHeader";
import ButtonItem from "@/component/v3/Button";
import ScrollToButton from "@/component/v3/ScrollToButton";

import WhatsAppIcon from "@/component/v3/Icons/NewWhatsAppIcon";

import style from "./style.module.css";

export default function OurExperts({ whatsAppClick, formClick }) {
  return (
    <section className={style.sectionContainer} style={{ backgroundImage: `url(https://${NEXT_IMAGE_BASE_URL}/v3/ctaBg.svg)` }}>
      <Container>
        <Row className="align-items-center justify-content-between">
          <Col lg>
            <div className={style.exprtCntctDiv}>
              <SectionSubHeader
                heading={"Ready to buy insurance? <br/><span>We’re here</span>"}
                description={
                  <>
                    Our IRDAI-certified Bima experts are here to help you get the right business insurance.  
                  </>
                }
              />
              <div className={`d-lg-none ${style.exprtCntctImg}`}>
                <Image
                  src={`https://${NEXT_IMAGE_BASE_URL}/v3/ourExpertsImg.webp`}
                  width={488}
                  height={450}
                  alt="our experts"
                  className="h-auto"
                />
              </div>
              <div className={style.exprtCntctDtl}>
                <Link className={style.link} href={SUPPORT_PHONE_LINK}>
                  {SUPPORT_PHONE_DISPLAY}
                </Link>
                <ListIcon />
                <Link
                  className={style.link}
                  href={"mailto:namaste@bimakavach.com"}
                >
                  namaste@bimakavach.com
                </Link>
              </div>
              <div className={style.exprtBtns}>
                {whatsAppClick ? (
                  <ButtonItem
                    title="WhatsApp Us"
                    rightIcon={<WhatsAppIcon />}
                    variante="secondary"
                    size="medium"
                    onClick={whatsAppClick}
                  />
                ) : (
                  <ButtonItem
                    title="WhatsApp Us"
                    rightIcon={<WhatsAppIcon />}
                    variante="secondary"
                    size="medium"
                    onClick={() => window.open(`${SUPPORT_WHATSAPP_LINK}?text=Hi%20BimaKavach%2C%0A%0AI'm%20interested%20in%20learning%20more%20about%20Commercial%20Insurance.%20Could%20you%20connect%20me%20with%20a%20Bima%20Expert%20for%20more%20details%3F%0A%0AThank%20you!`, "_blank")}
                  />
                )}
                {formClick === true ? (
                  <ScrollToButton
                    title="Get Quotes"
                    variant="ghost"
                    size="medium"
                    scrollTo="form"
                  />
                ) : (
                  <ScrollToButton
                    title="Explore Products"
                    variant="ghost"
                    size="medium"
                  />
                )}
              </div>
            </div>
          </Col>
          <Col lg="auto" className="d-none d-lg-flex">
            <div className={style.exprtCntctImg}>
              <Image
                src={`https://${NEXT_IMAGE_BASE_URL}/v3/ourExpertsImg.webp`}
                width={488}
                height={450}
                alt="our experts"
                className="h-auto"
              />
            </div>
          </Col>
        </Row>
      </Container>
    </section>
  );
}

const ListIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 12 15"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M6.01279 0.660156C6.17189 0.660156 6.28074 0.772267 6.33099 0.968462C6.49009 1.57573 6.64082 2.183 6.79992 2.79027C7.31909 4.69615 8.44117 5.91069 10.141 6.47125C10.6602 6.63941 11.1794 6.79824 11.6985 6.9664C11.8995 7.0318 12 7.15325 12 7.33076C12 7.50827 11.8995 7.62038 11.6985 7.68578C11.0956 7.88198 10.4844 8.05014 9.88982 8.27436C8.27369 8.88163 7.23535 10.1242 6.76642 11.9553C6.61569 12.5346 6.47334 13.1138 6.32261 13.6931C6.264 13.9079 6.15514 14.0201 6.00441 14.0201C5.85368 14.0201 5.73645 13.9079 5.67784 13.6931C5.50199 13.0111 5.35126 12.329 5.15029 11.6564C4.62275 9.89997 3.55091 8.76018 1.9599 8.21831C1.40724 8.03146 0.846197 7.86329 0.285157 7.68578C0.100935 7.62973 -0.00792321 7.48959 0.000450518 7.32142C0.000450518 7.15325 0.100935 7.0318 0.285157 6.9664C0.946682 6.75152 1.61658 6.58336 2.26136 6.31242C3.80212 5.67713 4.78185 4.45325 5.22566 2.69684C5.37638 2.1176 5.51874 1.53836 5.66946 0.959119C5.71971 0.762925 5.84531 0.660156 5.99604 0.660156L6.01279 0.660156Z"
      fill="#1869F4"
    />
  </svg>
);
