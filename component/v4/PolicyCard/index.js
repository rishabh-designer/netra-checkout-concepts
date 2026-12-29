import React, { useEffect, useState, useContext } from "react";
import Image from "next/image";
import {
  getSessionStorage,
  popupOpenWithCheckingPermission,
  SessionItem,
} from "@/utils";

import StateContext from "@/StateContext";
import { getPolicyWordings } from "@/services/productService";
import { downloadFile } from "@/services/dashboardService";

import { Offcanvas, Tabs, Tab } from "react-bootstrap";

import BadgeInstant from "@/component/v4/BadgeInstant";
import BadgePaperPolicy from "@/component/v4/BadgePaperPolicy";
import ButtonItem from "@/component/v3/Button";

import ShieldFillIcon from "@/component/v4/Icons/ShieldFillIcon";
import FolderFillIcon from "@/component/v4/Icons/FolderFillIcon";
import DisableCheckIcon from "@/component/v4/Icons/DisableCheckIcon";
import CheckIcon from "@/component/v3/Icons/CheckIcon";
import ArrowRightIcon from "@/component/v4/Icons/ArrowRightIcon";
import DocumentIcon from "@/component/v3/Icons/DocumentIcon";
import FolderTopBg from "@/component/v4/Icons/FolderTopBg";
import FolderTopMblBg from "@/component/v4/Icons/FolderTopMblBg";
import CloseIcon from "@/component/v3/Icons/CloseIcon";

import style from "./style.module.css";
import commonTabs from "@/assets/css/commonTabs.module.css";

