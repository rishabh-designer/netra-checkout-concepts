import React, { useEffect, useState, useContext } from 'react'
import Image from 'next/image'

import style from './style.module.css'
import StateContext from '../../../StateContext';
import { Button } from 'react-bootstrap';

export default function PaymentCard(props) {
    const { clientToken } = useContext(StateContext);
    
    const {customClass, paymentIcon, paymentTitle, policyName, policyCover, policyPremium, gst, totalPremium} = props;

    const [svgContent, setSvgContent] = useState("");

    return (
        <>
            <div className={`${style.paymentCard} ${customClass}`}>
                <div>
                    <div className={`${style.paymentIcon}`}>
                        <i>
                            <Image
                                src={paymentIcon}
                                width={302}
                                height={50}
                                alt="payment_icon"
                                className={`${style.paymentIconImg}`}
                            />
                        </i>
                    </div>
                    <div className={`${style.paymentInfo}`}>
                        <div className='mt-3 mt-md-4'>
                            <p>Plan name</p>
                            <h4>{policyName}</h4>
                        </div>
                        <div className='my-3 my-md-4'>
                            <p>Cover <span>{policyCover.name || "-"}</span></p>
                        </div>
                        <div className='d-flex gap-2 align-items-center justify-content-between'>
                            <p>Premium</p>
                            {policyPremium ? <p><span>  INR {policyPremium} + GST</span></p> :
                             <p>
                                <Button onClick={() => {}} variant="primary" className='btnCommon yellowBtn' type="button">
                                    <span>{"GET QUOTE"}</span>
                                </Button>
                         </p>
                            }
                        </div>
                        {/* <div className='mt-3 d-flex gap-2 align-items-center justify-content-between'>
                            <p>GST</p>
                            <p><span>INR {gst}</span></p>
                        </div>
                        <div className='mt-3 d-flex gap-2 align-items-center justify-content-between'>
                            <p>Total Premium</p>
                            <p><span>INR {totalPremium}</span></p>
                        </div> */}
                    </div>
                </div>
            </div>
        </>
    )
}
