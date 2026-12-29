import React, { useState } from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import { Form, OverlayTrigger, Tooltip, Row, Col } from "react-bootstrap";

import RadioIconCard from "@/component/GHI/FormElements/FormRadio/RadioIconCard";

import form from "@/assets/css/form.module.css";
import radioIconStyle from "@/assets/css/radioIconCheckbox.module.css";

export default function FormRadio(props) {
  const { label, tooltip, customClass, children, value, onClick } = props;

  return (
    <>
      <Form.Group className="mb-4">
        <Form.Label htmlFor="coverDetails" className={`${form.formLabel}`}>
          <span>{label}</span>
          {tooltip ? (
            <OverlayTrigger
              placement="top"
              overlay={<Tooltip>{tooltip}</Tooltip>}
            >
              {({ ref, ...triggerHandler }) => (
                <i className="tooltipIcon" {...triggerHandler}>
                  <Image
                    ref={ref}
                    src={`https://${NEXT_IMAGE_BASE_URL}/ghi/icons/tooltipIcon.svg`}
                    width="20"
                    height="20"
                    alt="Remark Icon"
                  />
                </i>
              )}
            </OverlayTrigger>
          ) : null}
        </Form.Label>
        <div className={`${radioIconStyle.radioIconRow} ${customClass}`}>
          <Row className="g-4">
            {props.option.map((data) => (
              <Col xs={data.icon ? 12 : 6} key={data.id}>
                <RadioIconCard
                  icon={data.icon}
                  label={data.value || data.name}
                  name={data.value}
                  id={data.id}
                  value={data.id}
                  checked={value === data.id}
                  onChange={() => onClick(data)}
                  required="true"
                  activeClass={value === data.id ? radioIconStyle.active : null}
                />
              </Col>
            ))}
          </Row>
        </div>
      </Form.Group>
    </>
  );
}
