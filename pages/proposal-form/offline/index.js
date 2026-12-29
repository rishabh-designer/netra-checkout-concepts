import React, { useRef, useEffect, useContext, useState } from 'react'
import { useRouter } from 'next/router';
import Head from 'next/head'

import { Container, Row, Col } from 'react-bootstrap';

import HeaderPlain from '@/component/v3/HeaderPlain'
import FooterPlain from '@/component/v3/Footer'

import ProposalFormNav from '@/component/ProposalFormElements/ProposalFormNav'
import ProposalFormHeader from '@/component/ProposalFormElements/ProposalFormHeader'
import TextImageCard from '@/component/ProposalFormElements/TextImageCard'
import OnlineFillingCard from '@/component/ProposalFormElements/OnlineFillingCard'
import ProposalUploadButton from "@/component/ProposalFormElements/ProposalUploadButton"
import MandateLetterCard from '@/component/ProposalFormElements/MandateLetterCard'
import ButtonItem from "@/component/BIDashboard/DashboardElements/ButtonItem"

import ArrowForwardIcon from '@/component/Icons/ArrowForward'

import buttonStyle from '@/component/BIDashboard/DashboardElements/ButtonItem/style.module.css'
import { useSearchParams } from 'next/navigation';
import StateContext from '@/StateContext';
import { updateUserProposalForm } from '@/services/clientService';
import { toast } from 'react-toastify';
import { popupOpenWithCheckingPermission } from '@/utils';
import { downloadFile } from '@/services/dashboardService';

export default function ProposalFormOffline() {
    const {
        proposalForm,
        getProposeQuestion,
        showLoginModal,
    } = useContext(StateContext);
    const router = useRouter();
    const searchParam = useSearchParams()
    const policyId = searchParam.get("policyId") || "";
    const productId = searchParam.get("productId") || "";
    const insurerId = searchParam.get("insurerId") || "";
    const companyName = searchParam.get("companyName") || "";
    const [fileName, setFileName] = useState("");
    const [isSuccessFileUpload, setIsSuccessFileUpload] = useState(false);

    const goToAssistancePage = () => {
        router.push(`/proposal-form/offline/assistance?policyId=${policyId}&productId=${productId}&insurerId=${insurerId}&companyName=${companyName}`);
    };
    
    const goToNextPage = () => {
        router.push('/proposal-form/end?mode=offline');
    };

    const handleDownloadPF = () => {
        if(proposalForm.file){
            downloadFile(proposalForm.file).then((res) =>
                  popupOpenWithCheckingPermission(res.imageUrl, "_blank")
                )
        }
    }

    useEffect(() => {
        if (productId && insurerId && !showLoginModal) {
          getProposeQuestion({ productId, insurerId });
        }
      }, [productId, insurerId, showLoginModal]);



      const handleProposalUpload = async (event) => {
        if (event.target.files?.length && policyId) {  
          setFileName(event.target.files[0].name);
          const formData = new FormData();
          formData.append("file", event.target.files[0]);
          formData.append("policyId", policyId);
    
    
          const res = await updateUserProposalForm(formData);
  
          if (res.message) {
            toast.success(res.message);
          }
        }
      };

    return (
        <>
            <Head>
                <title>Offline Proposal Form</title>
                <meta name="description" content="" />
                <meta name="robots" content="noindex" />
            </Head>
            <HeaderPlain
                talkExpert="true"
            />
            <section className='proposalFormOfflineBlock sectionPadding py-4 py-md-5'>
                <Container>
                    <Row className='justify-content-center'>
                        <Col xl={11} xxl={11}>
                            <ProposalFormNav
                                page="3.2.1"
                            />
                            <Row className='g-4 g-xl-5'>
                                <Col lg={12}>
                                    <ProposalFormHeader
                                        cardType="Offline"
                                    />
                                    <hr className='my-4 my-xl-5'></hr>
                                </Col>
                            </Row>
                            <Row className='g-4 g-xl-5'>
                                <Col lg={7} xxl={6}>
                                    <TextImageCard
                                        description={[
                                            "To begin, download the form by clicking below.<br/>Please fill the form, sign it in the designated area, and scan the completed document.Upload the scanned form by clicking 'Upload', and then submit it to receive a confirmation message."
                                        ]}
                                        buttons="true"
                                    >
                                        <ButtonItem
                                            title="Download Proposal Form"
                                            type="button"
                                            customClass={`w-100 m-0 px-2 ${buttonStyle.btnDark} ${buttonStyle.btnBig}`}
                                            onClick={handleDownloadPF}
                                        />
                                        <ButtonItem
                                            title="Online Assistance"
                                            type="button"
                                            customClass={`w-100 m-0 px-2 ${buttonStyle.btnBorder} ${buttonStyle.btnBig}`}
                                            onClick={goToAssistancePage}
                                        />
                                    </TextImageCard>
                                    <hr className='my-4 my-xl-5'></hr>
                                    <ProposalUploadButton
                                        uploadFileName={fileName}
                                        title="Already Downloaded and signed the Proposal Form? Upload it here:"
                                        btnText="Upload Proposal Form"
                                        onClick={handleProposalUpload}
                                    />
                                </Col>
                                <Col lg={1} xxl={2}></Col>
                                <Col lg={4}>
                                    <OnlineFillingCard
                                        cardType="Offline"
                                    />
                                </Col>
                            </Row>
                            <Row className='g-4 g-xl-5'>
                                <Col lg={12}>
                                    <MandateLetterCard
                                        cardType="Offline"
                                        customClass="mt-4 mt-xl-5"
                                    >
                                        <ProposalUploadButton
                                            title="Already Downloaded and signed the document? Upload it here:"
                                            btnText="Upload Mandate Letter"
                                            setIsSuccessFileUpload={setIsSuccessFileUpload}
                                        />
                                    </MandateLetterCard>
                                    <ButtonItem
                                        title="Go To Next Page"
                                        type="button"
                                        iconPosition="right"
                                        customClass={`m-0 mt-3 px-2 ${buttonStyle.btnDark} ${buttonStyle.btnBig}`}
                                        onClick={goToNextPage}
                                        disabeled={!isSuccessFileUpload}
                                    >
                                        <ArrowForwardIcon />
                                    </ButtonItem>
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
