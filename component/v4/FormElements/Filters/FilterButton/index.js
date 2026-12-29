import React from 'react'

import FilterIcon from '@/component/v4/Icons/FilterIcon';

import style from "./style.module.css";

export default function FilterButton(props) {
  const { customClass, label, onClick } = props;
  return (
    <>
      <div className={`${style.filterBtn} ${customClass}`}>
        <button type="button" className="font14-b text-black-regular" onClick={onClick}>{label} <i><FilterIcon /></i></button>
      </div>
    </>
  );
}