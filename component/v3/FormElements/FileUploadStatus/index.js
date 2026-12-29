import React from "react";

import FileCloseIcon from "../../Icons/FileCloseIcon";
// import FileRefreshIcon from '@/component/V3/Icons/FileRefreshIcon';

import style from "./style.module.css";

export default function FileUpload({ customClass, type, fileName, onClick }) {
  return (
    <>
      <div
        className={`${style.fileUploadStatus} ${customClass} ${
          type === "success" ? style.success : style.error
        }`}
      >
        {fileName}
        {type === "success" ? (
          <>
            {" is Uploaded successfully"}
            <span onClick={onClick}>
              <FileCloseIcon />
            </span>
          </>
        ) : (
          <>
            {" is not supported. Try again."}
            <span onClick={onClick}>
              <FileCloseIcon />
              {/* <FileRefreshIcon /> */}
            </span>
          </>
        )}
      </div>
    </>
  );
}
