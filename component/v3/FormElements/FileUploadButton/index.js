import React, { useContext, useState } from "react";

import FileUploadIcon from "@/component/v3/Icons/FileUploadIcon";
import FileUploadStatus from "../FileUploadStatus";

import style from "./style.module.css";
import { uploadL1QuestionFileUpload } from "@/services/productService";
import StateContext from "@/StateContext";

export default function FileUploadButton({
  customClass,
  label,
  onChange,
  value,
  error,
  uploadHandler,
  disabled = false,
  inputId = "file-upload-input",
  accept,
}) {
  const [fileName, setFileName] = useState(
    value?.name?.fileName || value?.fileName || ""
  );
  const [fileUploadStatus, setFileUploadStatus] = useState(
    value?.name?.fileName || value?.fileName ? "success" : ""
  );
  const { currentClient, currentProduct, businessSelectValue } =
    useContext(StateContext);

  const handleFileUpload = async (event) => {
    if (event.target.files?.length) {
      const selectedFile = event.target.files[0];
      setFileName(selectedFile.name);
      try {
        let res = null;
        if (uploadHandler) {
          res = await uploadHandler(selectedFile);
        } else {
          const formData = new FormData();
          formData.append("file", selectedFile);
          formData.append("userId", currentClient.id);
          formData.append(
            "companyId",
            currentClient.company_id || businessSelectValue.value
          );
          formData.append("productId", currentProduct.id);
          formData.append(
            "companyName",
            businessSelectValue.value != "0"
              ? businessSelectValue.name
              : currentClient.companyName
          );
          res = await uploadL1QuestionFileUpload(formData);
        }
        if (res) {
          setFileUploadStatus("success");
          onChange(res);
        } else {
          setFileUploadStatus("error");
        }
      } catch (error) {
        setFileUploadStatus("error");
      }
    }
  };

  return (
    <>
      {fileUploadStatus ? (
        <FileUploadStatus
          fileName={fileName}
          type={fileUploadStatus}
          customClass="mb-4"
          onClick={() => setFileUploadStatus("")}
        />
      ) : (
        <div className={customClass}>
          <div className={`${style.fileUploadBtn}`}>
            <input
              id={inputId}
              type="file"
              accept={accept}
              onChange={handleFileUpload}
              disabled={disabled}
            />
            <p>
              {label}{" "}
              <i>
                <FileUploadIcon />
              </i>
            </p>
          </div>
          {error}
        </div>
      )}
    </>
  );
}
