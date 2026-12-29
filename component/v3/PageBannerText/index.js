import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import { Container } from "react-bootstrap";

import Breadcrumbs from "@/component/v3/Breadcrumbs";

import style from "./style.module.css";

export default function PageBannerText({ rotateLogo, breadcrumb, title, description, children }) {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: breadcrumb }
  ];
  return (
    <>
      <section className={style.pageBannerTextBlock}>
        <Container>
          <div className={style.bnrCntntDiv}>
            {rotateLogo === true ? (
              <div className={style.bnrLogo}>
                <Image
                  src={`https://${NEXT_IMAGE_BASE_URL}/v3/badgeShieldYellow.svg`}
                  width={37}
                  height={44}
                  alt="Simple Digital & Transparent"
                  className={style.bnrImg}
                />
              </div>
            ) : null }
            <div className={style.bnrBrdsCmb}>
              <Breadcrumbs
                breadcrumbs={breadcrumbs}
                align="center"
              />
            </div>
            <div className={style.bnrText}>
              <h1 dangerouslySetInnerHTML={{ __html: title }}></h1>
              {description ? <p dangerouslySetInnerHTML={{ __html: description }}></p> : null }
            </div>
            {children ? (
              <div className={style.bnrBtns}>
                {children}
              </div>
            )
            : null }
          </div>
        </Container>
      </section>
    </>
  );
}
