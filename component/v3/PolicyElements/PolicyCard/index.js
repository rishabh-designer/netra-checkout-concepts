import React, { useEffect, useState, useContext } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  getSessionStorage,
  NEXT_IMAGE_BASE_URL,
  popupOpenWithCheckingPermission,
  SessionItem,
} from "@/utils";

import StateContext from "../../../../StateContext";
import { getInsurerCovers } from "@/services/coverageService";
import { getPolicyWordings } from "@/services/productService";

import { Offcanvas, Button, Tabs, Tab } from "react-bootstrap";

import ButtonItem from "@/component/v3/Button";

import InstantIcon from "@/component/v3/Icons/InstantIcon";
import StarIcon from "@/component/v3/Icons/StarIcon";
import TickIcon from "@/component/v3/Icons/TickIcon";
import CheckIcon from "@/component/v3/Icons/CheckIcon";
import ShieldIcon from "@/component/v3/Icons/ShieldIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import DocumentIcon from "@/component/v3/Icons/DocumentIcon";
import CloseIcon from "@/component/v3/Icons/CloseIcon";

import commonTabs from "@/assets/css/commonTabs.module.css";

import style from "./style.module.css";
import { downloadFile } from "@/services/dashboardService";

export default function PolicyCard(props) {
  const {
    clientToken,
    setClientToken,
    currentProduct,
    getInsurerCoversData,
    insurerQuoteDetails,
  } = useContext(StateContext);

  const [insurerCoverageData, setInsurerCoverageData] = useState([]);

  const {
    limitOfLiability,
    annualTurnoverValue,
    insurerId,
    customClass,
    type,
    viewDetail,
    policyLogo,
    title,
    starFeature = [],
    instant,
    exclusive,
    iconOfPolicyProduct,
    nameOfPolicyProduct,
    price,
    priceAmount,
    onClick,
    mobile,
    children,
    isLoading = false,
    quote_count,
    onCardClick,
    isLoadingProceed,
    quoteUnvailable = false,
    quoteUuid = "",
  } = props;

  const [show, setShow] = useState(false);
  const [svgContent, setSvgContent] = useState("");
  const [policyWording, setPolicyWording] = useState("");

  const handleClose = () => setShow(false);

  async function handleShow() {
    if (insurerCoverageData.length) setShow(true);
    const data = await getPolicyWordings({
      productId: currentProduct.id || insurerQuoteDetails.product,
      insurerId: insurerId,
    });
    if (data?.body?.wordingDoc) {
      setPolicyWording(data?.body?.wordingDoc);
    }
  }

  useEffect(() => {
    if (price === "show")
      getInsurerCoversData(currentProduct.id, insurerId, quoteUuid).then(
        setInsurerCoverageData
      );
  }, [currentProduct.id, insurerId, quoteUuid]);

  async function DownloadPolicy() {
    downloadFile(policyWording).then((res) =>
      popupOpenWithCheckingPermission(res.imageUrl, "_blank")
    );
  }

  return (
    <>
      <div
        id={`user-quote-card-${insurerId}-${title?.toLowerCase().replace(/\s+/g, '-')}`}
        className={`${style.policyCard} ${type === "review" ? style.policyReviewCard : ""
          } ${mobile == true ? style.policyMobileCard : ""} ${customClass}`}
        style={
          onCardClick && !quoteUnvailable
            ? { cursor: "pointer" }
            : {}
        }
        onClick={() => {
          if (onCardClick && !quoteUnvailable) {
            onCardClick?.();
          }
        }}
      >
        {quoteUnvailable &&
          <div className={style.policyUnvlbText}>
            <p>This quote is unavailable at this moment</p>
          </div>
        }
        <div className={`${style.policyHdr}`}>
          {type === "review" && (
            <div className={`${style.policyProduct}`}>
              <i>
                <Image
                  src={iconOfPolicyProduct}
                  width={56}
                  height={56}
                  alt={nameOfPolicyProduct}
                />
              </i>
              <h4>{nameOfPolicyProduct}</h4>
            </div>
          )}
          <div className={`${style.policyInsurerTop}`}>
            <div className={style.policyLogo}>
              <Image
                src={policyLogo}
                width={315}
                height={70}
                alt={title}
                className={`${style.policyLogoImg}`}
                style={type === "select" ? { maxWidth: "110px" } : {}}
              />
            </div>
            {instant == true && (
              <>
                <div style={{ textAlign: "right" }}>
                  <div id={`instant-purchase-${insurerId}-${title?.toLowerCase().replace(/\s+/g, '-')}`} className={`${style.policyInstant}`}>
                    <span>Instant Purchase</span>{" "}
                    <i className="blinking">
                      <InstantIcon />
                    </i>
                  </div>
                  {mobile == true ? (
                    <div id={`exclusive-quote-${insurerId}-${title?.toLowerCase().replace(/\s+/g, '-')}`} className={`mt-2 ${style.policyExclusive}`}>
                      <span>
                        Exclusive Quote{" "}
                        <i>
                          <ShieldIcon />
                        </i>
                      </span>
                    </div>
                  ) : null}
                </div>
              </>
            )}
            {type === "review" && (
              <div id={`exclusive-quote-${insurerId}-${title?.toLowerCase().replace(/\s+/g, '-')}`} className={`${style.policyExclusive}`}>
                <span>
                  Exclusive Quote{" "}
                  <i>
                    <ShieldIcon />
                  </i>
                </span>
              </div>
            )}
          </div>
        </div>
        <div className={`${style.policyBody}`}>
          <div className={`${style.policyLeftInfo}`}>
            {quote_count && (
              <div className={`${style.policyBadges}`}>
                {/* <span>98% Claim Settlement Ratio <i><StarIcon /><StarIcon /><StarIcon /></i></span> */}
                <span>
                  {parseInt(quote_count) + 500} Businesses got this quote{" "}
                  <i>
                    <TickIcon />
                    <TickIcon />
                    <TickIcon />
                  </i>
                </span>
              </div>
            )}
            <div className={`${style.policyList}`}>
              <h4>Top Features</h4>
              <ul>
                {starFeature.map((listText, index) => (
                  <li key={index}>
                    <i>
                      <CheckIcon />
                    </i>
                    {listText.name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className={`${style.policyRightInfo}`}>
            {mobile == true ? null : (
              <>
                {exclusive == true && (
                  <div className={`${style.policyExclusive}`}>
                    <span>
                      This is an Exclusive Quote{" "}
                      <i>
                        <ShieldIcon />
                      </i>
                    </span>
                  </div>
                )}
              </>
            )}
            {type === "review" || type === "select" ? null : (
              <div
                className={`${style.policyPrice} ${price === "show" ? null : style.policyNoPrice
                  }`}
              >
                {price === "show" ? (
                  <>
                    <span>₹ {priceAmount}</span> <small>+ GST</small>
                  </>
                ) : (
                  <span>₹ XX,XXXX</span>
                )}
              </div>
            )}
            {mobile == true ? null : (
              <div className={`${style.policyActionBtn}`}>
                {price === "show" ? (
                  <ButtonItem
                    id={`quote-proceed-${insurerId}-btn`}
                    title="Proceed"
                    variante="secondary"
                    size="medium"
                    onClick={quoteUnvailable ? undefined : onClick}
                    disabled={quoteUnvailable || (isLoading && isLoadingProceed)}
                    loading={isLoading && isLoadingProceed}
                  />
                ) : (
                  <ButtonItem
                    id={`get-quote-${insurerId}-btn`}
                    title="Get Quote"
                    variante="ghost"
                    size="medium"
                    onClick={quoteUnvailable ? undefined : onClick}
                    disabled={quoteUnvailable || (isLoading && isLoadingProceed)}
                    loading={isLoading && isLoadingProceed}
                  />
                )}
              </div>
            )}
          </div>
        </div>
        <div
          className={`${style.policyFtr} ${type === "review" ? style.policyReviewFtr : ""
            }`}
        >
          <div className={`${style.policyFeaBtn}`}>
            {viewDetail == true ? (
              <>
                {currentProduct?.viewAllFeatures &&
                  insurerCoverageData.length ? (
                  <span onClick={handleShow}>
                    View All Details <ArrowRight />
                  </span>
                ) : null}
              </>
            ) : null}
          </div>
          {type === "review" || type === "select" ? (
            <div
              className={`${style.policyFtrPrice} ${type === "review" ? style.policyReviewFtrPrice : ""
                }`}
            >
              <span>₹ {priceAmount}</span> <small>+ GST</small>
            </div>
          ) : (
            <div className={style.policyCompareBtn}>
              {/* For Testing */}
              {/* {children} */}
              {price === "show" ? (
                <>{children}</>
              ) : (
                <p>Comparison Unavailable</p>
              )}
            </div>
          )}
        </div>
      </div>
      {viewDetail == true ? (
        <Offcanvas
          show={show}
          onHide={handleClose}
          placement="end"
          className={`${style.policyOffcanvasDiv}`}
        >
          <Offcanvas.Body className={`${style.policyOffcanvasBodyDiv}`}>
            <div className={`${style.policyOffcanvasSidebar}`}>
              <div className={`${style.policyOffcanvasSidebarTop}`}>
                <div className={style.policyOffcanvasLogo}>
                  <i>
                    <Image
                      src={policyLogo}
                      width={220}
                      height={46}
                      alt={title}
                      className={`${style.policyCardLogo}`}
                    />
                  </i>
                </div>
                {(currentProduct.id < 7 || insurerQuoteDetails.product < 7) && (
                  <div className={style.policyOffcanvasInfo}>
                    <div>
                      <p>Limit of Liability</p>
                      <h5>
                        {limitOfLiability?.name ||
                          getSessionStorage(SessionItem.LIMIT_OF_LIABILITY)
                            ?.name}
                      </h5>
                    </div>
                    <div>
                      <p>Annual Turnover</p>
                      <h5>
                        {annualTurnoverValue?.name ||
                          getSessionStorage(SessionItem.ANNUAL_TURNOVER)?.name}
                      </h5>
                    </div>
                  </div>
                )}
                <div className={style.policyOffcanvasList}>
                  <h4>Top Features</h4>
                  <ul>
                    {starFeature.map((listText, index) => (
                      <li key={index}>
                        <i>
                          <CheckIcon />
                        </i>
                        {listText.name}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className={style.policyOffcanvasBadgesDiv}>
                  {quote_count && (
                    <div className={style.policyOffcanvasBadges}>
                      {/* <span>
                      <span>98%</span> Claim Settlement Ratio{" "}
                      <i>
                        <StarIcon />
                        <StarIcon />
                        <StarIcon />
                      </i>
                    </span> */}
                      <span>
                        <span>{parseInt(quote_count) + 500}</span> Businesses
                        got this quote{" "}
                        <i>
                          <TickIcon />
                          <TickIcon />
                          <TickIcon />
                        </i>
                      </span>
                    </div>
                  )}
                  {policyWording && (
                    <div className={style.policyOffcanvasDownload}>
                      <ButtonItem
                        title="Download Policy Wordings"
                        variante="ghost"
                        size="medium"
                        rightIcon={<DocumentIcon />}
                        onClick={DownloadPolicy}
                        className="w-100"
                      />
                    </div>
                  )}
                </div>
              </div>
              {exclusive == true && (
                <div className={`${style.policyOffcanvasExclusive}`}>
                  <span>
                    This is an Exclusive Quote{" "}
                    <i>
                      <ShieldIcon />
                    </i>
                  </span>
                </div>
              )}
            </div>
            <div className={`${style.policyOffcanvasBody}`}>
              <span
                className={`${style.policyOffcanvasClose}`}
                onClick={handleClose}
              >
                <CloseIcon />
              </span>
              <div className={`${style.policyOffcanvasTabs}`}>
                <Tabs
                  id="policyOffcanvasFeatures"
                  className={`${commonTabs.commonTabs} ${commonTabs.yellowTabs
                    } ${insurerCoverageData.length > 0 ? null : commonTabs.noBorder
                    } commonTabs yellowTabs`}
                >
                  {insurerCoverageData.map((item, index) => (
                    <Tab key={index} eventKey={item.text} title={item.text}>
                      <div className={`${style.policyOffcanvasFeaList}`}>
                        <ol>
                          {item.insurerCoverItems.map((subItem, subIndex) => (
                            <li key={subIndex}>
                              <div>
                                <i>
                                  <CheckIcon />
                                </i>
                              </div>
                              <div>
                                <h4>{subItem.text}</h4>
                                {subItem.insurerCovers.map(
                                  (insurerCover, coverIndex) => (
                                    <div
                                      key={coverIndex}
                                      dangerouslySetInnerHTML={{
                                        __html: insurerCover.text,
                                      }}
                                    ></div>
                                  )
                                )}
                              </div>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </Tab>
                  ))}
                </Tabs>
              </div>
              <div className={`${style.policyOffcanvasBodyBtm}`}>
                <div className={`${style.policyOffcanvasBodyBtmLeft}`}>
                  {instant == true && (
                    <div className={`${style.policyOffcanvasInstant}`}>
                      <span>INSTANT PURCHASE</span>{" "}
                      <i className="blinking">
                        <InstantIcon />
                      </i>
                    </div>
                  )}
                  <div
                    className={`${style.policyOffcanvasPrice} ${price === "show" ? null : style.policyOffcanvasNoPrice
                      }`}
                  >
                    {price === "show" ? (
                      <>
                        <span>₹ {priceAmount}</span> <small>+ GST</small>
                      </>
                    ) : (
                      <span>₹ XX,XXXX</span>
                    )}
                  </div>
                </div>
                <div className={`${style.policyOffcanvasBtn}`}>
                  {type === "review" ? null : price === "show" ? (
                    <ButtonItem
                      title="Proceed"
                      variante="orange"
                      size="medium"
                      onClick={() => {
                        handleClose();
                        onClick();
                      }}
                    />
                  ) : (
                    <ButtonItem
                      title="Get Quote"
                      variante="ghost"
                      size="medium"
                      onClick={() => {
                        handleClose();
                        onClick();
                      }}
                    />
                  )}
                </div>
              </div>
            </div>
          </Offcanvas.Body>
        </Offcanvas>
      ) : null}
    </>
  );
}
