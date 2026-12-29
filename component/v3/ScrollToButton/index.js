import React from "react";
import { useRouter } from "next/router";

import ButtonItem from "@/component/v3/Button";

import style from "./style.module.css";

export default function ScrollToButton({ link, title, variant, size, rightIcon, className, scrollTo }) {
  const router = useRouter();

  const handleProductSectionClick = () => {
    router.push("/", "/", { shallow: true }).then(() => {
      const scrollToSection = document.getElementById("productBlock");
      if (scrollToSection) {
        scrollToSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  };

  const handleDisclaimerClick = () => {
    router.push("/terms-and-conditions", "/terms-and-conditions", { shallow: true }).then(() => {
      const scrollToSection = document.getElementById("DisclaimerOfWarranty");
      if (scrollToSection) {
        scrollToSection.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => {
          window.scrollBy(0, -100);
        }, 700); // Adjust the delay (in milliseconds) if needed
      }
    });
  };

  const handleProductFormClick = () => {
    const scrollToSection = document.getElementById("productFormBlock");
    if (scrollToSection) {
      scrollToSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      {link ? (
        <span className={style.link} onClick={scrollTo === "disclaimer" ? handleDisclaimerClick : handleProductSectionClick}>{link}</span>
      ) : (
        <ButtonItem
          title={title}
          variante={variant}
          size={size}
          {...(rightIcon ? { rightIcon } : {})}
          onClick={scrollTo === "form" ? handleProductFormClick : handleProductSectionClick}
          className={className}
        />
      )}
    </>
  );
}
