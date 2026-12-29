import React, { useContext, useEffect, useState } from "react";
import StateContext from "@/StateContext";
import { useSearchParams } from "next/navigation";
import { getQuotesByUUID } from "@/services/productService";
import { saveQuoteSession } from "@/utils";

import PolicyCard from "@/component/v3/PolicyElements/PolicyCard";

import ArrowDown from "@/component/v3/Icons/ArrowDown";

import style from "./style.module.css";

export default function ReviewPolicyCard() {
  const [isVisible, setIsVisible] = useState(false);

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  const searchParams = useSearchParams();
  const {
    selectedQuote,
    setSelectedQuote,
    setInsurerQuote,
    setInsurerQuoteDetails,
    currentProduct,
  } = useContext(StateContext);
  const quote_uuid = searchParams.get("quote_uuid");

  useEffect(() => {
    (async () => {
      if (quote_uuid && !selectedQuote?.id) {
        const data = await getQuotesByUUID({ quote_uuid });
        if (
          data &&
          (data?.quotes?.length || data?.noQuotes?.length) &&
          data?.quote_details?.latest_selected_item_uuid
        ) {
          setInsurerQuote(data.quotes);
          setInsurerQuoteDetails(data.quote_details);
          saveQuoteSession(data.quote_details);
          // set session for quote details and quote list
          setSelectedQuote(
            data.quotes.filter(
              (item) =>
                item.quote_item_uuid ===
                data.quote_details.latest_selected_item_uuid
            )[0]
          );
        }
      }
    })();
  }, [quote_uuid, selectedQuote]);

  return (
    <>
      <div
        className={`${style.rvwPlcyCol} ${isVisible ? style.rvwPolicyCollapsedCol : ""
          }`}
      >
        <div className={style.rvwPlcyBdy}>
          {selectedQuote?.insurer?.id && (
            <PolicyCard
              insurerId={selectedQuote?.insurer?.id}
              policyLogo={selectedQuote?.insurer?.image}
              title={selectedQuote?.insurer?.fullName}
              starFeature={selectedQuote?.starFeatures}
              price={"show"}
              priceAmount={selectedQuote?.premium?.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
              iconOfPolicyProduct={currentProduct.image}
              nameOfPolicyProduct={currentProduct.name}
              limitOfLiability={""}
              onClick={() => { }}
              mobile={true}
              viewDetail={false}
              type="review"
            />
          )}
        </div>
        {selectedQuote?.insurer?.id && (
          <div className={`mt-md-4 ${style.rvwPlcyFtr}`}>
            <div className={style.rvwPlcyFtrTop}>
              <div className={style.rvwPlcyFtrPrc}>
                <p>Total Premium</p>
                <span>
                  ₹{" "}
                  {selectedQuote?.premium?.toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
              <div className={style.rvwPlcyFtrActn}>
                <span
                  className={style.rvwPlcyActionBtn}
                  onClick={toggleVisibility}
                >
                  <ArrowDown />
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
