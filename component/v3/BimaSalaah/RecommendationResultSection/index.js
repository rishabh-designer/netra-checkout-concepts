import React, { useContext, useEffect } from "react";

import { Container } from "react-bootstrap";

import PoliciesOverview from "@/component/new-components/PoliciesOverview";
import RecommendationList from "@/component/v3/BimaSalaah/RecommendationList";
import RecommendationCard from "@/component/v3/BimaSalaah/RecommendationCard";

import OrangePillDivider from "@/component/v4/OrangePillDivider";
import style from "./style.module.css";
import StateContext from "@/StateContext";
import { useRouter } from "next/navigation";

export default function RecommendationResultSection({
  redirectPath = "/bima-salaah",
  isDashboard = false,
}) {
  const router = useRouter();
  const { recommendationResult, URL } = useContext(StateContext);

  const getProductUrl = (item) => {
    const shortName =
      item?.product_data?.shortName ||
      item?.product_data?.short_name ||
      item?.short_name;

    return shortName ? URL[shortName] : null;
  };

  useEffect(() => {
    if (
      !recommendationResult?.must_have &&
      !recommendationResult?.good_to_have
    ) {
      router.push(redirectPath);
    }
  }, []);

  if (!recommendationResult?.must_have && !recommendationResult?.good_to_have)
    return null;

  return (
    <>
      <section
      >
        <PoliciesOverview
          title="Analysis Report"
          description="We've assessed your business based on the information you've given us, and have generated a customized list of product that work for your unique business needs. To make things easier, we've divided them into 2 major buckets: Must Haves & Good to Haves."
          breadcrumbLabel="Bima Salaah"
          breadcrumbHref="/"
          backAction={{
            onClick: () => router.push(redirectPath),
            icon: (
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M7.5 2L4 6L7.5 10" stroke="#6F7378" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ),
          }}
          metrics={[
            { label: "Must Haves", value: recommendationResult?.must_have?.length || 0 },
            { label: "Good to Haves", value: recommendationResult?.good_to_have?.length || 0 },
            { label: "Total", value: (recommendationResult?.must_have?.length || 0) + (recommendationResult?.good_to_have?.length || 0) },
          ]}
          actions={[]}
        />
        <div
          className={`${style.rcmndtnRsltBdy} ${
            isDashboard ? style.dashboardRsltBdy : ""
          }`}
        >
          <div className={style.rcmndtnAllLists}>
            <RecommendationList
              title="Must Haves"
              description="Certain Policies are more important for your business than others. These are the most crucial to secure your business."
            >
              {recommendationResult?.must_have?.map((item) => (
                <RecommendationCard
                  key={
                    item?.product_data?.shortName ||
                    item?.product_data?.name ||
                    item?.policy_name
                  }
                  icon={item?.product_data?.image}
                  title={item?.product_data?.name || item?.policy_name}
                  description={item.explanation}
                  onClick={
                    getProductUrl(item)
                      ? () => router.push(getProductUrl(item))
                      : null
                  }
                />
              ))}
            </RecommendationList>

            <OrangePillDivider className={style.rcmndtnSectionDivider} />

            <RecommendationList
              title="Good to Have"
              description="These are not as crucial as others, but getting these policies will insure your business is full proof."
            >
              {recommendationResult?.good_to_have?.map((item) => (
                <RecommendationCard
                  key={
                    item?.product_data?.shortName ||
                    item?.product_data?.name ||
                    item?.policy_name
                  }
                  icon={item?.product_data?.image}
                  title={item?.product_data?.name || item?.policy_name}
                  description={item.explanation}
                  onClick={
                    getProductUrl(item)
                      ? () => router.push(getProductUrl(item))
                      : null
                  }
                />
              ))}
            </RecommendationList>
          </div>
        </div>
      </section>
    </>
  );
}
