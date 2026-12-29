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
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/stockIcon.svg`,
    title: "Stock",
    description:
      "Stock includes Raw materials, Open Stock, Finished Stock within the building premises",
    questionList: [
      {
        label: "Raw material value",
        key: "raw_material_value",
        type: "rupees_number",
      },
      {
        label: "Stock In-process value",
        key: "stock_in_process_value",
        type: "rupees_number",
      },
      {
        label: "Finished Goods value",
        key: "finished_goods_value",
        type: "rupees_number",
      },
      {
        label: "Stock in Open value",
        key: "stock_in_open_value",
        type: "rupees_number",
      },
      {
        label: "Any other stocks value",
        key: "any_other_stocks_value",
        type: "rupees_number",
      },
    ],
  },
};

const FLOPStock = ({
  question,
  questionAnswer: answer = { name: {}, value: null },
  handleChangeAnswer,
}) => {
  const { currentProduct } = useContext(StateContext);
  const [questionData, setQuestion] = useState(
    QUESTION_DATA.FLOP || { title: "", description: "" }
  );

  const [buildingTypeOptions, setBuildingTypeOptions] = useState([]);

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
              <DescBottomCard key="1">
                <DescInput>
                  <Form.Group
                    className={`floatFormGroup floatRuppeIconGroup ${answer.name[questionItem.key]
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
                        value={answer.name[questionItem.key]}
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
export default FLOPStock;
