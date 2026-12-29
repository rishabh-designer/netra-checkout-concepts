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

export default function ProposalFormSignModal({
  show,
  handleClose,
  companyId,
  pdfUrl,
  onUpload,
  title = "AutoSign your Proposal Form",
  description = "Review the document, add your signature, and upload the signed PDF.",
}) {
  return (
    <ContentModal
      show={show}
      handleClose={handleClose}
      size="xl"
      modalClassName={modalStyles.mdl_xxl}
      title={title}
      description={description}
    >
      <DocumentSigner
        title={title}
        height="75vh"
        pdfUrl={pdfUrl}
        hideUpload={true}
        companyId={companyId}
        fromModal={true}
        onUpload={onUpload}
      />
    </ContentModal>
  );
}
