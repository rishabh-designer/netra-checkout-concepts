import React, { useRef, useEffect } from 'react'
import { useRouter } from 'next/router';
import Head from 'next/head'
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import { Container, Row, Col } from 'react-bootstrap';

import HeaderPlain from '@/component/v3/HeaderPlain'
import FooterPlain from '@/component/v3/Footer'

import ProposalFormNav from '@/component/ProposalFormElements/ProposalFormNav'
import TextImageCard from '@/component/ProposalFormElements/TextImageCard'
import ButtonItem from "@/component/BIDashboard/DashboardElements/ButtonItem"

import ArrowBackwardIcon from '@/component/Icons/ArrowBackward'
import ArrowForwardIcon from '@/component/Icons/ArrowForward'
import CalenderIcon from '@/component/Icons/Calender'

import buttonStyle from '@/component/BIDashboard/DashboardElements/ButtonItem/style.module.css'
import { useSearchParams } from 'next/navigation';
import { updateProposalFormDetails } from '@/services/dashboardService';

export default function ProposalFormOnlineAssistance() {
    const router = useRouter();
    const searchParam = useSearchParams()
    const policyId = searchParam.get("policyId") || "";
    const productId = searchParam.get("productId") || "";
    const insurerId = searchParam.get("insurerId") || "";
    const companyName = searchParam.get("companyName") || "";
    const companyId = searchParam.get("companyId") || "";

    const goToBackPage = () => {
        router.back()
    };

    const goToNextPage = () => {
        updateProposalFormDetails({
            policyId: policyId,
            isOnlineForm: true,
          }).then((res) => {
                router.push(`/proposal-form/online?policyId=${policyId}&productId=${productId}&insurerId=${insurerId}&companyName=${companyName}&companyId=${companyId}`);
          });
    };
    return (
        <>
            <Head>
                <title>Assistance | Online Proposal Form</title>
                <meta name="description" content="" />
                <meta name="robots" content="noindex" />
            </Head>
            <HeaderPlain
                talkExpert="true"
            />
            <section className='proposalFormAssistanceBlock sectionPadding py-4 py-md-5'>
                <Container>
                    <Row className='justify-content-center'>
                        <Col xl={11} xxl={11}>
                            <ProposalFormNav
                                page="3.1.2"
                            />
                            <Row className='g-4 g-xl-5'>
                                <Col lg={12}>
                                    <TextImageCard
                                        icon={<CalenderIcon iconColor="yellow" />}
                                        title="You'll hear from us soon"
                                        description={[
                                            "Thank you for scheduling your call for assisting in filling the Proposal Form.",
                                            "Our insurance expert will be contacting you on DD/MM/YYYY at HH:MM PM. If you'd like, you can still fill the form by yourself. You can edit these entires later on.",
                                        ]}
                                        imgSrc={`https://${NEXT_IMAGE_BASE_URL}/proposalForm/confirmedImg.svg`}
                                        imgPosition="right"
                                        width={474}
                                        height={474}
                                        buttons="true"
                                    >
                                        <ButtonItem
                                            title="Go Back"
                                            type="button"
                                            iconPosition="left"
                                            customClass={`m-0 px-2 ${buttonStyle.btnBorder} ${buttonStyle.btnBig} ${buttonStyle.minWidth2}`}
                                            onClick={goToBackPage}
                                        >
                                            <ArrowBackwardIcon />
                                        </ButtonItem>
                                        <ButtonItem
                                            title="Fill Proposal Form"
                                            type="button"
                                            iconPosition="right"
                                            customClass={`m-0 px-2 ${buttonStyle.btnBlue} ${buttonStyle.btnBig} ${buttonStyle.minWidth2}`}
                                            onClick={goToNextPage}
                                        >
                                            <ArrowForwardIcon />
                                        </ButtonItem>
                                    </TextImageCard>
                                </Col>
                            </Row>
                        </Col>
                    </Row>
                </Container>
            </section>
            <FooterPlain />
        </>
    )
}
