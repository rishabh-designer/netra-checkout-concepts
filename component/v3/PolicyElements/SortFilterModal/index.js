import React, { useState } from "react";

import { Offcanvas, Button, Row, Col } from "react-bootstrap";

import BackButton from "@/component/v3/FormElements/BackButton";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";

import style from "./style.module.css";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import ButtonItem from "../../Button";
import ArrowRightIcon from "@/component/v4/Icons/ArrowRightIcon";

export default function SortFilterModal(props) {
  const {
    handleClose,
    show,
    sortOptions,
    companiesOptions,
    sortValue,
    companiesValue,
    onApplyChanges,
  } = props;

  const [placement, setPlacement] = useState("end");
  // Detect screen size
  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setPlacement("bottom"); // Mobile
      } else {
        setPlacement("end"); // Desktop
      }
    };

    handleResize(); // Run on mount
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Local state for modal values
  const [localSortValue, setLocalSortValue] = useState(sortValue);
  const [localCompaniesValue, setLocalCompaniesValue] =
    useState(companiesValue);

  // Handle filter changes within modal
  const handleLocalFilter = (value, type) => {
    switch (type) {
      case "sort":
        setLocalSortValue(value);
        break;
      case "companies":
        setLocalCompaniesValue(value);
        break;
      default:
        break;
    }
  };

  // Apply changes and close modal
  const handleApplyChanges = () => {
    onApplyChanges({
      sortValue: localSortValue,
      companiesValue: localCompaniesValue,
    });
    handleClose();
  };

  // Reset all filters to initial values
  const handleResetAll = () => {
    setLocalSortValue();
    setLocalCompaniesValue();
  };

  // Reset values when modal opens
  React.useEffect(() => {
    if (show) {
      setLocalSortValue(sortValue);
      setLocalCompaniesValue(companiesValue);
    }
  }, [show, sortValue, companiesValue]);

  return (
    <Offcanvas
      show={show}
      onHide={handleClose}
      placement={placement}
      className={style.offcanvasOuterDiv}
    >
      <Offcanvas.Header className={`${style.offcanvasHeaderDiv}`}>
        <div className={`${style.offcanvasHeader}`}>
          <BackButton
            icon={<ArrowLeft />}
            closeButton={true}
            onClick={handleClose}
            customClass="position-static"
          />
          <h3 className="font28-eb text-secondary">Sort & Filter</h3>
        </div>
      </Offcanvas.Header>
      <Offcanvas.Body className={`${style.offcanvasBodyDiv}`}>
        <div className={`${style.offcanvasBody}`}>
          <div className={style.filterContainer}>
            <SelectDropdown
              name="sort"
              options={sortOptions}
              label="Sort"
              placeholder="Select sort option"
              onChange={(value) => handleLocalFilter(value, "sort")}
              value={localSortValue}
              customClass="filterDropMediumDiv sortLabel mb-4"
            />
            <SelectDropdown
              name="companies"
              options={companiesOptions}
              label="Select Insurance Companies"
              placeholder="Select company"
              onChange={(value) => handleLocalFilter(value, "companies")}
              search
              value={localCompaniesValue}
              customClass="filterDropLargeDiv filterLabel"
            />
          </div>
        </div>
      </Offcanvas.Body>
      <div className={`${style.offcanvasFormBtns}`}>
        <Row className="gx-3">
          <Col xs={6}>
            <ButtonItem
              id="l2-question-reset-btn"
              title="Reset All"
              variante="outline-secondary"
              size="medium"
              className="w-100"
              onClick={handleResetAll}
            />
          </Col>
          <Col xs={6}>
            <ButtonItem
              id="l2-question-filter-apply-btn"
              title="Apply Changes"
              variante="secondary"
              size="medium"
              className="w-100"
              onClick={handleApplyChanges}
            />
          </Col>
        </Row>
      </div>
    </Offcanvas>
  );
}