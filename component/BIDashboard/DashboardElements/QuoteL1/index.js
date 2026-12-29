import React, { useEffect, useState } from 'react'
import Image from 'next/image'

import { Offcanvas, Button, Tabs, Tab } from 'react-bootstrap';

import BadgeInfo from '@/component/v3/FormElements/BadgeInfo';
import ButtonItem from "@/component/v3/Button";
import L1QuestionForm from "@/component/L1QuestionForm";

import CloseIcon from '@/component/v3/Icons/CloseIcon';
import ArrowDown from '@/component/v3/Icons/ArrowDown';

import style from './style.module.css'

export default function PolicyInfo(props) {
    const { customClass, icon, title, list } = props;

    const [isVisible, setIsVisible] = useState(false);
    const [show, setShow] = useState(false);

    const toggleVisibility = () => {
        setIsVisible(!isVisible);
    };
    const handleShow = () => setShow(true);
    const handleClose = () => setShow(false);
    return (
        <>
            <div className={`${style.policyInfoCard} ${isVisible ? style.policyInfoCollapsedCard : ""} ${customClass}`}>
                <div className={style.policyInfoHdr}>
                    <div className={style.policyInfoTop}>
                        <i>
                            <Image
                                src={icon}
                                width={48}
                                height={48}
                                alt={title}
                                className={style.policyInfoIcon}
                            />
                        </i>
                        <span className={style.policyActionBtn} onClick={toggleVisibility}><ArrowDown /></span>
                        <div className='d-none d-lg-block'>
                            <BadgeInfo
                                title="All Details"
                            />
                        </div>
                    </div>
                    <div className={style.policyInfoTtl}>
                        <h4>{title}</h4>
                        <div className={style.mblBadge}>
                            <BadgeInfo
                                title="All Details"
                            />
                        </div>
                    </div>
                </div>
                <div className={style.policyInfoBody}>
                    <ul>
                        {list && list.length > 0 ? (
                            list.map((item, index) => (
                                <li key={index}>
                                    <span>{item.question}</span>
                                    <p>{item.answer}</p>
                                </li>
                            ))
                        ) : (
                            <li>No data available</li>
                        )}
                    </ul>
                </div>
                <div className={style.policyInfoFtr}>
                    <ButtonItem
                        title="Edit Details"
                        variante="ghost"
                        size="small"
                        onClick={handleShow}
                        className="w-100"
                    />
                </div>
            </div>
            <Offcanvas show={show} onHide={handleClose} placement="end" className={`${style.policyOffcanvasDiv}`}>
                <Offcanvas.Header className={`${style.policyOffcanvasHeaderDiv}`}>
                    <div className={`${style.policyOffcanvasHeader}`}>
                        <h3>Edit your Details</h3>
                        <span className={`${style.policyOffcanvasClose}`} onClick={handleClose}>
                            <CloseIcon />
                        </span>
                    </div>
                </Offcanvas.Header>
                <Offcanvas.Body className={`${style.policyOffcanvasBodyDiv}`}>
                    <div className={`${style.policyOffcanvasBody}`}>
                        <L1QuestionForm
                            editL1Question={true}
                            formCardClass={style.policyFormCard}
                            formBodyClass={style.policyFormBody}
                            fromProgressClass={style.policyFormProgress}
                            formButtonClass={style.policyFormBtns}
                            handleClose={handleClose}
                        />
                    </div>
                </Offcanvas.Body>
            </Offcanvas>
        </>
    )
}
