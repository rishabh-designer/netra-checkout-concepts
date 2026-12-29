import React, { useEffect, useState } from 'react'
import Image from 'next/image'

import { Offcanvas, Button, Tabs, Tab } from 'react-bootstrap';

import BadgeInfo from '@/component/v3/FormElements/BadgeInfo';
import ButtonItem from "@/component/v3/Button";
import L1QuestionForm from "@/component/L1QuestionForm";

import PlusIcon from '@/component/v3/Icons/PlusIcon';
import CloseIcon from '@/component/v3/Icons/CloseIcon';

import style from './style.module.css'

export default function AddQuoteCol(props) {
    
    const { onClick, children } = props;

    const [show, setShow] = useState(false);
    const handleShow = () => setShow(true);
    const handleClose = () => setShow(false);
    return (
        <>
            <div className={style.addQuoteBtnDiv} onClick={handleShow}>
                <div className={style.addQuoteBtn}>
                    <i>
                        <PlusIcon />
                    </i>
                    <h4>Add a Quote</h4>
                </div>
            </div>
            <Offcanvas show={show} onHide={handleClose} placement="end" className={`${style.policyOffcanvasDiv}`}>
                <Offcanvas.Header className={`${style.policyOffcanvasHeaderDiv}`}>
                    <div className={`${style.policyOffcanvasHeader}`}>
                        <h3>Select Quote</h3>
                        <span className={`${style.policyOffcanvasClose}`} onClick={handleClose}>
                            <CloseIcon />
                        </span>
                    </div>
                </Offcanvas.Header>
                <Offcanvas.Body className={`${style.policyOffcanvasBodyDiv}`}>
                    <div className={`${style.policyOffcanvasBody}`}>
                        {children}
                    </div>
                    <div className={`${style.policyOffcanvasFtr}`}>
                        <div className={style.policyOffcanvasFtrBtn}>
                            <ButtonItem
                                title="Confirm"
                                variante="orange"
                                size="medium"
                                onClick={onClick}
                                className="w-100"
                            />
                        </div>
                        <p>Only Quotes with Pricing can be compared. In order to generate the price for other quote, please click on “Get Quote”.</p>
                    </div>
                </Offcanvas.Body>
            </Offcanvas>
        </>
    )
}
