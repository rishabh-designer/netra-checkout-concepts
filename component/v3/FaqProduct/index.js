import { SUPPORT_WHATSAPP_LINK } from "@/constant";
import { useEffect, useState } from "react";

import { Container, Row, Col, Accordion } from "react-bootstrap";

import SectionHeading from "@/component/v4/SectionHeading";
import ButtonItem from "@/component/v3/Button";
import AccordionItem from "@/component/v4/AccordionItem";

import WhatsappIcon from "@/component/v4/Icons/WhatsappIcon";
import RightArrow from "../Icons/RightArrow";
import ArrowLeft from "../Icons/ArrowLeft";

import style from "./style.module.css";

const faqData = {
  BimaKavach: [
    {
      title: "What is BimaKavach and how does it work?",
      content:
        "<p>BimaKavach is a platform designed to help businesses buy business insurance online or offline.</p><p>If you prefer the online route, simply answer a few questions, get quotes from top insurers, and make your purchase within minutes.</p><p>If you prefer offline assistance, share your business details with one of our Bima Experts, who will provide quotes, guide you through the process, and help you complete the payment and purchase.</p>",
    },
    {
      title: "What types of insurance do you offer for businesses?",
      content:
        "At BimaKavach, we offer a wide variety of corporate insurance policy options to cater to your business needs, including commercial business insurance, Property Insurance, Marine Insurance, Engineering Insurance, and corporate insurance policy for employees.",
    },
    {
      title: "How can BimaKavach help my business save on insurance?",
      content:
        "We help your business save money by providing tailored business insurance quotes from over 25 of India’s leading commercial insurance companies. You can compare multiple quotes and choose the most affordable option based on the coverage you need, ensuring the best value for your business, especially if you are looking for small business insurance.",
    },
    {
      title:
        "Are there any extra fees for using BimaKavach, or is the service free?",
      content:
        "Our service is completely free. You pay the premium quoted by the insurer, and you pay it directly to the insurer. BimaKavach adds no platform fee, broker charge, or hidden cost.",
    },
    {
      title: "Is the commercial insurance process fully digital?",
      content:
        "Yes, the commercial insurance process is fully digital for 9 of our products, allowing you to get insured quickly and easily. For other products that require more detailed information, the process is semi-digital, where you still enjoy a streamlined experience with the support of our Bima Experts to guide you through the steps.",
    },
    {
      title: "What makes BimaKavach different from other insurance platforms?",
      content:
        "<p>BimaKavach stands out because we offer fast insurance for businesses. We focus on delivering speed, savings, and service. Through our online platform, you can get quotes in seconds and coverage in minutes.</p><p>Once you get quotes, you can compare quotes to find the best small business insurance cost and coverage for your needs.</p><p>After buying the policy, you are assigned a dedicated Relationship Manager who will help you with claims and service. We handle your business insurance so you can focus on what matters - growing your business.</p>",
    },
    {
      title: "How do I get started with BimaKavach?",
      content:
        "Getting started with BimaKavach is simple. You can either get a retail insurance quote online by answering a few questions, or speak to one of our Bima Experts, who will help you understand your business’s insurance needs and provide you with a tailored quote.",
    },
    {
      title:
        "What documents and business details will I need to share to get a quote or buy a policy through BimaKavach?",
      content: `Requirements vary by product, but insurers usually ask for:
      <ul>
      <li>Basic company information, including key financial figures such as turnover and profit.</li>
      <li>The type of customers or clients your business serves.</li>
      <li>Details of any past or existing insurance policies.</li>
      <li>A summary of claims or incident history, typically for the last three to five years.</li>
      </ul>`,
    },
    {
      title: "How do I make a claim and how long does it take to process?",
      content:
        "To make a claim, you can reach out to your Relationship Manager, who will handle the claim process for you. The time it takes to process your claim depends on the type of insurance product you have and the insurer you have chosen. However, we work closely with you to ensure a smooth and timely resolution.",
    },
  ],
  "Business Insurance": [
    {
      title: "Why does my business need insurance?",
      content:
        "Insurance is essential for protecting your business from unexpected risks that could harm its operations or finances. Whether it is property damage, liability claims, or employee injuries, business liability insurance coverage helps you manage these risks, so you can focus on growing your business without worrying about potential setbacks.",
    },
    {
      title: "Is business insurance a legal requirement?",
      content:
        "<p>In India, some types of business insurance are required by law, like Workers' Compensation Insurance if you have employees. While other types, such as general liability or property insurance, are not mandatory, they are still recommended.</p><p>For example, if you are working with international clients, they often ask for Professional Indemnity (PI) Insurance to protect against risks related to your services. This is one reason commercial insurance online is becoming more popular among growing businesses.</p>",
    },
    {
      title: "What types of business insurance should I consider?",
      content:
        "<p>Every business should have Commercial Liability Insurance to protect against legal claims, Property Insurance to cover damage to your business premises and assets, and Employee Benefits Insurance to safeguard your employees. Depending on your business, you may also need specialised insurance, such as</p><p>Marine Insurance for shipping or Engineering Insurance for construction and machinery. The exact coverage you need will depend on the industry you are in and the specific risks your business faces. If you run a smaller enterprise, small business liability insurance can offer targeted protection without overextending your budget.</p>",
    },
    {
      title: "How much coverage does my business need?",
      content:
        "<p>The right amount of coverage depends on factors like the size of your business, the industry you are in, and the specific risks you face. It is important to assess your business’s needs to ensure that you have adequate protection for your assets, employees, and operations.</p><p>A Bima Expert can help you determine the exact commercial insurance policy you need, taking into account your unique business requirements and risks.</p>",
    },
    {
      title: "What factors affect the cost of commercial insurance?",
      content:
        "The cost of commercial insurance depends on several factors, such as the size of your business, your industry, location, and the claims history of your business. Insurers also consider the level of coverage you need, as more comprehensive coverage generally results in higher premiums. A Bima Expert can help you understand what is commercial insurance, how it applies to your business, and guide you to the most affordable options tailored to your business needs.",
    },
  ],
  "Insurance Policies": [
    {
      title: "What is Workmen’s Compensation Insurance?",
      content:
        "Workmen’s Compensation Insurance is a type of employee insurance that covers medical expenses, lost wages, and other benefits if a worker is injured or dies due to a workplace accident. It helps employers meet their legal obligations under the Workmen’s Compensation Act and protects both the business and the employee.",
    },
    {
      title: "What is Directors & Officers Insurance?",
      content:
        "Directors & Officers Insurance, also known as D&O Insurance, protects the personal liability of company directors and officers if they are sued for decisions made while managing the company. It covers legal defence costs and financial damages arising from claims of mismanagement, breach of duty, or regulatory action.",
    },
    {
      title:
        "What is Professional Indemnity Insurance (Errors & Omissions Insurance)?",
      content:
        "Professional Indemnity Insurance, also called Errors & Omissions Insurance, is a type of Business Liability Insurance that protects businesses against third-party claims arising from errors, omissions, or negligence in services provided. It covers legal costs and damages if a client suffers financial loss due to your professional services.",
    },
    {
      title: "What is Cyber Insurance?",
      content:
        "Cyber Insurance is a type of Business Liability Insurance that protects businesses against financial damage caused by cyber threats such as SQL injections, ransomware, DDoS attacks, MitM, and more. It also helps protect against financial liabilities if a company breaches the DPDP Act. Common costs covered include data recovery, notifying affected parties, and handling legal liabilities.",
    },
    {
      title: "What is General Liability Insurance?",
      content:
        "General Liability Insurance is a broad type of Business Liability Insurance that protects businesses against third-party claims of bodily injury, property damage, or personal injury. It is often the first line of defence for businesses and is suitable for companies across different industries.",
    },
    {
      title: "What is Product Liability Insurance?",
      content:
        "Product Liability Insurance protects businesses from legal claims related to injury or damage caused by a product they manufacture, distribute, or sell. It covers legal expenses and compensation costs if a defective or harmful product leads to third-party losses.",
    },
    {
      title: "What is Fire Insurance?",
      content:
        "Fire Insurance is a type of corporate insurance that protects businesses from losses caused by fire and related risks. It covers damage to business property, including buildings, machinery, equipment, and inventory. If these are damaged or destroyed by fire, the policy helps cover the costs of repair or replacement.",
    },
    {
      title: "What is Contractor’s All Risks Insurance?",
      content:
        "Contractor’s All Risks Insurance is a comprehensive policy that covers both property damage and third-party liability during construction projects. It protects contractors against risks like fire, theft, natural disasters, or accidental damage at the construction site, along with injury or damage caused to third parties.",
    },
    {
      title: "What is Erection All Risks?",
      content:
        "Erection All Risks Insurance is a policy designed to cover the installation and erection of machinery, steel structures, or equipment. It protects against risks like fire, collapse, or accidental damage during the erection phase, and also includes cover for third-party liability in case of injury or property damage.",
    },
    {
      title: "What is Group Health Insurance?",
      content:
        "Group Health Insurance is a medical insurance plan that an employer provides to all employees under one policy. It covers the healthcare needs of employees, making sure they have access to medical services while making it easier for the company to manage the plan.",
    },
    {
      title: "What is Public Liability Insurance?",
      content:
        "Public Liability Insurance is a type of Business Liability Insurance that protects businesses against claims made by third parties for bodily injury, property damage, or death that occur due to the business’s operations, activities, or premises. It covers legal costs and compensation claims if the business is held liable for such incidents.",
    },
    {
      title: "What is Marine Insurance?",
      content:
        "Marine Insurance is a type of corporate insurance that provides coverage for businesses involved in the transportation of goods by sea, air, or land. It protects against financial losses due to damage or loss of cargo, ships, or vessels during transit. This includes risks like weather conditions, accidents, theft, or other unforeseen events that could impact the movement of goods.",
    },
  ],
};

