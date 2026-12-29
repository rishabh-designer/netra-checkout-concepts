import React, { createContext, useState } from "react";

import { filterEnableData, orderBy } from "@/utils";
import {
  getFireDistrict,
  getFireDistrictByName,
  getFirePincodeByDistrictName,
  getL1AnswerByProductId,
  getL1QuestionsByProductId,
  getMarinePinCodeList,
} from "@/services/questionService";

const L1QuestionContext = createContext();

export const L1StateProvider = ({ children }) => {
  const [L1QuestionList, setL1QuestionList] = useState([]); // all l1 question
  const [L1Questions, setL1Questions] = useState([]); // l1 of current section
  const [totalSectionInL1, setTotalSectionInL1] = useState(0); // total section in l1 page
  const [sectionWiseQuestion, setSectionWiseQuestion] = useState([]); // all question section wise in array
  const [currentSection, setCurrentSection] = useState(1);

  const [groupInstances, setGroupInstances] = useState({});
  const [selectedGroupIndex, setSelectedGroupIndex] = useState({});
  const [L1Answer, setL1Answer] = useState([]);
  const [formL1AnswerData, setFormL1AnswerData] = useState({});
  const [formL1AnswerDataNonSectionWise, setFormL1AnswerDataNonSectionWise] =
    useState({});
  const [clientFormId, setClientFormId] = useState(null);
  const [questionOption, setQuestionOption] = useState({});

  const [formSectionTitle, setFormSectionTitle] = useState({});

  const getL1QuestionsByProductIdAPI = async (productId, { quotePageOnly = false } = {}) => {
    if (productId) {
      setClientFormId(null);
      setFormL1AnswerDataNonSectionWise({});
      setFormL1AnswerData({});
      setL1Answer([]);
      setSelectedGroupIndex({});
      setGroupInstances({});
      setCurrentSection(1);
      setSectionWiseQuestion([]);
      setTotalSectionInL1(1);
      setL1Questions([]);
      setL1QuestionList([]);

      const res = await getL1QuestionsByProductId(productId);
      const data = filterEnableData(res);
    
      setL1QuestionList(data);
      if (data) {
        let section = {};
        let sectionTitle = {};
        let totalSection = 0;
        data.forEach((element) => {
          if (!section[element.section] && !element.is_shown_in_quote_page) {
            totalSection++;
          }

          if (element.leadSchemaName === "mx_fire_district") {
            handleGetOptionFire();
          }

          if (section[element.section]) {
            section[element.section].push(element);
          } else {
            section[element.section] = [element];
          }

          if (element.section_title && !sectionTitle[element.section]) {
            sectionTitle[element.section] = element.section_title;
          }
        });

        setFormSectionTitle(sectionTitle);
        setTotalSectionInL1(totalSection);
        setSectionWiseQuestion(Object.values(section));

        if (Object.values(section).length) {
          let questions = orderBy(Object.values(section)[0], "sequence");
          setL1Questions(questions);
        }
      }
    }
  };

  const getL1AnswerAPI = async (user_id, company_id, product_id, from) => {
    const data = await getL1AnswerByProductId({
      productId: product_id,
      userId: user_id,
      company_id: company_id,
    });
    if (data && data?.questionAnswers) {
      const l1AnswerFilter = data.questionAnswers
        .filter((item) => item.question)
        .sort((a, b) => a.question.sequence - b.question.sequence);
      setL1Answer(l1AnswerFilter);

      const answerFrom = { ...formL1AnswerData };
      const answerFromNonSectionWise = { ...formL1AnswerDataNonSectionWise };

      l1AnswerFilter.forEach((item) => {
        if (item.question?.optionType === "wcOccupation") {
          if (Array.isArray(item.answerText) && !from) {
            setGroupInstances({});
            setSelectedGroupIndex({});
          }
        }
        if (item.question && answerFrom[item.question?.section]) {
          answerFrom[item.question.section][item.question.id] = {
            value: item.answerId,
            storedValue: item.tp_generic_value,
            name:
              typeof item.answerText === "string"
                ? JSON.parse(item.answerText)
                : item.answerText,
          };
        } else {
          answerFrom[item.question.section] = {
            [item.question.id]: {
              value: item.answerId,
              storedValue: item.tp_generic_value,
              name:
                typeof item.answerText === "string"
                  ? JSON.parse(item.answerText)
                  : item.answerText,
            },
          };
        }

        answerFromNonSectionWise[item.question.id] = {
          value: item.answerId,
          storedValue: item.tp_generic_value,
          name:
            typeof item.answerText === "string"
              ? JSON.parse(item.answerText)
              : item.answerText,
        };
      });
      setFormL1AnswerData(answerFrom);
      setFormL1AnswerDataNonSectionWise(answerFromNonSectionWise);
    } else {
      setL1Answer([]);
      setFormL1AnswerData({});
      setFormL1AnswerDataNonSectionWise({});
    }
  };

  const handleGetOptionForDropDown = (query, question) => {
    return new Promise(async (resolve, reject) => {
      if (query.length >= 3) {
        try {
          if (question.leadSchemaName === "mx_fire_district") {
            const optionRes = await getFireDistrictByName(query);
            if (optionRes && Array.isArray(optionRes)) {
              const updatedOptions = optionRes
                .filter((item) => item.id)
                .map((item) => ({
                  name: item.district_name,
                  value: item.id,
                  data: item,
                }));

              setQuestionOption({
                ...questionOption,
                [question.leadSchemaName]: updatedOptions,
              });
              resolve(updatedOptions);
            } else {
              console.error("Invalid response format getOption");
              resolve([]);
            }
          }
        } catch (error) {
          console.error("Error options list:", error);
          reject(error);
        }
      } else {
        resolve(questionOption[question.leadSchemaName] || []);
      }
    });
  };

  const handleGetOptionFire = async () => {
    try {
      const optionRes = await getFireDistrict();
      if (optionRes && Array.isArray(optionRes)) {
        const updatedOptions = optionRes
          .filter((item) => item.id)
          .map((item) => ({
            name: item.district_name,
            value: item.id,
            id: item.id,
            is_popular: item.is_popular,
            data: item,
          }));
        setQuestionOption({
          ...questionOption,
          mx_fire_district: updatedOptions,
        });
      } else {
        console.error("Invalid response format getOption");
      }
    } catch (error) {
      console.error("Error options list:", error);
    }
  };

  const handleFirePincodeOption = (key, id) => {
    return (
      questionOption[key] ||
      (formL1AnswerDataNonSectionWise[id]
        ? [formL1AnswerDataNonSectionWise[id]]
        : [])
    );
  };

  // leadSchemaName =  mx_Pincode
  const handleGetOptionForDropDownMarine = (query, question) => {
    return new Promise(async (resolve, reject) => {
      if (query && query.length >= 4) {
        try {
          const optionRes = await getMarinePinCodeList(query);
          if (optionRes && Array.isArray(optionRes)) {
            const seen = new Set();

            const updatedOptions = optionRes
              .filter((item) => item.pincode)
              .filter((item) => {
                if (seen.has(item.pincode)) return false;
                seen.add(item.pincode);
                return true;
              })
              .sort((a, b) => a.pincode - b.pincode)
              .map((item) => ({
                name: item.pincode,
                value: item.pincode,
                data: item,
              }));

            setQuestionOption({
              ...questionOption,
              [question.leadSchemaName]: updatedOptions,
            });
            resolve(updatedOptions);
          } else {
            console.error("Invalid response format getOption");
            resolve([]);
          }
        } catch (error) {
          console.error("Error options list:", error);
          reject(error);
        }
      } else {
        resolve(questionOption[question.leadSchemaName] || []);
      }
    });
  };

  const handleFirePincodeAPI = async (query, question) => {
    const optionRes = await getFirePincodeByDistrictName(query);
    if (optionRes && Array.isArray(optionRes)) {
      const updatedOptions = optionRes
        .filter((item) => item.id)
        .map((item) => ({
          name: item.pincode,
          value: item.id,
          data: item,
        }));

      setQuestionOption({
        ...questionOption,
        mx_fire_pincode: updatedOptions,
      });
    }
  };

  return (
    <L1QuestionContext.Provider
      value={{
        //function
        handleGetOptionFire,
        getL1QuestionsByProductIdAPI,
        getL1AnswerAPI,
        handleGetOptionForDropDown,
        handleGetOptionForDropDownMarine,
        handleFirePincodeOption,
        handleFirePincodeAPI,
        formSectionTitle,
        L1QuestionList,
        L1Questions,
        setL1Questions,
        totalSectionInL1,
        sectionWiseQuestion,
        // The BimaNetra onboarding moves the coverage question to its Risk step.
        setSectionWiseQuestion,
        currentSection,
        setCurrentSection,

        groupInstances,
        setGroupInstances,
        selectedGroupIndex,
        setSelectedGroupIndex,
        L1Answer,
        setL1Answer,
        formL1AnswerData,
        setFormL1AnswerData,
        formL1AnswerDataNonSectionWise,
        setFormL1AnswerDataNonSectionWise,
        clientFormId,
        setClientFormId,
      }}
    >
      {children}
    </L1QuestionContext.Provider>
  );
};

export default L1QuestionContext;
