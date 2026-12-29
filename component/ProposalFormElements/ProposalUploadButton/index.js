import React, { useState } from "react";

import UploadIcon from "@/component/Icons/FileUpload";

import style from "./style.module.css";
import {
  updateUserMandateLatter,
  updateUserPolicy,
  updateUserPolicyFile,
} from "@/services/clientService";
import { useSearchParams } from "next/navigation";

export default function ProposalUploadButton(props) {
  const {
    customClass,
    title,
    disable,
    btnText,
    onClick,
    uploadFileName = "",
  } = props;
  const [fileName, setFileName] = useState("");

  const searchParam = useSearchParams();
  const policyId = searchParam.get("policyId") || "";

  const handleFileUpload = async (event) => {
    if (event.target.files?.length) {
      setFileName(event.target.files[0].name);
      const formData = new FormData();
      formData.append("file", event.target.files[0]);
      formData.append("policyId", policyId);
      const res = await updateUserMandateLatter(formData);
      handleFileUploadChange(res);
    }
  };

  const handleFileUploadChange = async ({ imageUrl }) => {
    let body = {
      mandateLetter: imageUrl,
    };
    const res = await updateUserPolicy({ id: policyId, body });
    if (res) {
      props?.setIsSuccessFileUpload(true);
    }
  };

  return (
    <>
      <div className={`${style.prpslFileUpldDiv} ${customClass}`}>
        {title ? <p>{title}</p> : null}
        <div
          className={`${style.prpslFileUpldBtn} ${
            disable == "true" ? style.inActive : ""
          }`}
        >
          {disable == "true" ? (
            <label>
              {btnText} <UploadIcon />
            </label>
          ) : (
            <label>
              <input
                type="file"
                onChange={onClick ? onClick : handleFileUpload}
              />
              {btnText} <UploadIcon />
            </label>
          )}
        </div>
        <div className="mt-2">{uploadFileName || fileName}</div>
      </div>
    </>
  );
}
