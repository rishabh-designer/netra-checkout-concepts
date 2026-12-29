import React, { useState, useEffect, useLayoutEffect, useRef, useContext } from 'react'
import { useRouter } from 'next/router';
import Head from 'next/head'
import Image from 'next/image'
import Link from 'next/link'
import ScrollContainer from 'react-indiana-drag-scroll'
import ProgressBar from "react-scroll-progress-bar"
import { INSTANT_QUOTE_LIST, NEXT_IMAGE_BASE_URL, isHdfcErgoQuote, orderBy } from '@/utils';
import StateContext from '../StateContext';
import Parser from 'html-react-parser';
import { getInsurerCovers } from '@/services/coverageService';

import { Container, Row, Col, Form, Button, Accordion } from 'react-bootstrap'

import HeaderPlain from '@/component/v3/HeaderPlain'

import ButtonItem from "@/component/v3/Button";

import QCompareHeading from '@/component/v3/QuoteCompareElements/QCompareHeading'
import QCompareKnowMore from '@/component/v3/QuoteCompareElements/QCompareKnowMore'
import QCompareHeadCol from '@/component/v3/QuoteCompareElements/QCompareHeadCol'
import AddQuoteCol from '@/component/v3/QuoteCompareElements/AddQuoteCol';
import HelpfulCard from '../component/HelpfulCard'
import PolicyCard from '@/component/v3/PolicyElements/PolicyCard';

import ArrowLeft from '@/component/v3/Icons/ArrowLeft';

import quoteCompare from '@/assets/css/v3-quoteCompare.module.css'
import quoteCompareMobile from '@/assets/css/quoteCompareMobile.module.css'
import policy from '@/component/v3/PolicyElements/PolicyCard/style.module.css'

