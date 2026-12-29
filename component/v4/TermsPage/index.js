import React, { useContext, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Container, Row, Col } from "react-bootstrap";

import StateContext from "@/StateContext";
import ScrollTo from "@/component/v3/ScrollTo";
import ArrowRightIcon from "@/component/v4/Icons/ArrowRightIcon";

import { NEXT_IMAGE_BASE_URL } from "@/utils";

import style from "./style.module.css";

function DotIcon() {
  return (
    <svg width="12" height="5" viewBox="0 0 12 5" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M2.14 1.66C2.59 1.66 2.96 1.29 2.96 0.84C2.96 0.39 3.33 0.02 3.78 0.02H8.21C8.63 0.02 8.96 0.36 8.96 0.78C8.96 1.2 9.3 1.54 9.71 1.54H10.78C11.3 1.54 11.73 1.97 11.73 2.49C11.73 3 11.3 3.44 10.78 3.44H9.71C9.3 3.44 8.96 3.78 8.96 4.19C8.96 4.61 8.63 4.95 8.21 4.95H3.78C3.33 4.95 2.96 4.58 2.96 4.13C2.96 3.68 2.59 3.31 2.14 3.31H0.95C0.43 3.31 0 2.87 0 2.36C0 1.85 0.43 1.66 0.95 1.66H2.14Z"
        fill="rgba(169, 172, 177, 0.6)"
      />
    </svg>
  );
}

export default function TermsPage({
  title,
  breadcrumbLabel,
  sections,
  children,
}) {
  const { scrollDirection } = useContext(StateContext);
  const [activeSection, setActiveSection] = useState(sections[0]);

  const scrollClass =
    scrollDirection === "up"
      ? style.stickyDown
      : scrollDirection === "down"
      ? style.stickyUp
      : "";

  useEffect(() => {
    const handleScroll = () => {
      let active = sections[0];
      for (let i = 0; i < sections.length; i++) {
        const el = document.getElementById(sections[i]);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 100) active = sections[i];
        }
      }
      setActiveSection(active);
    };
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [sections]);

  return (
    <>
      {/* ── Hero (matches v4 FaqPage hero) ── */}
      <section className={style.hero}>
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
          <div className={style.heroRow}>
            <div className={style.heroText}>
              <nav className={style.breadcrumb} aria-label="Breadcrumb">
                <Link href="/" className={style.breadcrumbLink}>HOME</Link>
                <span className={style.breadcrumbSep}>/</span>
                <span className={style.breadcrumbCurrent}>
                  {breadcrumbLabel || title}
                </span>
              </nav>

              <h1 className={style.heroTitle}>{title}</h1>
            </div>

            <div className={style.shieldIcon} aria-hidden="true">
              <i>
                <Image
                  src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/shieldPrimaryLargeIcon.svg`}
                  width={37}
                  height={44}
                  alt=""
                  priority
                />
              </i>
            </div>
          </div>

          <div className={style.heroMeta}>
            <div className={style.metaItem}>
              <DotIcon />
              <span className={style.metaLabel}>Written by</span>
              <span className={style.metaValue}>BimaKavach Insurance Broking Pvt. Ltd.</span>
              <DotIcon />
            </div>
            {/* <div className={style.metaItem}>
              <DotIcon />
              <span className={style.metaLabel}>Last Updated</span>
              <span className={style.metaValue}>2024-09-01 viz. September 01, 2024</span>
              <DotIcon />
            </div> */}
          </div>
        </Container>
      </section>

      {/* ── Body: sticky section nav (left) + content (right) ── */}
      <section className={style.body}>
        <Container className="containerNew">
          <Row className="g-4 g-xl-5">
            <Col lg={4} className="d-none d-lg-block">
              <div className={`${style.infrmtnList} ${scrollClass}`}>
                <ul>
                  {sections.map((section) => (
                    <li
                      key={section}
                      className={activeSection === section ? style.active : ""}
                    >
                      <ScrollTo id={section}>
                        {section.replace(/([A-Z])/g, " $1").trim()}
                        {activeSection === section && (
                          <i>
                            <ArrowRightIcon />
                          </i>
                        )}
                      </ScrollTo>
                    </li>
                  ))}
                </ul>
              </div>
            </Col>
            <Col lg={8}>
              <div className={style.contentList}>
                {React.Children.map(children, (child, idx) => {
                  if (React.isValidElement(child)) {
                    return React.cloneElement(child, { id: sections[idx] });
                  }
                  return child;
                })}
              </div>
            </Col>
          </Row>
        </Container>
      </section>
    </>
  );
}
