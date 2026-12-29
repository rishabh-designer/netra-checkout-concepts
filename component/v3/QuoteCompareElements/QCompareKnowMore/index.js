import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { NEXT_IMAGE_BASE_URL } from '@/utils';

import { Offcanvas, Tabs, Tab } from 'react-bootstrap';

import offcanvas from '@/assets/css/offcanvas.module.css'
import commonTabs from '@/assets/css/commonTabs.module.css'
import style from './style.module.css'

export default function QCompareKnowMore(props) {
    

    const { customClass, title, subtitle, whatThisMeans, children } = props;

    const [showKnowMore, setKnowMoreShow] = useState(false);

    const handleKnowMoreClose = () => setKnowMoreShow(false);
    const handleKnowMoreShow = () => setKnowMoreShow(true);

    return (
        <>
            {/* <div className={`${style.quoteCompareInfo} ${customClass}`}>
                <span onClick={handleKnowMoreShow}>
                    <Image src={`https://${NEXT_IMAGE_BASE_URL}/icons/infoIcon.svg`} width={14} height={14} alt="Info" />
                </span>
            </div> */}
            <Offcanvas show={showKnowMore} onHide={handleKnowMoreClose} placement="end" className={`${style.qCmprOffcanvasDiv} ${offcanvas.commonOffcanvasDiv}`}>
                <Offcanvas.Header className={`${offcanvas.commonOffcanvasHeaderDiv}`}>
                    <div className={`${offcanvas.commonOffcanvasHeader}`}>
                        <span className={`${offcanvas.commonOffcanvasClose}`} onClick={handleKnowMoreClose}>
                            <Image src={`https://${NEXT_IMAGE_BASE_URL}/icons/arrowRight-white.svg`} width={14} height={14} alt="close" /> Close
                        </span>
                        <div className={`${style.knowOffcanvasHdrInfo}`}>
                            <h4>{title}</h4>
                            <h5>{subtitle}</h5>
                        </div>
                    </div>
                </Offcanvas.Header>
                <Offcanvas.Body className={`${offcanvas.commonOffcanvasBodyDiv}`}>
                    <div className={`${offcanvas.commonOffcanvasBody}`}>
                        <Tabs
                            defaultActiveKey="WhatThisMeans"
                            id="WhatThisMeans"
                            className={`${commonTabs.commonTabs} commonTabs`}
                        >
                            <Tab eventKey="WhatThisMeans" title="What This Means">
                                <div className={`${offcanvas.commonOffcanvasData}`}>
                                    {whatThisMeans}
                                </div>
                                {children}
                            </Tab>
                        </Tabs>
                    </div>
                </Offcanvas.Body>
            </Offcanvas>
        </>
    )
}
