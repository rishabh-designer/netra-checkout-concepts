import React, { useEffect } from 'react'
import Image from 'next/image'

import ImageStarIcon from '@/component/v3/Icons/ImageStarIcon';

import style from './style.module.css'

export default function PolicyReview(props) {
    
    const { customClass, imgSrc, name, designation, description } = props;

    return (
        <>
            <div className={`${style.policyReviewCard} ${customClass}`}>
                <div className={style.policyReviewMedia}>
                    <i>
                        <Image
                            src={imgSrc}
                            width={114}
                            height={114}
                            alt={name}
                            className={style.policyReviewImg}
                        />
                    </i>
                    <span className={style.starIcon1}><ImageStarIcon /></span>
                    <span className={style.starIcon2}><ImageStarIcon /></span>
                </div>
                <div className={style.policyReviewInfo}>
                    <p dangerouslySetInnerHTML={{ __html: description }}></p>
                </div>
                <div className={style.policyReviewName}>
                    <h4>{name}</h4>
                    <p>{designation}</p>
                </div>
            </div>
        </>
    )
}
