import React, { useContext, useEffect, useState } from "react";
import Image from "next/image";
import { Modal, Tabs, Tab } from "react-bootstrap";

import StateContext from "@/StateContext";
import { getPolicyWordings } from "@/services/productService";
import { downloadFile } from "@/services/dashboardService";
import { popupOpenWithCheckingPermission } from "@/utils";

import ButtonItem from "@/component/v3/Button";
import DocumentIcon from "@/component/v3/Icons/DocumentIcon";
import CloseIcon from "@/component/v3/Icons/CloseIcon";

import style from "./style.module.css";
import commonTabs from "@/assets/css/commonTabs.module.css";

export default function QuoteItemCard({
  insurerId,
  policyLogo,
  title,
  instant = false,
  price = "show",
  priceAmount,
  helpLabel,
  helpValue,
  isLoadingProceed = false,
  showCompare = false,
  isCompared = false,
  canCompare = true,
  onCompare,
  onClick,
  starFeature = [],
  small = false,
  quoteUuid = "",
}) {
  const { currentProduct, getInsurerCoversData, insurerQuoteDetails } = useContext(StateContext);

  const hasPremium = price === "show";

  const [show, setShow] = useState(false);
  const [insurerCoverageData, setInsurerCoverageData] = useState([]);
  const [policyWording, setPolicyWording] = useState("");

  useEffect(() => {
    if (hasPremium && currentProduct?.id && insurerId) {
      getInsurerCoversData(currentProduct.id, insurerId, quoteUuid).then(setInsurerCoverageData);
    }
  }, [currentProduct?.id, insurerId, quoteUuid]);

  async function handleShow() {
    if (insurerCoverageData.length) setShow(true);
    const data = await getPolicyWordings({
      productId: currentProduct?.id || insurerQuoteDetails?.product,
      insurerId,
    });
    if (data?.body?.wordingDoc) setPolicyWording(data.body.wordingDoc);
  }

  const handleClose = () => setShow(false);

  async function DownloadPolicy() {
    downloadFile(policyWording).then((res) =>
      popupOpenWithCheckingPermission(res.imageUrl, "_blank")
    );
  }

  return (
    <>
      <div className={`${style.card} ${hasPremium ? style.cardPremium : style.cardNoQuote}`}>

        {/* ── Top section ── */}
        <div className={style.cardTop}>

          {/* Logo row */}
          <div className={style.logoRow}>
            <div className={style.logoWrap}>
              {policyLogo && (
                <Image
                  src={policyLogo}
                  width={140}
                  height={32}
                  alt={title || ""}
                  className={style.logoImg}
                  unoptimized
                />
              )}
            </div>
            {!small && instant && hasPremium && (
              <div className={style.instantBadge}>
                <i className={style.instantIcon}>
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5.833 1.25L2.083 5.833H4.583L4.167 8.75L7.917 4.167H5.417L5.833 1.25Z"
                      fill="#00B200" stroke="#00B200" strokeWidth="0.5" strokeLinejoin="round" />
                  </svg>
                </i>
                <span className={style.instantText}>Immediate Purchase</span>
              </div>
            )}
          </div>

          {/* Header */}
          <div className={style.cardHeader}>
            {small && instant && hasPremium && (
              <div>
                <div className={style.instantBadge}>
                  <i className={style.instantIcon}>
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5.833 1.25L2.083 5.833H4.583L4.167 8.75L7.917 4.167H5.417L5.833 1.25Z"
                        fill="#00B200" stroke="#00B200" strokeWidth="0.5" strokeLinejoin="round" />
                    </svg>
                  </i>
                  <span className={style.instantText}>Immediate Purchase</span>
                </div>
              </div>
            )}
            <p className={style.insurerName}>{title}</p>
            <div className={style.infoRow}>
              {(helpLabel || helpValue) && (
                <div className={style.helpCol}>
                  {helpLabel && <span className={style.helpLabel}>{helpLabel}</span>}
                  {helpValue && <span className={style.helpValue}>{helpValue}</span>}
                </div>
              )}
              <button
                type="button"
                className={`${style.ctaBtn} ${hasPremium ? style.ctaBtnFilled : style.ctaBtnGhost}`}
                onClick={onClick}
                disabled={isLoadingProceed}
              >
                {isLoadingProceed ? (
                  <span className={style.btnSpinner} />
                ) : hasPremium ? (
                  `₹${priceAmount}`
                ) : (
                  "Get Quote"
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ── Bottom bar ── */}
        {!small && <div className={style.cardFtr}>
          {currentProduct?.viewAllFeatures && insurerCoverageData.length > 0 && (
            <button
              type="button"
              className={style.viewFeaturesBtn}
              onClick={handleShow}
            >
              <span className={style.labelFull}>View All Features</span>
              <span className={style.labelShort}>All Features</span>
              <i className={style.chevronRight}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4.5 9L7.5 6L4.5 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </i>
            </button>
          )}

          {showCompare && (
            hasPremium ? (
              <button
                type="button"
                className={`${style.compareBtn} ${style.compareBtnRight}`}
                onClick={onCompare}
                disabled={!canCompare}
              >
                <span className={`${style.compareCheck} ${isCompared ? style.compareCheckOn : ""} ${!canCompare ? style.compareCheckDis : ""}`}>
                  {isCompared && (
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                <span className={style.compareLabel}>
                  <span className={style.labelFull}>{isCompared ? "Remove Compare" : "Add to Compare"}</span>
                  <span className={style.labelShort}>Add Compare</span>
                </span>
              </button>
            ) : (
              <div className={`${style.compareUnavail} ${style.compareBtnRight}`}>
                <span className={`${style.compareCheck} ${style.compareCheckDis}`} />
                <span className={style.compareUnavailLabel}>
                  <span className={style.labelFull}>Comparison Unavailable</span>
                  <span className={style.labelShort}>Compare</span>
                </span>
              </div>
            )
          )}
        </div>}
      </div>

      {/* ── Features Modal ── */}
      {!small && <Modal
        show={show}
        onHide={handleClose}
        centered
        dialogClassName={style.ocDialog}
        contentClassName={style.ocContent}
      >
        <Modal.Body className={style.ocBody}>

          {/* Close */}
          <button type="button" className={style.ocClose} onClick={handleClose}>
            <CloseIcon />
          </button>

          {/* ── Left panel ── */}
          <div className={style.ocLeft}>
            <div className={style.ocLeftTop}>

              {/* Insurer header: badge + logo + name */}
              <div className={style.ocHead}>
                <div className={style.ocHeadRow}>
                  {instant && (
                    <div className={style.ocInstantBadge}>
                      <i className={style.ocInstantIcon}>
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M5.833 1.25L2.083 5.833H4.583L4.167 8.75L7.917 4.167H5.417L5.833 1.25Z"
                            fill="#00B200" stroke="#00B200" strokeWidth="0.5" strokeLinejoin="round" />
                        </svg>
                      </i>
                      <span className={style.ocInstantText}>Immediate Purchase</span>
                    </div>
                  )}
                  <div className={style.ocInsurerRow}>
                    {policyLogo && (
                      <Image src={policyLogo} width={80} height={36} alt={title || ""} className={style.ocInsurerLogo} unoptimized />
                    )}
                    <span className={style.ocInsurerName}>{title}</span>
                  </div>
                </div>
              </div>

              {/* Top Features */}
              <div className={style.ocFeatures}>
                <h4 className={style.ocFeaturesTitle}>Top Features of This Policy</h4>
                <div className={style.ocPills}>
                  {starFeature.map((f, i) => (
                    <div key={i} className={style.ocPill}>
                      <i className={style.ocPillIcon}>
                        <FeatureTickIcon />
                      </i>
                      <span className={style.ocPillText}>{f.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Product section at bottom */}
            <div className={style.ocLeftBtm}>
              <hr className={style.ocDivider} />
              <div className={style.ocProduct}>
                {currentProduct?.image && (
                  <Image
                    src={currentProduct.image}
                    width={50}
                    height={50}
                    alt={currentProduct.name || ""}
                    unoptimized
                  />
                )}
                <h5 className={style.ocProductName}>{currentProduct?.name}</h5>
              </div>
              {policyWording && (
                <div className={style.ocDownload}>
                  <ButtonItem
                    title="Download Policy Wordings"
                    variante="ghost"
                    size="medium"
                    rightIcon={<DocumentIcon />}
                    onClick={DownloadPolicy}
                    className="w-auto"
                  />
                </div>
              )}
            </div>
          </div>

          {/* ── Right panel ── */}
          <div className={style.ocRight}>

            {/* Tabs + coverage list */}
            <div className={style.ocTabs}>
              <Tabs
                id={`quote-item-features-${insurerId}`}
                className={`${commonTabs.commonTabs} ${commonTabs.yellowTabs} ${insurerCoverageData.length > 0 ? "" : commonTabs.noBorder} commonTabs yellowTabs`}
              >
                {insurerCoverageData.map((item, index) => (
                  <Tab key={index} eventKey={item.text} title={item.text}>
                    <div className={style.ocCoverList}>
                      {item.insurerCoverItems.map((subItem, subIndex) => (
                        <div key={subIndex} className={style.ocCoverItem}>
                          <div className={style.ocCoverHead}>
                            <i className={style.ocTicker}>
                              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <path fillRule="evenodd" clipRule="evenodd" d="M0 6C0 2.68629 2.68629 0 6 0C9.31371 0 12 2.68629 12 6C12 9.31371 9.31371 12 6 12C2.68629 12 0 9.31371 0 6ZM8.88018 4.51654C9.03994 4.35678 9.03994 4.09776 8.88018 3.938C8.72042 3.77824 8.4614 3.77824 8.30164 3.938L5.04545 7.19419L3.69836 5.84709C3.5386 5.68733 3.27958 5.68733 3.11982 5.84709C2.96006 6.00685 2.96006 6.26587 3.11982 6.42563L4.75618 8.062C4.91594 8.22176 5.17497 8.22176 5.33473 8.062L8.88018 4.51654Z" fill="#4100CF"/>
                              </svg>
                            </i>
                            <h4 className={style.ocCoverTitle}>{subItem.text}</h4>
                          </div>
                          <div className={style.ocCoverBody}>
                            {subItem.insurerCovers.map((cover, ci) => (
                              <div
                                key={ci}
                                dangerouslySetInnerHTML={{ __html: cover.text }}
                                className={style.ocCoverDesc}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </Tab>
                ))}
              </Tabs>
            </div>

            {/* Footer */}
            <div className={style.ocFooter}>
              <div className={style.ocFooterInner}>
                {(helpLabel || helpValue) && (
                  <div className={style.ocHelpText}>
                    {helpLabel && <span className={style.ocHelpLabel}>{helpLabel}</span>}
                    {helpValue && <span className={style.ocHelpValue}>{helpValue}</span>}
                  </div>
                )}
                <button
                  type="button"
                  className={style.ocCtaBtn}
                  onClick={() => { handleClose(); onClick?.(); }}
                >
                  {hasPremium ? `₹${priceAmount}` : "Get Quote"}
                </button>
              </div>
            </div>
          </div>

        </Modal.Body>
      </Modal>}
    </>
  );
}

function FeatureTickIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path fillRule="evenodd" clipRule="evenodd" d="M0 6C0 2.68629 2.68629 0 6 0C9.31371 0 12 2.68629 12 6C12 9.31371 9.31371 12 6 12C2.68629 12 0 9.31371 0 6ZM8.88018 4.51654C9.03994 4.35678 9.03994 4.09776 8.88018 3.938C8.72042 3.77824 8.4614 3.77824 8.30164 3.938L5.04545 7.19419L3.69836 5.84709C3.5386 5.68733 3.27958 5.68733 3.11982 5.84709C2.96006 6.00685 2.96006 6.26587 3.11982 6.42563L4.75618 8.062C4.91594 8.22176 5.17497 8.22176 5.33473 8.062L8.88018 4.51654Z" fill="#00B200"/>
    </svg>
  );
}
