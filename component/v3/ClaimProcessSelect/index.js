import React from 'react';
import SelectSearch from "react-select-search";
import 'react-select-search/style.css';
import { Form } from "react-bootstrap";
import style from './style.module.css';

const ClaimProcessSelect = ({ selectedProduct, onProductChange }) => {
  const selectProductOptions = [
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
    <div className={`${style.claimPrcsSelect} productSelect`}>
      <Form.Group className={`selectDropDiv ${selectedProduct ? 'selectedDropDiv' : ''}`}>
        <SelectSearch
          id="selectProduct"
          options={selectProductOptions}
          name="limitLiability"
          placeholder="&nbsp;"
          onChange={onProductChange}
          search
          value={selectedProduct}
          required
        />
        <label>Choose Product</label>
      </Form.Group>
    </div>
  );
};

export default ClaimProcessSelect;
