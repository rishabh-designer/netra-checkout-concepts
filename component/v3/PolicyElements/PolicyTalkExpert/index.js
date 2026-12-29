import React, { useContext, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import StateContext from "@/StateContext";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import { Skeleton } from "@mui/material";

import TalkExpertDropdown from "@/component/v3/TalkExpertDropdown";

import ArrowDown from "@/component/v3/Icons/ArrowDown";

import style from "./style.module.css";

export default function PolicyTalkExpert(props) {

  const { customClass } = props;
  const { currentProduct } = useContext(StateContext);
  const [expertName, setExpertName] = useState({});
  const router = useRouter();

  useEffect(() => {
    if (
      currentProduct?.productGroup?.name &&
      !router.pathname.includes("dashboard")
    ) {
      if (
        currentProduct?.productGroup?.name === "Liability Insurance" &&
        currentProduct?.name != "Workmen's Compensation"
      ) {
        setExpertName({
          name: "Himani Doshi",
          image: `https://${NEXT_IMAGE_BASE_URL}/himaniImg.webp`,
        });
      } else if (
        [
          "Asset Insurance",
          "Engineering Insurance",
          "Marine Insurance",
        ].includes(currentProduct?.productGroup?.name) ||
        currentProduct.name === "Workmen's Compensation"
      ) {
        setExpertName({
          name: "Ravikant Sawant",
          image: `https://${NEXT_IMAGE_BASE_URL}/ravikantImg.webp`,
        });
      } else {
        setExpertName({
          name: "Shruti Vishnoi",
          image: `https://${NEXT_IMAGE_BASE_URL}/shrutiImg.webp`,
        });
      }
    } else {
      if (props?.name) setExpertName({ name: props.name, image: props.imgSrc });
      else {
        setExpertName({
          name: "Shruti Vishnoi",
          image: `https://${NEXT_IMAGE_BASE_URL}/shrutiImg.webp`,
        });
      }
    }
  }, [currentProduct?.productGroup?.name]);

  return (
    <>
      <div className={`${style.policyTalkCard} ${customClass}`}>
        <div className={style.policyTalkHdr}>
          <h4>We are here for you!</h4>
        </div>
        <div className={style.policyTalkInfo}>
          <i>
            {expertName.name ? (
              <Image
                src={expertName.image}
                width={42}
                height={42}
                alt={expertName.name}
              />
            ) : (
              <Skeleton width={55} height={55} variant="circular" />
            )}
          </i>
          <p>We can help you pick the right insurance plan for your team</p>
        </div>
        <div className={style.policyTalkBtn}>
          <TalkExpertDropdown
            title="Call a Bima Expert"
            icon={<ArrowDown />}
            width="full"
          />
        </div>
      </div>
    </>
  );
}
