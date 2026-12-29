import React from "react";

import SwitchButtonFilter from "@/component/v3/FormElements/Filters/SwitchButtonFilter";

import CheckIcon from "@/component/v3/Icons/CheckIcon";
import style from "./style.module.css";

export default function PermissionFilterCard(props) {
  const { id, label, value, onChange, subItems, permissions, handleSwitchChange } = props;

  return (
    <div className={`${style.prmsnFltrCol} ${value && style.active}`}>
      <div className={style.prmsnFltrHdr}>
        <h3 className={`font20-b ${value && " text-secondary"}`}>
          {/* <i className="text-primary">
            <CheckIcon />
          </i> */}
          {label}
        </h3>
        <div className={style.prmsnFltrHdrBtn}>
          <SwitchButtonFilter id={id} value={value} onChange={onChange} />
        </div>
      </div>
      {value && (
        <div className={style.prmsnFltrBody}>
          <ul>
            {subItems?.map((subItem) => (
              <li key={subItem.id} className={!permissions.has(subItem.id) ? style.unchecked : ""}>
                <h4 className="font16-m">{subItem.label}</h4>
                <SwitchButtonFilter
                  id={subItem.id}
                  value={!permissions.has(subItem.id)}
                  onChange={() => handleSwitchChange(subItem.id)}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}