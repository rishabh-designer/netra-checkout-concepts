import React from "react";

import MarineDeclarationCard from "@/component/new-components/MarineDeclarationCard";

import styles from "./RequestsDeclarationContainer.module.css";

export default function RequestsDeclarationContainer({
  isHorizontal,
  onMarineDeclarationClick = () => {},
}) {
  return (
    <section className={styles.rqstDclrtnBlock}>
      <div className={styles.container}>
        <MarineDeclarationCard
          isHorizontal={isHorizontal}
          actionClick={onMarineDeclarationClick}
        />
      </div>
    </section>
  );
};
