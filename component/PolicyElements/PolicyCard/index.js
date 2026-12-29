import React, { useEffect, useState, useContext } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { NEXT_IMAGE_BASE_URL, popupOpenWithCheckingPermission } from '@/utils';

import { Offcanvas, Button, Tabs, Tab } from 'react-bootstrap';

import style from './style.module.css'
import list from '@/assets/css/list.module.css'
import offcanvas from '@/assets/css/offcanvas.module.css'
import commonTabs from '@/assets/css/commonTabs.module.css'

import Download from '@/component/Icons/Download';

import StateContext from '../../../StateContext';
import { getInsurerCovers } from '@/services/coverageService';
import { getPolicyWordings } from '@/services/productService';
import { downloadFile } from '@/services/dashboardService';

export default function PolicyCard(props) {
    const { clientToken, setClientToken, currentProduct } = useContext(StateContext)
    
    const [insurerCoverageData, setInsurerCoverageData] = useState([])

    const { limitOfLiability, insurerId, customClass, policyLogo, logoWidth, logoHeight, title, starFeature = [], price, priceAmount, children, policyName, policyCover, policyPremium, coverageExtensions, featuresIncluded, exclusions, variant } = props;

    const [show, setShow] = useState(false);
    const [svgContent, setSvgContent] = useState("");
    const handleClose = () => setShow(false);

    async function handleShow() {
        const data = await getInsurerCovers({
            productId: currentProduct.id,
            insurerIds: [insurerId]
        });
        setShow(true);
        if (data)
            setInsurerCoverageData(data)
    }

    async function DownloadPolicy() {
        const data = await getPolicyWordings({
            productId: currentProduct.id,
            insurerId: insurerId
        });
        if (data) {
            downloadFile(data.wordingDoc).then((res) =>
            popupOpenWithCheckingPermission(
                res.imageUrl,
                "_blank"
            ))
        }
    }

    return (
        <>
            <div className={`${style.policyCol} ${customClass} ${variant ? style.policySimpleCol : null}`}>
                <div className={`${style.policyCardHdr}`}>
                    <i>
                        <Link href={policyLogo} className={`${style.policyCardLogoLink}`}>
                            <Image
                                src={policyLogo}
                                width={315}
                                height={70}
                                alt={title}
                                className={`${style.policyCardLogo}`}
                            />
                        </Link>
                    </i>
                    <h4>{title}</h4>
                    <p><Image src={`https://${NEXT_IMAGE_BASE_URL}/icons/star.svg`} width={15} height={14} alt="star" /> Star Features</p>
                </div>
                <div className={`${style.policyCardList}`}>
                    <div className={`${list.list} ${list.smallList}`}>
                        <ul>
                            {starFeature.map((listText) => <li key={listText.name} className='d-flex'>
                                <svg width="24" height="25" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path fillRule="evenodd" clipRule="evenodd" d="M0 12.5C0 5.87258 5.37258 0.5 12 0.5C18.6274 0.5 24 5.87258 24 12.5C24 19.1274 18.6274 24.5 12 24.5C5.37258 24.5 0 19.1274 0 12.5ZM17.7604 9.53309C18.0799 9.21357 18.0799 8.69552 17.7604 8.376C17.4408 8.05648 16.9228 8.05648 16.6033 8.376L10.0909 14.8884L7.39672 12.1942C7.0772 11.8747 6.55916 11.8747 6.23964 12.1942C5.92012 12.5137 5.92012 13.0317 6.23964 13.3513L9.51237 16.624C9.83189 16.9435 10.3499 16.9435 10.6695 16.624L17.7604 9.53309Z" fill="#00916E" />
                                </svg>
                                <span>{listText.name}</span>
                            </li>)}
                        </ul>
                    </div>
                </div>
                {currentProduct?.viewAllFeatures ? <div className={`${style.policyFeaBtn}`}>
                    <Link href="" onClick={handleShow}>View all features</Link>
                </div> : null}
                <div className={`${style.policyPrice} ${`d-${price}`}`}>
                    <span>INR {priceAmount}</span> <small>+ GST</small>
                </div>
                <div className={`${style.policyCardFtr} d-flex align-items-center justify-content-between gap-2`}>
                    {children}
                </div>
            </div>
            <div className={`${offcanvas.commonOffcanvasOuter}`}>
                <Offcanvas show={show} onHide={handleClose} placement="end" className={`${offcanvas.commonOffcanvasDiv}`}>
                    <Offcanvas.Header className={`${offcanvas.commonOffcanvasHeaderDiv}`}>
                        <div className={`${offcanvas.commonOffcanvasHeader} ${style.commonOffcanvasHeader}`}>
                            <Link href="" className={`${offcanvas.commonOffcanvasClose}`} onClick={handleClose}>
                                <Image src={`https://${NEXT_IMAGE_BASE_URL}/icons/arrowRight-white.svg`} width={37} height={18} alt="close" /> Close
                            </Link>
                            <div className={`${style.policyOffcanvasHdrTop}`}>
                                <i>
                                    <Link href={policyLogo} className={`${style.policyCardLogoLink}`}>
                                        <Image
                                            src={policyLogo}
                                            width={220}
                                            height={46}
                                            alt={title}
                                            className={`${style.policyCardLogo}`}
                                        />
                                    </Link>
                                </i>
                                <div>
                                    <p>Plan name <span>{title}</span></p>
                                </div>
                            </div>
                            <div className={`${style.policyOffcanvasHdrBtm}`}>
                                <div>
                                    <div>
                                        <p>Cover <span>{limitOfLiability}</span></p>
                                    </div>
                                    <div>
                                        <p>Premium Rs. {priceAmount ? <span>INR {priceAmount}  <small>+ GST</small></span>
                                            :
                                            <Button onClick={() => { }} variant="primary" className='btnCommon yellowBtn' type="button">
                                                <span>{"GET QUOTE"}</span>
                                            </Button>
                                        }</p>
                                    </div>
                                </div>
                                <div>
                                    <Button onClick={DownloadPolicy} variant="primary" className='btnCommon yellowBtn' type="button">
                                        <Download iconColor="black" width="21" height="16" />
                                        <span className='ms-2'>Policy Wordings</span>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </Offcanvas.Header>
                    <Offcanvas.Body className={`${offcanvas.commonOffcanvasBodyDiv}`}>
                        <div className={`${offcanvas.commonOffcanvasBody}`}>
                            <Tabs
                                id="policyOffcanvasFeatures"
                                className={`${commonTabs.commonTabs} ${commonTabs.blueTabs} commonTabs blueTabs`}
                            >
                                {insurerCoverageData.map((item, index) => (
                                    <Tab key={index} eventKey={item.text} title={item.text}>
                                        <div className={`${offcanvas.commonOffcanvasFeaList} ${offcanvas.commonOffcanvasBlueFeaList}`}>
                                            <ol>
                                                {item.insurerCoverItems.map(subItem =>
                                                    <li key={subItem.text}>
                                                        <h4>{subItem.text}</h4>
                                                        {
                                                            subItem.insurerCovers.map((insurerCover, inCoverIndex) => (
                                                                <div key={inCoverIndex} className={offcanvas.insurerCoverText} dangerouslySetInnerHTML={{ __html: insurerCover.text }}></div>
                                                            ))
                                                        }
                                                        {/* <div>
                                                        <h5>What is pension trustee liability</h5>
                                                        <p>Definition of Subsidiary includes any entity where the Company exercises effective control of management, including of any joint venture (as per policy)</p>
                                                    </div> */}
                                                    </li>
                                                )}
                                            </ol>
                                        </div>
                                    </Tab>
                                ))}
                            </Tabs>
                        </div>
                    </Offcanvas.Body>
                </Offcanvas>
            </div>
        </>
    )
}
