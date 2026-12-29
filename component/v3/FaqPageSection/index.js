import React, { useState } from "react";

import InformationSection from "@/component/v3/InformationSection";
import FaqSection from "@/component/v3/FaqSection";

export default function FaqPageSection({ footerRef }) {
  const [selectedFAQ, setSelectedFAQ] = useState("BimaKavach");
  return (
    <InformationSection breadcrumbTitle="FAQ" title="Frequently Asked Questions">
      <FaqSection
        faqHeading="All your business insurance questions made simple"
        showAllFAQ={true}
        selectedFAQ={selectedFAQ}
        setSelectedFAQ={setSelectedFAQ}
        bigContainer={true}
        footerRef={footerRef}
      />
    </InformationSection>
  );
}
