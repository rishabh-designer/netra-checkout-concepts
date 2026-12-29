import { useEffect, useState } from "react";

import CrossIcon from "@/component/v4/Icons/CrossIcon";
import PlusSmallIcon from "@/component/v4/Icons/PlusSmallIcon";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import RightArrow from "@/component/v3/Icons/RightArrow";

import style from "./style.module.css";

export default function SupportFaq({ supportFaq }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [activeKey, setActiveKey] = useState("");

  const itemsPerPage = 5;
  const totalPages = Math.ceil((supportFaq?.length || 0) / itemsPerPage);

  const startIdx = (currentPage - 1) * itemsPerPage;
  const endIdx = currentPage * itemsPerPage;

  // Open the first FAQ of the current page on load / page change
  useEffect(() => {
    setActiveKey(`product${startIdx + 1}`);
  }, [currentPage, supportFaq]);

  const goToPrevPage = () =>
    setCurrentPage((prev) => (prev > 1 ? prev - 1 : 1));

  const goToNextPage = () =>
    setCurrentPage((prev) => (prev < totalPages ? prev + 1 : totalPages));

  return (
    <div className={style.faqBlock}>
      <div className={style.faqList}>
        {supportFaq?.map((item, index) => {
          if (index < startIdx || index >= endIdx) return null;

          const key = `product${index + 1}`;
          const isOpen = activeKey === key;

          return (
            <div
              key={key}
              className={`${style.faqItem} ${isOpen ? style.faqItemOpen : ""}`}
            >
              <button
                type="button"
                className={style.faqQuestion}
                onClick={() => setActiveKey(isOpen ? "" : key)}
                aria-expanded={isOpen}
              >
                <span className={style.faqQuestionText}>{item.title}</span>
                <span className={style.faqIcon}>
                  {isOpen ? <CrossIcon /> : <PlusSmallIcon />}
                </span>
              </button>

              {isOpen && (
                <div className={style.faqAnswerWrap}>
                  <span className={style.faqDivider} />
                  <div
                    className={style.faqAnswer}
                    dangerouslySetInnerHTML={{ __html: item.content }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {supportFaq?.length > itemsPerPage && (
        <div className={style.pagination}>
          <span className={style.paginationLabel}>
            Page {currentPage}/{totalPages}
          </span>
          <span className={style.paginationBtn} onClick={goToPrevPage}>
            <ArrowLeft />
          </span>
          <span className={style.paginationBtn} onClick={goToNextPage}>
            <RightArrow />
          </span>
        </div>
      )}
    </div>
  );
}
