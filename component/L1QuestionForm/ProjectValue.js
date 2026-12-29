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
import DescIconBottom from "../FormElements/ComboElements/DescIconCombo/DescIconBottom";
import DescIconInput from "../FormElements/ComboElements/DescIconCombo/DescIconInput";

import DescRow from "../FormElements/ComboElements/DescCombo/DescRow";
import DescCard from "../FormElements/ComboElements/DescCombo/DescCard";
import DescCheckbox from "../FormElements/ComboElements/DescCombo/DescCheckbox";
import DescBottom from "../FormElements/ComboElements/DescCombo/DescBottom";
import DescBottomCard from "../FormElements/ComboElements/DescCombo/DescBottomCard";
import DescInput from "../FormElements/ComboElements/DescCombo/DescInput";
import DescStatus from "../FormElements/ComboElements/DescCombo/DescStatus";

import desCheckStyle from "@/assets/css/descriptionCheckbox.module.css";
import form from "@/assets/css/form.module.css";
import StateContext from "@/StateContext";
import { getLimitOfLiabilityByProductId } from "@/services/questionService";

export const QuestionData = {
  CAR: {
    title: "Construction project value",
    description: "Construction includes the overall project construction value",
  },
  EAR: {
    title: "Total project value",
    description:
      "Completely Erected Project includes the overall project erection value",
  },
  CPM: {
    title: "Total Plant & Machinary Value",
    description:
      "Plant & Machinery includes the coverage for the plant and machinery that is to be insured",
  },
};

/** The block's extra covers (also used by the BimaNetra onboarding's version). */
export const PROJECT_VALUE_COVERS = {
  thirdParty: {
    title: "Third Party liability",
    body: "Third Party Liability includes the coverage against any mishappening to anyone or anything who or which is not part of the project.",
  },
  surrounding: {
    title: "Surrounding Property",
    body: "Surrounding Property includes coverage against damage to any property near the construction project site.",
  },
  plant: {
    title: "Plant & Machinery",
    body: "Plant & Machinery includes any equiment being used at the construction project site.",
  },
  terrorism: {
    title: "Terrorism",
    body: "Terrorism includes the coverage against any losses due to terrorism activity. This is provided on the Construction value.",
  },
};

