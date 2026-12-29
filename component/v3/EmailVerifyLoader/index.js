import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import ButtonItem from "@/component/v3/Button";

import ArrowRight from "@/component/v3/Icons/ArrowRight";

import style from "./style.module.css";

export default function EmailVerifyLoader(props) {
  const router = useRouter();
  
  const handleLoginToggle = () => {
    router.push('/dashboard/login/')
  };
  return (
    <>
      <section className={style.emailVerifyLoaderBlock}>
        <div className={`${style.emailVerifyLoaderCol}`}>
          <div className={style.emailVerifyLoaderHdr}>
            <div className={style.emailVerifyLoaderLogo}>
              <Image
                className={style.emailVerifyLoaderLogoImg}
                src={`https://${NEXT_IMAGE_BASE_URL}/v3/emailVerify/emailLoadingBadgeShield.svg`}
                width={44}
                height={51}
                alt="Simple Digital & Transparent"
              />
            </div>
          </div>
          <div className={style.emailVerifyLoaderBdy}>
            <h3>Good news, <i>{props.name}!</i><br/>
            <span>Your Account is Secure</span></h3>
            <p>Please click below to go to the login page and access your dashboard.</p>
          </div>
          <div className={style.emailVerifyLoaderFtr}>
            <ButtonItem
              title="Continue"
              variante="orange"
              size="medium"
              rightIcon={<ArrowRight />}
              onClick={handleLoginToggle}
            />
          </div>
        </div>
      </section>
    </>
  );
}
