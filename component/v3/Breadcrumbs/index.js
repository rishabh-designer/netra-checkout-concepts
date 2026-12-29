import React from "react";
import Link from "next/link";

import ArrowRight from "@/component/v3/Icons/ArrowRight";

import style from "./style.module.css";

export default function Breadcrumbs(props) {
  const { theme, align, breadcrumbs } = props;
  return (
    <>
      <div className={`${style.brdcmbCol} ${theme === "dark" ? style.dark : ""} ${align === "center" ? style.center : ""}`}>
        {breadcrumbs.map((breadcrumb, index) => (
          <React.Fragment key={index}>
            {breadcrumb.href ? (
              <Link className="font12-b" href={breadcrumb.href}>{breadcrumb.label}</Link>
            ) : (
              <span className={`font12-b ${theme === "dark" ? "text-white" : ""}`}>{breadcrumb.label}</span>
            )}
            {index < breadcrumbs.length - 1 && <i>/</i>}
          </React.Fragment>
        ))}
      </div>
    </>
  );
}
