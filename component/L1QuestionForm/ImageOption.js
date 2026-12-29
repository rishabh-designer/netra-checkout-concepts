import { useEffect, useState } from "react";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import FormRadio from "../FormElements/FormRadio";

const QuestionData = {
  "Choose the Type of Voyage": {
    title: "Choose the Type of Voyage",
    options: [
      {
        id: "1",
        name: "Inland",
        icon: `https://${NEXT_IMAGE_BASE_URL}/questions/inland.svg`,
      },
      {
        id: "2",
        name: "Export",
        icon: `https://${NEXT_IMAGE_BASE_URL}/questions/export.svg`,
      },
      {
        id: "3",
        name: "Import",
        icon: `https://${NEXT_IMAGE_BASE_URL}/questions/import.svg`,
      },
    ],
  },
  "Great! Select the required coverages": {
    title: "Great! Select the required coverages",
    options: [
      {
        id: "1",
        name: "Domestic Sales",
        icon: `https://${NEXT_IMAGE_BASE_URL}/questions/inland.svg`,
      },
      {
        id: "2",
        name: "Domestic Purchase",
        icon: `https://${NEXT_IMAGE_BASE_URL}/questions/export.svg`,
      },
    ],
  },
  "Choose the Type of Transport": {
    title: "Choose the Type of Transport",
    options: [
      {
        id: "1",
        name: "Rail",
        icon: `https://${NEXT_IMAGE_BASE_URL}/questions/rail.svg`,
      },
      {
        id: "2",
        name: "Road",
        icon: `https://${NEXT_IMAGE_BASE_URL}/questions/road.svg`,
      },
      {
        id: "3",
        name: "Sea",
        icon: `https://${NEXT_IMAGE_BASE_URL}/questions/sea.svg`,
      },
      {
        id: "4",
        name: "Air",
        icon: `https://${NEXT_IMAGE_BASE_URL}/questions/air.svg`,
      },
      {
        id: "5",
        name: "Courier",
        icon: `https://${NEXT_IMAGE_BASE_URL}/questions/courier.svg`,
      },
    ],
  },
  "Mode of Transport": {
    title: "Choose the Type of Transport",
    options: [
      {
        id: "1",
        name: "Rail",
        icon: `https://${NEXT_IMAGE_BASE_URL}/questions/rail.svg`,
      },
      {
        id: "2",
        name: "Road",
        icon: `https://${NEXT_IMAGE_BASE_URL}/questions/road.svg`,
      },
      {
        id: "3",
        name: "Sea",
        icon: `https://${NEXT_IMAGE_BASE_URL}/questions/sea.svg`,
      },
      {
        id: "4",
        name: "Air",
        icon: `https://${NEXT_IMAGE_BASE_URL}/questions/air.svg`,
      },
      {
        id: "5",
        name: "Courier",
        icon: `https://${NEXT_IMAGE_BASE_URL}/questions/courier.svg`,
      },
    ],
  },
  "Whom do you want to cover?": {
    title: "Whom do you want to cover?",
    tooltip:
      "Maximum amount the insurance company will pay you in case of loss due to defined liability.",
    options: [
      {
        id: 1,
        value: "Employee Only",
        name: "coverDetails",
        icon: `https://${NEXT_IMAGE_BASE_URL}/ghi/flowIcons/coverDetailIcon1.svg`,
      },
      {
        id: 2,
        value: "Employee with Spouse & Kid",
        name: "coverDetails",
        icon: `https://${NEXT_IMAGE_BASE_URL}/ghi/flowIcons/coverDetailIcon2.svg`,
      },
      {
        id: 3,
        value: "Employee with  Spouse, Kids & Dependant parents",
        name: "coverDetails",
        icon: `https://${NEXT_IMAGE_BASE_URL}/ghi/flowIcons/coverDetailIcon3.svg`,
      },
    ],
  },
  "Sum Insured Per Person": {
    title: "Sum Insured Per Person",
    options: [
      {
        id: 1,
        value: "2 Lakhs",
        name: "sumInsured",
        icon: `https://${NEXT_IMAGE_BASE_URL}/ghi/flowIcons/sumInsuredIcon1.svg`,
      },
      {
        id: 2,
        value: "3 Lakhs",
        name: "sumInsured",
        icon: `https://${NEXT_IMAGE_BASE_URL}/ghi/flowIcons/sumInsuredIcon2.svg`,
      },
      {
        id: 3,
        value: "5 Lakhs",
        name: "sumInsured",
        icon: `https://${NEXT_IMAGE_BASE_URL}/ghi/flowIcons/sumInsuredIcon3.svg`,
      },
      {
        id: 4,
        value: "10 Lakhs",
        name: "sumInsured",
        icon: `https://${NEXT_IMAGE_BASE_URL}/ghi/flowIcons/sumInsuredIcon4.svg`,
      },
    ],
    tooltip:
      "Maximum amount the insurance company will pay you in case of loss due to defined liability.",
  },
  "What kind of maternity benefits suits you?": {
    title: "What kind of maternity benefits suits you?",
    options: [
      {
        id: 1,
        value: "No Maternity Benefits",
        name: "sumInsured",
        icon: `https://${NEXT_IMAGE_BASE_URL}/ghi/flowIcons/maternityBenefitIcon1.svg`,
      },
      {
        id: 2,
        value: "25,000 for Normal & 35,000 for C- Section",
        name: "sumInsured",
        icon: `https://${NEXT_IMAGE_BASE_URL}/ghi/flowIcons/maternityBenefitIcon2.svg`,
      },
      {
        id: 3,
        value: "35,000 for Normal & 50,000 for C- Section",
        name: "sumInsured",
        icon: `https://${NEXT_IMAGE_BASE_URL}/ghi/flowIcons/maternityBenefitIcon3.svg`,
      },
      {
        id: 4,
        value: "50,000 for both Normal & C- Section",
        name: "sumInsured",
        icon: `https://${NEXT_IMAGE_BASE_URL}/ghi/flowIcons/maternityBenefitIcon4.svg`,
      },
    ],
    tooltip:
      "Maximum amount the insurance company will pay you in case of loss due to defined liability.",
  },
  "What kind of Room Rent works for you?": {
    title: "What kind of Room Rent works for you?",
    options: [
      {
        id: 1,
        value: "2% of Rs 5 Lac for Normal & 4% of Rs 5 Lac for ICU",
        name: "roomRent",
        icon: `https://${NEXT_IMAGE_BASE_URL}/ghi/flowIcons/roomRentIcon1.svg`,
      },
      {
        id: 2,
        value: "1% of Rs 5 Lac for Normal & 2% of Rs 5 Lac for ICU",
        name: "roomRent",
        icon: `https://${NEXT_IMAGE_BASE_URL}/ghi/flowIcons/roomRentIcon2.svg`,
      },
      {
        id: 3,
        value: "No Room Rent Capping",
        name: "roomRent",
        icon: `https://${NEXT_IMAGE_BASE_URL}/ghi/flowIcons/roomRentIcon3.svg`,
      },
    ],
    tooltip:
      "Maximum amount the insurance company will pay you in case of loss due to defined liability.",
  },
};

const ImageOption = ({
  question,
  questionAnswer: answer = [],
  handleChangeAnswer,
}) => {
  const [questionTitle, setQuestion] = useState(
    QuestionData[question.questionLabel] || { title: "", options: [] }
  );

  useEffect(() => {
    setQuestion(QuestionData[question.questionLabel]);
  }, [question.id]);

  const handleChange = (option) => {
    if (Array.isArray(answer?.name))
      if (answer.name?.some((item) => item.id === option.id)) {
        const list = [...answer.name];
        handleChangeAnswer(question, question.id, {
          value: null,
          name: [...list.filter((item) => item.id != option.id)],
        });
      } else {
        handleChangeAnswer(question, question.id, {
          value: null,
          name: [
            ...(answer?.name || []),
            { id: option.id, value: option.name },
          ],
        });
      }
    else {
      handleChangeAnswer(question, question.id, {
        value: null,
        name: [{ id: option.id, value: option.name }],
      });
    }
  };

  return (
    <>
      <FormRadio
        label={questionTitle?.title}
        options={questionTitle?.options}
        answer={answer}
        handleChange={handleChange}
      />
    </>
  );
};

export default ImageOption;
