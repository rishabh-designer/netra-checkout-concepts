import { SUPPORT_PHONE, SUPPORT_PHONE_LINK } from "@/constant";
import React, { useState } from 'react';
import Link from "next/link";

import { Container, Row, Col, Accordion } from 'react-bootstrap';

import ArrowDown from '@/component/v3/Icons/ArrowDown';

import style from './style.module.css'

const FOOTER_VIDEO_SRC =
    "https://images.bimakavach.com/2026/common/footer/ascii-animation.mp4";

export default function FooterPlain(props) {
    const { customClass } = props;
    const [isOpen, setIsOpen] = useState(true);

    const handleToggle = (eventKey) => {
        setIsOpen(eventKey === "0");
    };

    return (
        <>
            <footer className={`${style.ftrBlock} ${customClass}`}>
                <div className={style.ftrGlow} />
                <div className={style.ftrContent}>
                    <Container>
                        <Row className='justify-content-center mb-4'>
                            <Col xl={12}>
                                <div className={style.ftrAccDiv}>
                                    <Accordion className={`${style.ftrAcc} ${isOpen ? style.open : style.closed}`} defaultActiveKey="0" onSelect={handleToggle}>
                                        <Accordion.Item className={style.ftrAccItem} eventKey="0">
                                            <Accordion.Header className={style.ftrAccHdr}>
                                                Disclaimer
                                                <i><ArrowDown /></i>
                                            </Accordion.Header>
                                            <Accordion.Body className={style.ftrAccBdy}>
                                                <div className={style.ftrCntnt}>
                                                    <p>BimaKavach Insurance Broking Pvt. Ltd. | CIN- BimaKavach Insurance Broking Pvt. Ltd. CIN: U66010MP2022PTC059393 Registered Office: No. 601, Plot No. RCM-09, Scheme No. 140, Sector-E, Shanti Dazzle Building, Indore, Madhya Pradesh – 452016.</p>
                                                    <p>
                                                        Phone No.- <Link href={SUPPORT_PHONE_LINK}>{SUPPORT_PHONE}</Link> | Email-{" "}
                                                        <Link href="mailto:namaste@bimakavach.com">namaste@bimakavach.com</Link>.
                                                    </p>
                                                    <p>BimaKavach Insurance Broking Pvt. Ltd. is registered with the Insurance Regulatory and Development Authority of India (IRDAI) as a Direct Insurance Broker (General) bearing Certificate of Registration No. 901 and Registration Code No. IRDAI/DB 985/2022.</p>
                                                    <p>The Company holds a Perpetual Certificate of Registration, subject to continued compliance with the Insurance Act, 1938, the applicable IRDAI Regulations, as amended from time to time, and payment of the prescribed annual regulatory fees.</p>
                                                    <p>By submitting information through this website, you expressly authorize BimaKavach Insurance Broking Pvt. Ltd. to collect, process, verify and share such information with insurers, service providers and other authorised entities solely for the purpose of providing insurance quotations, policy issuance, policy servicing and claims assistance, in accordance with applicable laws and our Privacy Policy.</p>
                                                    <p>The information, quotations, premiums and policy terms displayed on this website are based on information provided by insurers. Final acceptance of risk, premium determination, policy issuance and coverage remain subject to the underwriting guidelines, risk assessment and approval of the respective insurer.</p>
                                                    <p>Premiums displayed are indicative unless expressly confirmed by the insurer. Certain proposals may require additional information, medical examination, inspection or underwriting review, which may result in revised terms, conditions or premium.</p>
                                                </div>
                                            </Accordion.Body>
                                        </Accordion.Item>
                                    </Accordion>
                                </div>
                            </Col>
                        </Row>
                    </Container>
                </div>
                <div className={style.ftrVideoBg} aria-hidden="true">
                    <video
                        className={style.ftrVideo}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="auto"
                    >
                        <source src={FOOTER_VIDEO_SRC} type="video/mp4" />
                    </video>
                </div>
            </footer>
        </>
    )
}