export default function PolicyCard(props) {
  const { currentProduct, getInsurerCoversData, insurerQuoteDetails } =
    useContext(StateContext);
  const [insurerCoverageData, setInsurerCoverageData] = useState([]);

  const {
    limitOfLiability,
    annualTurnoverValue,
    insurerId,
    customClass,
    viewDetail,
    policyLogo,
    title,
    starFeature = [],
    instant,
    price,
    priceAmount,
    onClick,
    children,
    isLoading = false,
    quote_count,
    onCardClick,
    isLoadingProceed,
    quoteUnvailable = false,
    helpLabel,
    helpValue,
    productName,
    productIcon,
    quoteUuid = "",
  } = props;

  const [show, setShow] = useState(false);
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
    if (price === "show" && currentProduct?.id && insurerId)
      getInsurerCoversData(currentProduct?.id, insurerId, quoteUuid).then(
        setInsurerCoverageData
      );
  }, [currentProduct?.id, insurerId, quoteUuid]);

  async function DownloadPolicy() {
    downloadFile(policyWording).then((res) =>
      popupOpenWithCheckingPermission(res.imageUrl, "_blank")
    );
  }

  return (
    <>
      <div
        id={`user-quote-card-${insurerId}-${title
          ?.toLowerCase()
          .replace(/\s+/g, "-")}`}
        className={`${style.policyCard} ${customClass}`}
        style={
          onCardClick
            ? {
              cursor: "pointer",
            }
            : {}
        }
        onClick={() => {
          if (onCardClick && !quoteUnvailable) {
            onCardClick?.();
          }
        }}
      >
        <div className={`d-none d-md-block ${style.policyFolderBg}`}>
          <FolderCardBg />
        </div>

        <div className={`d-md-none ${style.policyFolderBg}`}>
          <FolderCardMblBg />
        </div>
        {quoteUnvailable && (
          <div className={style.policyUnvlbText}>
            <p>This quote is unavailable at this moment</p>
          </div>
        )}
        <div className={`${style.policyHdr}`}>
          <div className={style.insurerLogo}>
            <i>
              <Image
                src={policyLogo}
                width={315}
                height={32}
                alt={title}
                className={`${style.insurerLogoImg}`}
              />
            </i>
            <span className="font16-b text-secondary">{title}</span>
          </div>
          {price === "show" && (
            <div className="d-none d-md-block">
              {instant == true ? (
                <>
                  <BadgeInstant
                    id={`instant-purchase-${insurerId}-${title
                      ?.toLowerCase()
                      .replace(/\s+/g, "-")}`}
                    isSmall={true}
                  />
                </>
              ) : (
                <BadgePaperPolicy isSmall={true} />
              )}
            </div>
          )}
        </div>
        <div className={`${style.policyBody}`}>
          <div className={`${style.policyLeftInfo}`}>
            {/* {quote_count && (
              <div className={`${style.policyBadges}`}>
                <span>98% Claim Settlement Ratio <i><StarIcon /><StarIcon /><StarIcon /></i></span>
                <span>
                  {parseInt(quote_count) + 500} Businesses got this quote{" "}
                  <i>
                    <TickIcon />
                    <TickIcon />
                    <TickIcon />
                  </i>
                </span>
              </div>
            )} */}
            <div className="d-md-none">
              {instant == true ? (
                <>
                  <BadgeInstant
                    id={`instant-purchase-${insurerId}-${title
                      ?.toLowerCase()
                      .replace(/\s+/g, "-")}`}
                    isSmall={true}
                  />
                </>
              ) : (
                <BadgePaperPolicy isSmall={true} />
              )}
            </div>
            <div className={style.policyList}>
              <h4 className="font14-m text-secondary">
                Top Features of This Policy
              </h4>
              <ul>
                {starFeature.map((listText, index) => (
                  <li key={index} className="font12-m text-black-regular">
                    <i>
                      {index % 2 === 0 ? (
                        <ShieldFillIcon />
                      ) : (
                        <FolderFillIcon />
                      )}
                    </i>
                    {listText.name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className={`${style.policyRightInfo}`}>
            {helpValue && (
              <div className={`d-md-none ${style.policyHelpText}`}>
                <p className="font14-m text-secondaryLight m-0">
                  {helpLabel}{" "}
                  <span className="font16-b text-secondary">{helpValue}</span>
                </p>
              </div>
            )}
            <div className={`${style.policyActionBtn}`}>
              {price === "show" ? (
                <ButtonItem
                  id={`quote-proceed-${insurerId}-btn`}
                  title={`₹${priceAmount}`}
                  variante="secondary"
                  size="normal"
                  onClick={quoteUnvailable ? undefined : onClick}
                  disabled={quoteUnvailable || (isLoading && isLoadingProceed)}
                  loading={isLoading && isLoadingProceed}
                />
              ) : (
                <ButtonItem
                  id={`get-quote-${insurerId}-btn`}
                  title="Get Quote"
                  variante="secondary"
                  size="normal"
                  onClick={quoteUnvailable ? undefined : onClick}
                  disabled={quoteUnvailable || (isLoading && isLoadingProceed)}
                  loading={isLoading && isLoadingProceed}
                />
              )}
            </div>
          </div>
        </div>
        <div className={`${style.policyFtr}`}>
          <div className={`${style.policyFtrActn}`}>
            {viewDetail == true ? (
              <>
                {currentProduct?.viewAllFeatures &&
                  insurerCoverageData.length ? (
                  <div className={style.policyFeaBtn}>
                    <span
                      className="font12-b text-secondary"
                      onClick={handleShow}
                    >
                      View All Details <ArrowRightIcon />
                    </span>
                  </div>
                ) : null}
              </>
            ) : null}
            <div className={style.policyCompareBtn}>
              {price === "show" ? (
                <>{children}</>
              ) : (
                <p className="font12-b text-gray-extraLight">
                  Comparison Unavailable <DisableCheckIcon />
                </p>
              )}
            </div>
          </div>
          {helpValue && (
            <div className={`d-none d-md-block ${style.policyHelpText}`}>
              <p className="font14-m text-secondaryLight m-0">
                {helpLabel}{" "}
                <span className="font16-b text-secondary">{helpValue}</span>
              </p>
            </div>
          )}
        </div>
      </div>
      {viewDetail == true ? (
        <Offcanvas
          show={show}
          onHide={handleClose}
          placement="bottom"
          className={`${style.policyOffcanvasDiv}`}
        >
          <Offcanvas.Body className={`${style.policyOffcanvasBodyDiv}`}>
            <div className={style.folderTopBg}>
              <i className="d-none d-lg-block">
                <FolderTopBg />
              </i>
              <i className="d-lg-none">
                <FolderTopMblBg />
              </i>
            </div>
            <span
              className={`${style.policyOffcanvasClose}`}
              onClick={handleClose}
            >
              <CloseIcon />
            </span>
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
                  <span className="font20-b text-secondary">{title}</span>
                </div>
                {/* {(currentProduct.id < 7 || insurerQuoteDetails.product < 7) && (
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
                )} */}
                <div className={style.policyOffcanvasBadge}>
                  {instant == true ? (
                    <>
                      <BadgeInstant
                        id={`instant-purchase-${insurerId}-${title
                          ?.toLowerCase()
                          .replace(/\s+/g, "-")}`}
                        isSmall={true}
                      />
                    </>
                  ) : (
                    <BadgePaperPolicy isSmall={true} />
                  )}
                </div>
                <div
                  className={`${style.policyList} ${style.policyOffcanvasList}`}
                >
                  <h4 className="font20-b text-secondary">
                    Top Features of This Policy
                  </h4>
                  <ul>
                    {starFeature.map((listText, index) => (
                      <li key={index} className="font14-m text-black-regular">
                        <i>
                          {index % 2 === 0 ? (
                            <ShieldFillIcon />
                          ) : (
                            <FolderFillIcon />
                          )}
                        </i>
                        {listText.name}
                      </li>
                    ))}
                  </ul>
                </div>
                {/* <div className={style.policyOffcanvasBadgesDiv}>
                  {quote_count && (
                    <div className={style.policyOffcanvasBadges}>
                      /<span>
                      <span>98%</span> Claim Settlement Ratio{" "}
                      <i>
                        <StarIcon />
                        <StarIcon />
                        <StarIcon />
                      </i>
                    </span>/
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
                </div> */}
                {policyWording && (
                  <div className={style.policyOffcanvasDownload}>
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
              <div className={`${style.policyOffcanvasSidebarBtm}`}>
                <div className={style.policyOffcanvasPrdctName}>
                  <i>
                    <Image
                      src={productIcon}
                      width={56}
                      height={56}
                      alt={productName}
                    />
                  </i>
                  <h5 className="font20-eb text-black-regular">
                    {productName}
                  </h5>
                </div>
              </div>
            </div>
            <div className={`${style.policyOffcanvasBody}`}>
              <div className={`${style.policyOffcanvasTabs}`}>
                <Tabs
                  id="policyOffcanvasFeatures"
                  className={`${commonTabs.commonTabs} ${commonTabs.yellowTabs
                    } ${insurerCoverageData.length > 0 ? null : commonTabs.noBorder
                    } commonTabs yellowTabs`}
                >
                  {insurerCoverageData?.map((item, index) => (
                    <Tab key={index} eventKey={item.text} title={item.text}>
                      <div className={style.policyOffcanvasFeaList}>
                        <ol>
                          {item.insurerCoverItems.map((subItem, subIndex) => (
                            <li key={subIndex}>
                              <div>
                                <i>
                                  <CheckIcon />
                                </i>
                              </div>
                              <div>
                                <h4 className="font18-b text-secondary">
                                  {subItem.text}
                                </h4>
                                {subItem.insurerCovers.map(
                                  (insurerCover, coverIndex) => (
                                    <div
                                      key={coverIndex}
                                      dangerouslySetInnerHTML={{
                                        __html: insurerCover.text,
                                      }}
                                      className="font16-m text-black-regular"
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
            </div>
            <div className={`${style.policyOffcanvasBodyBtm}`}>
              <p className="font18-m text-secondaryLight m-0">
                {helpLabel}{" "}
                <span className="font18-b text-secondary">{helpValue}</span>
              </p>
              <div className={`${style.policyOffcanvasBtn}`}>
                {price === "show" ? (
                  <ButtonItem
                    title={`₹${priceAmount}`}
                    variante="secondary"
                    size="medium"
                    onClick={() => {
                      handleClose();
                      onClick();
                    }}
                  />
                ) : (
                  <ButtonItem
                    title="Get Quote"
                    variante="secondary"
                    size="medium"
                    onClick={() => {
                      handleClose();
                      onClick();
                    }}
                  />
                )}
              </div>
            </div>
          </Offcanvas.Body>
        </Offcanvas>
      ) : null}
    </>
  );
}

const FolderCardBg = () => (
  <svg
    width="724"
    height="199"
    viewBox="0 0 724 199"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g filter="url(#filter0_i_747_7260)">
      <path
        d="M-9.99988 0L314.379 8.23251e-05C321.085 8.40271e-05 327.749 1.05404 334.128 3.12337L367.353 13.902C373.715 15.966 380.361 17.0199 387.05 17.0253L731.5 17.3058V210.5L-9.99998 210.211L-9.99988 0Z"
        fill="white"
      />
    </g>
    <path
      d="M314.379 0.5C321.032 0.500034 327.645 1.5455 333.974 3.59863L367.198 14.3779C373.61 16.458 380.309 17.5199 387.05 17.5254L731 17.8047V209.999L-9.5 209.711V0.5H314.379Z"
      stroke="#CDD8F0"
    />
    <defs>
      <filter
        id="filter0_i_747_7260"
        x="-10"
        y="0"
        width="741.5"
        height="214.5"
        filterUnits="userSpaceOnUse"
        color-interpolation-filters="sRGB"
      >
        <feFlood flood-opacity="0" result="BackgroundImageFix" />
        <feBlend
          mode="normal"
          in="SourceGraphic"
          in2="BackgroundImageFix"
          result="shape"
        />
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <feOffset dy="4" />
        <feGaussianBlur stdDeviation="12" />
        <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0.054902 0 0 0 0 0.168627 0 0 0 0 0.447059 0 0 0 0.02 0"
        />
        <feBlend
          mode="normal"
          in2="shape"
          result="effect1_innerShadow_747_7260"
        />
      </filter>
    </defs>
  </svg>
);

const FolderCardMblBg = () => (
  <svg
    width="579"
    height="513"
    viewBox="0 0 579 513"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g filter="url(#filter0_i_313_8023)">
      <path
        d="M212 0H470.101C475.676 0 481.228 0.728595 486.615 2.16728L521.84 11.5752C527.227 13.0139 532.779 13.7424 538.354 13.7424H579L579 377L212 377V0Z"
        fill="white"
      />
    </g>
    <path
      d="M470.101 0.5C475.633 0.5 481.142 1.22295 486.486 2.65039L521.711 12.0586C527.14 13.5085 532.735 14.2422 538.354 14.2422H578.5V376.5H212.5V0.5H470.101Z"
      stroke="#CDD8F0"
    />
    <rect y="1" width="269" height="512" fill="white" />
    <rect x="269" y="180" width="309" height="333" fill="white" />
    <rect y="1" width="1" height="512" fill="#CDD8F0" />
    <rect x="578" y="14" width="1" height="499" fill="#CDD8F0" />
    <rect width="269" height="1" fill="#CDD8F0" />
    <rect y="512" width="578" height="1" fill="#CDD8F0" />
    <defs>
      <filter
        id="filter0_i_313_8023"
        x="212"
        y="0"
        width="367"
        height="381"
        filterUnits="userSpaceOnUse"
        color-interpolation-filters="sRGB"
      >
        <feFlood flood-opacity="0" result="BackgroundImageFix" />
        <feBlend
          mode="normal"
          in="SourceGraphic"
          in2="BackgroundImageFix"
          result="shape"
        />
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <feOffset dy="4" />
        <feGaussianBlur stdDeviation="12" />
        <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0.054902 0 0 0 0 0.168627 0 0 0 0 0.447059 0 0 0 0.02 0"
        />
        <feBlend
          mode="normal"
          in2="shape"
          result="effect1_innerShadow_313_8023"
        />
      </filter>
    </defs>
  </svg>
);
