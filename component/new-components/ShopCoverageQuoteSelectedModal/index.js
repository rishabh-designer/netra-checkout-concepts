import React from "react";

import ContentModal from "@/component/new-components/ContentModal";
import ThankYouCard from "@/component/v4/ThankYouCard";
import thankYouStyles from "@/component/v4/ThankYouCard/style.module.css";
import styles from "./style.module.css";

export default function ShopCoverageQuoteSelectedModal({
  show,
  handleClose,
  selectedQuoteCard,
  currentProduct,
}) {
  const insurerData = selectedQuoteCard
    ? {
        name:
          selectedQuoteCard?.insurer?.fullName || selectedQuoteCard?.fullName,
        image: selectedQuoteCard?.insurer?.image || selectedQuoteCard?.image,
        helpText: "Coverage",
        helpTextValue: selectedQuoteCard?.helpTextValue || "-",
      }
    : null;

  const showInsurer = Boolean(insurerData?.name && selectedQuoteCard?.premium);

  return (
    <ContentModal
      show={show}
      handleClose={handleClose}
      title="Thank You"
      bodyClassName={`${styles.modalBody} ${
        showInsurer ? styles.modalBodyWithInsurer : ""
      }`}
    >
      <ThankYouCard
        showInsurer={showInsurer}
        insurerData={insurerData}
        productData={currentProduct}
        showWhyBuy={false}
        enforceProductRedirect={false}
        className={thankYouStyles.dashboardModalCard}
      />
    </ContentModal>
  );
}
