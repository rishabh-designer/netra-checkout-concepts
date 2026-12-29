import React from "react";
import dynamic from "next/dynamic";

import ContentModal from "@/component/new-components/ContentModal";
import modalStyles from "@/component/new-components/ContentModal/style.module.css";

const DocumentSigner = dynamic(
  () =>
    import("@/component/DocumentSigner/DocumentSigner").then(
      (mod) => mod.DocumentSigner,
    ),
  { ssr: false, loading: () => <div>Loading...</div> },
);

export const MANDATE_TEMPLATE_URL =
  "https://images.bimakavach.com/mandate-letters/BKIB Mandate Letter (9).pdf";

export default function MandateSignModal({
  show,
  handleClose,
  companyId,
  onUpload,
}) {
  return (
    <ContentModal
      show={show}
      handleClose={handleClose}
      size="xl"
      modalClassName={modalStyles.mdl_xxl}
      title="Sign Your Mandate Letter Online"
      description="Review your mandate letter, add your signature, and confirm to proceed."
    >
      <DocumentSigner
        title="AutoSign your Mandate Letter"
        height="75vh"
        pdfUrl={MANDATE_TEMPLATE_URL}
        hideUpload={true}
        companyId={companyId}
        fromModal={true}
        onUpload={onUpload}
      />
    </ContentModal>
  );
}
