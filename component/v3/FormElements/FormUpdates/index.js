import React, { useEffect, useState } from "react";

import TickIcon from '@/component/v3/Icons/TickIcon';

import style from "./style.module.css";

export default function FormUpdates({ icon, label, name, checked: controlledChecked }) {
  const [checked, setChecked] = useState(true);

  useEffect(() => {
    if (controlledChecked !== undefined) {
      setChecked(controlledChecked);
    }
  }, [controlledChecked]);

  const handleCheckboxChange = () => {
    setChecked((prev) => !prev);
  };
  return (
    <>
      <div className={style.cmnFrmUpdts}>
        <label htmlFor={name}> 
            <input id={name} name={name} type="checkbox" checked={checked} onChange={handleCheckboxChange} />
            <i><TickIcon /></i>
            <span>{label}</span>
            {icon}
        </label>
      </div>
    </>
  );
}
