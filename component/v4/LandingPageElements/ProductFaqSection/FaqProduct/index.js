import { useEffect, useState } from "react";
import { Accordion } from "react-bootstrap";

import AccordionItem from "@/component/v4/AccordionItem";

import RightArrow from "@/component/v3/Icons/RightArrow";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";

import style from "./style.module.css";

export default function FaqProduct({
  faqProduct
}) {
  const [currentPage, setCurrentPage] = useState({ Product: 1 });
  const [activeKey, setActiveKey] = useState("");

  const itemsPerPage = 5;
  const totalPages = Math.ceil((faqProduct?.length || 0) / itemsPerPage);

  // Compute First FAQ Key for the Current Page
  const getFirstKey = () => {
    const firstIndex = (currentPage.Product - 1) * itemsPerPage + 1;
    return `product${firstIndex}`;
  };

  // Open first FAQ of page on load or on change
  useEffect(() => {
    setActiveKey(getFirstKey());
  }, [currentPage, faqProduct]);

  // Page Handlers
  const goToPrevPage = () => {
    setCurrentPage(prev => ({
      Product: prev.Product > 1 ? prev.Product - 1 : 1,
    }));
  };

  const goToNextPage = () => {
    setCurrentPage(prev => ({
      Product: prev.Product < totalPages ? prev.Product + 1 : totalPages,
    }));
  };

  return (
    <>
      {/* FAQ Accordion */}
      <Accordion
        className={`faqAccordian ${style.faqAccordian}`}
        // activeKey={activeKey}
        onSelect={(key) => setActiveKey(key)}
      >
        {faqProduct?.map((item, index) => {
          const id = index + 1;
          const startIdx = (currentPage.Product - 1) * itemsPerPage;
          const endIdx = currentPage.Product * itemsPerPage;

          return (
            <AccordionItem
              key={id}
              id={`product${id}`}
              title={item.title}
              content={item.content}
              isHide={index < startIdx || index >= endIdx}
            />
          );
        })}
      </Accordion>

      {/* Pagination */}
      {faqProduct?.length > itemsPerPage && (
        <div className={style.pagination}>
          <span>
            Page {currentPage.Product} of {totalPages}
          </span>
          <span className={style.paginationBtn} onClick={goToPrevPage}>
            <ArrowLeft />
          </span>
          <span className={style.paginationBtn} onClick={goToNextPage}>
            <RightArrow />
          </span>
        </div>
      )}
    </>
  );
}
