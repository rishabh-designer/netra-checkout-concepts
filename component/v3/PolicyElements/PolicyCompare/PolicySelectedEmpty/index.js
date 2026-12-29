import React, { useEffect } from 'react'

import style from './style.module.css'

export default function PolicySelected(props) {
    const { customClass } = props;

    return (
        <>
            <div className={`${style.plcySlctdEmpty} ${customClass}`}></div>
        </>
    )
}