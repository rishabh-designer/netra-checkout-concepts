import { Col, Row } from "react-bootstrap";
import Image from "next/image";

import BadgeCard from "@/component/v3/BadgeCard";
import List from "./List";
import ButtonItem from "@/component/v3/Button";
import ScrollToButton from "@/component/v3/ScrollToButton";
import BookACallButton from "@/component/v3/BookACallButton";

import style from "./style.module.css";

export default function RiskCard({
  title,
  description,
  variant,
  riskPoint,
  badge,
  bookACall,
  image,
}) {
  return (
    <div
      className={`${style.cardContainer} ${
        variant === "secondary" && style.secondary
      }`}
    >
      <div className={style.header}>
        <h3 className={style.riskCardTitle}>{title}</h3>
        <BadgeCard title={badge} variant={variant} />
      </div>
      <p className={`${style.riskCardDescription} ${style.animation}`}>
        {description}
      </p>
      <Row className={style.rowConainter}>
        <Col lg="7">
          <List list={riskPoint} variant={variant} />
          <div className={style.bottomContainer}>
            {bookACall === true ? (
              <BookACallButton
                variant="secondary"
                size="medium"
              />
            ) : (
              <ScrollToButton
                title="Get Quotes"
                size="medium"
              />
            )}
          </div>
        </Col>
        <Col>
          <Image
            alt={title}
            src={image}
            width={280}
            height={414}
            className={style.image}
          />
        </Col>
      </Row>
    </div>
  );
}
