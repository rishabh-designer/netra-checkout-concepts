import { SUPPORT_PHONE_LINK } from "@/constant";
import React from 'react'
import Image from "next/image";
import Link from "next/link";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import { Container, Row, Col } from "react-bootstrap";

import ButtonItem from "@/component/v3/Button";

import BIHdrLogo from "@/component/v3/Icons/BIHdrLogo";
import EmailMobileIcon from '@/component/v3/Icons/EmailMobileIcon';
import CallMobileIcon from '@/component/v3/Icons/CallMobileIcon';
import FeedbackCheckIcon from '@/component/v3/Icons/FeedbackCheckIcon';
import FeedbackIcon from '@/component/v3/Icons/FeedbackIcon';

import style from './style.module.css'

export default function ThankYouFeedback() {
    return (
        <>
            <section className={style.feedThankBlock}>
                <div className={style.feedThankHdr}>
                    <Container>
                        <Row className='align-items-center justify-content-between'>
                            <Col>
                                <div className={style.feedThankHdrLogo}>
                                    <Link href="/" aria-label="Go to the homepage">
                                        <BIHdrLogo />
                                    </Link>
                                </div>
                            </Col>
                            <Col xs="auto">
                                <div className={`d-none d-md-block ${style.feedThankHdrBtns}`}>
                                    <ButtonItem
                                        title="Email Us"
                                        type="button"
                                        onClick={() => (window.location.href = "mailto:namaste@bimakavach.com")}
                                        variante="ghost"
                                    />
                                    <ButtonItem
                                        title="Call Us"
                                        type="button"
                                        className="ms-3 ms-xl-4"
                                        onClick={() => (window.location.href = SUPPORT_PHONE_LINK)}
                                        variante="ghost"
                                    />
                                </div>
                                <div className={`d-md-none ${style.feedThankHdrMblBtns}`}>
                                    <Link href="mailto:namaste@bimakavach.com">

                                        <EmailMobileIcon />
                                    </Link>
                                    <Link href={SUPPORT_PHONE_LINK}>
                                        <CallMobileIcon />
                                    </Link>
                                </div>
                            </Col>
                        </Row>
                    </Container>
                </div>
                <div className={style.feedThankBody}>
                    <Container>
                        <div className={style.feedThankContent}>
                            <div className={style.feedThankMedia}>
                                <div className={style.feedThankIcon}>
                                    <i><FeedbackCheckIcon /></i>
                                </div>
                                <Image
                                    src={`https://${NEXT_IMAGE_BASE_URL}/v3/Feedback/feedbackThankImg.webp`}
                                    width={554}
                                    height={586}
                                    alt="Thank You for Your Feedback"
                                    className={`d-none d-md-block ${style.feedThankImg}`}
                                />
                                <Image
                                    src={`https://${NEXT_IMAGE_BASE_URL}/v3/Feedback/feedbackThankMblImg.webp`}
                                    width={342}
                                    height={215}
                                    alt="Thank You for Your Feedback"
                                    className={`d-md-none ${style.feedThankImg}`}
                                />
                            </div>
                            <div className={style.feedThankInfo}>
                                <span><i><FeedbackIcon /></i> Feedback Submitted</span>
                                <h1>Thank You for Your Feedback</h1>
                                <p>We assure you that your feedback is heard and it will reflect positively on your BimaKavach experience.</p>
                                <p>If you have any additional feedback, kindly contact us. We would love to hear from you.</p>
                                {/* <div className={style.feedThankInfoBtn}>
                                    <ButtonItem
                                        title="Close Tab"
                                        type="button"
                                        onClick={() => {
                                            if (window.opener) {
                                                // Tab was opened via window.open()
                                                window.close();
                                            } else {
                                                // Tab cannot be closed programmatically
                                                alert("This tab cannot be closed programmatically. Please close it manually.");
                                            }
                                        }}
                                        variante="secondary"
                                    />
                                </div> */}
                            </div>
                        </div>
                    </Container>
                </div>
            </section >
        </>
    )
}
