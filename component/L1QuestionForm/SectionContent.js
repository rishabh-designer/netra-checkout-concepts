import { useContext, useEffect, useState } from "react";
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
  Tabs,
  Tab,
} from "react-bootstrap";
import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;
import "react-select-search/style.css";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import DescIconRow from "../FormElements/ComboElements/DescIconCombo/DescIconRow";
import DescIconCard from "../FormElements/ComboElements/DescIconCombo/DescIconCard";

import DescBottom from "../FormElements/ComboElements/DescCombo/DescBottom";
import DescBottomCard from "../FormElements/ComboElements/DescCombo/DescBottomCard";
import DescInput from "../FormElements/ComboElements/DescCombo/DescInput";

import desCheckStyle from "@/assets/css/descriptionCheckbox.module.css";
import form from "@/assets/css/form.module.css";
import StateContext from "@/StateContext";

export const QUESTION_DATA = {
  FLOP: {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/contentIcon.svg`,
    title: "Content",
    description:
      "Content includes Plant and Machinery, Furniture & Fixtures and any other content within the premises",
    questionList: [
      {
        label: "Plant and machinery value",
        key: "plant_and_machinery_value",
        type: "rupees_number",
      },
      {
        label: "Electronic Equipment",
        key: "electronic_equipment",
        type: "rupees_number",
      },
      {
        label: "Portable electronic equipment",
        key: "portable_electronic_equipment",
        type: "rupees_number",
      },
      {
        label: "Furniture Fixtures & Fittings",
        key: "furniture_fixtures_fittings",
        type: "rupees_number",
      },
    ],
  },
  MBP: {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/buildingIcon.svg`,
    title: "Plant & Machinery Value",
    description:
      "The sum insured of each item of machinery must be its present day replacement value of similar new machine including incidental expenses, taxes, excise, freight etc",
    questionList: [
      {
        label: "Plant and machinery value",
        key: "plant_and_machinery_value",
        type: "rupees_number",
      },
    ],
  },
  STOP: {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/money.svg`,
    title: "Annual estimated turnover in INR",
    description:
      "Please fill the following details to ascertain your annual estimated turnover in INR",
    questionList: [
      {
        label: "Domestic Sales",
        key: "domestic_sales",
        type: "rupees_number",
      },
      {
        label: "Export Sales",
        key: "export_sales",
        type: "rupees_number",
      },
      {
        label: "Domestic Purchases",
        key: "domestic_purchases",
        type: "rupees_number",
      },
      {
        label: "Import purchase",
        key: "import_purchases",
        type: "rupees_number",
      },
      {
        label: "Sales/Purchase Return Transit",
        key: "sales_purchase_return_transit",
        type: "rupees_number",
      },
      {
        label: "Purchase of Plant & Machinery",
        key: "purchase_of_plant_machinery",
        type: "rupees_number",
      },
    ],
  },
};

const SectionContent = ({
  question,
  questionAnswer: answer = { name: {}, value: null },
  handleChangeAnswer,
  type,
}) => {
  const { currentProduct } = useContext(StateContext);
  const [questionData, setQuestion] = useState(QUESTION_DATA[type]);

  const handleChange = (value, key) => {
    handleChangeAnswer(null, question.id, {
      value: null,
      name: {
        ...answer.name,
        [key]: value,
      },
    });
  };

  return (
    <>
      <DescIconRow>
        <DescIconCard
          icon={questionData.icon}
          title={questionData.title}
          description={questionData.description}
        >
          {questionData.questionList.map((questionItem) =>
            questionItem.type === "rupees_number" ? (
              <DescBottomCard key={1}>
                <DescInput>
                  <Form.Group
                    className={`floatFormGroup floatRuppeIconGroup ${
                      answer.name && answer.name[questionItem.key]
                        ? desCheckStyle.active
                        : null
                    }`}
                  >
                    <FloatingLabel
                      controlId={questionItem.key}
                      label={questionItem.label}
                    >
                      <Form.Control
                        className={`${form.formInput}`}
                        value={answer.name ? answer.name[questionItem.key] : ""}
                        type="number"
                        inputMode="numeric"
                        placeholder="&nbsp;"
                        required
                        onWheel={(e) => e.currentTarget.blur()}
                        onChange={(event) =>
                          handleChange(event.target.value, questionItem.key)
                        }
                      />
                    </FloatingLabel>
                  </Form.Group>
                </DescInput>
              </DescBottomCard>
            ) : null
          )}
        </DescIconCard>
      </DescIconRow>
    </>
  );
};
export default SectionContent;
