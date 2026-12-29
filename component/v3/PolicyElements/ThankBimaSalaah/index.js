import React from 'react'
import Image from 'next/image'
import { NEXT_IMAGE_BASE_URL } from '@/utils';

import HeroImageTextSlider from '@/component/v3/HeroBannerElements/HeroImageTextSlider';

import ShieldIcon from '@/component/v3/Icons/ShieldIcon';

import style from './style.module.css'

export default function ThankBimaSalaah() {
    return (
        <>
            <div className={style.thnkBimaSalahCol}>
                <Image className={style.thnkBimaSalaahImg}
                    src={`https://${NEXT_IMAGE_BASE_URL}/v3/thankYou/thankYou_bimaSalaah.webp`}
                    width={700}
                    height={682}
                    alt="Bima Salaah"
                />
                <div className={style.thnkBimaSalahTxtSldr}>
                    <i>
                        <ShieldIcon />
                    </i>
                    <HeroImageTextSlider />
                </div>
            </div>
        </>
    )
}
