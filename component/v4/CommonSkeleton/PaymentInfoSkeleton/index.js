import React from "react";

import { Skeleton } from "@mui/material";

import ArrowRight from "@/component/v3/Icons/ArrowRight";

import style from "./style.module.css";

export default function PaymentInfoSkeleton() {

  return (
    <>
      <div className={style.pymntInfoSkeletonCol}>
        <Skeleton
          width={210}
          height={24}
          variant="rounded"
          style={{ maxWidth: "100%", borderRadius: "8px" }}
        />
        <div className={style.pymntInfoSkeletonList}>
          <div className={style.pymntInfoSkeletonItem}>
            <div>
              <Skeleton
                width={56}
                height={56}
                variant="rounded"
                style={{ maxWidth: "100%", borderRadius: "12px" }}
              />
              <div>
                <Skeleton
                  width={100}
                  height={23}
                  variant="rounded"
                  style={{ maxWidth: "100%", borderRadius: "8px" }}
                />
                <div className="d-none d-md-block mt-2">
                  <Skeleton
                    width={200}
                    height={12}
                    variant="rounded"
                    style={{ maxWidth: "100%", borderRadius: "8px" }}
                  />
                </div>
              </div>
            </div>
            <i className="text-gray">
              <ArrowRight />
            </i>
          </div>
          <div className={style.pymntInfoSkeletonItem}>
            <div>
              <Skeleton
                width={56}
                height={56}
                variant="rounded"
                style={{ maxWidth: "100%", borderRadius: "12px" }}
              />
              <div>
                <Skeleton
                  width={100}
                  height={23}
                  variant="rounded"
                  style={{ maxWidth: "100%", borderRadius: "8px" }}
                />
                <div className="d-none d-md-block mt-2">
                  <Skeleton
                    width={200}
                    height={12}
                    variant="rounded"
                    style={{ maxWidth: "100%", borderRadius: "8px" }}
                  />
                </div>
              </div>
            </div>
            <i className="text-gray">
              <ArrowRight />
            </i>
          </div>
          <div className={style.pymntInfoSkeletonItem}>
            <div>
              <Skeleton
                width={56}
                height={56}
                variant="rounded"
                style={{ maxWidth: "100%", borderRadius: "12px" }}
              />
              <div>
                <Skeleton
                  width={100}
                  height={23}
                  variant="rounded"
                  style={{ maxWidth: "100%", borderRadius: "8px" }}
                />
                <div className="d-none d-md-block mt-2">
                  <Skeleton
                    width={200}
                    height={12}
                    variant="rounded"
                    style={{ maxWidth: "100%", borderRadius: "8px" }}
                  />
                </div>
              </div>
            </div>
            <i className="text-gray">
              <ArrowRight />
            </i>
          </div>
        </div>
      </div>
    </>
  );
}
