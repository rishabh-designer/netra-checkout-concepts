import { Form } from "react-bootstrap";
import form from "@/assets/css/form.module.css";

const BooleanQuestion = ({ question, value, handleChange }) => {
  return (
    <Form.Group>
      <Form.Label className={`${form.formLabel}`}>
        {question.questionLabel}
      </Form.Label>
      <div className={`${form.formCheckRadioGroup}`}>
        {question.options.map((option) => (
          <Form.Check
            inline
            type="radio"
            id={`${question.id}-${option.id}`}
            name={question.questionLabel}
            label={option.value}
            value={option.id}
            key={option.id}
            checked={value?.value === option.id}
            onChange={() =>
              handleChange({ value: option.id, name: option.value })
            }
            className={`${form.formCheckRadio}`}
          />
        ))}
      </div>
    </Form.Group>
  );
};

export default BooleanQuestion;