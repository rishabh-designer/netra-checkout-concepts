import React from "react";
import Image from "next/image";

import styles from "./SupportExpertList.module.css";

export default function SupportExpertList({
  items = []
}) {
  return (
    <div className={styles.supportExpertList}>
      {items.map((item, index) => (
        <div key={index} className={styles.supportExpertItem}>
          <a
            href={item.href || "#"}
            onClick={async (event) => {
              if (!item.onClick) return;
              event.preventDefault();
              await item.onClick(event);
              if (item.href) {
                window.location.href = item.href;
              }
            }}
          >
            <div className={styles.supportExpertInfo}>
              <i>
                {item.image && (
                  <Image
                    src={item.image}
                    width={48}
                    height={48}
                    alt={item.name}
                  />
                )}
              </i>
              <div>
                <h4 className="font18-b">{item.name}</h4>
                <p className="font16-m text-gray-light">
                  {item.designation}
                </p>
              </div>
            </div>
            <div className={styles.supportExpertIcon}>
              <SupportCallIcon />
            </div>
          </a>
        </div>
      ))}
      <p className="font14-m text-secondaryLight">24/7 for emergencies, Mon–Fri, 8 AM–8 PM EST for general help</p>
      <p className="font14-m text-secondaryLight">Keep your policy details ready. Speak to a real person. Get quick, clear answers.</p>

    </div>
  );
};


const SupportCallIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1 12C1 21.75 6.879 23 12 23C17.121 23 23 21.75 23 12C23 2.25 17.122 1 12 1C6.878 1 1 2.25 1 12ZM6.419 14.051C6.667 13.293 7.28 12.699 8.061 12.462C8.95 12.19 9.916 12.419 10.578 13.059L10.681 13.158C11.16 12.991 11.821 12.552 12.194 12.194C12.562 11.819 13.004 11.17 13.174 10.696L13.078 10.599C12.429 9.942 12.197 8.983 12.473 8.098C12.714 7.325 13.314 6.718 14.079 6.474C14.96 6.191 15.912 6.43 16.526 7.055C16.587 7.104 17.998 8.296 17.643 10.212C17.299 11.95 16.06 13.842 14.97 14.958C13.854 16.023 11.949 17.276 10.185 17.589C8.358 17.914 7.176 16.673 7.028 16.507C6.371 15.86 6.137 14.922 6.421 14.052L6.419 14.051Z" fill="currentColor" />
  </svg>
);
