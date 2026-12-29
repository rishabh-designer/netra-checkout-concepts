import React from 'react'

import style from './style.module.css'

export default function ProposalQuestionButton(props) {
    const { children, customClass = "" } = props;

    return (
        <>
            <div className={`${style.qstnFormBtns} ${customClass}`}>
                {children}
            </div>
        </>
    )
}
