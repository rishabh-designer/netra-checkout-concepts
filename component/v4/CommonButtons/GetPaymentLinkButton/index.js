import React from "react";
import ButtonItem from "@/component/v3/Button";
import SparkleIcon from "@/component/v3/Icons/SparkleIcon";
import useGetPaymentLink from "./useGetPaymentLink";

export default function GetPaymentLinkButton({
  title,
  variant,
  isMobile,
  journeyType = "",
}) {
  const { request, isLoading, modals } = useGetPaymentLink({ journeyType });

  return (
    <>
      {modals}
      <ButtonItem
        title={title ? title : "Get Payment Link"}
        onClick={request}
        size="medium"
        variante={variant ? variant : "orange"}
        rightIcon={<SparkleIcon />}
        loading={isLoading}
      />
    </>
  );
}
