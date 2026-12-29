import { useState } from "react";
import {
  Container,
  Row,
  Col,
  Form,
  FloatingLabel,
  Button,
  ProgressBar,
  OverlayTrigger,
  Tooltip,
} from "react-bootstrap";

import SubsidiaryCard from "../FormElements/SubItemCard";
import SubsidiaryItem from "../FormElements/SubItem";
import SubsidiaryQnty from "../FormElements/SubItemQnty";

import MinusIcon from "@/component/v4/Icons/MinusButtonIcon";
import PlusIcon from "@/component/v4/Icons/PlusButtonIcon";

import subitem from "@/assets/css/subitem-select.module.css";

const BusinessLocationNameQuestion = ({
  question,
  value = { name: {} },
  handleChange,
  error,
}) => {
  const handleChangeLocations = (id, data) => {
    if (value?.name && value?.name[id]) {
      delete value?.name[id];
      handleChange(1, question.id, { name: { ...value?.name }, id: null });
    } else {
      handleChange(1, question.id, {
        name: { ...value?.name, [id]: data },
        id: null,
      });
    }
  };

  const decrementLocationsCount = (id, name) => {
    let newValue = { ...value?.name };
    if (newValue[id]) {
      if (newValue[id].count > 1) {
        newValue[id].count--;
        handleChange(1, question.id, { name: { ...newValue }, id: null });
      } else {
        delete value?.name[id];
        handleChange(1, question.id, { name: { ...value?.name }, id: null });
      }
    }
  };

  const incrementLocationsCount = (id, data) => {
    let newValue = { ...value?.name };
    if (newValue[id]) {
      if (newValue[id].count < 26) newValue[id].count++;
      handleChange(1, question.id, { name: { ...newValue }, id: null });
    } else {
      handleChange(1, question.id, {
        name: { ...value?.name, [id]: data },
        id: null,
      });
    }
  };

  return (
    <div className="mb-4">
      <div id={`question-label-${question.questionLabel
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-_]/g, "")}`} className={`font14-m text-gray-light ${subitem.subGroupTtl}`}>{question.questionLabel}</div>
      {question.options && question.options.map((block, index) => {
        const baseId = `${question.id}-${block.id}`;
        return (
          <SubsidiaryCard key={index}>
            <SubsidiaryItem
              label={block.value}
              customClass={`${subitem.tooltipDivNo} ${value?.name?.[block.id] ? subitem.active : ""
                }`}
            >
              <Form.Check
                inline
                className={`${subitem.formSubCheck}`}
                id={`${baseId}-checkbox`}
              >
                <Form.Check.Input
                  type="checkbox"
                  name={block.value}
                  onChange={() =>
                    handleChangeLocations(block.id, {
                      id: block.id,
                      noQuote: block.noQuote,
                      name: block.value,
                      count: 1,
                    })
                  }
                  required
                />
                <Form.Check.Label className={`font18-m ${value?.name?.[block.id] ? "text-secondary" : "text-gray-light"}`}>{block.value}</Form.Check.Label>
              </Form.Check>
            </SubsidiaryItem>

            <SubsidiaryQnty
              customClass={`${value?.name?.[block.id] ? subitem.active : ""}`}
            >
              <Button
                className={subitem.qtyDcrsBtn}
                type="button"
                id={`${baseId}-decrement`}
                onClick={() =>
                  decrementLocationsCount(block.id, {
                    id: block.id,
                    noQuote: block.noQuote,
                    name: block.value,
                    count: 0,
                  })
                }
              >
                <MinusIcon />
              </Button>
              <Form.Control
                className={`font18-b ${subitem.qtyInput}`}
                type="number"
                id={`${baseId}-input`}
                inputMode="numeric"
                min={0}
                max={150}
                value={value?.name?.[block.id]?.count || 0}
                readOnly
                required
              />
              <Button
                className={subitem.qtyIncrsBtn}
                type="button"
                id={`${baseId}-increment`}
                onClick={() =>
                  incrementLocationsCount(block.id, {
                    id: block.id,
                    noQuote: block.noQuote,
                    name: block.value,
                    count: 1,
                  })
                }
              >
                <PlusIcon />
              </Button>
            </SubsidiaryQnty>
          </SubsidiaryCard>
        );
      })}
      {error}
    </div>
  );
};

export default BusinessLocationNameQuestion;
