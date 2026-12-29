import React from "react";

import CheckDefaultIcon from '@/component/v4/Icons/CheckBorderIcon'
import CheckSelectedIcon from '@/component/v4/Icons/InputSucessIcon'

import subsidiary from '@/assets/css/subitem-select.module.css'

export default function SubsidiaryItem(props) {
    const { customClass, label, children } = props;
    return (
        <>
            <div className={`${subsidiary.subSelectBtn} ${customClass}`}>
                <span className={`${subsidiary.subCheckBtn}`}>
                    <i>
                        <CheckDefaultIcon />
                    </i>
                    <i className={subsidiary.checkedIcon}>
                        <CheckSelectedIcon />
                    </i>
                </span>
                {children}
            </div>
        </>
    )
}
