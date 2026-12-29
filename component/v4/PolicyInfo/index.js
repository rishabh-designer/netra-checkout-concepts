import React from "react";
import Image from "next/image";
import { Skeleton } from "@mui/material";

import EditIcon from "@/component/v3/Icons/EditIcon";

import { useRouter } from "next/router";

import EditDetailsModal from "./EditDetailsModal";
import style from "./style.module.css";

export default function PolicyInfo(props) {
  const router = useRouter();
  const { customClass, icon, title, list, isLoading, show, setShow } = props;

  const handleShow = () => {
    setShow(true);
  };

  const handleClose = (url) => {
    setShow(false);
    if (url) {
      router.replace(url);
    }
  };

  return (
    <>
      {/* Info card */}
      <div className={`${style.policyInfoCard} ${customClass || ""}`}>
        {/* Header */}
        <div className={style.policyInfoHdr}>
          <h5 className="d-none d-lg-block font18-eb m-0">
            Your Details
          </h5>
          <h5 className="d-lg-none font16-b text-black-regular m-0">
            {icon && (
              <i>
                <Image
                  src={icon}
                  width={56}
                  height={56}
                  alt={title || "Policy"}
                  loading="lazy"
                />
              </i>
            )}
            {title}
          </h5>
          <button
            id="user-l1-question-edit-details-btn"
            type="button"
            className={`font16-b text-secondary ${style.policyInfoEditBtn}`}
            onClick={handleShow}
          >
            Edit
            <i>
              <EditIcon />
            </i>
          </button>
        </div>

        {/* List */}
        {isLoading ? (
          <ul className={style.policyInfoList}>
            {[120, 160, 140, 100, 150].map((w, i) => (
              <li key={i} className={style.policyInfoItem}>
                <Skeleton width={w} height={14} variant="rounded" style={{ maxWidth: "100%" }} />
                <Skeleton width={w + 60} height={16} variant="rounded" style={{ maxWidth: "100%", marginTop: "4px" }} />
              </li>
            ))}
          </ul>
        ) : (
          <ul className={style.policyInfoList}>
            {list && list.length > 0 ? (
              list.map((item, index) => {
                const sanitizedId = item.question
                  .toLowerCase()
                  .replace(/\s+/g, "-")
                  .replace(/[^a-z0-9-_]/g, "");
                return (
                  <li
                    key={index}
                    id={`policy-info-item-${sanitizedId}`}
                    className={style.policyInfoItem}
                  >
                    <span className={style.policyInfoQuestion}>{item.question}</span>
                    <p className={style.policyInfoAnswer}>{item.answer}</p>
                  </li>
                );
              })
            ) : (
              <li className={style.policyInfoItem}>No data available</li>
            )}
          </ul>
        )}
      </div>

      {/* Edit L1 — centered modal */}
      <EditDetailsModal show={show} onClose={handleClose} />
    </>
  );
}
