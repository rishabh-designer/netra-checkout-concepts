import React from "react";

import ButtonItem from "@/component/v3/Button";

import style from "./style.module.css";

export default function AddPOCErrorInfo(props) {
  return (
    <>
      <div className={style.addPOCErrorCol}>
        {/* <ul>
          <li>Contact the POC and ask them to Change their role in their Settings Tab.</li>
          <li>Please give the POC your email address.</li>
          <li>We will send a verification mail to your address, assigning you as the SuperAdmin.</li>
        </ul> */}
        {/* <div className={style.addPOCErrorInfo}>
          <ButtonItem
            title="Raise Ticket"
            size="small"
            variante="secondary"
            onClick={{}}
          />
          <p>Please note, this process might take over 3-5 Business Days.</p>
        </div> */}
      </div>
    </>
  );
}
