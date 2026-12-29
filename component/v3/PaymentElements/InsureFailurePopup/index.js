import React, { useContext, useState } from "react";
import { useRouter } from "next/router";
import StateContext from "@/StateContext";
import { Modal, Row, Col } from "react-bootstrap";

import AddPOCBadge from "@/component/v3/BIDashboard/POCModal/POCModalElements/AddPOCBadge";
import PaymentStatusHeading from "../PaymentStatusHeading";
import PaymentStatusAlert from "../PaymentStatusAlert";
import PolicyCard from "@/component/v3/PolicyElements/PolicyCard";
import ButtonItem from "@/component/v3/Button";

import InterogationIcon from "@/component/v3/Icons/InterogationIcon";
import InformationIcon from "@/component/v3/Icons/InformationIcon";
import HomeIcon from "@/component/Icons/Home";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

import style from "./style.module.css";
import policy from "@/component/v3/PolicyElements/PolicyCard/style.module.css";

export default function InsureFailurePopup(props) {
  const { show, handleClose } = props;
  const { insurerQuote, selectedQuote, setSelectedQuote } =
    useContext(StateContext);
  const router = useRouter();

  const goToHomepage = () => {
    router.push("/");
  };

  const [selectedCardId, setSelectedCardId] = useState(null);

  return (
    <Modal show={show} centered className={style.alrtPlcyMdlOuter}>
      <Modal.Body className={style.alrtPlcyMdlBody}>
        <div className={style.alrtPlcyCntntOuter}>
          <div className={style.alrtPlcyCntnt}>
            <div>
              <AddPOCBadge
                icon={<InterogationIcon />}
                title="Quote Unavailable"
              />
              <PaymentStatusHeading
                title="The purchase of this quote could not be completed"
                description="Alternatively, you can return to the quotes page and complete the purchase of your policy from any other insurer of your choice."
                size="medium"
                titleColor={{ color: "var(--blackText)" }}
                customClass="mt-2 mt-lg-3"
              />
            </div>
            {/* <PaymentStatusAlert
              icon={<InformationIcon />}
              description="Please choose another Quote to proceed with payment."
              fill={true}
              customClass="d-none d-md-block"
            /> */}
          </div>
          {/* <Col md="auto" lg={6} xl="auto">
              <div className={style.alrtPlcyListOuter}>
                <div className={style.alrtPlcyListTtl}>
                  <h4>Choose Another Policy</h4>
                  <p>Please choose another Quote to proceed with payment</p>
                </div>
                <div className={style.alrtPlcyList}>
                  {insurerQuote.map((object) => (
                    <PolicyCard
                      key={object.insurer.id}
                      insurerId={object.insurer.id}
                      policyLogo={object.insurer.image}
                      title={object.insurer.fullName}
                      starFeature={object.starFeatures}
                      instant={selectedQuote.insurer.id != object.insurer.id}
                      exclusive={true}
                      price={"show"}
                      priceAmount={object.premium.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                      limitOfLiability={""}
                      onCardClick={() => setSelectedCardId(object.insurer.id)}
                      mobile={true}
                      type="select"
                      customClass={
                        selectedCardId === object.insurer.id
                          ? policy.selected
                          : ""
                      }
                      quoteUnvailable={
                        selectedQuote.insurer.id === object.insurer.id
                      }
                    />
                  ))}
                </div>
              </div>
            </Col> */}
          <div className={style.alrtPlcyCntntFtr}>
            {/* <ButtonItem
              title="Go To Home"
              variante="ghost"
              size="small"
              rightIcon={<HomeIcon width="14" height="15" />}
              onClick={goToHomepage}
            /> */}
            <ButtonItem
              title="Go to Quotes"
              variante="secondary"
              size="small"
              rightIcon={<ArrowRight />}
              onClick={() => {
                // setSelectedQuote(
                //   insurerQuote.find(
                //     (object) => object.insurer.id === selectedCardId
                //   )
                // );
                handleClose();
              }}
              // disabled={!selectedCardId}
            />
          </div>
        </div>
      </Modal.Body>
    </Modal>
  );
}
