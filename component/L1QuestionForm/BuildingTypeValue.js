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
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/buildingIcon.svg`,
    title: "Building",
    description:
      "Building includes the structure of your establishment with plinth and foundation",
  },
};

export const BUILDING_TYPES = [
  {
    value: 1,
    name: "Building including basement",
  },
  {
    value: 2,
    name: "Building including Plinth, Basement and additional structure",
  },
  {
    value: 3,
    name: "Building including Plinth and foundation",
  },
  {
    value: 4,
    name: "Building including Plinth, foundation and basement",
  },
  // {
  //   value: 5,
  //   name: "Medical & Pharmaceuticals",
  // },
];

const BuildingTypeValue = ({
  question,
  questionAnswer: answer = { name: {}, value: null },
  handleChangeAnswer,
}) => {
  const { currentProduct } = useContext(StateContext);
  const [QuestionData, setQuestion] = useState(
    QUESTION_DATA.FLOP || { title: "", description: "" }
  );

  const [buildingTypeOptions, setBuildingTypeOptions] =
    useState(BUILDING_TYPES);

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
          icon={QuestionData.icon}
          title={QuestionData.title}
          description={QuestionData.description}
        >
          <DescBottomCard>
            <DescInput>
              <Form.Group
                className={`selectDropDiv   ${answer.name["buildingType"] ? "selectedDropDiv" : null
                  }`}
              >
                <SelectSearch
                  options={buildingTypeOptions}
                  name="buildingType"
                  placeholder="&nbsp;"
                  onChange={(selectedValue) =>
                    handleChange(selectedValue, "buildingType")
                  }
                  value={answer.name["buildingType"]}
                  onWheel={(e) => e.currentTarget.blur()}
                  required
                />
                <label>Type</label>
              </Form.Group>
            </DescInput>
          </DescBottomCard>
          <DescBottomCard>
            <DescInput>
              <Form.Group
                className={`floatFormGroup floatRuppeIconGroup ${answer.name["buildingValue"] ? desCheckStyle.active : null
                  }`}
              >
                <FloatingLabel controlId="buildingValue" label="Value">
                  <Form.Control
                    className={`${form.formInput}`}
                    value={answer.name["buildingValue"]}
                    type="number"
                    inputMode="numeric"
                    placeholder="&nbsp;"
                    required
                    onWheel={(e) => e.currentTarget.blur()}
                    onChange={(event) =>
                      handleChange(event.target.value, "buildingValue")
                    }
                  />
                </FloatingLabel>
              </Form.Group>
            </DescInput>
          </DescBottomCard>
        </DescIconCard>
      </DescIconRow>
    </>
  );
};
export default BuildingTypeValue;
