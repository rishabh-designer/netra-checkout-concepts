import React from "react";
import { Skeleton } from "@mui/material";

import style from "./style.module.css";

export default function PolicySkeleton(props) {

  return (
    <>
      <div className={`${style.policyCard}`}>
        <div className={`${style.policyHdr}`}>
          <div className="d-flex align-items-center justify-content-between gap-3">
            <Skeleton
              width={120}
              height={40}
              variant="rounded"
              style={{ maxWidth: "100%" }}
            />
            <Skeleton
              width={160}
              height={24}
              variant="rounded"
              style={{ maxWidth: "100%" }}
            />
          </div>
        </div>
        <div className={`${style.policyBody}`}>
          <div>
            <Skeleton
              width={260}
              height={35}
              variant="rounded"
              style={{ maxWidth: "100%", borderRadius: "32px" }}
            />
            <Skeleton
              width={130}
              height={26}
              variant="rectangular"
              style={{ maxWidth: "100%" }}
              className="my-2"
            />
            <div className="d-flex align-items-center gap-2">
              <Skeleton
                width={16}
                height={16}
                variant="circular"
                style={{ maxWidth: "100%" }}
              />
              <Skeleton
                width={200}
                height={20}
                variant="rectangular"
                style={{ maxWidth: "80%" }}
              />
            </div>
            <div className="d-flex align-items-center gap-2 my-2">
              <Skeleton
                width={16}
                height={16}
                variant="circular"
                style={{ maxWidth: "100%" }}
              />
              <Skeleton
                width={160}
                height={20}
                variant="rectangular"
                style={{ maxWidth: "80%" }}
              />
            </div>
            <div className="d-flex align-items-center gap-2">
              <Skeleton
                width={16}
                height={16}
                variant="circular"
                style={{ maxWidth: "100%" }}
              />
              <Skeleton
                width={260}
                height={20}
                variant="rectangular"
                style={{ maxWidth: "80%" }}
              />
            </div>
          </div>
          <div className="d-md-flex align-items-end" style={{ flexDirection: "column" }}>
            <Skeleton
              width={170}
              height={30}
              variant="rounded"
              style={{ maxWidth: "100%", borderRadius: "32px" }}
            />
            <Skeleton
              width={160}
              height={35}
              variant="rectangular"
              style={{ maxWidth: "100%" }}
              className="my-2"
            />
            <Skeleton
              width={200}
              height={64}
              variant="rounded"
              style={{ maxWidth: "100%", borderRadius: "14px" }}
            />
          </div>
        </div>
        <div className={`${style.policyFtr}`}>
          <Skeleton
            width={116}
            height={20}
            variant="rectangular"
            style={{ maxWidth: "100%" }}
          />
          <Skeleton
            width={130}
            height={20}
            variant="rectangular"
            style={{ maxWidth: "100%" }}
          />
        </div>
      </div>
    </>
  );
}
