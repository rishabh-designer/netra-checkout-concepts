import { useContext, useEffect, useState } from "react";
import Image from "next/image";
import StateContext from "@/StateContext";
import { getOccupancyCholaAPI, getOccupationCholaAPI } from "@/services/cholaAPI";
import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;
import "react-select-search/style.css";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import { Container, Row, Col, Form, FloatingLabel, Button, ProgressBar, OverlayTrigger, Tooltip, Tabs, Tab } from "react-bootstrap";

import ButtonItem from "@/component/v3/Button";

import SubscribeArrow from "../Icons/SubscribeArrow";
import SettingIcon from "../Icons/Setting";
import PlusIcon from "../Icons/Plus";

import form from "@/assets/css/form.module.css";
import tabStyle from "@/assets/css/tabs.module.css";

const WorkmenDetails = ({
  question,
  handleChangeAnswer,
  questionAnswer = { name: [] },
}) => {
  const [employeeDetails, setEmployeeDetails] = useState(
    questionAnswer.name.length
      ? questionAnswer.name
      : [
        {
          id: 1,
          natureOfWork: "",
          occupancy: "",
          skilled: { numberOfWorkers: "", monthlySalary: "" },
          semiSkilled: { numberOfWorkers: "", monthlySalary: "" },
          unskilled: { numberOfWorkers: "", monthlySalary: "" },
          isEditing: true,
        },
      ]
  );
  const [errors, setErrors] = useState({});
  const [editMode, setEditMode] = useState(false);

  const [occupancyList, setOccupanctList] = useState([]);
  const [occupationList, setOccupationList] = useState([]);

  useEffect(() => {
    async function getOccupancy() {
      let occupancyRes = await getOccupancyCholaAPI();
      if (occupancyRes.data) {
        let occupancyListArray = occupancyRes.data.map((occ) => {
          let obj = {};
          obj.name = occ.occupancy;
          obj.value = occ.occupancy;
          return obj;
        });
        setOccupanctList(occupancyListArray);
      }
    }
    async function getOccupation() {
      let occupationRes = await getOccupationCholaAPI();
      if (occupationRes.data) {
        let occupationListArray = occupationRes.data.map((occ) => {
          let obj = {};
          obj.name = occ.occupation;
          obj.value = occ.occupation;
          return obj;
        });
        setOccupationList(occupationListArray);
      }
    }
    getOccupancy();
    getOccupation();
  }, []);

  function hasEmptyValues(obj) {
    for (const key in obj) {
      if (typeof obj[key] === "string" && obj[key].trim() === "") {
        return true;
      }
    }
    return false;
  }

  function sumNumberOfWorkers(employee) {
    let total = 0;

    for (const category of ["skilled", "semiSkilled", "unskilled"]) {
      const categoryData = employee[category];
      const numberOfWorkers = categoryData.numberOfWorkers;

      if (
        typeof numberOfWorkers === "string" &&
        numberOfWorkers.trim() !== ""
      ) {
        total += parseInt(numberOfWorkers, 10);
      }
    }

    return total;
  }

  function checkNumberOfWorkersAndSalary(employee) {
    for (const category of ["skilled", "semiSkilled", "unskilled"]) {
      const categoryData = employee[category];
      const numberOfWorkers = categoryData.numberOfWorkers;
      const monthlySalary = categoryData.monthlySalary;

      if (numberOfWorkers.trim() !== "" && monthlySalary.trim() === "") {
        return false;
      }
    }
    return true;
  }

  const handleAddMore = () => {
    const newId = employeeDetails.length + 1;
    let _errors = {};
    let isError = false;

    const updatedDetails = employeeDetails.map((employee) => ({
      ...employee,
      isEditing: false,
    }));
    const lastObject = updatedDetails[updatedDetails.length - 1];
    const hasEmpty = hasEmptyValues(lastObject);
    const totalWorkers = sumNumberOfWorkers(lastObject);
    const checkNoOfWorkers = checkNumberOfWorkersAndSalary(lastObject);
    if (hasEmpty) {
      _errors.occupancy = "Occupancy is required";
      isError = true;
    } else if (totalWorkers <= 0) {
      _errors.noOfWorkers = "No of workers should be more than 0";
    } else if (!checkNoOfWorkers) {
      _errors.salary = "Salary should be more than 0 for selected skill...";
    }
    setErrors(_errors);

    if (Object.keys(_errors).length > 0) {
      return;
    } else {
      const newEmployee = {
        id: newId,
        natureOfWork: "",
        occupancy: "",
        skilled: { numberOfWorkers: "", monthlySalary: "" },
        semiSkilled: { numberOfWorkers: "", monthlySalary: "" },
        unskilled: { numberOfWorkers: "", monthlySalary: "" },
        isEditing: true,
      };

      setEmployeeDetails([...updatedDetails, newEmployee]);
      handleChangeAnswer(null, question.id, {
        value: null,
        name: [...updatedDetails, newEmployee],
      });
      setEditMode(false);
    }
  };

  const employeeEditing = (employeeId, employee) => {
    const updatedDetails = [...employeeDetails].map((item) => {
      if (item.id === employeeId) return { ...item, isEditing: true };
      else return { ...item, isEditing: false };
    });
    setEditMode(true);
    setEmployeeDetails(updatedDetails);
    handleChangeAnswer(null, question.id, {
      value: null,
      name: updatedDetails,
    });
  };

  const cancelEmployeeDetails = (employeeId) => {
    const updatedDetails = [...employeeDetails].map((item) => {
      return { ...item, isEditing: false };
    });

    updatedDetails[updatedDetails.length - 1].isEditing = true;
    setEditMode(false);
    setEmployeeDetails(updatedDetails);
    handleChangeAnswer(null, question.id, {
      value: null,
      name: updatedDetails,
    });
  };

  const handleChangeValue = (employeeId, value, key) => {
    const updatedDetails = [...employeeDetails];
    const employeeIndex = updatedDetails.findIndex((e) => e.id === employeeId);
    if (employeeIndex !== -1) {
      updatedDetails[employeeIndex][key] = value;
    }
    setEmployeeDetails(updatedDetails);
    handleChangeAnswer(null, question.id, {
      value: null,
      name: updatedDetails,
    });
  };

  const handleChangeValueTab = (employeeId, tabName, value, key) => {
    const updatedDetails = [...employeeDetails];
    const employeeIndex = updatedDetails.findIndex((e) => e.id === employeeId);
    if (employeeIndex !== -1) {
      updatedDetails[employeeIndex][tabName][key] = value;
    }
    setEmployeeDetails(updatedDetails);
  };

  return (
    <Form id="workmenDetailsForm">
      <div className={`${editMode ? form.editingModeForm : ""}`}>
        {employeeDetails.map((employee) => (
          <div
            key={employee.id}
            className={`formBlock ${form.formBlock} ${employee.isEditing ? form.active : ""
              }`}
          >
            {!employee.isEditing ? (
              <>
                <div className={`${form.formEditField} mb-4`}>
                  <span>Employee Details {employee.id}</span>
                  <Button
                    variant="link"
                    className={`${form.formEditFieldBtn} ${employee.isEditing ? form.active : ""
                      }`}
                    onClick={() => employeeEditing(employee.id)}
                  >
                    <SettingIcon />
                  </Button>
                </div>
              </>
            ) : null}

            {employee.isEditing && (
              <>
                <div className={`${form.frmBack}`}>
                  <Row className="align-items-center gap-4 gap-lg-2">
                    <Col>
                      <span
                        className={`${form.frmBackLink}`}
                        onClick={() => cancelEmployeeDetails(employee.id)}
                      >
                        <Image src={`https://${NEXT_IMAGE_BASE_URL}/icons/arrowBack.svg`} width={27} height={16} alt="Back Arrow" /> Employee
                        Details {employee.id}
                      </span>
                    </Col>
                  </Row>
                </div>
                <Form.Group
                  className={`selectDropDiv searchDropDiv tooltipDiv mb-4 ${employee.occupancy ? "selectedDropDiv" : ""
                    }`}
                >
                  <SelectSearch
                    options={occupancyList}
                    name={`occupancy_${employee.id}`}
                    placeholder="Search by keyword"
                    onChange={(value) =>
                      handleChangeValue(employee.id, value, "occupancy")
                    }
                    search
                    value={employee.occupancy}
                    required
                    disabled={!employee.isEditing}
                  />
                  <label>Occupancy</label>
                  <OverlayTrigger
                    placement="top"
                    overlay={
                      <Tooltip>
                        Current market value of your office at which the
                        property can be sold.
                      </Tooltip>
                    }
                  >
                    {({ ref, ...triggerHandler }) => (
                      <i className="tooltipIcon" {...triggerHandler}>
                        <Image
                          ref={ref}
                          src={`https://${NEXT_IMAGE_BASE_URL}/icons/tooltipIcon.svg`}
                          width="24"
                          height="24"
                          alt="Remark Icon"
                        />
                      </i>
                    )}
                  </OverlayTrigger>
                </Form.Group>
                <Form.Group
                  className={`selectDropDiv searchDropDiv tooltipDiv mb-4 ${employee.natureOfWork ? "selectedDropDiv" : ""
                    }`}
                >
                  <SelectSearch
                    options={occupationList}
                    name={`natureWork_${employee.id}`}
                    placeholder="Search by keyword"
                    onChange={(value) =>
                      handleChangeValue(employee.id, value, "natureOfWork")
                    }
                    search
                    value={employee.natureOfWork}
                    required
                    disabled={!employee.isEditing}
                  />
                  <label>Nature of work</label>
                  {errors?.occupancy && (
                    <span className="small text-danger">
                      * {errors?.occupancy}
                    </span>
                  )}
                  <OverlayTrigger
                    placement="top"
                    overlay={
                      <Tooltip>
                        Maximum amount the insurance company will pay you in
                        case of loss due to defined liability.
                      </Tooltip>
                    }
                  >
                    {({ ref, ...triggerHandler }) => (
                      <i className="tooltipIcon" {...triggerHandler}>
                        <Image
                          ref={ref}
                          src={`https://${NEXT_IMAGE_BASE_URL}/icons/tooltipIcon.svg`}
                          width="24"
                          height="24"
                          alt="Remark Icon"
                        />
                      </i>
                    )}
                  </OverlayTrigger>
                </Form.Group>
                <div className={`${form.formCheckLabel}`}>
                  Skill level of workers
                </div>
                <div className={`tabCmnOuter ${tabStyle.tabCmnOuter}`}>
                  <Tabs
                    id={`skill-level-${employee.id}`}
                    className={`mb-4 ${tabStyle.tabCmnNav}`}
                  >
                    <Tab
                      eventKey={`${employee.id}_skilled`}
                      title="Skilled"
                      className={tabStyle.tabCmnCol}
                    >
                      <Form.Group className="floatFormGroup tooltipDiv mb-4">
                        <FloatingLabel
                          controlId={`${employee.id}_skilledNumberWorkers`}
                          label="Number of skilled workers"
                        >
                          <Form.Control
                            className={`${form.formInput}`}
                            type="text"
                            placeholder="Enter number of workers"
                            required
                            value={employee.skilled.numberOfWorkers}
                            onChange={(e) =>
                              handleChangeValueTab(
                                employee.id,
                                "skilled",
                                e.target.value,
                                "numberOfWorkers"
                              )
                            }
                            disabled={!employee.isEditing}
                          />
                          {errors?.noOfWorkers && (
                            <span className="small text-danger">
                              * {errors?.noOfWorkers}
                            </span>
                          )}
                          <OverlayTrigger
                            placement="top"
                            overlay={
                              <Tooltip>
                                Current market value of your office at which the
                                property can be sold.
                              </Tooltip>
                            }
                          >
                            {({ ref, ...triggerHandler }) => (
                              <i className="tooltipIcon" {...triggerHandler}>
                                <Image
                                  ref={ref}
                                  src={`https://${NEXT_IMAGE_BASE_URL}/icons/tooltipIcon.svg`}
                                  width="24"
                                  height="24"
                                  alt="Remark Icon"
                                />
                              </i>
                            )}
                          </OverlayTrigger>
                        </FloatingLabel>
                      </Form.Group>
                      <Form.Group className="floatFormGroup tooltipDiv mb-4">
                        <FloatingLabel
                          controlId={`${employee.id}_skilledMonthlySalary`}
                          label="Avg monthly salary per skilled worker"
                        >
                          <Form.Control
                            className={`${form.formInput}`}
                            type="text"
                            placeholder="Enter monthly salary per worker"
                            required
                            value={
                              employee.skilled.numberOfWorkers.length > 0
                                ? employee.skilled.monthlySalary
                                : ""
                            }
                            onChange={(e) =>
                              handleChangeValueTab(
                                employee.id,
                                "skilled",
                                e.target.value,
                                "monthlySalary"
                              )
                            }
                            disabled={
                              employee.skilled.numberOfWorkers.length > 0
                                ? false
                                : true
                            }
                          />
                          {errors?.salary && (
                            <span className="small text-danger">
                              * {errors?.salary}
                            </span>
                          )}
                          <OverlayTrigger
                            placement="top"
                            overlay={
                              <Tooltip>
                                Current market value of your office at which the
                                property can be sold.
                              </Tooltip>
                            }
                          >
                            {({ ref, ...triggerHandler }) => (
                              <i className="tooltipIcon" {...triggerHandler}>
                                <Image
                                  ref={ref}
                                  src={`https://${NEXT_IMAGE_BASE_URL}/icons/tooltipIcon.svg`}
                                  width="24"
                                  height="24"
                                  alt="Remark Icon"
                                />
                              </i>
                            )}
                          </OverlayTrigger>
                        </FloatingLabel>
                      </Form.Group>
                    </Tab>
                    <Tab
                      eventKey={`${employee.id}_semiSkilled`}
                      title="Semi-skilled"
                      className={tabStyle.tabCmnCol}
                    >
                      <Form.Group className="floatFormGroup tooltipDiv mb-4">
                        <FloatingLabel
                          controlId={`${employee.id}_semiSkilledNumberWorkers`}
                          label="Number of workers"
                        >
                          <Form.Control
                            className={`${form.formInput}`}
                            type="text"
                            placeholder="Enter number of workers"
                            required
                            value={employee.semiSkilled.numberOfWorkers}
                            onChange={(e) =>
                              handleChangeValueTab(
                                employee.id,
                                "semiSkilled",
                                e.target.value,
                                "numberOfWorkers"
                              )
                            }
                            disabled={!employee.isEditing}
                          />
                          {errors?.noOfWorkers && (
                            <span className="small text-danger">
                              * {errors?.noOfWorkers}
                            </span>
                          )}
                          <OverlayTrigger
                            placement="top"
                            overlay={
                              <Tooltip>
                                Current market value of your office at which the
                                property can be sold.
                              </Tooltip>
                            }
                          >
                            {({ ref, ...triggerHandler }) => (
                              <i className="tooltipIcon" {...triggerHandler}>
                                <Image
                                  ref={ref}
                                  src={`https://${NEXT_IMAGE_BASE_URL}/icons/tooltipIcon.svg`}
                                  width="24"
                                  height="24"
                                  alt="Remark Icon"
                                />
                              </i>
                            )}
                          </OverlayTrigger>
                        </FloatingLabel>
                      </Form.Group>
                      <Form.Group className="floatFormGroup tooltipDiv mb-4">
                        <FloatingLabel
                          controlId={`${employee.id}_semiSkilledMonthlySalary`}
                          label="Monthly salary per worker"
                        >
                          <Form.Control
                            className={`${form.formInput}`}
                            type="text"
                            placeholder="Enter monthly salary per worker"
                            required
                            value={
                              employee.semiSkilled.numberOfWorkers.length > 0
                                ? employee.semiSkilled.monthlySalary
                                : ""
                            }
                            onChange={(e) =>
                              handleChangeValueTab(
                                employee.id,
                                "semiSkilled",
                                e.target.value,
                                "monthlySalary"
                              )
                            }
                            disabled={
                              employee.semiSkilled.numberOfWorkers.length > 0
                                ? false
                                : true
                            }
                          />
                          {errors?.salary && (
                            <span className="small text-danger">
                              * {errors?.salary}
                            </span>
                          )}
                          <OverlayTrigger
                            placement="top"
                            overlay={
                              <Tooltip>
                                Current market value of your office at which the
                                property can be sold.
                              </Tooltip>
                            }
                          >
                            {({ ref, ...triggerHandler }) => (
                              <i className="tooltipIcon" {...triggerHandler}>
                                <Image
                                  ref={ref}
                                  src={`https://${NEXT_IMAGE_BASE_URL}/icons/tooltipIcon.svg`}
                                  width="24"
                                  height="24"
                                  alt="Remark Icon"
                                />
                              </i>
                            )}
                          </OverlayTrigger>
                        </FloatingLabel>
                      </Form.Group>
                    </Tab>
                    <Tab
                      eventKey={`${employee.id}_unskilled`}
                      title="Unskilled"
                      className={tabStyle.tabCmnCol}
                    >
                      <Form.Group className="floatFormGroup tooltipDiv mb-4">
                        <FloatingLabel
                          controlId={`${employee.id}_unskilledNumberWorkers`}
                          label="Number of workers"
                        >
                          <Form.Control
                            className={`${form.formInput}`}
                            type="text"
                            placeholder="Enter number of workers"
                            required
                            value={employee.unskilled.numberOfWorkers}
                            onChange={(e) =>
                              handleChangeValueTab(
                                employee.id,
                                "unskilled",
                                e.target.value,
                                "numberOfWorkers"
                              )
                            }
                            disabled={!employee.isEditing}
                          />
                          {errors?.noOfWorkers && (
                            <span className="small text-danger">
                              * {errors?.noOfWorkers}
                            </span>
                          )}
                          <OverlayTrigger
                            placement="top"
                            overlay={
                              <Tooltip>
                                Current market value of your office at which the
                                property can be sold.
                              </Tooltip>
                            }
                          >
                            {({ ref, ...triggerHandler }) => (
                              <i className="tooltipIcon" {...triggerHandler}>
                                <Image
                                  ref={ref}
                                  src={`https://${NEXT_IMAGE_BASE_URL}/icons/tooltipIcon.svg`}
                                  width="24"
                                  height="24"
                                  alt="Remark Icon"
                                />
                              </i>
                            )}
                          </OverlayTrigger>
                        </FloatingLabel>
                      </Form.Group>
                      <Form.Group className="floatFormGroup tooltipDiv mb-4">
                        <FloatingLabel
                          controlId={`${employee.id}_unskilledMonthlySalary`}
                          label="Monthly salary per worker"
                        >
                          <Form.Control
                            className={`${form.formInput}`}
                            type="text"
                            placeholder="Enter monthly salary per worker"
                            required
                            value={
                              employee.unskilled.numberOfWorkers.length > 0
                                ? employee.unskilled.monthlySalary
                                : ""
                            }
                            onChange={(e) =>
                              handleChangeValueTab(
                                employee.id,
                                "unskilled",
                                e.target.value,
                                "monthlySalary"
                              )
                            }
                            disabled={
                              employee.unskilled.numberOfWorkers.length > 0
                                ? false
                                : true
                            }
                          />
                          {errors?.salary && (
                            <span className="small text-danger">
                              * {errors?.salary}
                            </span>
                          )}
                          <OverlayTrigger
                            placement="top"
                            overlay={
                              <Tooltip>
                                Current market value of your office at which the
                                property can be sold.
                              </Tooltip>
                            }
                          >
                            {({ ref, ...triggerHandler }) => (
                              <i className="tooltipIcon" {...triggerHandler}>
                                <Image
                                  ref={ref}
                                  src={`https://${NEXT_IMAGE_BASE_URL}/icons/tooltipIcon.svg`}
                                  width="24"
                                  height="24"
                                  alt="Remark Icon"
                                />
                              </i>
                            )}
                          </OverlayTrigger>
                        </FloatingLabel>
                      </Form.Group>
                    </Tab>
                  </Tabs>
                </div>
                {editMode && (
                  <div
                    className={`${form.fromConfirmButtonDiv} ${form.fromButtonDiv} mb-4`}
                  >
                    <ButtonItem
                      title="Confirm Changes"
                      variante="ghost"
                      size="medium"
                      className="w-100"
                      onClick={() => cancelEmployeeDetails(employee.id)}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        ))}

        <div className={`${form.fromButtonDiv} d-sm-flex gap-3 mb-4`}>
          <ButtonItem
            title="Add More"
            variante="ghost"
            size="medium"
            rightIcon={<PlusIcon />}
            className="w-100"
            onClick={handleAddMore}
          />
          {/* <Button
            variant="primary"
            className={`btnCommon yellowBtn justify-content-center w-100 mt-4 mt-sm-0 ${form.formBtn}`}
            type="button"
            onClick={handleContinue}
          >
            <span className="me-2">Continue</span>
            <SubscribeArrow iconColor="primary stroke" width="21" height="16" />
          </Button> */}
        </div>
      </div>
    </Form>
  );
};

export default WorkmenDetails;
