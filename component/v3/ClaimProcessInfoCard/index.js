import React from 'react';
import Image from "next/image";
import Link from "next/link";

import ListIcon from '@/component/v3/Icons/ListIcon';

import style from './style.module.css';

const ClaimProcessInfoCard = (props) => {
  const { customClass, imgSrc, level, name, designation, phone, email } = props;
  return (
    <div className={`${style.infrmtnInfoCol} ${customClass}`}>
      <div className={style.infrmtnInfoMedia}>
        <Image
          src={imgSrc}
          width={254}
          height={249}
          alt={name}
          className={style.infrmtnInfoImg}
        />
      </div>
      <div className={style.infrmtnInfoCntnt}>
        <span><i></i> Level {level}</span>
        <h3>{designation}</h3>
        <h4>{name}</h4>
        <div className={style.infrmtnInfoLnks}>
          <Link href={`tel:${phone}`}>{phone}</Link>
          {/*<i><ListIcon /></i>*/}
          <Link href={`mailto:${email}`}>{email}</Link>
        </div>
      </div>
    </div>
  );
}

export default ClaimProcessInfoCard;