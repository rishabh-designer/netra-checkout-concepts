import React, { useEffect, useState } from "react";
import Image from "next/image";

import AlertIcon from "@/component/v3/Icons/AlertIcon";

import style from "./style.module.css";
import FileRefreshIcon from "../../Icons/FileRefreshIcon";

export default function PaymentRefresshButton(props) {
  const [remainingTime, setRemainingTime] = useState(120);
  const { customClass } = props;

  useEffect(() => {
    let intervalId;

    intervalId = setInterval(() => {
      setRemainingTime((prevTime) => prevTime - 1);
    }, 1000); // 1 second interval

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  return (
    <>
      <div className={`${style.pymntRfrshCol} ${customClass}`}>
        <div className={style.pymntRfrshBtn}>
          <i>
            <FileRefreshIcon />
          </i>
          <p>
            Refreshing Page in
            <span>
              {Math.floor(remainingTime / 60) + ":" + (remainingTime % 60)}
            </span>
          </p>
        </div>
      </div>
    </>
  );
}
