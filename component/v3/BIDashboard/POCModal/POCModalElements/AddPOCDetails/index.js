import React from "react";

import { Row, Col } from "react-bootstrap";

import ButtonItem from "@/component/v3/Button";
import AddPOCShiled from "@/component/v3/BIDashboard/POCModal/POCModalElements/AddPOCShiled";
import AddPOCDetailCol from "../AddPOCDetailCol";
import AddPOCBadge from "../AddPOCBadge";

import AdminIcon from "@/component/v3/Icons/AdminIcon";
import ShieldIcon from "@/component/v3/Icons/ShieldSmallIcon";

import style from "./style.module.css";

export default function AddPOCDetails(props) {
  const { name, email, phone, registeredOffice, addedOn, lastActive, error, buttonOnClick, errorMsg } = props;

  const truncateEmail = (email) => {
    if (email && email?.length > 20) {
      return email?.substring(0, 20) + '...';
    }
    return email;
  };

  return (
    <>
      <div className={`${style.addPOCDetailCol} ${error == true ? style.addPOCDetailErrorCol : ""}`}>
        <div className={style.addPOCDetailHdr}>
          <div>
            <AddPOCBadge
              error={error}
              icon={<ShieldIcon />}
              title={error == true ? "Member Already Exists" : "Member Added"}
            />
            <h3 className={`font24-b ${error == true ? "text-red" : "text-secondary"}`}><i><AdminIcon /></i> {error == true ? "Update this member’s role" : "All set!"}</h3>
            {error == true ?
              errorMsg || <><p className="font18-m text-gray-light">This member is already added with a different role. You can update their role instead.</p></>
              : <><p className="font16-m text-secondaryLight">Assign policies or update access anytime</p></>
            }
          </div>
          {!error == true && (
            <div className={`mb-4 ${style.addPOCDetailBadge} ${!error == true ? "" : style.addPOCDetailNoBadge}`}>
              <i>
                {!error == true && (
                  <AddPOCShiled />
                )}
              </i>
            </div>
          )}
        </div>
        <div className={style.addPOCDetailList}>
          <Row className="g-4">
            <Col md={6}>
              <div className={style.addPOCDetailItem}>
                <span className="font14-m">Name:</span>
                <p className="font16-m text-secondary">{name}</p>
              </div>
              <div className={style.addPOCDetailItem}>
                <span className="font14-m">Email:</span>
                <p className="font16-m text-secondary" title={email}>{truncateEmail(email)}</p>
              </div>
              <div className={style.addPOCDetailItem}>
                <span className="font14-m">Phone:</span>
                <p className="font16-m text-secondary">{phone}</p>
              </div>
            </Col>
            <Col md={6}>
              <div className={style.addPOCDetailItem}>
                <span className="font14-m">Business:</span>
                <p className="font16-m text-secondary">{registeredOffice}</p>
              </div>
              <div className={style.addPOCDetailItem}>
                <span className="font14-m">Added On:</span>
                <p className="font16-m text-secondary">{addedOn}</p>
              </div>
              <div className={style.addPOCDetailItem}>
                <span className="font14-m">Last Active:</span>
                <p className="font16-m text-secondary">{lastActive}</p>
              </div>
            </Col>
          </Row>
        </div>
        {!error == true ? (
          <div className={style.addPOCDetailBtn}>
            <ButtonItem
              title="Add Another Member"
              size="small"
              variante="ghost"
              onClick={buttonOnClick}
            />
          </div>
        ) : (
          <AddPOCDetailCol
            error={error}
            onClick={buttonOnClick}
          />
        )}
      </div>
    </>
  );
}
