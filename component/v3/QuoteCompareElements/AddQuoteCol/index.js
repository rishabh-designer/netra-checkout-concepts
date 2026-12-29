import React, { useEffect, useState } from 'react'
import Image from 'next/image'

import { Offcanvas, Button, Tabs, Tab } from 'react-bootstrap';

import BadgeInfo from '@/component/v3/FormElements/BadgeInfo';
import ButtonItem from "@/component/v3/Button";
import L1QuestionForm from "@/component/L1QuestionForm";

import PlusIcon from '@/component/v3/Icons/PlusIcon';
import ArrowRight from '@/component/v3/Icons/ArrowRight';
import CloseIcon from '@/component/v3/Icons/CloseIcon';

import style from './style.module.css'

export default function AddQuoteCol(props) {
    
    const { type, btnTitle, disabled, onClick, children } = props;

    const [show, setShow] = useState(false);
    const handleShow = () => setShow(true);
    const handleClose = () => setShow(false);
    return (
        <>
            {type === "button" ? (
                <ButtonItem
                    id="add-a-quote-compare-btn"
                    title={btnTitle}
                    variante="ghost"
                    size="medium"
                    onClick={handleShow}
                    className="w-100"
                />
            ) : (
                <div id="add-a-quote-compare-btn" className={`${style.addQuoteBtnDiv} ${disabled == true ? style.disabled : ""}`} onClick={handleShow}>
                    <div className={style.addQuoteBtn}>
                        <i>
                            <PlusIcon />
                        </i>
                        <h4>Add a Quote</h4>
                    </div>
                </div>
            )}
            <Offcanvas show={show} onHide={handleClose} placement="end" className={`${style.policyOffcanvasDiv}`}>
                <Offcanvas.Header className={`${style.policyOffcanvasHeaderDiv}`}>
                    <div className={`${style.policyOffcanvasHeader}`}>
                        <h3>Select Quote</h3>
                        <span id="new-quote-selection-close-btn" className={`${style.policyOffcanvasClose}`} onClick={handleClose}>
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
                                id="add-a-quote-confirm-changes-btn"
                                title="Confirm Changes"
                                variante="orange"
                                size="medium"
                                rightIcon={<ArrowRight />}
                                onClick={() => {
                                    onClick();
                                    handleClose()
                                }}
                                className="w-100"
                            />
                        </div>
                        <p style={{ color: "#000000" }}>Only Exclusive Quotes can be compared.</p>
                    </div>
                </Offcanvas.Body>
            </Offcanvas>
        </>
    )
}
