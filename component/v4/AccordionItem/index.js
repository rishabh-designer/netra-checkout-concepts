import React from "react";

import Accordion from "react-bootstrap/Accordion";

import style from "./style.module.css";

const AccordionItem = ({ id, icon, title, content, children, isHide = false }) => {
  return (
    <Accordion.Item
      className={style.accrdnItem}
      eventKey={id.toString()}
      style={{ display: isHide ? "none" : "block" }}
    >
      <Accordion.Header className={style.accrdnHdr}>{icon && <i>{icon}</i>}{title}</Accordion.Header>
      <Accordion.Body className={style.accrdnCntnt}>
        {children ? (
          children
        ) : (
          <div dangerouslySetInnerHTML={{ __html: content }}></div>
        )}
      </Accordion.Body>
    </Accordion.Item>
  );
};

export default AccordionItem;
