import React, { useState } from "react";
import Image from "next/image";

import { Form, Row, Col } from "react-bootstrap";

import RadioIconCard from "@/component/FormElements/FormRadio/RadioIconCard";

import form from "@/assets/css/form.module.css";
import radioStyle from "@/assets/css/radioCheckbox.module.css";

export default function FormRadio(props) {
  const {
    label = "",
    customClass = "",
    options = [],
    answer,
    handleChange,
  } = props;

  return (
    <>
      <Form.Group className="mb-4">
        <Form.Label htmlFor="coverDetails" className={`${form.formLabel}`}>
          <span>{label}</span>
        </Form.Label>
        <div className={`${radioStyle.radioIconRow} ${customClass}`}>
          <Row className="g-3">
            {options.map((data) => (
              <Col xs={data.icon ? 12 : 6} key={data.id}>
                <RadioIconCard
                  icon={data.icon}
                  label={data.value || data.name}
                  name={data.name}
                  id={data.id}
                  value={data.id}
                  checked={answer.name?.some((item) => item.id === data.id)}
                  onChange={() => handleChange(data)}
                  required="true"
                  activeClass={
                    answer.name?.some((item) => item.id === data.id)
                      ? radioStyle.active
                      : null
                  }
                />
              </Col>
            ))}
          </Row>
        </div>
      </Form.Group>
    </>
  );
}