export default function FaqProduct({
  heading,
  faqHeading,
  selectedFAQ,
  setSelectedFAQ,
  faqProduct,
  showProductFAQ,
}) {
  faqData["Product"] = faqProduct || [];

  const [currentPage, setCurrentPage] = useState({
    BimaKavach: 1,
    Product: 1,
    "Business Insurance": 1,
    "Insurance Policies": 1,
  });
  const [activeKey, setActiveKey] = useState("Bimakavach1");

  useEffect(() => {
    setTimeout(() => {
      setActiveKey(
        `${selectedFAQ.replace(" ", "_")}${currentPage[selectedFAQ] * 5 - 4}`
      );
    }, 100);
  }, []);

  return (
    <>
      <section className={`${style.sectionContainer} ${!heading ? "p-0" : ""}`}>
        <Container className={`containerNew  ${!heading ? "p-0" : ""}`}>
          <div className={`${style.faqCntnt}`}>
            <Row className="g-4 g-xl-0">
              <Col lg={5} xl={4}>
                <div className={`${style.lftBox}`}>
                  {heading ? (
                    <>
                      <SectionHeading
                        heading={heading}
                        fontWeight="normal"
                        align="left"
                        customClass="d-none d-lg-block fade-in"
                      />
                      <SectionHeading
                        heading={heading}
                        fontWeight="normal"
                        align="center"
                        customClass="d-lg-none fade-in"
                      />
                    </>
                  ) : null}
                  <div className={`d-none d-lg-block ${style.askFaqBtm}`}>
                    <p className={`fade-in ${style.lftColHdng}`}>
                      {faqHeading}
                    </p>
                    {/* whatsapp btn in desktop */}
                    <div className={`fade-in ${style.askFaqBtn}`}>
                      <ButtonItem
                        title="Chat With Us"
                        size="big"
                        gap="large"
                        variante="whatsapp"
                        rightIcon={<WhatsappIcon width="24" height="24" />}
                        onClick={() =>
                          window.open(
                            `${SUPPORT_WHATSAPP_LINK}?text=Hi%20BimaKavach%2C%0A%0AI'm%20interested%20in%20learning%20more%20about%20Commercial%20Insurance.%20Could%20you%20connect%20me%20with%20a%20Bima%20Expert%20for%20more%20details%3F%0A%0AThank%20you!`,
                            "_blank"
                          )
                        }
                      />
                    </div>
                  </div>
                </div>
              </Col>
              <Col xl={1} className={`d-none d-xl-flex `}></Col>
              <Col lg={7} xl={7}>
                {/* home page tabs */}
                {!showProductFAQ && (
                  <div className={`fade-in ${style.btnTabGroup}`}>
                    {[
                      "BimaKavach",
                      "Business Insurance",
                      "Insurance Policies",
                    ].map((item, index) => (
                      <div
                        key={index}
                        onClick={() => {
                          setActiveKey(
                            `${item.replace(" ", "_")}${currentPage[item] * 5 - 4
                            }`
                          );
                          setSelectedFAQ(item);
                        }}
                        className={`${style.btnTab} ${selectedFAQ === item ? style.selected : ""
                          }`}
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                )}
                {/* product page faq */}
                {showProductFAQ && (
                  <Accordion
                    className={`faqAccordian ${style.faqAccordian}`}
                    defaultActiveKey="product1"
                  >
                    {faqProduct?.map((item, key) => (
                      <AccordionItem
                        id={`product${key + 1}`}
                        key={key}
                        title={item.title}
                        content={item.content}
                        isHide={
                          key < (currentPage["Product"] - 1) * 5 ||
                          key >= currentPage["Product"] * 5
                        }
                      />
                    ))}
                  </Accordion>
                )}
                {/* home page faq */}
                {selectedFAQ === "Insurance Policies" ? (
                  <>
                    <Accordion
                      className={`faqAccordian fade-in ${style.faqAccordian}`}
                      defaultActiveKey="Insurance1"
                      activeKey={activeKey}
                      onSelect={(key) => {
                        setActiveKey(key);
                      }}
                    >
                      {faqData["Insurance Policies"].map((item, index) => (
                        <div key={index}>
                          <AccordionItem
                            id={`Insurance_Policies${index + 1}`}
                            key={index}
                            title={item.title}
                            content={item.content}
                            isHide={
                              index <
                              (currentPage["Insurance Policies"] - 1) * 5 ||
                              index >= currentPage["Insurance Policies"] * 5
                            }
                          />
                        </div>
                      ))}
                    </Accordion>
                  </>
                ) : selectedFAQ === "BimaKavach" ? (
                  <>
                    <Accordion
                      className={`faqAccordian fade-in ${style.faqAccordian}`}
                      defaultActiveKey="BimaKavach1"
                      activeKey={activeKey}
                      onSelect={(key) => {
                        setActiveKey(key);
                      }}
                    >
                      {faqData["BimaKavach"].map((item, index) => (
                        <AccordionItem
                          id={`BimaKavach${index + 1}`}
                          key={index}
                          title={item.title}
                          content={item.content}
                          isHide={
                            index < (currentPage["BimaKavach"] - 1) * 5 ||
                            index >= currentPage["BimaKavach"] * 5
                          }
                        />
                      ))}
                    </Accordion>
                  </>
                ) : selectedFAQ === "Business Insurance" ? (
                  <>
                    <Accordion
                      className={`faqAccordian fade-in ${style.faqAccordian}`}
                      defaultActiveKey="Business_Insurance1"
                      activeKey={activeKey}
                      onSelect={(key) => {
                        setActiveKey(key);
                      }}
                    >
                      {faqData["Business Insurance"].map((item, index) => (
                        <AccordionItem
                          id={`Business_Insurance${index + 1}`}
                          key={index}
                          title={item.title}
                          content={item.content}
                          isHide={
                            index <
                            (currentPage["Business Insurance"] - 1) * 5 ||
                            index >= currentPage["Business Insurance"] * 5
                          }
                        />
                      ))}
                    </Accordion>
                  </>
                ) : null}
                {/* pagination */}
                {[
                  "Product",
                  "BimaKavach",
                  "Business Insurance",
                  "Insurance Policies",
                ].includes(selectedFAQ) && (
                    <div className={style.pagination}>
                      <span>
                        Page {currentPage[selectedFAQ]} of{" "}
                        {Math.ceil(faqData[selectedFAQ]?.length / 5)}
                      </span>
                      <span
                        className={style.paginationBtn}
                        onClick={() => {
                          if (currentPage[selectedFAQ] > 1) {
                            setActiveKey(
                              `${selectedFAQ.replace(" ", "_")}${(currentPage[selectedFAQ] - 1) * 5 - 4
                              }`
                            );

                            setCurrentPage((prev) => ({
                              ...prev,
                              [selectedFAQ]: prev[selectedFAQ] - 1,
                            }));
                          }
                        }}
                      >
                        <ArrowLeft />
                      </span>
                      <span
                        className={style.paginationBtn}
                        onClick={() => {
                          if (
                            currentPage[selectedFAQ] <
                            Math.ceil(faqData[selectedFAQ].length / 5)
                          ) {
                            setActiveKey(
                              `${selectedFAQ.replace(" ", "_")}${currentPage[selectedFAQ] * 5 + 1
                              }`
                            );

                            setCurrentPage((prev) => ({
                              ...prev,
                              [selectedFAQ]: prev[selectedFAQ] + 1,
                            }));
                          }
                        }}
                      >
                        <RightArrow />
                      </span>
                    </div>
                  )}
              </Col>
            </Row>
          </div>
          {/* whatsapp btn in mobile */}
          <div className={`d-lg-none ${style.askFaqBtm}`}>
            <p className={style.lftColHdng}>{faqHeading}</p>
            <div className={style.askFaqBtn}>
              <ButtonItem
                title="Chat With Us"
                variante="whatsapp"
                size="medium"
                gap="large"
                rightIcon={<WhatsappIcon width="24" height="24" />}
                onClick={() =>
                  window.open(
                    `${SUPPORT_WHATSAPP_LINK}?text=Hi%20BimaKavach%2C%0A%0AI'm%20interested%20in%20learning%20more%20about%20Commercial%20Insurance.%20Could%20you%20connect%20me%20with%20a%20Bima%20Expert%20for%20more%20details%3F%0A%0AThank%20you!`,
                    "_blank"
                  )
                }
              />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
