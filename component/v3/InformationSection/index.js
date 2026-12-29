import React from 'react';

import { Container, Row, Col } from "react-bootstrap";

import InformationHeader from './InformationHeader';

import style from './style.module.css';

const InformationSection = ({ children, breadcrumbTitle, title }) => {

  return (
    <div className={style.infrmtnPage}>
      <div className={style.infrmtnFldrBg}>
        <PageFolderBg />
      </div>
      <Container>
        <InformationHeader breadcrumbTitle={breadcrumbTitle ? breadcrumbTitle : title} title={title} />
        <div className={style.infrmtnBody}>
          {children}
        </div>
      </Container>
    </div>
  );
}

export default InformationSection;

const PageFolderBg = () => (
  <svg width="1920" height="3000" viewBox="0 0 1920 3000" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g filter="url(#filter0_i_370_27226)">
      <path d="M1.38247e-05 0H624.426C636.999 0 649.493 1.97586 661.452 5.85527L781.421 44.7711C793.38 48.6505 805.875 50.6264 818.448 50.6264H1920V3000H0L1.38247e-05 0Z" fill="white" />
    </g>
    <path d="M624.426 0.5C636.946 0.500004 649.388 2.46786 661.298 6.33105L781.267 45.2471C793.276 49.1426 805.822 51.1259 818.447 51.126H1919.5V2999.5H0.5V0.5H624.426Z" stroke="#DFE0E2" />
    <defs>
      <filter id="filter0_i_370_27226" x="0" y="0" width="1920" height="3008" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feFlood flood-opacity="0" result="BackgroundImageFix" />
        <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
        <feOffset dy="8" />
        <feGaussianBlur stdDeviation="42" />
        <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.054902 0 0 0 0 0.168627 0 0 0 0 0.447059 0 0 0 0.08 0" />
        <feBlend mode="normal" in2="shape" result="effect1_innerShadow_370_27226" />
      </filter>
    </defs>
  </svg>
);
