import React from 'react';
import Image from 'next/image';
import { NEXT_IMAGE_BASE_URL } from '@/utils';

import style from './style.module.css';

export default function EmptyCard(props) {
  const { imgSrc, imageSize, text } = props;
  return (
    <div className={style.emptyCard}>
      <div className={style.emptyCardImg}>
        <i>
          <Image
            src={imgSrc ? imgSrc : `https://${NEXT_IMAGE_BASE_URL}/v3/emptyCard/emptyCardImg.svg`}
            width={275}
            height={275}
            alt="Empty Image"
            className={`${style.emptyCardIcon} ${imageSize === "small" ? style.small : ""}`}
          />
        </i>
      </div>
      <div className={style.emptyCardInfo}>
        <p>
          {text ? (
            text
          ) : (
            'You do not have permission for this section. Please contact the administrator to assign these sections to you.'
          )}
        </p>
      </div>
    </div>
  );
}
