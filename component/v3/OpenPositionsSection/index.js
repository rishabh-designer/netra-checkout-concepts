import { useState } from "react";
import { Col, Container, Row } from "react-bootstrap";

import SectionSubHeader from "@/component/v3/SectionSubHeader";
import PositionCard from "@/component/v3/PositionCard";
import ButtonItem from "@/component/v3/Button";

import style from "./style.module.css";

export default function OpenPositionsSection() {
  const [selectedFAQ, setSelectedFAQ] = useState("All Teams");

  return (
    <section className={style.sectionContainer}>
      <Container>
        <div className={style.opnPstnHdng}>
          <SectionSubHeader
            heading={"<span>Open Positions</span> at BimaKavach"}
            description="If you're excited to be a part of a thriving team that values creativity and personal development, we welcome you to check out our current job opportunities. Join us in our journey of growth and innovation as we strive to make a difference. Take a step forward and discover the possibilities awaiting you. Together, let's shape the future of the insurance industry!"
          />
        </div>
        <div className={`mt-5 ${style.opnPstnCntnt}`}>
          <Row className="g-4 g-xl-5">
            <Col lg={5}>
              <div className={style.lftBox}>
                <p className={style.lftColHdng}>We assumed you wanted to look for all teams first, but feel free to ask us about specifics</p>
                <div className={style.btnGroup}>
                  {["All Teams", "Business", "Sales", "Insurance", "Operations", "Product", "Creative", "Marketing"].map(
                    (item, index) => (
                      <div
                        key={index}
                        onClick={() => setSelectedFAQ(item)}
                        className={`${style.btn} ${selectedFAQ === item ? style.selected : ''}`}
                      >
                        {item}
                      </div>
                    )
                  )}
                </div>
              </div>
              <div className={style.opnPstnInfo}>
                <div>
                  <h5>Can’t find a fit?</h5>
                  <p>We’d love to hear from you anyway!</p>
                </div>
                <div className={style.opnPstnInfoBtn}>
                  <ButtonItem
                    title="Reach Out"
                    variante="orange"
                    onClick={() => window.location.href = "mailto:hr@bimakavach.com?subject=Application%20for%20the%20Role%20of%20%3CPosition%20Name%3E%20at%20BimaKavach&body=Hi%20BimaKavach%20Team%2C%0A%0AI%E2%80%99m%20%3CFull%20Name%3E%2C%20and%20I%20wanted%20to%20express%20my%20interest%20in%20joining%20your%20team.%20While%20I%20understand%20there%20may%20not%20be%20an%20open%20position%20for%20%3CPosition%20Name%3E%20right%20now%2C%20I%E2%80%99d%20love%20to%20be%20considered%20if%20a%20similar%20role%20becomes%20available.%0A%0AI%20have%20relevant%20experience%20in%20this%20area%2C%20and%20I%E2%80%99ve%20attached%20my%20resume%20for%20your%20reference.%20If%20my%20profile%20aligns%20with%20any%20future%20opportunities%2C%20please%20feel%20free%20to%20reach%20out%20to%20me%20at%20%3CPhone%20Number%3E.%0A%0ALooking%20forward%20to%20staying%20in%20touch.%0A%0ABest%C2%A0regards%2C%0A%3CName%3E"}
                  />
                </div>
              </div>
            </Col>
            <Col lg={7}>
              {selectedFAQ === "All Teams" ? (
                <>
                  <div className={style.opnPstnMainHdng}>All Teams</div>
                  <PositionCard
                    title="Creative"
                    sections={[
                      {
                        subtitle: "Design",
                        items: [
                          {
                            title: "Visual Designer - Communications & Branding",
                            description: "Bengaluru, Karnataka",
                          },
                          {
                            title: "User Experience Design - Research",
                            description: "Bengaluru, Karnataka",
                          },
                        ],
                      },
                      {
                        subtitle: "Video Production",
                        items: [
                          {
                            title: "Video Producer - YouTube",
                            description: "Bengaluru, Karnataka",
                          }
                        ],
                      },
                    ]}
                  />
                  <PositionCard
                    title="Business"
                    sections={[
                      {
                        subtitle: "Service Delivery",
                        items: [
                          {
                            title: "Visual Designer - Communications & Branding",
                            description: "Bengaluru, Karnataka",
                          },
                          {
                            title: "User Experience Design - Research",
                            description: "Bengaluru, Karnataka",
                          },
                        ],
                      },
                      {
                        subtitle: "Business Intelligence",
                        items: [
                          {
                            title: "Video Producer - YouTube",
                            description: "Bengaluru, Karnataka",
                          }
                        ],
                      },
                    ]}
                  />
                  <PositionCard
                    title="Operations"
                    sections={[
                      {
                        subtitle: "Business Intelligence",
                        items: [
                          {
                            title: "Video Producer - YouTube",
                            description: "Bengaluru, Karnataka",
                          }
                        ],
                      }
                    ]}
                  />
                </>
              ) : selectedFAQ === "Business" ? (
                <>

                </>
              ) : selectedFAQ === "Sales" ? (
                <>

                </>
              ) : selectedFAQ === "Insurance" ? (
                <>

                </>
              ) : selectedFAQ === "Operations" ? (
                <>

                </>
              ) : selectedFAQ === "Product" ? (
                <>

                </>
              ) : selectedFAQ === "Creative" ? (
                <>

                </>
              ) : selectedFAQ === "Marketing" ? (
                <>

                </>
              ) : null}
            </Col>
          </Row>
        </div>
      </Container>
    </section>
  );
}


