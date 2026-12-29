import React from "react";

import TickIcon from "@/component/Icons/Tick";

import style from "./style.module.css";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export default function ProposalFormHeading(props) {
  const {
    title,
    filled,
    section_fill = "not filled",
    upcomming = false,
    onClick = () => {},
  } = props;

  const renderIcon = () => {
    if (section_fill === "complete")
      return (
        <Image
          src={`/icons/completed.jpg`}
          className="text-start"
          width={30}
          height={30}
          alt={section_fill}
          loading="lazy"
          fetchPriority="low"
          title={section_fill}
        />
      );
    if (section_fill === "half")
      return (
        <Image
          src={`/icons/half.png`}
          className="text-start"
          width={40}
          height={40}
          alt={section_fill}
          loading="lazy"
          fetchPriority="low"
          title={section_fill}
        />
      );
    if (section_fill === "not filled")
      return (
        <Image
          src={`/icons/no-filled.jpg`}
          className="text-start"
          width={30}
          height={30}
          alt={section_fill}
          loading="lazy"
          fetchPriority="low"
          title={section_fill}
        />
      );
    return null;
  };

  return (
    <>
      <div
        className={`${style.qstnHdng} ${
          filled == "true" ? style.qstnFlldHdng : ""
        }`}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
        onClick={onClick}
      >
        <h3>
          {!upcomming && filled == "true" ? <TickIcon /> : null} {title}
        </h3>
        {renderIcon()}
      </div>
    </>
  );
}