const ProjectValue = ({
  question,
  questionAnswer: answer = { name: {}, value: null },
  handleChangeAnswer,
}) => {
  const { currentProduct } = useContext(StateContext);
  const [questionTitle, setQuestion] = useState({ title: "", description: "" });

  const [LimitLiabilityOptions, setLimitOfLiabilityOption] = useState([]);

  const [thirdPartyLiabilityEnable, setThirdPartyLiabilityEnable] =
    useState(false);
  const [surroundingPropertyEnable, setSurroundingPropertyEnable] =
    useState(false);
  const [plantAndMachineryEnable, setPlantAndMachineryEnable] = useState(false);
  const [terrorismEnable, setTerrorismEnable] = useState(true);

  const handleChange = (value, key) => {
    handleChangeAnswer(null, question.id, {
      value: null,
      name:
        key == "thirdPartyLimitLiability" && value == ""
          ? {
            ...answer.name,
            [key]: value,
            ["surroundingPropertyValue"]: "",
          }
          : {
            ...answer.name,
            [key]: value,
          },
    });
  };

  useEffect(() => {
    (async () => {
      if (currentProduct.id) {
        setQuestion(QuestionData[currentProduct.shortName]);

        const data = await getLimitOfLiabilityByProductId({
          productId: currentProduct.id,
        });
        setLimitOfLiabilityOption(
          data.map((item) => {
            return {
              value: item.id,
              name: item.value,
            };
          })
        );
      }
    })();
  }, [currentProduct.id]);

  return (
    <>
      <DescIconRow>
        <DescIconCard
          icon={`https://${NEXT_IMAGE_BASE_URL}/icons/buildingIcon.svg`}
          title={questionTitle.title}
          description={questionTitle.description}
        >
          <DescIconBottom>
            <DescIconInput>
              <Form.Group className={`floatFormGroup floatRuppeIconGroup mb-4`}>
                <FloatingLabel
                  controlId="constructionProjectValue"
                  label={questionTitle.title}
                >
                  <Form.Control
                    className={`${form.formInput}`}
                    type="number"
                    inputMode="numeric"
                    placeholder="&nbsp;"
                    value={answer.name["constructionProjectValue"] || ""}
                    onWheel={(e) => e.currentTarget.blur()}
                    onChange={(event) => {
                      handleChange(
                        event.target.value,
                        "constructionProjectValue"
                      );
                    }}
                    required
                  />
                </FloatingLabel>
              </Form.Group>
            </DescIconInput>
          </DescIconBottom>
        </DescIconCard>
      </DescIconRow>
      <DescRow>
        <DescCard
          activeClass={
            thirdPartyLiabilityEnable || answer.name["thirdPartyLimitLiability"]
              ? desCheckStyle.active
              : null
          }
        >
          <DescCheckbox>
            <Form.Check
              inline
              type="checkbox"
              id="thirdPartyLiability"
              name="thirdPartyLiability"
              label={[
                <>
                  <h4>{PROJECT_VALUE_COVERS.thirdParty.title}</h4>
                  <p>{PROJECT_VALUE_COVERS.thirdParty.body}</p>
                </>,
              ]}
              onChange={() => {
                if (thirdPartyLiabilityEnable)
                  handleChange("", "thirdPartyLimitLiability");

                setThirdPartyLiabilityEnable(!thirdPartyLiabilityEnable);
              }}
              className={`${desCheckStyle.desCheckNewBtn}`}
              required
            />
          </DescCheckbox>
          <DescBottom>
            <DescBottomCard>
              <DescInput>
                <Form.Group
                  className={`selectDropDiv ${answer.name["thirdPartyLimitLiability"]
                      ? "selectedDropDiv"
                      : null
                    }`}
                >
                  <SelectSearch
                    options={LimitLiabilityOptions}
                    name="thirdPartyLimitLiability"
                    placeholder="&nbsp;"
                    onChange={(selectedValue) =>
                      handleChange(selectedValue, "thirdPartyLimitLiability")
                    }
                    value={answer.name["thirdPartyLimitLiability"] || ""}
                    onWheel={(e) => e.currentTarget.blur()}
                    disabled={!thirdPartyLiabilityEnable}
                    required
                  />
                  <label>Limit of Liability</label>
                </Form.Group>
              </DescInput>
              <DescStatus icon={`https://${NEXT_IMAGE_BASE_URL}/icons/correctIcon.svg`} />
            </DescBottomCard>
          </DescBottom>
        </DescCard>
        <DescCard
          activeClass={thirdPartyLiabilityEnable ? desCheckStyle.active : null}
        >
          <DescCheckbox>
            <Form.Check
              inline
              type="checkbox"
              id="surroundingProperty"
              name="surroundingProperty"
              label={[
                <>
                  <h4>{PROJECT_VALUE_COVERS.surrounding.title}</h4>
                  <p>{PROJECT_VALUE_COVERS.surrounding.body}</p>
                </>,
              ]}
              onChange={() => { }}
              className={`${desCheckStyle.desCheckNewBtn}`}
              required
            />
          </DescCheckbox>
          <DescBottom>
            <DescBottomCard>
              <DescInput>
                <Form.Group
                  className={`floatFormGroup floatRuppeIconGroup ${answer.name["surroundingPropertyValue"]
                      ? desCheckStyle.active
                      : null
                    }`}
                >
                  <FloatingLabel
                    controlId="surroundingPropertyValue"
                    label="Sum Insured"
                  >
                    <Form.Control
                      className={`${form.formInput}`}
                      value={answer.name["surroundingPropertyValue"] || ""}
                      type="number"
                      inputMode="numeric"
                      placeholder="&nbsp;"
                      disabled={!thirdPartyLiabilityEnable}
                      required
                      onWheel={(e) => e.currentTarget.blur()}
                      onChange={(event) =>
                        handleChange(
                          event.target.value,
                          "surroundingPropertyValue"
                        )
                      }
                    />
                  </FloatingLabel>
                </Form.Group>
              </DescInput>
              <DescStatus icon={`https://${NEXT_IMAGE_BASE_URL}/icons/errorNewIcon.svg`} />
            </DescBottomCard>
          </DescBottom>
        </DescCard>
        {currentProduct.shortName == "CPM" ? null : (
          <DescCard
            activeClass={
              answer.name["plantAndMachineryValue"] || plantAndMachineryEnable
                ? desCheckStyle.active
                : null
            }
          >
            <DescCheckbox>
              <Form.Check
                inline
                type="checkbox"
                id="plantAndMachinery"
                name="plantAndMachinery"
                label={[
                  <>
                    <h4>{PROJECT_VALUE_COVERS.plant.title}</h4>
                    <p>{PROJECT_VALUE_COVERS.plant.body}</p>
                  </>,
                ]}
                onChange={() => {
                  if (plantAndMachineryEnable)
                    handleChange("", "plantAndMachineryValue");
                  setPlantAndMachineryEnable(!plantAndMachineryEnable);
                }}
                className={`${desCheckStyle.desCheckNewBtn}`}
                required
              />
            </DescCheckbox>
            <DescBottom>
              <DescBottomCard>
                <DescInput>
                  <Form.Group
                    className={`floatFormGroup floatRuppeIconGroup ${answer.name["plantAndMachineryValue"]
                        ? desCheckStyle.active
                        : null
                      }`}
                  >
                    <FloatingLabel
                      controlId="plantAndMachineryValue"
                      label="Sum Insured"
                    >
                      <Form.Control
                        className={`${form.formInput}`}
                        type="number"
                        inputMode="numeric"
                        placeholder="&nbsp;"
                        disabled={!plantAndMachineryEnable}
                        value={answer.name["plantAndMachineryValue"] || ""}
                        onChange={(event) => {
                          handleChange(
                            event.target.value,
                            "plantAndMachineryValue"
                          );
                        }}
                        onWheel={(e) => e.currentTarget.blur()}
                        required
                      />
                    </FloatingLabel>
                  </Form.Group>
                </DescInput>
                <DescStatus icon={`https://${NEXT_IMAGE_BASE_URL}/icons/correctIcon.svg`} />
              </DescBottomCard>
            </DescBottom>
          </DescCard>
        )}
        <DescCard
          activeClass={
            answer.name["terrorismValue"] || terrorismEnable
              ? desCheckStyle.active
              : null
          }
        >
          <DescCheckbox>
            <Form.Check
              inline
              type="checkbox"
              id="terrorism"
              name="terrorism"
              label={[
                <>
                  <h4>{PROJECT_VALUE_COVERS.terrorism.title}</h4>
                  <p>{PROJECT_VALUE_COVERS.terrorism.body}</p>
                </>,
              ]}
              onChange={() => {
                if (terrorismEnable) handleChange("", "terrorismValue");
                else {
                  handleChange(
                    parseInt(answer.name["constructionProjectValue"] || 0) +
                    parseInt(answer.name["plantAndMachineryValue"] || 0),
                    "terrorismValue"
                  );
                }
                setTerrorismEnable(!terrorismEnable);
              }}
              className={`${desCheckStyle.desCheckNewBtn}`}
              required
            />
          </DescCheckbox>
          <DescBottom>
            <DescBottomCard>
              <DescInput>
                <Form.Group
                  className={`floatFormGroup floatRuppeIconGroup ${answer.name["terrorismValue"] ? desCheckStyle.active : null
                    }`}
                >
                  <FloatingLabel controlId="terrorism" label="Sum Insured">
                    <Form.Control
                      className={`${form.formInput}`}
                      type="number"
                      inputMode="numeric"
                      placeholder="&nbsp;"
                      value={
                        terrorismEnable
                          ? parseInt(
                            answer.name["constructionProjectValue"] || 0
                          ) +
                          parseInt(answer.name["plantAndMachineryValue"] || 0)
                          : ""
                      }
                      disabled
                      required
                    />
                  </FloatingLabel>
                </Form.Group>
              </DescInput>
              <DescStatus icon={`https://${NEXT_IMAGE_BASE_URL}/icons/correctIcon.svg`} />
            </DescBottomCard>
          </DescBottom>
        </DescCard>
      </DescRow>
    </>
  );
};
export default ProjectValue;
