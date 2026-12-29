import React from "react";

import { Container } from "react-bootstrap";

import WhatIsCard from "@/component/v3/ProductElements/WhatIsCard";

import style from "./style.module.css";

export default function WhatIsSection({ title, description, fileName }) {
  return (
    <section className={style.whatIsBlock}>
      <Container>
        <div className={style.whatIsInner}>
          <WhatIsCard
            title={title}
            description={description}
            fileName={fileName}
          />
        </div>
      </Container>
    </section>
  );
}
