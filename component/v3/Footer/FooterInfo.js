import React from "react";
import Link from "next/link";

import BIFtrLogo from "@/component/v3/Icons/BIFtrLogo";

import style from "./style.module.css";

const CITIES = [
  { name: "Indore", href: "https://share.google/5zf4dTzbX36TioIeK" },
  { name: "Bengaluru", href: "https://share.google/2NMumMjaY9nedUgTV" },
  { name: "Mumbai", href: "https://share.google/56HnKlC8mLySdLpSn" },
  { name: "Gurugram", href: "https://share.google/yq5hTKUeCivG87Ek4" },
  { name: "Ahmedabad", href: "https://share.google/WO2J5hJcllzb868av" },
];

function CityDivider() {
  return (
    <svg
      className={style.ftrCityDivider}
      width="10"
      height="4"
      viewBox="0 0 12 5"
      fill="none"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M2.12102 1.86351C2.38764 1.86351 2.60377 1.64737 2.60377 1.38075C2.60377 1.11413 2.81991 0.897989 3.08653 0.897989L4.13663 0.897989C4.38421 0.897989 4.58491 0.697289 4.58491 0.449713C4.58491 0.202137 4.78561 0.00143671 5.03318 0.00143671H6.96682C7.21439 0.00143671 7.41509 0.202137 7.41509 0.449713C7.41509 0.697289 7.61579 0.897989 7.86337 0.897989H9.13988C9.4065 0.897989 9.62264 1.11413 9.62264 1.38075C9.62264 1.64737 9.83878 1.86351 10.1054 1.86351L11.4253 1.86351C11.7427 1.86351 12 2.12081 12 2.43822C12 2.75562 11.7427 3.01293 11.4253 3.01293H10.1054C9.83878 3.01293 9.62264 3.22907 9.62264 3.49569C9.62264 3.76231 9.4065 3.97845 9.13988 3.97845H7.86337C7.61579 3.97845 7.41509 4.17915 7.41509 4.42672C7.41509 4.6743 7.21439 4.875 6.96682 4.875H5.03318C4.78561 4.875 4.58491 4.6743 4.58491 4.42672C4.58491 4.17915 4.38421 3.97845 4.13663 3.97845H3.08653C2.81991 3.97845 2.60377 3.76231 2.60377 3.49569C2.60377 3.22907 2.38764 3.01293 2.12102 3.01293H0.574713C0.257307 3.01293 0 2.75562 0 2.43822C0 2.12081 0.257308 1.86351 0.574713 1.86351H2.12102ZM4.86792 2.4269C4.86792 2.69977 5.08913 2.92098 5.362 2.92098L6.69461 2.92098C6.96748 2.92098 7.18868 2.69977 7.18868 2.4269C7.18868 2.15403 6.96748 1.93283 6.69461 1.93283H5.362C5.08913 1.93283 4.86792 2.15403 4.86792 2.4269Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function FooterInfo({ customClass }) {
  return (
    <div className={`${style.ftrLftInfo} ${customClass || ""}`}>
      <div className={style.ftrLogo}>
        <Link href="/" aria-label="BimaKavach Logo">
          <BIFtrLogo />
        </Link>
      </div>
      <div className={style.ftrCitiesRow}>
        {CITIES.map((city, idx) => (
          <React.Fragment key={city.name}>
            {/* <Link
              className={style.ftrCity}
              href={city.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`BimaKavach ${city.name} location on Google Maps`}
            > */}
            <span className={style.ftrCity}>{city.name}</span>
            {/* </Link> */}
            {idx < CITIES.length - 1 && <CityDivider />}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
