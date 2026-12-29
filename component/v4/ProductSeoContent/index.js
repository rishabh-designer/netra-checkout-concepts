import React, { useState, useContext, useRef, useEffect } from "react";
import StateContext from "@/StateContext";

import { Accordion } from "react-bootstrap";

import SectionHeading from "@/component/v4/SectionHeading";
import AccordionItem from "./AccordionItem";
import ButtonItem from "@/component/v3/Button";

import NextSectionIcon from "@/component/v4/Icons/NextSectionIcon";

import style from "./style.module.css";

const ChevronLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M10 4L6 8L10 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function ProductSeoContent({ productName, data, nextSectionRef }) {
  const [currentTab, setCurrentTab] = useState("0");
  const [seeMoreClicked, setSeeMoreClicked] = useState(true);
  const [openedItems, setOpenedItems] = useState(new Set(["0"]));

  const { scrollDirection } = useContext(StateContext);

  const sectionRef = useRef(null);
  const accordionRefs = useRef({});
  const sidebarRefs = useRef({});

  const handleAccordionToggle = (id) => {
    const isSame = currentTab === id;
    const newCurrentTab = isSame ? null : id;
    setCurrentTab(newCurrentTab);
    setSeeMoreClicked(true);

    setOpenedItems((prev) => {
      const updated = new Set(prev);
      if (isSame) {
        // removing from opened list if closed
        updated.delete(id);
      } else {
        updated.add(id);
      }
      return updated;
    });

    // Scroll if it's opening (not closing)
    if (!isSame) {
      setTimeout(() => {
        const el = accordionRefs.current[id];
        if (el) {
          const siteHeaderHeight = document.querySelector("header")?.offsetHeight || 0;
          const totalOffset = siteHeaderHeight + 24;

          const scrollTop = el.getBoundingClientRect().top + window.scrollY - totalOffset;
          window.scrollTo({
            top: scrollTop,
            behavior: "smooth",
          });
        }
      }, 200);
    }
  };

  let scrollClass = "";
  if (scrollDirection === "up") scrollClass = style.stickyDown;
  if (scrollDirection === "down") scrollClass = style.stickyUp;

  useEffect(() => {
    const hash = window.location.hash;

    if (hash && data?.length) {
      const matched = hash.match(/^#q(\d+)$/);
      if (matched) {
        const id = matched[1];

        setCurrentTab(id);
        setSeeMoreClicked(true);

        // Scroll to that accordion
        setTimeout(() => {
          const el = accordionRefs.current[id];
          if (el) {
            const siteHeaderHeight = document.querySelector("header")?.offsetHeight || 0;
            const totalOffset = siteHeaderHeight + 24;

            const scrollTop = el.getBoundingClientRect().top + window.scrollY - totalOffset;

            window.scrollTo({
              top: scrollTop,
              behavior: "smooth",
            });
          }
        }, 300);
      }
    }
  }, [data]);



  const sidebarWrapperRef = useRef(null);
  const [isSidebarSticky, setIsSidebarSticky] = useState(false);

  useEffect(() => {
    const checkIfSidebarOverflows = () => {
      if (!sidebarWrapperRef.current) return;

      const rect = sidebarWrapperRef.current.getBoundingClientRect();
      const overflows = rect.bottom > window.innerHeight;

      setIsSidebarSticky(overflows);
    };

    checkIfSidebarOverflows();

    window.addEventListener("scroll", checkIfSidebarOverflows);
    window.addEventListener("resize", checkIfSidebarOverflows);

    return () => {
      window.removeEventListener("scroll", checkIfSidebarOverflows);
      window.removeEventListener("resize", checkIfSidebarOverflows);
    };
  }, []);



  return (
    <section ref={sectionRef} className={style.prdctSeoBlock}>
      <div className={`${style.prdctLftDiv} ${scrollClass}`}>
        <div
          className={`${style.prdctLftCntnt} ${style.noSticky}`}
        >
          <div
            className={`${style.activeDiv} ${!isSidebarSticky ? style.stickySidebar : ""}`}
            ref={sidebarWrapperRef}
          >
            <p className={`font14-b ${style.sideMenuHeading}`}>
              Currently Reading
            </p>
            <div>
              {data?.map((item, index) => {
                const id = index.toString();
                return (
                  <h4
                    key={id}
                    ref={(el) => (sidebarRefs.current[id] = el)}
                    className={`font14-m ${style.sideMenu} ${currentTab === id ? style.active : ""}`}
                    onClick={() => handleAccordionToggle(id)}
                  >
                    <span>
                      {index + 1}. {item.title}
                    </span>
                    <i>
                      <ChevronLeftIcon />
                    </i>
                  </h4>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <div className={style.prdctRghtDiv}>
        <Accordion
          activeKey={currentTab}
          onSelect={(e) => handleAccordionToggle(e)}
          className={style.prdctCntntAccordian}
        >
          {data?.map((item, index) => {
            const id = index.toString();
            return (
              <AccordionItem
                key={id}
                id={id}
                ref={(el) => (accordionRefs.current[id] = el)}
                title={`${index + 1}. ${item.title}`}
                content={item.answerBlocks}
                isOpen={currentTab === id}
                showSeeMoreCTA={id === "0"}
                seeMoreClicked={seeMoreClicked}
                setSeeMoreClicked={setSeeMoreClicked}
                scrollDirection={scrollDirection}
              />
            );
          })}
        </Accordion>
      </div>
    </section>
  );
}