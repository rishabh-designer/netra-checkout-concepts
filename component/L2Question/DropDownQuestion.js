import { Form } from "react-bootstrap";
import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;

const DropDownQuestion = ({ question, value, handleChange }) => {
  return (
    <Form.Group
      className={`selectDropDiv tooltipDiv mb-4 searchDropDiv mb-4 ${value?.value ? "selectedDropDiv" : null}
      `}
    >
      <SelectSearch
        id={question.id}
        options={question.options.map((item) => ({
          ...item,
          value: item.id,
          name: item.value || item.name,
        }))}
        getOptions={(query) =>
          question.options
            .filter((item) => {
              return (item.value || item?.name)
                ?.toLowerCase()
                ?.startsWith(query?.toLowerCase());
            })
            .map((item) => ({
              ...item,
              value: item.id,
              name: item.value || item.name,
            }))
        }
        name={question.optionType}
        placeholder="Search by keyword"
        onChange={(selectedValue, selectedOption) => {
          handleChange({
            value: selectedOption.value,
            name: selectedOption.name,
          });
        }}
        search
        value={value?.value}
        required
      />
      <label>{question.questionLabel}</label>
    </Form.Group>
  );
};

export default DropDownQuestion;
