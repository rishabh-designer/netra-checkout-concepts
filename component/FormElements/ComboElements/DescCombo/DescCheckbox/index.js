import React from "react";

import desCheckStyle from '@/assets/css/descriptionCheckbox.module.css'

import RadioCheckIcon from '@/component/v3/Icons/RadioCheckIcon'

export default function DescCheckbox(props) {
    const { customClass, children } = props;
    return (
        <>
            <div className={`${desCheckStyle.desCheckNewBox} ${customClass}`}>
                <span>
                    <RadioCheckIcon />
                </span>
                {children}
            </div>
        </>
    )
}
