import React from "react";
import { useRouter } from "next/router";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import PageBanner from "@/component/v3/PageBanner";
import PageBannerText from "@/component/v3/PageBannerText";
import ButtonItem from "@/component/v3/Button";

export default function ErrorBanner() {
  const router = useRouter();
  return (
    <>
      <PageBanner
        imgSrc={`https://${NEXT_IMAGE_BASE_URL}/v3/Error/error_heroImg.webp`}
        imgMblSrc={`https://${NEXT_IMAGE_BASE_URL}/v3/Error/error_heroMblImg.webp`}
      />
      <PageBannerText
        breadcrumb="404"
        title={`<span style="color: var(--grayExtraLightText);">We know, Insurance is confusing</span>`}
        description={`But not with BimaKavach. Feel free to head back to our Home page, or take <br/>the leap to explore something new.`}
      >
        <ButtonItem
          title="Take me Home"
          onClick={() => router.push('/')}
          size="medium"
        />
      </PageBannerText>
    </>
  );
}
