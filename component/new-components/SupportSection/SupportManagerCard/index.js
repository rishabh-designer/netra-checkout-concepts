import React from "react";
import Image from "next/image";

import ButtonItem from "@/component/v3/Button";

import styles from "./SupportManagerCard.module.css";

export default function SupportManagerCard({
  image,
  name,
  role,
  body,
  onCtaClick,
}) {
  return (
    <div className={styles.supportMngrCard}>
      <div className={styles.supportMngrHdr}>
        <i>
          <Image
            src={image}
            width={48}
            height={48}
            alt={name}
          />
        </i>
        <div>
          <h3 className="font24-b">{name}</h3>
          <p className="font16-m text-gray-light">{role}</p>
        </div>
      </div>
      <div className={styles.supportMngrBody}>
        <p className="font16-m">{body}</p>
      </div>
      <div className={styles.supportMngrFtr}>
        <ButtonItem
          title={`Contact ${name}`}
          variante="secondary"
          size="normal"
          rightIcon={<SupportContactIcon />}
          onClick={onCtaClick}
          className="w-100"
        />
      </div>
    </div>
  );
};

const SupportContactIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clip-path="url(#clip0_2533_26988)">
      <path d="M15.7299 9.9875V9.12447C15.7299 7.67783 15.1553 6.29045 14.1323 5.26752C13.1094 4.2446 11.722 3.66992 10.2754 3.66992C8.82875 3.66992 7.44137 4.2446 6.41844 5.26752C5.39552 6.29045 4.82084 7.67783 4.82084 9.12447V9.9875C4.18518 10.2674 3.66497 10.7572 3.34728 11.3748C3.0296 11.9925 2.93373 12.7005 3.07573 13.3804C3.21773 14.0603 3.58897 14.6707 4.12731 15.1096C4.66565 15.5484 5.33841 15.7891 6.03297 15.7911C6.35444 15.7911 6.66275 15.6634 6.89007 15.4361C7.11738 15.2088 7.24509 14.9005 7.24509 14.579V10.9426C7.24509 10.6212 7.11738 10.3129 6.89007 10.0856C6.66275 9.85823 6.35444 9.73053 6.03297 9.73053V9.12447C6.03297 7.99931 6.47993 6.92023 7.27554 6.12462C8.07115 5.32901 9.15023 4.88204 10.2754 4.88204C11.4006 4.88204 12.4796 5.32901 13.2752 6.12462C14.0708 6.92023 14.5178 7.99931 14.5178 9.12447V9.73053C14.1963 9.73053 13.888 9.85823 13.6607 10.0856C13.4334 10.3129 13.3057 10.6212 13.3057 10.9426V14.579H11.4875C11.3268 14.579 11.1726 14.6429 11.059 14.7565C10.9453 14.8702 10.8815 15.0243 10.8815 15.1851C10.8815 15.3458 10.9453 15.5 11.059 15.6136C11.1726 15.7273 11.3268 15.7911 11.4875 15.7911H14.5178C15.2124 15.7891 15.8851 15.5484 16.4235 15.1096C16.9618 14.6707 17.3331 14.0603 17.4751 13.3804C17.6171 12.7005 17.5212 11.9925 17.2035 11.3748C16.8858 10.7572 16.3656 10.2674 15.7299 9.9875ZM6.03297 14.579C5.55075 14.579 5.08829 14.3875 4.74732 14.0465C4.40634 13.7055 4.21478 13.243 4.21478 12.7608C4.21478 12.2786 4.40634 11.8162 4.74732 11.4752C5.08829 11.1342 5.55075 10.9426 6.03297 10.9426V14.579ZM14.5178 14.579V10.9426C15 10.9426 15.4625 11.1342 15.8035 11.4752C16.1444 11.8162 16.336 12.2786 16.336 12.7608C16.336 13.243 16.1444 13.7055 15.8035 14.0465C15.4625 14.3875 15 14.579 14.5178 14.579Z" fill="currentColor" stroke="currentColor" stroke-width="0.363636" />
    </g>
    <defs>
      <clipPath id="clip0_2533_26988">
        <rect width="16.3636" height="14.5455" fill="currentColor" transform="translate(2.27344 2.73047)" />
      </clipPath>
    </defs>
  </svg>

);