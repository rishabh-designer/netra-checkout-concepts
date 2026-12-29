import React, { useState, useMemo, useEffect } from "react";
import { Container } from "react-bootstrap";
import FaqProduct from "@/component/v3/FaqProduct";
import FaqJsonLd from "@/component/v4/FaqJsonLd";
import style from "./style.module.css";

const PAGE_SIZE = 5;

const SIMPLE_WORDS = [
  { text: "Simple",     font: "Anek Latin"       },
  { text: "सरल",        font: "Anek Devanagari"  },
  { text: "সহজ",        font: "Anek Bangla"      },
  { text: "સરળ",        font: "Anek Gujarati"    },
  { text: "ਸਰਲ",        font: "Anek Gurmukhi"   },
  { text: "ಸಿಂಪಲ್",     font: "Anek Kannada"    },
  { text: "ലളിതം",      font: "Anek Malayalam"   },
  { text: "ସରଳ",        font: "Anek Odia"        },
  { text: "எளிமை",     font: "Anek Tamil"       },
  { text: "సులభం",      font: "Anek Telugu"      },
];

export default function ProductFaqSection({
  faqProduct,
  headingPrefix = "Business Insurance",
  productUrl,
}) {
  const items = faqProduct || [];
  const [openIndex, setOpenIndex] = useState(0);
  const [page, setPage] = useState(1);
  const [wordIndex, setWordIndex] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setExiting(true);
      setTimeout(() => {
        setWordIndex((i) => (i + 1) % SIMPLE_WORDS.length);
        setExiting(false);
      }, 400);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const pageItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return items.slice(start, start + PAGE_SIZE).map((item, i) => ({
      ...item,
      index: start + i,
    }));
  }, [items, page]);

  const handleToggle = (index) => {
    setOpenIndex((curr) => (curr === index ? -1 : index));
  };

  const handlePrev = () => {
    if (page > 1) {
      setPage(page - 1);
      setOpenIndex(-1);
    }
  };

  const handleNext = () => {
    if (page < totalPages) {
      setPage(page + 1);
      setOpenIndex(-1);
    }
  };

  return (
    <>
      <FaqJsonLd faqProduct={faqProduct} productUrl={productUrl} />
      <section className={style.sectionContainer}>
        <Container className="containerNew">
          <div className={style.faqWrapper}>
            <div className={style.faqHeader}>
              <h2 className={`font48-m ${style.faqTitle}`}>
                {headingPrefix}, made
                <span className={style.faqTitleTicker}>
                  <span
                    key={wordIndex}
                    className={`${style.faqTitleWord} ${exiting ? style.faqTitleWordOut : style.faqTitleWordIn}`}
                    style={{ fontFamily: `"${SIMPLE_WORDS[wordIndex].font}", sans-serif` }}
                  >
                    &nbsp;{SIMPLE_WORDS[wordIndex].text}
                  </span>
              </span>
            </h2>
          </div>
          </div>

          <div className={`${style.faqCard}`}>
              {pageItems.map((item, idx) => {
                const isOpen = openIndex === item.index;
                const isLast = idx === pageItems.length - 1;
                return (
                  <div key={item.index} className={`${style.faqRow} ${isOpen ? style.faqRowOpen : ""}`}>
                    <button
                      type="button"
                      className={`${style.faqQuestion} ${isOpen ? style.faqQuestionOpen : ""}`}
                      onClick={() => handleToggle(item.index)}
                      aria-expanded={isOpen}
                    >
                      <span
                        className={`font18-m ${style.faqQuestionText}`}
                        dangerouslySetInnerHTML={{ __html: item.title }}
                      />
                      <span className={`${style.faqIconBtn} ${isOpen ? style.faqIconBtnOpen : ""}`} aria-hidden="true">
                        <PlusIcon />
                      </span>
                    </button>
                    <div className={`${style.faqAnswerWrapper} ${isOpen ? style.faqAnswerOpen : ""}`}>
                      <div className={style.faqAnswerInner}>
                        <div className={style.faqDivider} />
                        <div
                          className={`font20-m ${style.faqAnswer}`}
                          dangerouslySetInnerHTML={{ __html: item.content }}
                        />
                      </div>
                    </div>
                    {!isLast && <div className={`${style.faqRowDivider} ${isOpen ? style.faqRowDividerHidden : ""}`} />}
                  </div>
                );
              })}
            </div>

          {totalPages > 1 && (
            <div className={style.pagination}>
              <span className={`font16-m ${style.paginationLabel}`}>
                Page {page}/{totalPages}
              </span>
              <div className={style.paginationBtns}>
                <button
                  type="button"
                  className={style.paginationBtn}
                  onClick={handlePrev}
                  disabled={page === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeftIcon />
                </button>
                <button
                  type="button"
                  className={style.paginationBtn}
                  onClick={handleNext}
                  disabled={page === totalPages}
                  aria-label="Next page"
                >
                  <ChevronRightIcon />
                </button>
              </div>
              </div>
            )}
        </Container>
      </section>
    </>
  );
}

const ChevronDownIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M10 4L6 8L10 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M6 4L10 8L6 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M8 3.5V12.5M3.5 8H12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
