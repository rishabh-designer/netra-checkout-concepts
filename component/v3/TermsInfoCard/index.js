import React from 'react';
import Image from "next/image";
import Link from "next/link";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import ListIcon from '@/component/v3/Icons/ListIcon';

import style from './style.module.css';

const TermsInfoCard = (props) => {
  const { customClass, noBg } = props;
  return (
    <div className={`${style.infrmtnInfoCol} ${noBg === true ? style.infrmtnInfoNewCol : ''} ${customClass}`}>
      <div className={style.infrmtnInfoMedia}>
        <Image
          src={`https://${NEXT_IMAGE_BASE_URL}/v3/About/milindVidvekarImg.webp`}
          width={213}
          height={249}
          alt="Milind Vitvekar"
          className={style.infrmtnInfoImg}
        />
      </div>
      <div className={style.infrmtnInfoCntnt}>
        <h3 className="font28-b">Principal Officer</h3>
        <h4 className="font20-m text-secondary">Milind Vitvekar</h4>
        <div className={style.infrmtnInfoLnks}>
          <Link className="font14-b text-blue" href="tel:9826025207">+91-98260-25207</Link>
          <Link className="font14-b text-blue" href="mailto:po_bimakavach@bimakavach.com">po_bimakavach@bimakavach.com</Link>
        </div>
        <p className="font14-m text-gray-light">Office No. 601, Plot No. RCM - 09, Scheme No. 140 Sector -E Shanti Dazzle Building, Indore, Madhya Pradesh - 452016</p>
      </div>
    </div>
  );
}

export default TermsInfoCard;