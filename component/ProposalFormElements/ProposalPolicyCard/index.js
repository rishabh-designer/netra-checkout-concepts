import React, {useState} from 'react'
import { useRouter } from 'next/router';
import Image from 'next/image'

import {Row, Col} from 'react-bootstrap';

import copy from "copy-to-clipboard";

import DropdownArrowIcon from "@/component/BIDashboard/Icons/IconDropdownArrow";
import TooltipIcon from "@/component/BIDashboard/Icons/IconTooltip";
import CopyIcon from "@/component/BIDashboard/Icons/IconCopy";

import style from './style.module.css'

export default function ProposalPolicyCard(props) {
  const {companyName, icon, title, statusType, expireDays, insurerLogo, insurerName, productGroupName, sumInsured, valueOfSumInsured, policyPremium, policyNumber, policyPeriod, children} = props;

  const router = useRouter();
  
  const [isActive, setActive] = useState(true);
  const handleClick = () => {
    setActive(!isActive);
  };

  const [copyText, setCopyText] = useState('');
 
  const handleCopyText = (e) => {
    setCopyText(e.target.value);
  }
  
  const copyToClipboard = () => {
    copy(policyNumber);
    alert(`You have copied policy number "${policyNumber}"`);
  }

  return (
    <>
      <div className={`${style.policyCardCol} ${statusType == 'expired' ? style.expirePolicyCardCol : ''}`}>
        <div className={`${style.policyCardTtl}`} onClick={handleClick}>
          <div className={`d-flex gap-2 align-items-end justify-content-between`}>
            <div className={`${style.insurerLogo}`}>
              <Image className={`${style.insurerLogoIcon}`} src={insurerLogo} width={180} height={30} alt={insurerName} />
            </div>
            <div className={`${style.policyStatusTtl} ${statusType == 'pending' ? style.pendingStatus : ''} ${statusType == 'expiring' ? style.expiringStatus : ''} ${statusType == 'confirm' ? style.confirmStatus : ''}`}>
              {statusType === 'pending' ? (
                <span>Policy Under Issuance</span>
              ):(
                null
              )}
              {statusType === 'expiring' ? (
                <span>Policy expires in: {expireDays} Days</span>
              ):(
                null
              )}
              {statusType === 'confirm' ? (
                <span>Policy Issued</span>
              ):(
                null
              )}
            </div>
          </div>
          <div className={`${style.policyStatus} ${statusType == 'pending' || statusType == 'expiring' || statusType == 'confirm' ? style.activeStatus : ''} ${statusType == 'expired' ? style.expiredStatus : ''}`}>
            {statusType === 'pending' || statusType === 'expiring' || statusType === 'confirm' ? (
              <span>Active</span>
            ):(
              null
            )}
            {statusType === 'expired' ? (
              <span>Expired</span>
            ):(
              null
            )}
          </div>
          <div className={`d-md-flex gap-2 align-items-center justify-content-between`}>
            <div className={`d-md-flex align-items-start ${style.policyTitle}`}>
              <span className={`d-none me-2 ${style.policyCardArrow} ${!isActive ? style.active : ''}`}><DropdownArrowIcon /></span>
              <div className={`d-flex gap-2 align-items-start`}>
                <span><i><Image className={`${style.policyLogoIcon}`} src={icon} width={40} height={40} alt={title} /></i></span>
                <div>
                  <h3>{title}</h3>
                  <h4>{companyName}</h4>
                </div>
              </div>
            </div>
            {productGroupName ? (
              <div className={`${style.policyCardCat} ${productGroupName == 'Liability Insurance' ? style.liabilityCat : null} ${productGroupName == 'Asset Insurance' ? style.assetCat : null} ${productGroupName == 'Marine Insurance' ? style.marineCat : null}`}>{productGroupName}</div>
            ):(
              null
            )}
          </div>
        </div>
        <div className={`${style.mblPolicyCardInfo} ${!isActive ? style.show : ''}`}>
          <hr className="my-3" />
          <div className={`${style.policyCardList}`}>
            <Row className='g-2'>
              <Col xs={6} md={3}>
                <ul>
                  <li>
                    <p><strong>₹{sumInsured} <i><TooltipIcon /> <em>₹{valueOfSumInsured}</em></i></strong> Sum Insured</p>
                  </li>
                </ul>
              </Col>
             {policyNumber && <Col xs={6} md={3}>
                <ul>
                  <li>
                    <p><strong>{policyNumber} <span onClick={copyToClipboard}><CopyIcon /></span></strong> Policy Number</p>
                    <input type="hidden" value={copyText} onChange={handleCopyText} />
                  </li>
                </ul>
              </Col>}
              <Col xs={6} md={3}>
                <ul>
                  <li>
                    <p><strong>₹{policyPremium} <small>+GST</small></strong> Policy Premium</p>
                  </li>
                </ul>
              </Col>
              <Col xs={6} md={3}>
                <ul>
                  <li>
                    <p><strong className={`${style.policyDate}`}>{policyPeriod}</strong> Policy Period</p>
                  </li>
                </ul>
              </Col>
            </Row>
          </div>
          {statusType === 'pending' || statusType === 'expiring' ? (
            <div className={`${style.policyCardInfo}`}>
              {children}
            </div>
          ):(
            null
          )}
        </div>
      </div>
    </>
  )
}
