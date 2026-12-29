import React, { useContext, useEffect, useState } from "react";
import { Form, Row, Col } from "react-bootstrap";
import "react-select-search/style.css";
import { toast } from "react-toastify";

import StepsContainer from "@/component/v3/PaymentElements/StepsCard/StepsContainer";
import FormTipsBadge from "@/component/v4/FormElements/FormTipsBadge";
import FloatInput from "@/component/v3/FormElements/FloatInput";

import StateContext from "@/StateContext";
import L1QuestionContext from "@/ContextAPI/L1Question";

// Import the PurchaseFlowContext
import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";
import SelectDropdown from "../v4/FormElements/SelectDropdown";

// Import for marine APIs
import {
  getPortCountriesAndCities,
  getMarineCoverageDetails,
} from "@/services/marineService";

import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { TextField } from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

const COMMODITY_PACKING_OPTIONS = [
  "Card Box/Carton",
  "Pallets",
  "Tankers",
  "Standard and Customary",
  "Bundles",
  "Tins",
  "Wooden Crates",
].map((item) => ({
  name: item,
  value: item,
}));

export default function MarineDetails({ isReview }) {
  const { currentClient: contextClient, selectedQuote } =
    useContext(StateContext);
  const { L1Answer, getL1AnswerAPI } = useContext(L1QuestionContext);
  // Use the PurchaseFlowContext
  const {
    mopProjectDetails,
    updateMopWorkerDetails,
    quote_uuid,
    isHideShipmentInfo,
    setIsHideShipmentInfo,
  } = usePurchaseFlow();

  // Use state from context
  const { data: marineProjectDetails, invalid, error } = mopProjectDetails;

  // State for port countries and cities
  const [portCountries, setPortCountries] = useState({
    fromPortCountries: [],
    toPortCountries: [],
  });

  const [portCities, setPortCities] = useState({
    fromPortCities: [],
    toPortCities: [],
  });

  useEffect(() => {
    getPortCountries(); // Fetch port countries on component mount
    getMarineCoverageDetailsData(); // Fetch marine coverage details on component mount
  }, []);

  // Fetch port countries for dropdowns
  const getPortCountries = async () => {
    try {
      const mx_Type_Of_Voyage = L1Answer.find(
        (item) => item.question.leadSchemaName === "mx_Type_Of_Voyage"
      );

      const voyage = JSON.parse(mx_Type_Of_Voyage.answerText).toLowerCase();
      if (voyage === "export" || voyage === "import") {
        setIsHideShipmentInfo(false);

        // Get  port countries
        const portRes = await getPortCountriesAndCities({
          voyage,
        });

        setPortCountries({
          fromPortCountries: portRes?.from_port_countries || [],
          toPortCountries: portRes?.to_port_countries || [],
        });
      } else {
        setIsHideShipmentInfo(true);
      }
    } catch (error) {
      console.error("Error fetching port countries:", error);
      toast.error("Failed to load port countries");
    }
  };

  // Fetch marine coverage details
  const getMarineCoverageDetailsData = async () => {
    try {
      const response = await getMarineCoverageDetails(quote_uuid);
      if (response) {
        // Map the response data to the format expected by the component
        const marineData = {
          toPortCityName: response.toPortCityName
            ? {
                name: response.toPortCityName,
                value: response.toPortCityName,
              }
            : undefined,
          commodityInvoiceDate: response.commodityInvoiceDate || "",
          fromPortCityName: response.fromPortCityName
            ? {
                name: response.fromPortCityName,
                value: response.fromPortCityName,
              }
            : undefined,
          voyageTo: response.voyageTo || "",
          commodityInvoiceNumber: response.commodityInvoiceNumber || "",
          cargoDocumentDate: response.cargoDocumentDate || "",
          commodityPacking: response.commodityPacking || "",
          cargoDocumentNumber: response.cargoDocumentNumber || "",
          toPortCountryName: response.toPortCountryName
            ? {
                name: response.toPortCountryName,
                value: response.toPortCountryName,
              }
            : "",
          departureDate: response.departureDate || "",
          voyageFrom: response.voyageFrom || "",
          fromPortCountryName: response.fromPortCountryName
            ? {
                name: response.fromPortCountryName,
                value: response.fromPortCountryName,
              }
            : "",
          basicCoverageDeductible: response.basicCoverageDeductible || "",
        };

        // If we have country names, fetch the corresponding cities
        if (response.toPortCountryName) {
          await getPortCitiesByCountry(response.toPortCountryName, "to");
        }
        if (response.fromPortCountryName) {
          await getPortCitiesByCountry(response.fromPortCountryName, "from");
        }

        // Update the context with the fetched data
        updateMopWorkerDetails(marineData);
      }
    } catch (error) {
      console.error("Error fetching marine coverage details:", error);
      // Don't show error toast here as it's normal for new quotes not to have data yet
    }
  };

  // Fetch port cities based on selected country
  const getPortCitiesByCountry = async (countryName, portType) => {
    try {
      const res = await getPortCountriesAndCities({
        country_name: countryName,
      });
      const cities = res?.city_names || [];

      if (portType === "from") {
        setPortCities((prev) => ({
          ...prev,
          fromPortCities: cities,
        }));
      } else if (portType === "to") {
        setPortCities((prev) => ({
          ...prev,
          toPortCities: cities,
        }));
      }
    } catch (error) {
      console.error(`Error fetching ${portType} port cities:`, error);
      toast.error(`Failed to load ${portType} port cities`);
    }
  };

  // Handle input changes for marine project details
  const handleMarineDetailChange = (field, value) => {
    // Special handling for country selection to fetch cities
    if (field === "fromPortCountryName") {
      updateMopWorkerDetails({ fromPortCountryName: value });
      // Fetch cities for the selected from port country
      if (value?.name) {
        getPortCitiesByCountry(value.name, "from");
      }
    } else if (field === "toPortCountryName") {
      updateMopWorkerDetails({ toPortCountryName: value });
      // Fetch cities for the selected to port country
      if (value?.name) {
        getPortCitiesByCountry(value.name, "to");
      }
    } else {
      updateMopWorkerDetails({ [field]: value });
    }
  };

  return (
    <>
      <StepsContainer title="Shipment Information" isReview={isReview}>
        <FormTipsBadge text="Please enter the correct details. These details will affect your policy premium." />
        <Form>
          <Row className="g-4">
            {!isHideShipmentInfo && (
              <>
                {/* To Port Country Name - Drop-down */}
                <Col md={6} lg={12} xl={6}>
                  <SelectDropdown
                    id={"toPortCountryName"}
                    label={"To Port Country Name"}
                    options={portCountries.toPortCountries.map((country) => ({
                      name: country,
                      value: country,
                    }))}
                    name="toPortCountryName"
                    placeholder={`Select To Port Country`}
                    onChange={(value, option) =>
                      handleMarineDetailChange("toPortCountryName", option)
                    }
                    search
                    value={marineProjectDetails.toPortCountryName?.value || ""}
                    renderValue={(valueProps) => (
                      <input
                        id="to-port-country-input"
                        className={`select-search-input ${
                          valueProps.className || ""
                        }`}
                        {...valueProps}
                      />
                    )}
                  />
                </Col>
                {/* To Port City Name - Drop-down */}
                <Col md={6} lg={12} xl={6}>
                  <SelectDropdown
                    id={"toPortCityName"}
                    label={"To Port City Name"}
                    options={portCities.toPortCities.map((city) => ({
                      name: city,
                      value: city,
                    }))}
                    name="toPortCityName"
                    placeholder={`Select To Port City`}
                    onChange={(value, option) =>
                      handleMarineDetailChange("toPortCityName", option)
                    }
                    search
                    value={marineProjectDetails.toPortCityName?.value || ""}
                    renderValue={(valueProps) => (
                      <input
                        id="to-port-city-input"
                        className={`select-search-input ${
                          valueProps.className || ""
                        }`}
                        {...valueProps}
                      />
                    )}
                    disabled={!marineProjectDetails.toPortCountryName?.value}
                  />
                </Col>
                {/* From Port Country Name - Drop-down */}
                <Col md={6} lg={12} xl={6}>
                  <SelectDropdown
                    id={"fromPortCountryName"}
                    label={"From Port Country Name"}
                    options={portCountries.fromPortCountries.map((country) => ({
                      name: country,
                      value: country,
                    }))}
                    name="fromPortCountryName"
                    placeholder={`Select From Port Country`}
                    onChange={(value, option) =>
                      handleMarineDetailChange("fromPortCountryName", option)
                    }
                    search
                    value={
                      marineProjectDetails.fromPortCountryName?.value || ""
                    }
                    renderValue={(valueProps) => (
                      <input
                        id="from-port-country-input"
                        className={`select-search-input ${
                          valueProps.className || ""
                        }`}
                        {...valueProps}
                      />
                    )}
                  />
                </Col>
                {/* From Port City Name - Drop-down */}
                <Col md={6} lg={12} xl={6}>
                  <SelectDropdown
                    id={"fromPortCityName"}
                    label={"From Port City Name"}
                    options={portCities.fromPortCities.map((city) => ({
                      name: city,
                      value: city,
                    }))}
                    name="fromPortCityName"
                    placeholder={`Select From Port City`}
                    onChange={(value, option) =>
                      handleMarineDetailChange("fromPortCityName", option)
                    }
                    search
                    value={marineProjectDetails.fromPortCityName?.value || ""}
                    renderValue={(valueProps) => (
                      <input
                        id="from-port-city-input"
                        className={`select-search-input ${
                          valueProps.className || ""
                        }`}
                        {...valueProps}
                      />
                    )}
                    disabled={!marineProjectDetails.fromPortCountryName?.value}
                  />
                </Col>
              </>
            )}
            {/* Commodity Invoice Date - Date */}
            <Col md={6} lg={12} xl={6}>
              <Form.Group className="dateFormGroup">
                <LocalizationProvider
                  dateAdapter={AdapterDayjs}
                  adapterLocale="en-gb"
                >
                  <DatePicker
                    label={
                      <>
                        Commodity Invoice Date{" "}
                        {/* <span className="text-red">*</span> */}
                      </>
                    }
                    value={
                      marineProjectDetails.commodityInvoiceDate
                        ? dayjs(marineProjectDetails.commodityInvoiceDate)
                        : null
                    }
                    onChange={(value) =>
                      handleMarineDetailChange(
                        "commodityInvoiceDate",
                        value ? value.format("YYYY-MM-DD") : ""
                      )
                    }
                    format="DD/MM/YYYY"
                    slots={{
                      textField: TextField,
                    }}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error:
                          Boolean(invalid.commodityInvoiceDate) ||
                          Boolean(
                            error && !marineProjectDetails.commodityInvoiceDate
                          ),
                        helperText:
                          invalid.commodityInvoiceDate &&
                          "Please enter commodity invoice date",
                        className: "m-0",
                      },
                    }}
                  />
                </LocalizationProvider>
              </Form.Group>
            </Col>
            {/* Commodity Invoice Number - Text */}
            <Col md={6} lg={12} xl={6}>
              <FloatInput
                name="commodityInvoiceNumber"
                label="Commodity Invoice Number"
                type="text"
                value={marineProjectDetails.commodityInvoiceNumber || ""}
                onChange={(e) =>
                  handleMarineDetailChange(
                    "commodityInvoiceNumber",
                    e.target.value
                  )
                }
                isInvalid={
                  invalid.commodityInvoiceNumber ||
                  (error && !marineProjectDetails.commodityInvoiceNumber)
                }
                errors={
                  invalid.commodityInvoiceNumber &&
                  "Please enter commodity invoice number"
                }
                customClass="m-0"
              />
            </Col>
            {/* Commodity Packing - Drop-down */}
            <Col md={6} lg={12} xl={6}>
              <SelectDropdown
                id={"commodityPacking"}
                name="commodityPacking"
                label="Commodity Packing"
                options={COMMODITY_PACKING_OPTIONS}
                placeholder="Select Commodity Packing"
                value={marineProjectDetails.commodityPacking || ""}
                onChange={(value) =>
                  handleMarineDetailChange("commodityPacking", value)
                }
                error={
                  (invalid.commodityPacking ||
                    (error && !marineProjectDetails.commodityPacking)) &&
                  "Please enter commodity packing details"
                }
                required
                search
                renderValue={(valueProps) => (
                  <input
                    id="commodity-packing-input"
                    className={`select-search-input ${
                      valueProps.className || ""
                    }`}
                    {...valueProps}
                  />
                )}
                customClass="m-0"
              />
            </Col>
            <Col md={6} lg={12} xl={6}></Col>
          </Row>
        </Form>
      </StepsContainer>

      {isReview && <div style={{ marginBottom: "16px" }}></div>}

      {/* Cargo & Voyage Details */}
      <StepsContainer title="Cargo & Voyage Details" isReview={isReview}>
        <Form>
          <Row className="g-4">
            {/* Cargo Document Date - Date */}
            <Col md={6} lg={12} xl={6}>
              <Form.Group className="dateFormGroup">
                <LocalizationProvider
                  dateAdapter={AdapterDayjs}
                  adapterLocale="en-gb"
                >
                  <DatePicker
                    label={
                      <>
                        Cargo Document Date{" "}
                        {/* <span className="text-red">*</span> */}
                      </>
                    }
                    value={
                      marineProjectDetails.cargoDocumentDate
                        ? dayjs(marineProjectDetails.cargoDocumentDate)
                        : null
                    }
                    onChange={(value) =>
                      handleMarineDetailChange(
                        "cargoDocumentDate",
                        value ? value.format("YYYY-MM-DD") : ""
                      )
                    }
                    format="DD/MM/YYYY"
                    maxDate={dayjs()}
                    slots={{ textField: TextField }}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error:
                          Boolean(invalid.cargoDocumentDate) ||
                          Boolean(
                            error && !marineProjectDetails.cargoDocumentDate
                          ),
                        helperText:
                          invalid.cargoDocumentDate &&
                          "Please enter cargo document date",
                        className: "m-0",
                      },
                    }}
                  />
                </LocalizationProvider>
              </Form.Group>
            </Col>
            {/* Cargo Document Number - Text */}
            <Col md={6} lg={12} xl={6}>
              <FloatInput
                name="cargoDocumentNumber"
                label="Cargo Document Number"
                type="text"
                value={marineProjectDetails.cargoDocumentNumber || ""}
                onChange={(e) =>
                  handleMarineDetailChange(
                    "cargoDocumentNumber",
                    e.target.value
                  )
                }
                isInvalid={
                  invalid.cargoDocumentNumber ||
                  (error && !marineProjectDetails.cargoDocumentNumber)
                }
                errors={
                  invalid.cargoDocumentNumber &&
                  "Please enter cargo document number"
                }
                customClass="m-0"
              />
            </Col>
            {/* Voyage To - Text */}
            <Col md={6} lg={12} xl={6}>
              <FloatInput
                name="voyageTo"
                label="Voyage To"
                type="text"
                value={marineProjectDetails.voyageTo || ""}
                onChange={(e) =>
                  handleMarineDetailChange("voyageTo", e.target.value)
                }
                isInvalid={
                  invalid.voyageTo || (error && !marineProjectDetails.voyageTo)
                }
                errors={
                  invalid.voyageTo && "Please enter voyage to destination"
                }
                customClass="m-0"
              />
            </Col>
            {/* Voyage From - Text */}
            <Col md={6} lg={12} xl={6}>
              <FloatInput
                name="voyageFrom"
                label="Voyage From"
                type="text"
                value={marineProjectDetails.voyageFrom || ""}
                onChange={(e) =>
                  handleMarineDetailChange("voyageFrom", e.target.value)
                }
                isInvalid={
                  invalid.voyageFrom ||
                  (error && !marineProjectDetails.voyageFrom)
                }
                errors={invalid.voyageFrom && "Please enter voyage from origin"}
                customClass="m-0"
              />
            </Col>

            {/* Departure Date - Date */}
            <Col md={6} lg={12} xl={6}>
              <Form.Group className="dateFormGroup">
                <LocalizationProvider
                  dateAdapter={AdapterDayjs}
                  adapterLocale="en-gb"
                >
                  <DatePicker
                    label={
                      <>
                        Departure Date{" "}
                        {/* <span className="text-red">*</span> */}
                      </>
                    }
                    value={
                      marineProjectDetails.departureDate
                        ? dayjs(marineProjectDetails.departureDate)
                        : null
                    }
                    onChange={(value) =>
                      handleMarineDetailChange(
                        "departureDate",
                        value ? value.format("YYYY-MM-DD") : ""
                      )
                    }
                    format="DD/MM/YYYY"
                    slots={{ textField: TextField }}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error:
                          Boolean(invalid.departureDate) ||
                          Boolean(error && !marineProjectDetails.departureDate),
                        helperText:
                          invalid.departureDate &&
                          "Please enter departure date",
                        className: "m-0",
                      },
                    }}
                  />
                </LocalizationProvider>
              </Form.Group>
            </Col>

            {/* Basic Coverage Deductible - Text */}
            <Col md={6} lg={12} xl={6}>
              <FloatInput
                name="basicCoverageDeductible"
                label="Basic Coverage Deductible"
                type="text"
                value={marineProjectDetails.basicCoverageDeductible || ""}
                onChange={(e) =>
                  handleMarineDetailChange(
                    "basicCoverageDeductible",
                    e.target.value
                  )
                }
                isInvalid={
                  invalid.basicCoverageDeductible ||
                  (error && !marineProjectDetails.basicCoverageDeductible)
                }
                errors={
                  invalid.basicCoverageDeductible &&
                  "Please enter basic coverage deductible"
                }
                customClass="m-0"
              />
            </Col>
          </Row>
        </Form>
      </StepsContainer>
    </>
  );
}
