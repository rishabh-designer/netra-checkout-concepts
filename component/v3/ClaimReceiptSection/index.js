import React, { useContext, useState } from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import { Container } from "react-bootstrap";

import Breadcrumbs from "@/component/v3/Breadcrumbs";
import BadgeCard from "@/component/v3/BadgeCard";

import CopyIcon from "@/component/v3/Icons/CopyIcon";

import style from "./style.module.css";

export default function ClaimReceiptSection({ IdOfClaim, iconOfPolicy, nameOfPolicy, numberOfPolicy, nameOfCompany }) {
  const breadcrumbs = [{ label: "Home", href: "/" }, { label: "Claims", href: "/claims" }, { label: "File a Claim", href: "/claims" }, { label: "Claim Receipt" }];

  return (
    <>
      <section className={`${style.claimReceiptOuter}`}>
        <Container>
          <div className="d-none d-md-block">
            <Breadcrumbs breadcrumbs={breadcrumbs} align="center" />
          </div>
          <div className={style.claimReceiptContent}>
            <div className={style.claimReceiptLft}>
              <h2>Congratulations!<br/>Your Claim is now</h2>
              <div className="d-flex mt-4">
                <BadgeCard title="Intimated" variant="primary" />
              </div>
              <p>A Bima Relationship Manager will reach out to you as early as possible</p>
              <div className={style.claimReceiptBadgeIconCol}>
                <Image
                  src={`https://${NEXT_IMAGE_BASE_URL}/v3/badgeShieldYellow.svg`}
                  width={37}
                  height={44}
                  alt="Simple Digital & Transparent"
                  className={style.claimReceiptBadgeIcon}
                />
              </div>
            </div>
            <div className={style.claimReceiptRght}>
              <div className={style.claimReceipList}>
                <ul>
                  {/* <li>
                    <h4>Claim ID</h4>
                    <p>{IdOfClaim} <span><CopyIcon /></span></p>
                  </li> */}
                  <li>
                    <h4>Insurance Policy</h4>
                    <p>
                      <i>
                        <Image
                          src={iconOfPolicy}
                          width={20}
                          height={20}
                          alt={nameOfPolicy}
                        />
                      </i> {nameOfPolicy}</p>
                  </li>
                  <li>
                    <h4>Policy Number</h4>
                    <p>{numberOfPolicy} <span><CopyIcon /></span></p>
                  </li>
                  <li>
                    <h4>Company Name</h4>
                    <p>{nameOfCompany}</p>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
