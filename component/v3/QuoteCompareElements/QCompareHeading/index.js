import React, { useEffect } from 'react'

import style from './style.module.css'

export default function QCompareHeading(props) {
    

    const { customClass = "", title } = props;

    return (
        <>
            <div className={`${style.quoteCompareHdngRow} ${customClass}`}>
                <div className={`${style.quoteCompareHdng}`}>
                    <h3>{title}</h3>
                    <div className={`${style.quoteCompareHdngBrdr}`}></div>
                </div>
            </div>
        </>
    )
}
