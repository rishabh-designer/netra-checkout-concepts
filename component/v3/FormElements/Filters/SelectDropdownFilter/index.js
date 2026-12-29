import React, { useState } from 'react'

import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;
import 'react-select-search/style.css';

import { Form } from 'react-bootstrap';

import style from "./style.module.css";

export default function SelectDropdownFilter(props) {
  const { customClass, name, label, value, placeholder, search, required, options, onChange } = props;
  const [sortValue, setSortValue] = useState();
  const selectSortOptions = [
    { name: 'Directors & Officers Insurance', value: '1' },
    { name: 'Professional Indemnity Insurance', value: '2' },
    { name: 'Fire Insurance', value: '3' },
    { name: 'Fire Loss of Profit Insurance Policy', value: '4' },
    { name: 'Contractors All Risk', value: '5' },
    { name: 'Erection All Risk', value: '6' },
    { name: 'Single Transit Policy', value: '7' },
    { name: 'Marine Open Policy', value: '8' },
    { name: 'Group Health Insurance', value: '9' },
    { name: 'Group Personal Accident', value: '10' },
  ];
  return (
    <>
      <Form.Group className={`selectDropDiv filterDropDiv ${value ? 'selectedDropDiv' : ''} ${customClass}`}>
        <SelectSearch
          id={name}
          options={options}
          name={name}
          placeholder={placeholder}
          onChange={onChange}
          search={search}
          value={value}
          required={required}
        />
        <label>{label}</label>
      </Form.Group>
    </>
  );
}