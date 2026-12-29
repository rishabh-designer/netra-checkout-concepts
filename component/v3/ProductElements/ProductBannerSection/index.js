import React, { useContext, useEffect, useState, useRef } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";

import { Container } from "react-bootstrap";

import ProductBannerContent from "@/component/v3/ProductElements/ProductBannerContent";
import ProductBannerOverride from "./ProductBannerOverride";
import ScrollToButton from "@/component/v3/ScrollToButton";

import style from "./style.module.css";

// Split out so pages that swap in their own hero (ProductBannerOverride) skip it.
const ProductLeadForm = dynamic(() => import("./ProductLeadForm"));

function ArrowUpIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M6 9.5V2.5M6 2.5L2.5 6M6 2.5L9.5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const MARQUEE_ITEMS = [
  { text: "quotes in seconds",   font: null },
  { text: "coverage in minutes", font: null },
  { text: "Expertise",           font: "Anek Latin"       },
  { text: "quotes in seconds",   font: null },
  { text: "विशेषज्ञता",           font: "Anek Devanagari" },
  { text: "coverage in minutes", font: null },
  { text: "দক্ষতা",              font: "Anek Bangla"      },
  { text: "quotes in seconds",   font: null },
  { text: "નિષ્ણાતી",            font: "Anek Gujarati"   },
  { text: "coverage in minutes", font: null },
  { text: "ਮਾਹਰਤਾ",             font: "Anek Gurmukhi"   },
  { text: "quotes in seconds",   font: null },
  { text: "ಪರಿಣತಿ",             font: "Anek Kannada"    },
  { text: "coverage in minutes", font: null },
  { text: "വിദഗ്ധത",            font: "Anek Malayalam"   },
  { text: "quotes in seconds",   font: null },
  { text: "ପାରଦର୍ଶିତା",          font: "Anek Odia"        },
  { text: "coverage in minutes", font: null },
  { text: "நிபுணத்துவம்",        font: "Anek Tamil"       },
  { text: "quotes in seconds",   font: null },
  { text: "నైపుణ్యం",            font: "Anek Telugu"      },
  { text: "coverage in minutes", font: null },
];

function Divider() {
  return (
    <img
      src="/images/v3/marquee-divider.svg"
      width={14}
      height={6}
      alt=""
      aria-hidden="true"
      className={style.marqueeDivider}
    />
  );
}

/** The product hero, or the override a BimaNetra page provides (not on landing pages). */
export default function ProductBannerSection(props) {
  const Override = useContext(ProductBannerOverride);
  return Override && !props.isLp ? (
    <Override {...props} />
  ) : (
    <ClassicProductBanner {...props} />
  );
}

function ClassicProductBanner({
  icon,
  title,
  subtitle,
  description,
  cover,
  startingPrice,
  items,
  immediatePurchase = false,
  showBadge = false,
  footerRef,
  clients,
  isEmailFieldHide = false,
  isEmailOptional = false,
  isLp = false,
  breadcrumbs,
}) {
  const productBannerRef = useRef(null);
  const [scrollClass, setScrollClass] = useState(style.bottomDown);
  const [lastScrollY, setLastScrollY] = useState(0);

  const handleScroll = () => {
    const currentScrollY = window.scrollY;

    if (!productBannerRef.current || !footerRef?.current) {
      return;
    }

    const heroRect = productBannerRef.current.getBoundingClientRect();
    const footerRect = footerRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;

    const inProductBannerView = heroRect.bottom > 0;
    const inFooterView =
      footerRect.top < viewportHeight && footerRect.bottom > 0;

    if (inProductBannerView || inFooterView || currentScrollY <= 100) {
      setScrollClass(style.bottomDown);
    } else {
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
      <section
        className={style.prdctBnrBlock}
        ref={productBannerRef}
        id="productFormBlock"
      >
        <Image
          src="/images/v4/common/header-gradient.webp"
          width={1440}
          height={258}
          alt=""
          aria-hidden="true"
          priority
          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "auto", zIndex: -1, pointerEvents: "none" }}
        />
        <Container className="containerNew">
          <ProductBannerContent
            icon={icon}
            title={title}
            description={description}
            cover={cover}
            startingPrice={startingPrice}
            immediatePurchase={immediatePurchase}
            clients={clients}
            breadcrumbs={breadcrumbs}
          >
            <ProductLeadForm
              icon={icon}
              showBadge={showBadge}
              isEmailFieldHide={isEmailFieldHide}
              isEmailOptional={isEmailOptional}
              isLp={isLp}
            />
          </ProductBannerContent>
        </Container>

        {/* Marquee strip */}
        <div className={style.marqueeStrip} aria-hidden="true">
          <div className={style.marqueeTrack}>
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
              <span key={i} className={style.marqueeItem}>
                <Divider />
                <span
                  className={style.marqueeText}
                  style={item.font ? { fontFamily: `"${item.font}", sans-serif` } : undefined}
                >
                  {item.text}
                </span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {cover && startingPrice && (
        <div className={`${style.prdctBnrBtm} ${scrollClass}`}>
          <ScrollToButton
            title="Go to Top"
            variant="violet"
            rightIcon={<ArrowUpIcon />}
            size="medium"
            scrollTo="form"
          />
        </div>
      )}
    </>
  );
}
