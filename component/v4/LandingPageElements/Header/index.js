import React, { useState, useContext } from "react";
import Link from "next/link";
import StateContext from "@/StateContext";

import { Container } from "react-bootstrap";

import BIHdrLogo from "@/component/v3/Icons/BIHdrLogo";

import style from "./style.module.css";

export default function Header() {
  const { scrollDirection } = useContext(StateContext);

  const [show, setShow] = useState(false);

  let scrollClass = "";
  if (scrollDirection === "up") scrollClass = style.headerDown;
  if (scrollDirection === "down") scrollClass = style.headerUp;

  return (
    <>
      <div className={`${style.headerLpBlock} ${show ? style.show : ""} ${scrollClass}`}>
        <Container>
          <div className={style.hdrLpLogo}>
            <Link href="/" aria-label="Go to the homepage">
              <i>
                <BIHdrLogo />
              </i>
            </Link>
          </div>
        </Container >
      </div>
    </>
  );
}