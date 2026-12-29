import React from "react";
import Image from 'next/image'

import desCheckStyle from '@/assets/css/descriptionCheckbox.module.css'

export default function DescStatus(props) {
    const { customClass, icon } = props;
    return (
        <>
            <div className={`${desCheckStyle.desCheckNewStatus} ${customClass}`}>
                <i><Image src={icon} width="16" height="16" alt="Desc" /></i>
            </div>
        </>
    )
}
