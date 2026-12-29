import React from "react";

import { ProgressBar } from "react-bootstrap";

import progress from '@/assets/css/progress.module.css'
import style from "./style.module.css";

export default function AddPOCProgress(props) {
  const { now } = props;
  return (
    <>
      <div className={`${style.progressBar} ${progress.progressDiv} ${progress.smallProgress} ${progress.noLabel} ${progress.warning}`}>
        <ProgressBar now={now} />
      </div>
    </>
  );
}
