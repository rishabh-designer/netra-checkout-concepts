import React, { useState } from 'react';
import Head from 'next/head';

import Header from '@/component/v3/Header';
import Footer from '@/component/v3/Footer';
import TermsSection from '@/component/v3/TermsSection';

import {
  NotificationOfLoss,
  ClaimSurvey,
  DocumentationSubmission,
  ClaimAssessment,
  FSRSubmission,
  FinalApproval,
  PaymentProcessing,
  ClaimClosure,
  EvaluationParametersForClaimSettlement,
  SLAForClaimsRelatedMatters,
} from '@/staticData/v3/claimProcess';

const ClaimsProcess = () => {
  const [selectedProduct, setSelectedProduct] = useState('8'); // Default to Marine Open Policy

  const productSections = {
    '1': [],
    '2': [],
    '3': [],
    '4': [],
    '5': [],
    '6': [],
    '7': [],
    '8': [
      'NotificationOfLoss', 'ClaimSurvey', 'DocumentationSubmission', 'ClaimAssessment',
      'FSRSubmission', 'FinalApproval', 'PaymentProcessing', 'ClaimClosure',
      'EvaluationParametersForClaimSettlement', 'SLAForClaimsRelatedMatters'
    ],
    '9': [],
    '10': [],
  };

  const sectionComponents = {
    NotificationOfLoss: <NotificationOfLoss />,
    ClaimSurvey: <ClaimSurvey />,
    DocumentationSubmission: <DocumentationSubmission />,
    ClaimAssessment: <ClaimAssessment />,
    FSRSubmission: <FSRSubmission />,
    FinalApproval: <FinalApproval />,
    PaymentProcessing: <PaymentProcessing />,
    ClaimClosure: <ClaimClosure />,
    EvaluationParametersForClaimSettlement: <EvaluationParametersForClaimSettlement />,
    SLAForClaimsRelatedMatters: <SLAForClaimsRelatedMatters />,
  };

  const sections = productSections[selectedProduct] || [];
  const children = sections.map((section) => sectionComponents[section]);

  return (
    <>
      <Head>
        <title>Claims Process | BimaKavach</title>
        <meta name="description" content="" />
        <link rel="canonical" href="https://www.bimakavach.com/claims/process" />
      </Head>
      <Header />
      <TermsSection
        title="BimaKavach’s Claims Process"
        breadcrumb="Claims Process"
        sections={sections}
        claimProcess="true"
        selectedProduct={selectedProduct}
        onProductChange={setSelectedProduct}
      >
        {children}
      </TermsSection>
      <Footer />
    </>
  );
};

export default ClaimsProcess;
