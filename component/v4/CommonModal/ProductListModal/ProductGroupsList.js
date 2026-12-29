import React, { useContext, useState } from "react";
import Link from "next/link";
import StateContext from "@/StateContext";

import style from "./style.module.css";

function ChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M5.5 3L10.5 8L5.5 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ProductGroupsList({ onItemClick }) {
  const { productGroups, URL } = useContext(StateContext);
  const [openGroupId, setOpenGroupId] = useState(null);

  const toggleGroup = (id) => {
    setOpenGroupId((prev) => (prev === id ? null : id));
  };

  return (
    <div className={style.groups}>
      {(productGroups || []).map((group) => {
        const isOpen = openGroupId === group.id;
        return (
          <div key={group.id} className={style.group}>
            <button
              type="button"
              className={style.groupHeader}
              onClick={() => toggleGroup(group.id)}
              aria-expanded={isOpen}
            >
              <h5 className={style.groupTitle}>{group.name.split(" ")[0]}</h5>
              <span
                className={`${style.groupArrow} ${isOpen ? style.groupArrowOpen : ""}`}
                aria-hidden="true"
              >
                <ChevronRight />
              </span>
            </button>
            <div
              className={`${style.groupContent} ${isOpen ? style.groupContentOpen : ""}`}
            >
              <div className={style.groupCard}>
                {group.image ? (
                  <img
                    src={group.image}
                    alt=""
                    aria-hidden="true"
                    className={style.groupImage}
                    loading="lazy"
                  />
                ) : null}
              </div>
              <ul className={style.productList}>
                {(group.products || []).map((product) => {
                  const link = URL[product.shortName] || "/";
                  const name = product.name.replace(/Insurance|Policy/g, "").trim();
                  return (
                    <li key={product.id} className={style.productItem}>
                      <Link
                        href={link}
                        className={style.productLink}
                        onClick={onItemClick}
                      >
                        <span className={style.productName}>{name}</span>
                        <span className={style.productArrow} aria-hidden="true">
                          <ChevronRight />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        );
      })}
    </div>
  );
}
