import React, {
  useState,
  useEffect,
  useContext,
  useRef,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import StateContext from "@/StateContext";
import { readRefreshToken, readToken } from "@/services/clientService";

import { Container, Row, Col, Form, Button, Offcanvas } from "react-bootstrap";

import ButtonItem from "@/component/v3/Button";
import WhatsappButton from "@/component/v4/CommonButtons/WhatsappButton";
import ProListCard from "@/component/v4/HeaderProductCard";
import ProductGroupsList from "@/component/v4/CommonModal/ProductListModal/ProductGroupsList";
import { trackCareerPageClicked } from "@/utils/analytics/mixpanel";

import MenuIcon from "@/component/v4/Icons/MenuIcon";
import MenuCloseIcon from "@/component/v3/Icons/MenuCloseIcon";
import AccountIcon from "@/component/v3/Icons/AccountIcon";
import ArrowDown from "@/component/v3/Icons/ArrowDown";
import CrossIcon from "@/component/v4/Icons/CrossIcon";
import SearchIcon from "@/component/v3/Icons/SearchIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import ShieldFillIcon from "@/component/v4/Icons/ShieldFillIcon";

import style from "./style.module.css";

const Default_Image_URL = `https://${NEXT_IMAGE_BASE_URL}/productIcons/liability/dAndO_icon.svg`;

export default function Header(props) {
  const { active, whatsappProductName, mobileLoginBtn } = props;
  const {
    productGroups,
    setCurrentProductId,
    setCurrentProduct,
    currentClientId,
    URL,
    scrollDirection,
    setShowLoginPopup,
  } = useContext(StateContext);
  const router = useRouter();

  const [show, setShow] = useState(false);
  const [searchProduct, setSearchProduct] = useState([]);
  const [search, setSearch] = useState("");
  const [hasStoredDashboardSession, setHasStoredDashboardSession] =
    useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const toggleShow = (e) => {
    e.stopPropagation(); // prevent bubbling

    setSearch("");
    setShow((prevShow) => !prevShow);

    setActiveGroupIndex(null);
  };

  const [selectedTab, setSelectedTab] = useState(0);

  const [activeGroupIndex, setActiveGroupIndex] = useState(null);

  // Make sure this is defined above your return statement or JSX
  const columnGroups = [
    [0], // Column 1
    [1, 3], // Column 2
    [2, 4], // Column 3
  ];

  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      const isNowDesktop = window.innerWidth >= 992;
      setIsDesktop(isNowDesktop);
      if (!isNowDesktop) {
        setActiveGroupIndex(null); // collapse all on mobile
      }
    };

    checkScreenSize(); // initial check

    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  useEffect(() => {
    setHasStoredDashboardSession(Boolean(readToken() || readRefreshToken()));
  }, [currentClientId]);

  const showAccountCta = hasStoredDashboardSession;

  useEffect(() => {
    const target = document.getElementById("targetElement");
    if (!target) return;

    if (activeGroupIndex !== null) {
      target.classList.add(style.active);
    } else {
      target.classList.remove(style.active);
    }
  }, [activeGroupIndex]);

  const handleSearch = (e) => {
    e.preventDefault();

    let searchText = e.target.value;
    setSearch(searchText);

    const searchResult = [];
    if (searchText.length) {
      productGroups.forEach((productGroup) => {
        productGroup.products.forEach((product) => {
          if (
            product.name.toLowerCase().includes(searchText.toLowerCase()) ||
            product.shortName.toLowerCase().includes(searchText.toLowerCase())
          ) {
            searchResult.push(product);
          }
        });
      });
    }
    setSearchProduct(searchResult);
  };

  const handleItemClick = (item) => {
    setCurrentProductId(item.id);
    setCurrentProduct(item);
    router.push(URL[item.shortName]);
    //setShow((prevShow) => !prevShow);
    setShow(false);
  };

  const offcanvasRef = useRef(null);
  const headerToggleRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      const target = e.target;

      const clickedInsideOffcanvas = offcanvasRef.current?.contains(target);
      const clickedInsideToggle = headerToggleRef.current?.contains(target);

      if (!clickedInsideOffcanvas && !clickedInsideToggle) {
        setShow(false);
      }
    };

    if (show) {
      document.addEventListener("click", handleClickOutside);
    }

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [show]);

  let scrollClass = "";
  if (scrollDirection === "up") scrollClass = style.headerDown;
  if (scrollDirection === "down") scrollClass = style.headerUp;

  return (
    <>
      <div className={`headerBlock ${style.headerBlock} ${mobileLoginBtn ? style.headerBlockPill : ""} ${show ? style.show : ""} ${scrollClass}`}>
        <Container className="containerNew">
          <Row className="align-items-center justify-content-between">
            <Col lg="auto">
              <div className={style.hdrMblDiv}>
                <div className={style.hdrLogo}>
                  <Link href="/" aria-label="Go to the homepage">
                      <img src="/images/v4/bk-logo.svg" alt="BimaKavach" />
                  </Link>
                </div>
                <div className={`d-lg-none ${style.hdrMblBtns} ${mobileLoginBtn ? style.hdrMblBtnsHome : ""}`}>
                  {mobileLoginBtn ? (
                    showAccountCta ? (
                      <Link href="/dashboard/" className={style.mblLoginBtn}>
                        <i className={style.mblLoginIcon} aria-hidden="true">
                          <AccountIcon />
                        </i>
                        <span className={style.mblLoginBtnLabel}>Account</span>
                      </Link>
                    ) : (
                      <Link
                        href="/dashboard/login"
                        className={style.mblLoginBtn}
                        onClick={(e) => {
                          e.preventDefault();
                          setShowLoginPopup(true);
                        }}
                      >
                        <span className={style.mblLoginBtnLabel}>Login</span>
                      </Link>
                    )
                  ) : (
                    <WhatsappButton whatsappProductName={whatsappProductName} isMobile={true} />
                  )}
                  <Button
                    className={`${style.menuToggleBtn} ${show && style.active}`}
                    type="button"
                    variant=""
                    onClick={(e) => toggleShow(e)}
                    ref={headerToggleRef}
                    aria-label="Open menu"
                  >
                    {!show ? <MenuIcon /> : <MenuCloseIcon />}
                  </Button>
                </div >
              </div >
            </Col >
            <Col lg className="d-none d-lg-flex">
              <div className={style.hdrMenuList}>
                <ul>
                  <li className={show ? style.active : ""}>
                    <Button
                      variant=""
                      onClick={(e) => toggleShow(e)}
                      ref={headerToggleRef}
                    >
                      Insurance Policies{" "}
                      <i>
                        <ArrowDown />
                      </i>
                    </Button>
                  </li>
                  <li className={active === "Claims" ? style.active : ""}>
                    <Link href="/claims">Claims</Link>
                  </li>
                  <li className={active === "Contact Us" ? style.active : ""}>
                    <Link href="/contact">Contact</Link>
                  </li>
                  <li className={active === "Careers" ? style.active : ""}>
                    <Link
                      href="https://bimakavach.keka.com/careers"
                      target="_blank"
                      onClick={trackCareerPageClicked}
                    >
                      Careers
                    </Link>
                  </li>
                </ul>
              </div>
            </Col>
            <Col xs="auto" className="d-none d-lg-block">
              <div className={style.hdrBtns}>
                {showAccountCta ? (
                  <ButtonItem
                    title="Account"
                    variante="active"
                    type="button"
                    rightIcon={<AccountIcon />}
                    className="me-3"
                    onClick={() => router.push("/dashboard")}
                  />
                ) : (
                  <ButtonItem
                    title="Login"
                    variante="active"
                    type="button"
                    onClick={() => setShowLoginPopup(true)}
                    className="me-3"
                  />
                )}
                <WhatsappButton whatsappProductName={whatsappProductName} />
              </div>
            </Col>
          </Row >
        </Container >
      </div >
      {show && <div className={`fade show ${style.hdrBackdrop}`} onClick={handleClose} />}

      {mobileLoginBtn && show && (
        <div className={style.hdrSimpleMenu} ref={offcanvasRef}>
          <div className={style.hdrSimpleMenuCard}>
            <div className={style.hdrSimpleMenuItem}>
              <span>Policies</span>
            </div>
            <div className={style.hdrSimplePolicyGroups}>
              <ProductGroupsList onItemClick={handleClose} />
            </div>
            <Link href="/about" className={style.hdrSimpleMenuItem} onClick={handleClose}>
              <span>About Us</span>
              <i className={style.hdrSimpleMenuArrow} aria-hidden="true">
                <ArrowRight />
              </i>
            </Link>
            <Link href="/contact" className={style.hdrSimpleMenuItem} onClick={handleClose}>
              <span>Contact</span>
              <i className={style.hdrSimpleMenuArrow} aria-hidden="true">
                <ArrowRight />
              </i>
            </Link>
          </div>
        </div>
      )}

      <Offcanvas
        show={show && !mobileLoginBtn}
        onHide={handleClose}
        placement="top"
        backdrop={false}
        className={style.hdrOffcanvasOuter}
      >
        <Offcanvas.Body className={style.hdrOffcanvasBody}>
          <div className={style.hdrOffcanvasBodyInner}>
            <i className={style.hdrOffcanvasFldr}><HdrFolderTop /></i>
            <Container className="containerNew">
              <div className={style.hdrOffcanvasInner} ref={offcanvasRef}>
                <div className={style.hdrOffcanvasRow}>
                  <div className={style.hdrOffcanvasLeft}>
                    <div className={style.hdrOffcanvasSrch}>
                      <Form>
                        <Form.Group
                          className={style.hdrSrchGrp}
                          controlId="headerSearch"
                        >
                          <Button variant="" type="button">
                            <SearchIcon width={16} height={16} />
                          </Button>
                          <Form.Control
                            className={`${style.hdrSrchInpt} ${search.length &&
                              searchProduct.length &&
                              style.searchResultInput
                              }`}
                            type="text"
                            placeholder="Search “Fire Insurance”"
                            value={search}
                            onChange={(e) => handleSearch(e)}
                          />
                        </Form.Group>
                      </Form>
                      {search.length && searchProduct.length ? (
                        <div className={style.searchResultConatiner}>
                          {searchProduct.map((item, index) => (
                            <div className={style.searchResultItem} key={index}>
                              <ProListCard
                                icon={item?.image || Default_Image_URL}
                                title={item.name}
                                onClick={() => handleItemClick(item)}
                                analyticsProduct={item}
                                selectionSource="menu"
                              />
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                    <div className={`${style.hdrProductTabs} ${search.length && searchProduct.length ? style.offcnvsBlurDiv : ""}`}>
                      {productGroups.map((productGroup, index) => {
                        return (
                          <div
                            key={index}
                            className={`${style.hdrProductTabLink} ${index === selectedTab ? style.active : ""
                              }`}
                            onClick={() => {
                              if (isDesktop) setSelectedTab(index);
                            }}
                          >
                            <div>
                              {productGroup.name}
                            </div>
                            <i className={style.arrow}>
                              <ArrowRight />
                            </i>
                            <i className={style.shield}>
                              <ShieldFillIcon />
                            </i>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className={`${style.hdrProductTabOuter}`}>
                    <div className={style.hdrProductTabContent}>
                      {columnGroups.map((groupIndexes, colIndex) => (
                        <React.Fragment key={colIndex}>
                          {groupIndexes.map((index) => {
                            const item = productGroups[index];
                            const isActive = index === selectedTab;
                            const isGroupActive = index === activeGroupIndex;
                            if (!item) return null;
                            return (
                              <div
                                key={index}
                                className={`${style.hdrProductTabList} ${isActive ? style.showHdrProductTabList : ""}`}
                              >
                                <div className={`${style.hdrProGroup} ${style[`group-${item.id}`] || ""} ${search.length && searchProduct.length ? style.offcnvsBlurDiv : ""}`}>
                                  <i><HdrFolderBtm /></i>
                                  <div className={style.hdrProGroupTtl}>
                                    <h3
                                      onClick={() =>
                                        setActiveGroupIndex((prev) =>
                                          prev === index ? null : index
                                        )
                                      }
                                      className={
                                        isGroupActive ? style.active : ""
                                      }
                                    >
                                      {item.name}
                                      <i>
                                        <CrossIcon />
                                      </i>
                                    </h3>
                                    <p>{item.description}</p>
                                  </div>
                                </div>
                                <div className={`${style.hdrProList} ${isGroupActive ? style.activeHdrProList : ""} ${search.length && searchProduct.length ? style.offcnvsBlurDiv : ""}`}>
                                  <Row className="g-3 g-xl-4">
                                    {item.products.map((product) => (
                                      <Col
                                        key={product.id}
                                        xl={4}
                                        lg={6}
                                        xs={12}
                                      >
                                        <ProListCard
                                          icon={
                                            product?.image ||
                                            Default_Image_URL
                                          }
                                          title={product.name
                                            .replace("Insurance", "")
                                            .replace("Policy", "")}
                                          link={URL[product.shortName]}
                                          analyticsProduct={{
                                            ...product,
                                            productGroup: {
                                              id: item.id,
                                              name: item.name,
                                            },
                                          }}
                                          selectionSource="menu"
                                        />
                                      </Col>
                                    ))}
                                  </Row>
                                </div>
                              </div>
                            );
                          })}
                        </React.Fragment>
                      ))}
                    </div>
                    <div className={`${style.hdrOffcanvasMbl} ${search.length && searchProduct.length ? style.offcnvsBlurDiv : ""}`}>
                      <div className={style.hdrOffcanvasLnks}>
                        <ul>
                          <li
                            className={
                              active === "Claims" ? style.active : ""
                            }
                          >
                            <Link href="/claims">
                              Claims{" "}
                              <i>
                                <ArrowRight />
                              </i>
                            </Link>
                          </li>
                          <li
                            className={
                              active === "Contact" ? style.active : ""
                            }
                          >
                            <Link href="/contact">
                              Contact{" "}
                              <i>
                                <ArrowRight />
                              </i>
                            </Link>
                          </li>
                          <li
                            className={
                              active === "Careers" ? style.active : ""
                            }
                          >
                            <Link
                              href="https://bimakavach.keka.com/careers"
                              target="_blank"
                              onClick={trackCareerPageClicked}
                            >
                              Careers{" "}
                              <i>
                                <ArrowRight />
                              </i>
                            </Link>
                          </li>
                          <li
                            className={
                              active === "About Us" ? style.active : ""
                            }
                          >
                            <Link href="/about">
                              About Us{" "}
                              <i>
                                <ArrowRight />
                              </i>
                            </Link>
                          </li>
                          <li
                            className={active === "Blog" ? style.active : ""}
                          >
                            <Link
                              href="https://www.bimakavach.com/blog/"
                              target="_blank"
                            >
                              Blog{" "}
                              <i>
                                <ArrowRight />
                              </i>
                            </Link>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
                <div className={style.hdrOffcanvasMblBtm}>
                  <div className={style.hdrOffcanvasBtn}>
                    {showAccountCta ? (
                      <ButtonItem
                        title="Account"
                        type="button"
                        rightIcon={<AccountIcon />}
                        variante="secondary"
                        size="medium"
                        onClick={() => router.push("/dashboard")}
                        className="w-100"
                      />
                    ) : (
                      <ButtonItem
                        title="Login"
                        type="button"
                        rightIcon={<ArrowRight />}
                        variante="secondary"
                        size="medium"
                        onClick={() => {
                          setShow(false);
                          setShowLoginPopup(true);
                        }}
                      />
                    )}
                  </div>
                </div>
              </div>
            </Container>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
}

const HdrFolderTop = () => (
  <svg width="1440" height="517" viewBox="0 0 1440 517" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M445.592 0.75C458.087 0.750013 470.504 2.71364 482.39 6.56934L602.396 45.501C614.431 49.4052 627.005 51.3935 639.657 51.3936H1449.75V523.25H-10.25V0.75H445.592Z" fill="white" stroke="#DFE0E2" strokeWidth="1.5" />
  </svg>
);

const HdrFolderBtm = () => (
  <svg width="1440" height="97" viewBox="0 0 1440 97" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M967.908 0.75C955.413 0.75001 942.996 2.71363 931.11 6.56934L811.104 45.501C799.069 49.4052 786.495 51.3935 773.843 51.3936H-10.25V523.25H1452.25V0.75H967.908Z" fill="white" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);
