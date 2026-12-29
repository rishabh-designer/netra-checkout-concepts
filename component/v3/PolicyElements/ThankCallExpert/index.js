import React from 'react'
import Image from 'next/image'
import { NEXT_IMAGE_BASE_URL } from '@/utils';

import ButtonItem from "@/component/v3/Button";

import ImageStarIcon from '@/component/v3/Icons/ImageStarIcon';
import WhatsAppIcon from '@/component/v3/Icons/NewWhatsAppIcon';

import style from './style.module.css'

export default function ThankCallExpert(props) {
    const { name, imgSrc, productName } = props;

    return (
        <>
            <div className={style.thnkCallExprtCol}>
                <div className={style.thnkCallExprtMedia}>
                    <i>
                        <Image
                            src={imgSrc}
                            width={114}
                            height={114}
                            alt={name}
                            className={style.thnkCallExprtImg}
                        />
                    </i>
                    <span className={style.starIcon1}><ImageStarIcon /></span>
                    <span className={style.starIcon2}><ImageStarIcon /></span>
                </div>
                <div className={style.thnkCallExprtInfo}>
                    <span><i><ImageStarIcon /></i>You have been assigned a Bima Expert<i><ImageStarIcon /></i></span>
                    <h3>{name}</h3>
                    <p>{productName} Insurance Expert</p>
                    <div className={style.thnkCallExprtBtn}>
                        <ButtonItem
                            title="Contact Himani"
                            variante="ghost"
                            size="small"
                            leftIcon={<WhatsAppIcon />}
                            onClick={{}}
                        />
                    </div>
                </div>
            </div>
        </>
    )
}
