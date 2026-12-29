import React from "react";

import { Row, Col } from "react-bootstrap";

import AddPOCBadge from "../AddPOCBadge";

import AdminIcon from "@/component/v3/Icons/AdminIcon";

import style from "./style.module.css";

export default function RemovePOCDetails(props) {
  const {
    name,
    email,
    phone,
    registeredOffice,
    addedOn,
    lastActive,
    is_active,
    role,
  } = props;
  return (
    <>
      <div className={style.removePOCDetailCol}>
        {/* <AddPOCBadge
          icon={<AdminIcon />}
          title={is_active ? "Deactivate a POC" : "Active POC"}
          error={is_active}
        /> */}
        <h3 className={`font28-b ${is_active ? "text-red" : ""}`}>{is_active ? "Deactivate Member" : "Activate Member"}</h3>
        <p>
          {is_active
            ? "Review the details before deactivating this member"
            : "Review the details before setting this member as active"}
        </p>
        <div className={style.removePOCDetailList}>
          <Row className="g-4">
            <Col md={6}>
              <div className={style.removePOCDetailItem}>
                <span className="font14-m">Name:</span>
                <p className="font16-m text-secondary">{name}</p>
              </div>
              <div className={style.removePOCDetailItem}>
                <span className="font14-m">Email Address:</span>
                <p className="font16-m text-secondary">{email}</p>
              </div>
              {role ? (
                <div className={style.removePOCDetailItem}>
                  <span className="font14-m">Role:</span>
                  <p className="font16-m text-secondary">{role}</p>
                </div>
              ) : null}
              <div className={style.removePOCDetailItem}>
                <span className="font14-m">Added on:</span>
                <p className="font16-m text-secondary">{addedOn}</p>
              </div>
            </Col>
            <Col md={6}>
              <div className={style.removePOCDetailItem}>
                <span className="font14-m">Phone Number:</span>
                <p className="font16-m text-secondary">{phone}</p>
              </div>
              {registeredOffice ? (
                <div className={style.removePOCDetailItem}>
                  <span className="font14-m">Registered Office:</span>
                  <p className="font16-m text-secondary">
                    {registeredOffice}
                  </p>
                </div>
              ) : null}
              <div className={style.removePOCDetailItem}>
                <span className="font14-m">Last Active:</span>
                <p className="font16-m text-secondary">{lastActive}</p>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    </>
  );
}
