import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import Breadcrumbs from "@/component/v3/Breadcrumbs";

import CheckIcon from "@/component/v3/Icons/CheckIcon";

import style from "./style.module.css";
import dayjs from "dayjs";

const InformationHeader = ({ breadcrumbTitle, title }) => {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: breadcrumbTitle },
  ];

  return (
    <div className={style.infrmtnHdr}>
      <div>
        <Breadcrumbs breadcrumbs={breadcrumbs} />
        <h1 className="font56-b text-secondary">{title}</h1>
        <h4 className="font14-m text-gray-light">
          BimaKavach Insurance Broking Pvt. Ltd.
        </h4>
        <span className="font14-m text-black-regular">
          <i className="text-green">
            <CheckIcon />
          </i>{" "}
          <span className="text-gray-light">Last Updated:</span>
          {` ${dayjs().subtract(3, "days").format("YYYY-MM-DD")} viz. ${dayjs()
            .subtract(3, "days")
            .format("MMMM DD, YYYY")}`}
        </span>
      </div>
      <div className={style.shieldIcon}>
        <i>
          <Image
            src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/shieldPrimaryLargeIcon.svg`}
            width={37}
            height={44}
            alt="Speed Service Savings"
          />
        </i>
      </div>
    </div>
  );
};

export default InformationHeader;
