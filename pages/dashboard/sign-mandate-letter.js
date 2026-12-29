import React, { useEffect, useState } from "react";
import Head from "next/head";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { SINGED_DOCUMENT_TYPE } from "@/utils";

import HeaderPlain from "@/component/v3/HeaderPlain";
import { downloadFile, getPolicyDetails } from "@/services/dashboardService";
import { storeTokens, updateUserMandateLatter } from "@/services/clientService";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

const DocumentSigner = dynamic(
  () =>
    import("@/component/DocumentSigner/DocumentSigner").then(
      (mod) => mod.DocumentSigner
    ),
  { ssr: false, loading: () => <div>Loading...</div> }
);

const MANDATE_TEMPLATE_URL =
    "https://images.bimakavach.com/mandate-letters/BKIB Mandate Letter (9).pdf";

const getPolicyAnalyticsProperties = (policy = {}) => ({
  "Product Name":
    policy?.product_data?.product?.name ||
    policy?.product_data?.name ||
    policy?.policyName ||
    "",
  "Insurer Name":
    policy?.insurer_data?.name ||
    policy?.insurerName ||
    policy?.insurer_name ||
    "",
});

const SignMandateLetter = () => {
  const router = useRouter();
  const { policyId, tkn } = router.query;
  const [policyDetails, setPolicyDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pdfUrl, setPdfUrl] = useState(MANDATE_TEMPLATE_URL);
  const [pdfLoading, setPdfLoading] = useState(false);

  useEffect(() => {
    if (!router.isReady) return;
    if (!policyId) {
      setPolicyDetails(null);
      setLoading(false);
      return;
    }

    if (tkn && typeof tkn === "string") {
      storeTokens(tkn);
    }

    setLoading(true);
    getPolicyDetails({ policyId })
      .then((res) => res.json())
      .then((data) => setPolicyDetails(data))
      .catch(() => setPolicyDetails(null))
      .finally(() => setLoading(false));
  }, [router.isReady, policyId, tkn]);

  const handleUploadSignedDocument = async (blob) => {
    if (!policyId) {
      throw new Error("Missing policyId");
    }

    const signedFile = new File([blob], "signed-mandate-letter.pdf", {
      type: "application/pdf",
    });

    const formData = new FormData();
    formData.append("file", signedFile);
    formData.append("policyId", policyId);

    trackDashboardCta(MIXPANEL_EVENTS.SIGN_MANDATE_ESIGN_SUBMITTED, {
      policy_id: policyId,
      ...getPolicyAnalyticsProperties(policyDetails),
    });

    const res = await updateUserMandateLatter(formData);
    if (!res) {
      throw new Error("Upload failed");
    }
    trackDashboardCta(MIXPANEL_EVENTS.SIGN_MANDATE_ESIGN_SUCCESS, {
      policy_id: policyId,
      ...getPolicyAnalyticsProperties(policyDetails),
    });
    return res;
  };

  return (
    <>
      <Head>
        <title>Mandate Letter | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <HeaderPlain talkExpert="true" />
      <div style={{ padding: "16px" }}>
        {loading || pdfLoading ? (
          <div>Loading mandate letter...</div>
        ) : (
          <DocumentSigner
            title="AutoSign your Mandate Letter"
            height="75vh"
            pdfUrl={pdfUrl}
            hideUpload={true}
            companyId={
              policyDetails?.companyDetails?.id ||
              policyDetails?.companyDetails?.companyId ||
              policyDetails?.companyId ||
              null
            }
            onUpload={(blob) =>
              handleUploadSignedDocument(
                blob,
                SINGED_DOCUMENT_TYPE.MANDATE_LETTER
              )
            }
          />
        )}
      </div>
    </>
  );
};

export default SignMandateLetter;
