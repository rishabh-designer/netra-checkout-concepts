import React, { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";

import { Container, Row, Col } from "react-bootstrap";

import ProductBannerContent from "@/component/v4/LandingPageElements/ProductBannerSection/ProductBannerContent";
import ProductBannerForm from "@/component/v3/ProductElements/ProductBannerForm";
import L1QuestionForm from "@/component/L1QuestionForm";
import ScrollToButton from "@/component/v3/ScrollToButton";

import FloatingIcon from "@/component/v4/Icons/FloatingIcon";

import style from "./style.module.css";

export default function ProductBannerSection({
  icon,
  title,
  content,
  description,
  cover,
  startingPrice,
  items,
  showBadge = false,
  footerRef,
  isEmailFieldHide = false,
  isEmailOptional = false,
}) {
  const searchParams = useSearchParams();
  const [showL1Question, setShowL1Question] = useState(
    searchParams.get("step") == "2"
  );
  const lpProductBannerRef = useRef(null);
  const [scrollClass, setScrollClass] = useState(style.bottomDown);
  const [lastScrollY, setLastScrollY] = useState(0);

  const handleScroll = () => {
    const currentScrollY = window.scrollY;

    if (!lpProductBannerRef.current || !footerRef?.current) {
      return;
    }

    const heroRect = lpProductBannerRef.current.getBoundingClientRect();
    const footerRect = footerRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;

    const inProductBannerView = heroRect.bottom > 0;
    const inFooterView =
      footerRect.top < viewportHeight && footerRect.bottom > 0;

    if (inProductBannerView || inFooterView || currentScrollY <= 100) {
      // Hide when in banner, in footer, or near top
      setScrollClass(style.bottomDown);
    } else {
      // Always show outside those areas
      setScrollClass(style.bottomUp);
    }

    setLastScrollY(currentScrollY);
  };

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  return (
    <>
      <section className={style.lpPrdctBnrBlock}>
        <Container className="containerNew">
          <Row className="g-4 g-xl-5">
            <Col lg={6} xl={7} className="order-2 order-lg-1">
              <ProductBannerContent
                icon={icon}
                title={title}
                items={items}
                content={content}
                description={description}
              />
            </Col>
            <Col id="productFormBlock" ref={lpProductBannerRef} lg={6} xl={5} className="order-1 order-lg-2">
              <div className="d-lg-none">
                <ProductBannerContent
                  icon={icon}
                  title={title}
                  content={content}
                  description={description}
                  items={items}
                  cover={cover}
                  startingPrice={startingPrice}
                  clients={false}
                  isMobile={true}
                />
              </div>
              <div className={style.lpPrdctBnrFrm}>
                {showL1Question ? (
                  <L1QuestionForm
                    setShowL1Question={setShowL1Question}
                    showBadge={showBadge}
                    showPaperBadge={!showBadge ? true : false}
                    enableMixpanelTracking
                  />
                ) : (
                  <ProductBannerForm
                    setShowL1Question={setShowL1Question}
                    showBadge={showBadge}
                    showPaperBadge={!showBadge ? true : false}
                    isEmailFieldHide={isEmailFieldHide}
                    isEmailOptional={isEmailOptional}
                    cover={cover}
                    startingPrice={startingPrice}
                    icon={icon}
                    isLp={true}
                  />
                )}
              </div>
            </Col>
          </Row>
        </Container>
      </section>
      {cover && startingPrice && (
        <div className={`${style.lpPrdctBnrBtm} ${scrollClass}`}>
          <Container>
            <div className={style.lpPrdctBnrRow}>
              <div className={style.lpPrdctBnrInfo}>
                <h3 className="font24-b heading-sb-font text-black-regular m-0">
                  Get{" "}
                  <span className="heading-i-sb-font text-primary">
                    ₹{cover}
                  </span>{" "}
                  Cover, <br />
                  Starting At{" "}
                  <span className="heading-i-sb-font">
                    <span className="text-primary">₹{startingPrice}*</span>/year
                  </span>
                </h3>
                <div className={style.lpPrdctBnrTtl}>
                  <i>
                    <Image src={icon} width={56} height={56} alt={title} />
                  </i>
                  <div>
                    <h4 className="font-20-m text-secondary m-0" dangerouslySetInnerHTML={{ __html: title }}></h4>
                    <p className="font-16-r text-secondaryLight m-0">
                      {description}
                    </p>
                  </div>
                </div>
              </div>
              <div className={style.lpPrdctBnrBtn}>
                <ScrollToButton
                  title="Get Quotes"
                  variante="orange"
                  rightIcon={<FloatingIcon />}
                  size="medium"
                  scrollTo="form"
                />
              </div>
            </div>
          </Container>
        </div>
      )}
    </>
  );
}
