import React, { useContext, useEffect, useState } from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import style from "./style.module.css";
import StateContext from "@/StateContext";
import { Skeleton } from "@mui/material";
import { useRouter } from "next/router";

export default function TalkExpert(props) {
  const { customClass, size, background, children } = props;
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
      <div
        className={`d-flex align-items-center ${style.tlkExprtCol} ${customClass} ${style.extraSmall} ${background}`}
      >
        <div className={`${style.tlkExprtImg}`}>
          {expertName.name ? (
            <Image
              src={expertName.image}
              alt={expertName.name}
              width={100}
              height={100}
            />
          ) : (
            <Skeleton width={55} height={55} variant="circular" />
          )}
        </div>
        <div>
          <h4>{expertName.name}</h4>
          <p>{"Insurance Expert"}</p>
          {children}
        </div>
      </div>
    </>
  );
}
