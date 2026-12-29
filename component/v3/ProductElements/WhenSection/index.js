import React from "react";
import { Container } from "react-bootstrap";

import WhenCard from "@/component/v3/ProductElements/WhenCard";

import style from "./style.module.css";

export default function WhenSection({ title, description, list, fileName }) {
  return (
    <section className={style.whenBlock}>
      <Container>
        <div className={style.whenInner}>
          <WhenCard
            title={title}
            description={description}
            items={list}
            fileName={fileName}
          />
        </div>
      </Container>
    </section>
  );
}
