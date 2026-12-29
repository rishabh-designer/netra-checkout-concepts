import React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import ScrollToButton from "@/component/v3/ScrollToButton";
import Progress from "@/component/v3/FormElements/Progress";

import SpamIcon from "@/component/v3/Icons/SpamIcon";

import style from "./style.module.css";

export default function FormFooter({ customClass, width, spamTitle, text, now, children }) {
  const router = useRouter();

  const handleDisclaimerClick = () => {
    router.push("/", "/", { shallow: true }).then(() => {
      const scrollToSection = document.getElementById("productBlock");
      if (scrollToSection) {
        scrollToSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  };
  return (
    <>
      <div className={`${style.cmmnFrmFtr} ${customClass} ${width === "full" ? style.cmmnFrmFullFtr : ""} ${spamTitle ? style.cmmnFrmSpamFtr : ""}`}>
        {spamTitle ? (
          <div className={style.spamDiv}>
            <i>
              <SpamIcon />
            </i>
            <span>{spamTitle}</span>
          </div>
        ) : null}
        {children ? (
          <>
            {children}
          </>
        ) : (
          <>
            <p className="font12-m text-gray-light">By continuing, I agree with the <Link className="text-blue" href="/terms-and-conditions">Terms of Use</Link> & <Link className="text-blue" href="/privacy-policy">Privacy Policy</Link>.</p>
            {/* <p>
              By clicking on "{text ? text : "Continue"}", you agree to our{" "}
              <Link href="/privacy-policy">Privacy Policy</Link> as well as our{" "}
              <Link href="/terms-and-conditions">Terms of Use</Link> and{" "}
              <ScrollToButton link="Disclaimer" scrollTo="disclaimer" />
            </p> */}
            {/*<div className="mt-3">
              <Progress
                now={now}
                size="small"
                radius="true"
                width={280}
                align="center"
              />
            </div>*/}
          </>
        )}
      </div>
    </>
  );
}
