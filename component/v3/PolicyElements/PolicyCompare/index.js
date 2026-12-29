import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";

import { Container, Row, Col } from "react-bootstrap";

import ButtonItem from "@/component/v3/Button";

import ArrowDown from "@/component/v3/Icons/ArrowDown";
import ArrowRightIcon from "@/component/v4/Icons/ArrowRightIcon";

import style from "./style.module.css";
import { useSearchParams } from "next/navigation";

export default function PolicyCompare(props) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const {
    customClass,
    children,
    handleShow,
    handleClose,
    compareInsurerDetails = [],
  } = props;



  const renderButton = () => {
    if (compareInsurerDetails.length >= 2) {
      return (
        <ButtonItem
          id="quotes-compare-now-desktop-btn"
          title="Compare Now"
          variante="orange"
          size="big"
          disabled={loading}
          loading={loading}
          rightIcon={<ArrowRightIcon />}
          onClick={() => {
            const quote_uuid = searchParams.get("quote_uuid");

            setLoading(true);
            router.push("/quote-comparison?quote_uuid=" + quote_uuid);
          }}
          className="w-100"
        />
      );
    } else if (compareInsurerDetails.length < 2) {
      return (
        <ButtonItem
          id="quotes-compare-now-mobile-btn"
          title="Compare Now"
          variante="orange"
          size="big"
          disabled={true}
          rightIcon={<ArrowRightIcon />}
          className="w-100"
        />
      );
    }
    return null;
  };

  return (
    <>
      {/* <div id="quotes-compare-show-btn" className={`d-none d-md-flex ${style.plcyCompShow} ${compareInsurerDetails.length >= 1 ? style.active : ""}`}>
                <span onClick={handleShow}>
                    <ArrowDown />
                </span>
            </div> */}
      <div className={`${style.plcyCompCol} ${customClass}`}>
        {compareInsurerDetails.length >= 1 && (
          <Container>
            <div className={style.plcyCompRow}>
              <div className={style.plcySlctdRow}>{children}</div>
              <div className={style.plcyCompBtns}>
                {renderButton()}
                {/* <div className={`d-none d-md-block`}>
                                    {compareInsurerDetails.length < 2 && compareInsurerDetails.length >= 1 && (
                                        <p>Add at least 2 Quote to Compare</p>
                                    )}
                                </div>
                                <div className={`d-md-none`}>
                                    {compareInsurerDetails.length < 2 && compareInsurerDetails.length >= 1 && (
                                        <p>Add at least 1 Quote to Compare</p>
                                    )}
                                </div> */}
              </div>
            </div>
          </Container>
        )}
        {/* <div id="quotes-compare-close-btn" className={`${style.plcyCompClose}`}>
                        <span onClick={handleClose}>
                            <ArrowDown />
                        </span>
                    </div>
                    <div id="quotes-compare-close-mobile-btn" className={`d-md-none ${style.plcyCompClose} ${style.plcyCompHideClose}`}>
                        <span onClick={handleShow}>
                            <ArrowDown />
                        </span>
                    </div> */}
      </div>
    </>
  );
}
