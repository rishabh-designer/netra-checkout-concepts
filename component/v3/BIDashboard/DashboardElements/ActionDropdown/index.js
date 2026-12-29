import React, { useEffect, useRef, useState } from "react";

import DotsIcon from "@/component/v3/Icons/DotsIcon";

import style from "./style.module.css";
import CheckBorderIcon from "@/component/v4/Icons/CheckBorderIcon";
import ActionDots from "@/pages/dashboard/components/Icons/ActionDots";
import ActionCross from "@/pages/dashboard/components/Icons/ActionCross";

export default function ActionDropdown(props) {
  const { menuItems } = props;
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!wrapperRef.current) return;
      if (!wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleAction = (action) => {
    if (action && typeof action === "function") {
      action();
    }
  };
  return (
    <>
      <div className={style.actions} ref={wrapperRef}>
        <button
          className={style.actionButton}
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <i>
            {isOpen ? (
              <ActionCross />
            ) : (
              <ActionDots />
            )}
          </i>
        </button>

        {isOpen && (
          <div className={style.actionCntnt}>
            {menuItems.map((item, index) => {
              const baseClass = item?.isDanger ? style.linkDanger : style.link;
              const className = item?.className
                ? `${baseClass} ${item.className}`
                : baseClass;
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => {
                    handleAction(item.action);
                    setIsOpen(false);
                  }}
                  disabled={item.disabled}
                  style={item.style}
                  className={className}
                >
                  {item.label}
                  <i>
                    <CheckBorderIcon />
                  </i>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
