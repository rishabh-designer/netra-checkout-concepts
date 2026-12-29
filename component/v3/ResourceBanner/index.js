import React from "react";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import PageBanner from "@/component/v3/PageBanner";
import PageBannerText from "@/component/v3/PageBannerText";

export default function ResourceBanner() {
  return (
    <>
      <PageBanner
        imgSrc={`https://${NEXT_IMAGE_BASE_URL}/v3/Resources/resources_heroImg.webp`}
        imgMblSrc={`https://${NEXT_IMAGE_BASE_URL}/v3/Resources/resources_heroMblImg.webp`}
      />
      <PageBannerText
        breadcrumb="Resources"
        title={`Bima <span>Simplified</span>`}
        description={`Bima has never been easier. Get everything you need to know about insurance, all in one place.`}
      />
    </>
  );
}
