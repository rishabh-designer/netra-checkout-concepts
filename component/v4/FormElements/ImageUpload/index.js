import React, { useState } from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import style from "./style.module.css";
import UploadIcon from "@/component/v4/Icons/UploadIcon";

export default function ImageUpload({
  fileName,
  fileKey,
  onUpload,
  onRemove,
  label,
  title,
  required = true,
  validExtensions = [".pdf", ".png", ".jpg", ".jpeg", ".webp"],
  maxSize = 5 * 1024 * 1024, // in MB
  disabled = false,
}) {
  const [uploadError, setUploadError] = useState(null);
  const fileInputRef = React.useRef(null);

  const handleFileChange = (e) => {
    setUploadError(null);
    const files = e.target.files;
    if (files && files.length > 0) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.size > maxSize) {
          setUploadError({ message: `${file.name} is larger than 5MB`, type: "size" });
          toast.error("File must be below 5 MB");
          return;
        }
        const fileExtension = "." + file.name.split(".").pop().toLowerCase();
        if (!validExtensions.includes(fileExtension)) {
          setUploadError({
            message: `File must be ${validExtensions.join(", ").toUpperCase()}`,
            type: "type",
          });
          toast.error(`File must be ${validExtensions.join(", ").toUpperCase()}`);
          return;
        }
      }
      onUpload(e.target.files, fileKey);
    }
  };

  const handleTryAgain = (e) => {
    e.stopPropagation();
    setUploadError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    onRemove(fileKey);
  };

  const isSuccess = !!fileName && !uploadError;
  const isError = !!uploadError;

  const boxClass = isSuccess
    ? `${style.imgUploadBox} ${style.imgUploadSuccess}`
    : isError
    ? `${style.imgUploadBox} ${style.imgUploadError}`
    : `${style.imgUploadBox} ${style.imgUploadDefault}`;

  return (
    <div className={style.imgUploadWrap}>
      {label && (
        <div className={style.imgUploadLabel}>
          {label}
          {required && <span>*</span>}
        </div>
      )}
      <div className={boxClass}>
        {!isSuccess && !isError && (
           <input
              ref={fileInputRef}
              type="file"
              accept={validExtensions.join(", ")}
              onChange={handleFileChange}
            />
        )}

        {/* Default state */}
        {!isSuccess && !isError && (
          <>
            <i className={style.imgUploadIllustration}>
              <Image
                src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/uploadFileIcon.webp`}
                width={80}
                height={80}
                alt=""
              />
            </i>
            <div className={style.imgUploadTitleRow}>
              <i className={style.imgUploadTitleIcon}><UploadIcon /></i>
              <p className={`${style.imgUploadTitle} ${style.imgUploadTitleDefault}`}>
                Upload {label || "Document"}
              </p>
            </div>
            <p className={style.imgUploadSubtitle}>
              click to browse or drag and drop the file here
            </p>
          </>
        )}

        {/* Success state */}
        {isSuccess && (
          <>
            <i className={style.imgUploadIllustration}>
              <Image
                src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/uploadedFileIcon.webp`}
                width={80}
                height={80}
                alt=""
              />
            </i>
            <p className={`${style.imgUploadTitle} ${style.imgUploadTitleSuccess}`}>
              Successfully Uploaded!
            </p>
            <p className={style.imgUploadSubtitle}>
              <span className={style.imgUploadFilenamePrimary}>{fileName}</span>
              {" "}has been uploaded.
            </p>
            <button type="button" className={style.imgUploadBtn} onClick={handleRemove}>
              Cancel and Upload again
            </button>
          </>
        )}

        {/* Error state */}
        {isError && (
          <>
            <i className={style.imgUploadIllustration}>
              <Image
                src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/failedFileIcon.webp`}
                width={80}
                height={80}
                alt=""
              />
            </i>
            <p className={`${style.imgUploadTitle} ${style.imgUploadTitleError}`}>
              Upload Failed
            </p>
            <p className={style.imgUploadSubtitle}>
              {uploadError.message}
            </p>
            <button type="button" className={style.imgUploadBtn} onClick={handleTryAgain}>
              Try Again
            </button>
          </>
        )}
      </div>
    </div>
  );
}
