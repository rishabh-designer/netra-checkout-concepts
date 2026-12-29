import React from "react";

import { Skeleton } from "@mui/material";

import style from "./style.module.css";

export default function PaymentLoaderCard() {
  return (
    <>
      <div className="d-none d-lg-block">
        <Skeleton
          variant="rounded"
          width={573}
          height={36}
          style={{ maxWidth: "100%" }}
          className="mb-3"
        />
        <Skeleton
          variant="rounded"
          width={476}
          height={16}
          style={{ maxWidth: "100%" }}
          className="mb-2"
        />
        <Skeleton
          variant="rounded"
          width={385}
          height={16}
          style={{ maxWidth: "100%" }}
          className="mb-5"
        />
      </div>
      <div className={style.loaderList}>
        <Skeleton
          variant="rounded"
          width={350}
          height={20}
          style={{ maxWidth: "100%" }}
          className="mb-3"
        />
        <Skeleton
          variant="rounded"
          width={550}
          height={4}
          style={{ maxWidth: "100%" }}
          className="mb-3"
        />
        <ul>
          <li>
            <Skeleton
              variant="rounded"
              width={16}
              height={16}
            />
            <Skeleton
              variant="rounded"
              width={340}
              height={18}
              style={{ maxWidth: "100%" }}
            />
          </li>
          <li>
            <Skeleton
              variant="rounded"
              width={16}
              height={16}
            />
            <Skeleton
              variant="rounded"
              width={310}
              height={18}
              style={{ maxWidth: "100%" }}
            />
          </li>
          <li>
            <Skeleton
              variant="rounded"
              width={16}
              height={16}
            />
            <Skeleton
              variant="rounded"
              width={340}
              height={18}
              style={{ maxWidth: "100%" }}
            />
          </li>
          <li>
            <Skeleton
              variant="rounded"
              width={16}
              height={16}
            />
            <Skeleton
              variant="rounded"
              width={380}
              height={18}
              style={{ maxWidth: "100%" }}
            />
          </li>
          <li>
            <Skeleton
              variant="rounded"
              width={16}
              height={16}
            />
            <Skeleton
              variant="rounded"
              width={235}
              height={18}
              style={{ maxWidth: "100%" }}
            />
          </li>
          <li>
            <Skeleton
              variant="rounded"
              width={16}
              height={16}
            />
            <Skeleton
              variant="rounded"
              width={247}
              height={18}
              style={{ maxWidth: "100%" }}
            />
          </li>
        </ul>
      </div>
    </>
  );
}
