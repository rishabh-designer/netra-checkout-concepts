import React, { useEffect } from 'react'

import ButtonItem from "@/component/v3/Button";

import ShieldIcon from '@/component/v3/Icons/ShieldIcon';

import style from './style.module.css'

export default function PolicyCompareButton(props) {
    

    const { customClass, onClick } = props;

    return (
        <>
            <div className={`${style.plcyCompBtn} ${customClass}`}>
                <ButtonItem
                    title="Compare Now"
                    variante="orange"
                    size="medium"
                    leftIcon={<ShieldIcon />}
                    onClick={onClick}
                />
            </div>
        </>
    )
}