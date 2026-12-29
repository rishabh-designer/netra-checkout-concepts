import React, { useContext, useState, useEffect } from "react";
import StateContext from "@/StateContext";

import { Row, Col } from "react-bootstrap";

import InformationSection from "@/component/v3/InformationSection";
import ScrollTo from "@/component/v3/ScrollTo";
import ClaimProcessSelect from "@/component/v3/ClaimProcessSelect";

import ArrowRightIcon from '@/component/v4/Icons/ArrowRightIcon';

import style from './style.module.css';
import ShieldFillIcon from '@/component/v4/Icons/ShieldFillIcon';

const TermsSection = ({ children, title, breadcrumb, sections, claimProcess, selectedProduct, onProductChange, }) => {
  const { scrollDirection } = useContext(StateContext);

  let scrollClass = "";
  if (scrollDirection === "up") scrollClass = style.stickyDown;
  if (scrollDirection === "down") scrollClass = style.stickyUp;

  const [activeSection, setActiveSection] = useState(sections[0]); // <-- initialize with first section

  useEffect(() => {
    const handleScroll = () => {
      let active = sections[0]; // <-- default to first section
      for (let i = 0; i < sections.length; i++) {
        const section = sections[i];
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 100) { // if section top is near top of viewport
            active = section;
          }
        }
      }
      setActiveSection(active);
    };

    window.addEventListener("scroll", handleScroll);

    // call once on mount to set correct section
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [sections]);

  return (
    <InformationSection title={title} breadcrumb={breadcrumb || title}>
      <Row className='g-4 g-xl-5'>
        <Col lg={4} className='d-none d-lg-block'>
          <div className={`${style.infrmtnList} ${scrollClass}`}>
            {claimProcess === "true" && (
              <ClaimProcessSelect
                selectedProduct={selectedProduct}
                onProductChange={onProductChange}
              />
            )}
            <ul>
              {sections.map(section => (
                <li key={section} className={activeSection === section ? style.active : ''}>
                  <ScrollTo id={section}>
                    {section.replace(/([A-Z])/g, ' $1').trim()}
                    <i>
                      {activeSection === section ? (
                        <ShieldFillIcon />
                      ) : (
                        <ArrowRightIcon />
                      )}
                    </i>
                  </ScrollTo>
                </li>
              ))}
            </ul>
          </div>
        </Col >
        <Col lg={8}>
          <div className={style.infrmtnCntntList}>
            {React.Children.map(children, (child, idx) => {
              if (React.isValidElement(child)) {
                return React.cloneElement(child, { id: sections[idx] });
              }
              return child;
            })}
          </div>
        </Col>
      </Row >
    </InformationSection >
  );
};

export default TermsSection;
