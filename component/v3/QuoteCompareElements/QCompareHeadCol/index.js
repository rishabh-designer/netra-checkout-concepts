import React, { useEffect, useState, useContext } from 'react'
import Image from 'next/image'
import StateContext from '../../../../StateContext';

import ShieldIcon from '@/component/v3/Icons/ShieldIcon';
import InstantIcon from "@/component/v3/Icons/InstantIcon";

import style from './style.module.css'

export default function QCompareHeadCol(props) {
    const { clientToken, setClientToken } = useContext(StateContext)

    

    const { customClass, icon, title, iconWidth, iconHeight, children, instant } = props;

    return (
        <>
            <div className={`${style.quoteCompareHdr} ${customClass}`}>
                <div className={style.quoteCompareInstant}>
                    {instant && <><span>Instant Purchase</span> <i><InstantIcon /></i></>}
                </div>
                <div className={style.quoteCompareExclusive}>
                    <span>Exclusive Quote <i><ShieldIcon /></i></span>
                </div>
                <div className={style.quoteCompareLogo}>
                    <i>
                        <Image
                            src={icon}
                            width={150}
                            height={80}
                            className={`${style.quoteCompareLogoImg}`}
                            alt={title}
                        />
                    </i>
                </div>
                <div className={style.quoteComparePrice}>
                    {children}
                </div>
            </div>
        </>
    )
}
