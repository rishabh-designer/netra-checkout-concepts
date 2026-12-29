import React from "react";
import Link from "next/link";
import Image from "next/image";
import style from "./style.module.css";

export default function LPHeader() {
  return (
    <header className={style.header}>
      <Link href="/" className={style.logo} aria-label="Go to homepage">
        <Image
          src="/images/v4/bk-logo.svg"
          width={176}
          height={20}
          alt="BimaKavach"
          priority
        />
      </Link>
    </header>
  );
}
