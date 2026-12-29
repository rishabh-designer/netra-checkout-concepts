import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { NEXT_IMAGE_BASE_URL } from '@/utils';

import style from './style.module.css'

export default function HelpfulCard(props) {
    const {customClass} = props;

    return (
        <>
            <div className={`${style.helpfulCol} ${customClass}`}>
                <div className={`${style.helpfulInfo} d-md-flex align-items-center justify-content-between gap-3`}>
                    <h4><Image src={`https://${NEXT_IMAGE_BASE_URL}/icons/quesIcon.svg`} width="17" height="17" /> Was This Useful?</h4>
                    <div className={`${style.helpfulBtns} d-flex align-items-center justify-content-md-between gap-3 mt-md-0 mt-3`}>
                        <Link href=""><Image src={`https://${NEXT_IMAGE_BASE_URL}/icons/likeIcon.svg`} width="12" height="12" /> Yes</Link>
                        <Link href=""><Image src={`https://${NEXT_IMAGE_BASE_URL}/icons/unlikeIcon.svg`} width="12" height="12" /> No</Link>
                    </div>
                </div>
            </div>
        </>
    )
}
