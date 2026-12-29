import React from 'react';
import Link from "next/link";

import Accordion from 'react-bootstrap/Accordion';

import ButtonItem from "@/component/v3/Button";

import CheckFillIcon from '@/component/v3/Icons/CheckFillIcon';
import CheckUnfillIcon from '@/component/v3/Icons/CheckUnfillIcon';

import style from './style.module.css';

const ClaimProcessCard = (props) => {
  const { id, title, time, timeVariant, description, mailTo, listTitle, listItems, buttonTitle, buttonIcon, onClick, note, alert, children } = props;

  return (
    <div id={id} className={style.claimPrcsCol}>
      <Accordion defaultActiveKey="0" flush className={style.claimAccrdn}>
        <Accordion.Item eventKey="0" className={style.claimAccrdnItem}>
          <Accordion.Header className={style.claimAccrdnHdr}>{title}</Accordion.Header>
          <Accordion.Body className={style.claimAccrdnBdy}>
            {(time || description) && (
              <div className={style.claimAccrdnInfo}>
                {time && <span className={timeVariant === "grey" ? style.grey : null}><i></i>{time}</span>}
                {description && <p>{description}</p>}
              </div>
            )}
            {listItems &&
              <div className={style.claimAccrdnList}>
                <>
                  {mailTo && (
                    <div className={` ${style.listTitle} ${style.claimAccrdnTo}`}>
                      <span>To:</span>
                      <div className={style.claimAccrdnToList}>
                        <Link href="mailto:claims@bimakavach.com">claims@bimakavach.com</Link>
                        <Link href="mailto:info@bimakavach.com">info@bimakavach.com</Link>
                        <Link href="mailto:yash@bimakavach.com">yash@bimakavach.com</Link>
                      </div>
                    </div>
                  )}
                  {listTitle && <div className={style.listTitle}><h3>{listTitle}</h3></div>}
                  {listItems && (
                    <ul>
                      {listItems.map((item, index) => (
                        <li key={index}>
                          <i><CheckFillIcon /></i> {item.title}
                          {item.subItems && (
                            <ul>
                              {item.subItems.map((subItem, subIndex) => (
                                <li key={subIndex}><i><CheckUnfillIcon /></i> {subItem}</li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              </div>
            }
            {buttonTitle &&
              <div className={style.claimAccrdnBtn}>
                <ButtonItem
                  title={buttonTitle}
                  size="medium"
                  {...(buttonIcon && { rightIcon: buttonIcon })}
                  onClick={onClick}
                  className="me-md-4"
                />
              </div>
            }
            {note && <div className={style.claimAccrdnNote}><p>{note}</p></div>}
            {alert && <div className={style.claimAccrdnAlert}><p>{alert}</p></div>}
            {children}
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </div>
  );
};

export default ClaimProcessCard;