export default function QuoteComparison() {
    const router = useRouter();
    const quote_uuid = Array.isArray(router.query.quote_uuid)
        ? router.query.quote_uuid[0]
        : router.query.quote_uuid;
    const firstDivRef = useRef(null);
    const secondDivRef = useRef(null);
    const navbarExample2Ref = useRef(null);
    const [activeKeys, setActiveKeys] = useState(["0", "1"]);
    const [additionalInfo, setAdditionalInfo] = useState({});
    const [contentLoaded, setContentLoaded] = useState(false);
    const [distinctTypes, setDistinctTypes] = useState(null)
    const [compareQuoteRes, setCompareQuoteRes] = useState([])
    const [deductablesLabels, setDeductableLabels] = useState(false);
    const [isActiveTerritory, setIsActiveTerritory] = useState(false);
    const [isActiveExclusions, setIsActiveExclusions] = useState(false);
    const [isActiveDeductables, setIsActiveDeductables] = useState(false);
    const [accordianValues, setAccordianValues] = useState(['0', '1', '2', '3'])
    const { compareInsurerIds, setCompareInsurerIds, clientToken, bacKToQuotesUrl } = useContext(StateContext);
    const { setCurrentProductId, compareItems, currentProduct, insurerQuote } = useContext(StateContext)
    const { compareInsurerDetails, setCompareInsurerDetails, emailInsurerDetails, setEmailInsurerDetails } = useContext(StateContext);
    const { setCompareItems } = useContext(StateContext);

    const [insurerCoverageData, setInsurerCoverageData] = useState([])
    const [insurerCoverageTextData, setInsurerCoverageTextData] = useState({})
    const [companyData, setCompanyData] = useState({})
    const [tempInsurer, setTempInsurer] = useState([])

    useEffect(() => {
        document.body.classList.add("userFlowBody")
        document.body.classList.add("quotePageBody")
    }, []);

    const handleAccordionSelect = (selectedKey) => {
        // Find if the selectedKey is already in activeKeys
        const index = activeKeys.indexOf(selectedKey);

        if (index === -1) {
            // If not present, add it
            setActiveKeys(selectedKey);
        } else {
            // If present, remove it
            setActiveKeys(activeKeys.filter(key => key !== selectedKey));
        }
        // setContentLoaded(true);
    };


    useEffect(() => {
        getCompareQuoteDetails()
    }, [
        compareItems,
        currentProduct?.id,
        quote_uuid,
    ]);


    async function getCompareQuoteDetails() {
        if (compareItems.length) {
            const data = await getInsurerCovers({
                productId: currentProduct.id,
                insurerIds: compareItems.map(item => item.id),
                ...(quote_uuid ? { quote_uuid } : {}),
            });

            setInsurerCoverageData(data)
            let company = {}
            let labelValue = {}
            data.forEach(element => {
                let sortedItem = orderBy(element.insurerCoverItems,'sequence')
                sortedItem.forEach((insurerCoverItem => {
                    labelValue[insurerCoverItem.id] = {}
                    insurerCoverItem.insurerCovers.forEach(insurerCover => {
                        labelValue[insurerCoverItem.id][insurerCover.insurer.id] = insurerCover
                        if (!company[insurerCover.insurer.id]) {
                            company[insurerCover.insurer.id] = insurerCover.insurer
                        }
                    })
                }))
            });
            setInsurerCoverageTextData(labelValue)
            setCompanyData(company)
            setContentLoaded(true);
        } else {
            router.push('/')
        }
    }

    const goToAllPolicy = () => {
        router.back();
    };

    // useEffect(() => {
    //     // Function to set column heights based on the taller content
    //     const setDynamicHeights = () => {
    //         window.requestAnimationFrame(() => {
    //             const firstDiv = firstDivRef.current;
    //             const secondDiv = secondDivRef.current;

    //             if (firstDiv && secondDiv) {
    //                 const firstRows = firstDiv.querySelectorAll('.quote-row');
    //                 const secondRows = secondDiv.querySelectorAll('.quote-row');

    //                 firstRows.forEach((firstRow, index) => {
    //                     const secondRow = secondRows[index];
    //                     if (secondRow) {
    //                         const firstColumns = firstRow.querySelectorAll('.quote-column');
    //                         const secondColumns = secondRow.querySelectorAll('.quote-column');

    //                         firstColumns.forEach((firstCol, colIndex) => {
    //                             const secondCol = secondColumns[colIndex];
    //                             if (secondCol) {
    //                                 firstCol.style.height = "0px";
    //                                 secondCol.style.height = "0px";
    //                                 const firstColContentHeight = firstCol.scrollHeight;
    //                                 const secondColContentHeight = secondCol.scrollHeight;
    //                                 // Set the column height based on the taller content
    //                                 const maxHeight = Math.max(firstColContentHeight, secondColContentHeight);
    //                                 firstCol.style.height = `${maxHeight + 16}px`;
    //                                 secondCol.style.height = `${maxHeight + 16}px`;
    //                             }
    //                         });
    //                     }
    //                 });
    //             }
    //         });
    //     };

    //     // Call the function initially and whenever contentLoaded changes
    //     if (contentLoaded) {
    //         setDynamicHeights();
    //     }

    //     // Add an event listener for window resize
    //     window.addEventListener('resize', setDynamicHeights);

    //     // Clean up the event listener when the component unmounts
    //     return () => {
    //         window.removeEventListener('resize', setDynamicHeights);
    //     };
    // }, [contentLoaded, activeKeys]);

    // New Function For Dynamic Height //
    const setDynamicHeights = () => {
        const firstDiv = firstDivRef.current;
        const secondDiv = secondDivRef.current;

        if (firstDiv && secondDiv) {
            const firstRows = firstDiv.querySelectorAll('.quote-row');
            const secondRows = secondDiv.querySelectorAll('.quote-row');

            firstRows.forEach((firstRow, index) => {
                const secondRow = secondRows[index];
                if (secondRow) {
                    const firstColumns = firstRow.querySelectorAll('.quote-column');
                    const secondColumns = secondRow.querySelectorAll('.quote-column');

                    firstColumns.forEach((firstCol, colIndex) => {
                        const secondCol = secondColumns[colIndex];
                        if (secondCol) {
                            firstCol.style.height = "auto";
                            secondCol.style.height = "auto";

                            const firstColContentHeight = firstCol.scrollHeight;
                            const secondColContentHeight = secondCol.scrollHeight;

                            const maxHeight = Math.max(firstColContentHeight, secondColContentHeight);
                            firstCol.style.height = `${maxHeight + 8}px`;
                            secondCol.style.height = `${maxHeight + 8}px`;
                        }
                    });
                }
            });
        }
    };
    
    useLayoutEffect(() => {
        if (contentLoaded) {
            requestAnimationFrame(() => {
                setDynamicHeights();
            });
        }

        window.addEventListener('resize', setDynamicHeights);
        return () => {
            window.removeEventListener('resize', setDynamicHeights);
        };
    }, [contentLoaded, activeKeys, compareItems]);

    useEffect(() => {
        const observer = new MutationObserver(() => {
            requestAnimationFrame(() => {
                setDynamicHeights();
            });
        });

        const targetNode = document.querySelector(`.${quoteCompare.quoteCompareBlock}`);
        if (targetNode) {
            observer.observe(targetNode, {
                childList: true,
                subtree: true,
            });
        }

        return () => observer.disconnect();
    }, []);
    // End New Function For Dynamic Height //

    function AddCompareClick(insurer) {
        const isChecked = tempInsurer.some(item => item.id === insurer.id);
        if (isChecked) {
            const updatedItems = tempInsurer.filter(item => item.id != insurer.id)
            setTempInsurer(updatedItems)
        }
        else {
            setTempInsurer(prevItems => [...prevItems, insurer])
        }
    }

    return (
        <>
            <Head>
                <title>Insurance Quote Comparison | BimaKavach</title>
                <meta name="description" content="Compare customized quotes from top insurers. 24*7 claims support. Policy curated only for your business." />
                <meta name="robots" content="noindex" />
            </Head>
            <HeaderPlain
                emailQuote={currentProduct?.productGroup?.name === "Liability Insurance"}
                talkExpert="true"
            />
            <section className={quoteCompare.quoteCompareBlock}>
                {/* desktop view */}
                <div className={`quoteCompareAccordian d-block d-md-none ${quoteCompare.quoteCompareTable}`}>
                    <Accordion allowMultiple defaultActiveKey={["0", "1"]} onSelect={handleAccordionSelect} alwaysOpen>
                        <div className={quoteCompare.container}>
                            <div className={`${quoteCompare.quoteCompareLeftCol}`} ref={firstDivRef}>
                                <div className='quote-row'>
                                    <div className={quoteCompare.quoteCompareHeader}>
                                        <div className={quoteCompare.quoteCompareBackBtn}>
                                            <ButtonItem
                                                id="back-to-quotes-mobile-btn"
                                                title="Back to quotes"
                                                variante="ghost"
                                                size="small"
                                                leftIcon={<ArrowLeft />}
                                                onClick={goToAllPolicy}
                                            />
                                        </div>
                                    </div>
                                    <div className={`d-flex ${quoteCompare.quoteCompareHeader}`}>
                                        {compareItems.map((insurer, index) => (
                                            <QCompareHeadCol
                                                instant={item.isImmediatePurchaseAvailable || false}
                                                icon={insurer.image}
                                                key={insurer.fullName}
                                                title={insurer.fullName}
                                            >
                                                {!insurer.premium ? null : <span>₹ {insurer.premium.toLocaleString("en-IN", {
                                                                                minimumFractionDigits: 2,
                                                                                maximumFractionDigits: 2,
                                                                            })} <small>+ GST</small></span>}
                                            </QCompareHeadCol>
                                        ))}
                                        {compareItems.length <= 1 &&
                                            <div className='d-flex justify-content-center'>
                                                <AddQuoteCol
                                                    onClick={() => {
                                                        setCompareItems(prevItems => [...prevItems, ...tempInsurer])
                                                        setTempInsurer([]);
                                                    }}
                                                    disabled={insurerQuote
                                                        .filter(object => !compareItems.some(item => item.id === object.insurer.id)).length == 0}
                                                >
                                                    <Row className='g-4'>
                                                        {insurerQuote
                                                            .filter(object => !compareItems.some(item => item.id === object.insurer.id))
                                                            .map((object, index) => (
                                                                <Col lg={12} xl={12} key={index}>
                                                                    <PolicyCard
                                                                        insurerId={object.insurer.id}
                                                                        policyLogo={object.insurer.image}
                                                                        title={object.insurer.fullName}
                                                                        starFeature={object.starFeatures}
                                                                        instant={item.isImmediatePurchaseAvailable || false}
                                                                        exclusive={true}
                                                                        price={"show"}
                                                                        priceAmount={object.premium.toLocaleString("en-IN", {
                                                                            minimumFractionDigits: 2,
                                                                            maximumFractionDigits: 2,
                                                                        })}
                                                                        policyName={"productName"}
                                                                        limitOfLiability={""}
                                                                        onClick={() => goToPayment(object)}
                                                                        mobile={true}
                                                                        customClass={tempInsurer.some(item => item.id === object.insurer.id) ? policy.selected : ""}
                                                                    >
                                                                        <div className={`${policy.policyCompare}`}>
                                                                            <Form.Check
                                                                                type="checkbox"
                                                                                id={`compare-${object.insurer.fullName}`}
                                                                                name={object.insurer.fullName}
                                                                                label=""
                                                                                className={`${policy.policyCompareCheck}`}
                                                                                disabled={tempInsurer.some(item => item.id === object.insurer.id) ? false : tempInsurer.length === 3}
                                                                                checked={tempInsurer.some(item => item.id === object.insurer.id)}
                                                                                onChange={() => AddCompareClick({ ...object.insurer, premium: object.premium })}
                                                                            />
                                                                        </div>
                                                                    </PolicyCard>
                                                                </Col>
                                                            ))}
                                                    </Row>
                                                </AddQuoteCol>
                                            </div>
                                        }
                                    </div>
                                    {/* //Left side heading ex: deductable, side a , side b, ind */}
                                    {insurerCoverageData && insurerCoverageData.map((obj, index) => {
                                        return (
                                            <Accordion.Item key={index.toString()} eventKey={index.toString()} className={quoteCompare.accordianItem}>
                                                <div className={`${quoteCompare.quoteCompareBody}`}>
                                                    <Accordion.Header className={quoteCompare.accordianHeader}>
                                                        <QCompareHeading
                                                            title={obj.text}
                                                        />
                                                    </Accordion.Header>
                                                    <Accordion.Body>
                                                        <div className={`${quoteCompare.quoteCompareBodyList}`}>
                                                            {obj.insurerCoverItems && obj.insurerCoverItems.map((object, id) => {
                                                                return (
                                                                    <>
                                                                        <div className={`quote-column ${quoteCompare.quoteCompareListCol}`} key={object.text}>
                                                                            <div>
                                                                                <QCompareKnowMore
                                                                                    title={object.text}
                                                                                    subtitle={""}
                                                                                    whatThisMeans={Parser(object.helpText)}
                                                                                >
                                                                                    <HelpfulCard
                                                                                        customClass="mt-4 mt-lg-5"
                                                                                    />
                                                                                </QCompareKnowMore>
                                                                                <span>{object.text}</span>
                                                                            </div>
                                                                        </div>
                                                                        <div className={quoteCompare.quoteCompareBodyData}>
                                                                            <div className={`quote-column ${quoteCompare.quoteCompareListCol}`} key={id}>
                                                                                {compareItems.map((insurer, idx) => (
                                                                                    <div key={idx}>
                                                                                        <span>{insurerCoverageTextData[object.id] && Parser(insurerCoverageTextData[object.id][insurer.id]?.text || "")}</span>
                                                                                    </div>
                                                                                ))}
                                                                                {compareItems.length <= 1 &&
                                                                                    <div className='deepak'></div>
                                                                                }
                                                                            </div>
                                                                        </div>
                                                                    </>
                                                                )
                                                            })}
                                                        </div>
                                                    </Accordion.Body>
                                                </div>
                                            </Accordion.Item>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>
                    </Accordion>
                </div>
                {/* mobile view */}
                <div className={`quoteCompareAccordian d-none d-md-block ${quoteCompare.quoteCompareTable}`}>
                    <Accordion allowMultiple defaultActiveKey={["0", "1"]} onSelect={handleAccordionSelect} alwaysOpen>
                        <div className={quoteCompare.container}>
                            <div className={`${quoteCompare.quoteCompareLeftCol}`} ref={firstDivRef}>
                                <div className='quote-row'>
                                    <div className={quoteCompare.quoteCompareHeader}>
                                        <div className={quoteCompare.quoteCompareBackBtn}>
                                            <ButtonItem
                                                id="back-to-quotes-desktop-btn"
                                                title="Back to quotes"
                                                variante="ghost"
                                                size="small"
                                                leftIcon={<ArrowLeft />}
                                                onClick={goToAllPolicy}
                                            />
                                        </div>
                                    </div>
                                    {/* //Left side heading ex: deductable, side a , side b, ind */}
                                    {insurerCoverageData && insurerCoverageData.map((obj, index) => {
                                        return (
                                            <Accordion.Item key={index.toString()} eventKey={index.toString()} className={quoteCompare.accordianItem}>
                                                <div className={`${quoteCompare.quoteCompareBody}`}>
                                                    <Accordion.Header className={quoteCompare.accordianHeader}>
                                                        <QCompareHeading
                                                            title={obj.text}
                                                        />
                                                    </Accordion.Header>
                                                    <Accordion.Body>
                                                        <div className={`${quoteCompare.quoteCompareBodyList}`}>
                                                            {obj.insurerCoverItems && obj.insurerCoverItems.map((object, id) => {
                                                                return (
                                                                    <>
                                                                        <div className={`quote-column ${quoteCompare.quoteCompareListCol}`} key={object.text}>
                                                                            <div>
                                                                                <QCompareKnowMore
                                                                                    title={object.text}
                                                                                    subtitle={""}
                                                                                    whatThisMeans={Parser(object.helpText)}
                                                                                >
                                                                                    <HelpfulCard
                                                                                        customClass="mt-4 mt-lg-5"
                                                                                    />
                                                                                </QCompareKnowMore>
                                                                                <span>{object.text}</span>
                                                                            </div>
                                                                        </div>
                                                                    </>
                                                                )
                                                            })}
                                                        </div>
                                                    </Accordion.Body>
                                                </div>
                                            </Accordion.Item>
                                        )
                                    })}
                                </div>
                            </div>
                            <div className={quoteCompare.quoteCompareRightCol} ref={secondDivRef}>
                                <div className='quote-row'>
                                    <ScrollContainer className="scroll-container">
                                        <div className={`${quoteCompare.quoteCompareHeader}`}>
                                            {compareItems.map((insurer, index) => (
                                                <QCompareHeadCol
                                                    instant={
                                                        INSTANT_QUOTE_LIST.includes(insurer?.leadSchemaName) ||
                                                        isHdfcErgoQuote(insurer)
                                                    }
                                                    icon={insurer.image}
                                                    key={insurer.fullName}
                                                    title={insurer.fullName}
                                                >
                                                    {!insurer.premium ? null : <span>₹ {insurer.premium.toLocaleString("en-IN", {
                                                                                minimumFractionDigits: 2,
                                                                                maximumFractionDigits: 2,
                                                                            })} <small>+ GST</small></span>}
                                                </QCompareHeadCol>
                                            ))}
                                            {compareItems.length <= 2 &&
                                                <div className='d-flex justify-content-center'>
                                                    <AddQuoteCol
                                                        onClick={() => {
                                                            setCompareItems(prevItems => [...prevItems, ...tempInsurer])
                                                            setTempInsurer([]);
                                                        }}
                                                    >
                                                        <Row className='g-4'>
                                                            {insurerQuote
                                                                .filter(object => !compareItems.some(item => item.id === object.insurer.id))
                                                                .map((object, index) => (
                                                                    <Col lg={12} xl={12} key={index}>
                                                                        <PolicyCard
                                                                            insurerId={object.insurer.id}
                                                                            policyLogo={object.insurer.image}
                                                                            title={object.insurer.fullName}
                                                                            starFeature={object.starFeatures}
                                                                            instant={item.isImmediatePurchaseAvailable || false}
                                                                            exclusive={true}
                                                                            price={"show"}
                                                                            priceAmount={object.premium.toLocaleString("en-IN", {
                                                                                minimumFractionDigits: 2,
                                                                                maximumFractionDigits: 2,
                                                                            })}
                                                                            policyName={"productName"}
                                                                            limitOfLiability={""}
                                                                            onClick={() => goToPayment(object)}
                                                                            mobile={true}
                                                                            customClass={tempInsurer.some(item => item.id === object.insurer.id) ? policy.selected : ""}
                                                                        >
                                                                            <div className={`${policy.policyCompare}`}>
                                                                                <Form.Check
                                                                                    type="checkbox"
                                                                                    id={`compare-${object.insurer.fullName}`}
                                                                                    name={object.insurer.fullName}
                                                                                    label=""
                                                                                    className={`${policy.policyCompareCheck}`}
                                                                                    disabled={tempInsurer.some(item => item.id === object.insurer.id) ? false : tempInsurer.length === 3}
                                                                                    checked={tempInsurer.some(item => item.id === object.insurer.id)}
                                                                                    onChange={() => AddCompareClick({ ...object.insurer, premium: object.premium })}
                                                                                />
                                                                            </div>
                                                                        </PolicyCard>
                                                                    </Col>
                                                                ))}
                                                        </Row>
                                                    </AddQuoteCol>
                                                </div>
                                            }
                                        </div>
                                        {/* Labels */}
                                        {insurerCoverageData && insurerCoverageData.map((obj, index) => (
                                            <Accordion.Item key={index.toString()} eventKey={index.toString()} className={quoteCompare.accordianItem}>
                                                <div className={`${quoteCompare.quoteCompareBody}`}>
                                                    <Accordion.Body>
                                                        <div className={`${quoteCompare.quoteCompareBodyList}`}>
                                                            {obj.insurerCoverItems && obj.insurerCoverItems.map((object, id) => {
                                                                return (
                                                                    <>
                                                                        <div className={`quote-column ${quoteCompare.quoteCompareListCol}`} key={id}>
                                                                            {compareItems.map((insurer, idx) => (
                                                                                <div key={idx}>
                                                                                    <span>{insurerCoverageTextData[object.id] && Parser(insurerCoverageTextData[object.id][insurer.id]?.text || "")}</span>
                                                                                </div>
                                                                            ))}
                                                                            {compareItems.length <= 2 &&
                                                                                <div className='deepak'></div>
                                                                            }
                                                                        </div>
                                                                    </>
                                                                )
                                                            })}
                                                        </div>
                                                    </Accordion.Body>
                                                </div>
                                            </Accordion.Item>
                                        ))}
                                    </ScrollContainer>
                                </div>
                            </div>
                        </div>
                    </Accordion >
                </div>
                {/* <div className={`${quoteCompareMobile.quoteCompMblBlock} pb-5 d-lg-none`}>
                    <div className='pageScrollPrgrs'>
                        <ProgressBar bgcolor="#FFB400" duration="0.2" />
                    </div>
                    <Container>
                        <div className={`${quoteCompareMobile.quoteCompMblHdr}`}>
                            <div className={`${quoteCompareMobile.quoteCompMblHdrCol}`}>
                                <i>
                                    <Image src={`https://${NEXT_IMAGE_BASE_URL}/policyLogos/icici_logo.webp`} width="221" height="46" alt="ICICI" />
                                </i>
                                <div className={`${quoteCompareMobile.quoteCompMblHdrBtn}`}>
                                    <Link href="" className="btnCommon yellowBtn">
                                        <span>99,000</span>
                                    </Link>
                                </div>
                            </div>
                            <div className={`${quoteCompareMobile.quoteCompMblHdrPlus}`}>
                                <span>+</span>
                            </div>
                            <div className={`${quoteCompareMobile.quoteCompMblHdrCol}`}>
                                <i>
                                    <Image src={`https://${NEXT_IMAGE_BASE_URL}/policyLogos/bajajAllianz_logo.webp`} width="245" height="31" alt="Bajaj Finserv" />
                                </i>
                                <div className={`${quoteCompareMobile.quoteCompMblHdrBtn}`}>
                                    <Link href="" className="btnCommon yellowBtn">
                                        <span>Get quote</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                        <div className={`${quoteCompareMobile.quoteCompMblList}`}>
                            <div className={`${quoteCompareMobile.quoteCompMblListCol}`}>
                                <h4>1. Dedicated additional limit for Non Executive Directors and Officers</h4>
                                <ul>
                                    <li>
                                        <span>10% of LOI in aggregate</span>
                                    </li>
                                    <li>Covered</li>
                                </ul>
                            </div>
                            <div className={`${quoteCompareMobile.quoteCompMblListCol}`}>
                                <h4>2. Dedicated additional limit for Non Executive Directors and Officers</h4>
                                <ul>
                                    <li>
                                        <span>10% of LOI in aggregate</span>
                                    </li>
                                    <li>Covered</li>
                                </ul>
                            </div>
                            <div className={`${quoteCompareMobile.quoteCompMblListCol}`}>
                                <h4>3. Dedicated additional limit for Non Executive Directors and Officers</h4>
                                <ul>
                                    <li>
                                        <span>10% of LOI in aggregate</span>
                                    </li>
                                    <li>Covered</li>
                                </ul>
                            </div>
                            <div className={`${quoteCompareMobile.quoteCompMblListCol}`}>
                                <h4>4. Dedicated additional limit for Non Executive Directors and Officers</h4>
                                <ul>
                                    <li>
                                        <span>10% of LOI in aggregate</span>
                                    </li>
                                    <li>Covered</li>
                                </ul>
                            </div>
                            <div className={`${quoteCompareMobile.quoteCompMblListCol}`}>
                                <h4>5. Dedicated additional limit for Non Executive Directors and Officers</h4>
                                <ul>
                                    <li>
                                        <span>10% of LOI in aggregate</span>
                                    </li>
                                    <li>Covered</li>
                                </ul>
                            </div>
                            <div className={`${quoteCompareMobile.quoteCompMblListCol}`}>
                                <h4>6. Dedicated additional limit for Non Executive Directors and Officers</h4>
                                <ul>
                                    <li>
                                        <span>10% of LOI in aggregate</span>
                                    </li>
                                    <li>Covered</li>
                                </ul>
                            </div>
                            <div className={`${quoteCompareMobile.quoteCompMblListCol}`}>
                                <h4>7. Dedicated additional limit for Non Executive Directors and Officers</h4>
                                <ul>
                                    <li>
                                        <span>10% of LOI in aggregate</span>
                                    </li>
                                    <li>Covered</li>
                                </ul>
                            </div>
                            <div className={`${quoteCompareMobile.quoteCompMblListCol}`}>
                                <h4>8. Dedicated additional limit for Non Executive Directors and Officers</h4>
                                <ul>
                                    <li>
                                        <span>10% of LOI in aggregate</span>
                                    </li>
                                    <li>Covered</li>
                                </ul>
                            </div>
                            <div className={`${quoteCompareMobile.quoteCompMblListCol}`}>
                                <h4>9. Dedicated additional limit for Non Executive Directors and Officers</h4>
                                <ul>
                                    <li>
                                        <span>10% of LOI in aggregate</span>
                                    </li>
                                    <li>Covered</li>
                                </ul>
                            </div>
                            <div className={`${quoteCompareMobile.quoteCompMblListCol}`}>
                                <h4>10. Dedicated additional limit for Non Executive Directors and Officers</h4>
                                <ul>
                                    <li>
                                        <span>10% of LOI in aggregate</span>
                                    </li>
                                    <li>Covered</li>
                                </ul>
                            </div>
                        </div>
                    </Container>
                </div> */}
            </section >
        </>
    )
}
