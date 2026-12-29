import React, { useState, useEffect, useContext } from "react";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import StateContext from "@/StateContext";
import { useRouter } from "next/router";
import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;
import { readToken, updateClient, userDetails } from "@/services/clientService";

import { Modal, Row, Col, Form } from "react-bootstrap";

import ButtonItem from "@/component/v3/Button";
import WelcomeCard from "@/component/BIDashboard/DashboardElements/WelcomeCard";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

import commonModal from "@/assets/css/commonModal.module.css";
import form from "@/assets/css/form.module.css";
import { useTour } from "@reactour/tour";
import { Skeleton } from "@mui/material";

export default function WelcomeModal(props) {
  const { setIsOpen } = useTour();
  const {
    currentClient,
    businessSelectValue,
    setBusinessSelectValue,
    setCurrentClient,
    setCurrentClientDetails,
  } = useContext(StateContext);

  // Create a map for counts
  const companyCountsMap = currentClient?.companies?.reduce((acc, company) => {
    acc[company.id] = {
      noOfQuotes: company.noOfQuotes || "00",
      noOfPolicies: company.noOfPolicies || "00",
      noOfPendingDeclarations: company.noOfPendingDeclarations || "00",
    };
    return acc;
  }, {});

  const welcomeData = [
    {
      id: "1",
      icon: `https://${NEXT_IMAGE_BASE_URL}/welcomeIcons/quotesWelcomeIcon.svg`,
      title: "Active Quotes",
      id: "noOfQuotes",
      count: companyCountsMap?.[businessSelectValue?.value]?.noOfQuotes || "00",
      subtitle: "Active Quotes",
      link: "/dashboard",
    },
    // {
    //   id: "2",
    //   icon: `https://${NEXT_IMAGE_BASE_URL}/welcomeIcons/pFormWelcomeIcon.svg`,
    //   title: "Proposal Forms",
    //   id: "noOfProposal",
    //   count: "00",
    //   subtitle: "Proposal Forms",
    //   link: "/dashboard/policies",
    // },
    {
      id: "2",
      icon: `https://${NEXT_IMAGE_BASE_URL}/welcomeIcons/policyWelcomeIcon.svg`,
      title: "Open Policies",
      id: "noOfPolicies",
      count:
        companyCountsMap?.[businessSelectValue?.value]?.noOfPolicies || "00",
      subtitle: "Open Policies",
      link: "/dashboard/policies",
    },
    {
      id: "3",
      icon: `https://${NEXT_IMAGE_BASE_URL}/welcomeIcons/declarationWelcomeIcon.svg`,
      title: "Pending Declarations",
      id: "noOfPendingDeclarations",
      count:
        companyCountsMap?.[businessSelectValue?.value]
          ?.noOfPendingDeclaration || "00",
      subtitle: "Pending Declarations",
      link: "/dashboard/policies",
    },
  ];

  const [showWelcome, setShowWelcome] = useState(false);

  const router = useRouter();

  useEffect(() => {
    const token = readToken();
    if (!token) {
      router.push("/dashboard/login");
      return;
    }
    setShowWelcome(businessSelectValue?.value ? false : true);
    const hasDisplayedModal = sessionStorage.getItem("hasDisplayedModal");
    if (!hasDisplayedModal || hasDisplayedModal === "false") {
      if (currentClient?.companies?.length === 1) {
        setBusinessSelectValue({
          ...currentClient?.companies,
          name: currentClient?.companies[0].companyName,
          value: currentClient?.companies[0].id,
        });
      } else setShowWelcome(true);
      setTimeout(
        () => sessionStorage.setItem("hasDisplayedModal", "true"),
        1000
      );

      (async () => {
        const client = await userDetails();
        if (client.id) {
          const companyJSON = sessionStorage.getItem("_company");
          const company = JSON.parse(companyJSON);
          setCurrentClient({ ...client, ...company });
          setCurrentClientDetails({ ...client, ...company });
        }
      })();
    }
  }, []);

  const handleClose = () => {
    setShowWelcome(false);
  };

  const goToNextPage = async () => {
    setShowWelcome(false);

    await updateClient(currentClient.id, { showTour: false });

    if (currentClient?.showTour) {
      setTimeout(() => {
        setIsOpen(true);
        setCurrentClient({ ...currentClient, showTour: false });
      }, 1000);
    }

    if (currentClient?.noOfPolicies) router.push("/dashboard/policies");
    else router.push("/dashboard");
  };

  const pageRouting = (link) => {
    setShowWelcome(false);
    router.push(link);
  };

  return (
    <>
      <Modal
        show={showWelcome}
        size="xl"
        onHide={handleClose}
        centered
        backdrop="static"
        keyboard={false}
        className={`${commonModal.commonMdlOuter} ${commonModal.welcomeMdlOuter}`}
      >
        <Modal.Body className={commonModal.commonMdlBody}>
          <div
            className={`mb-4 mb-xl-4 pb-xl-1 pb-xxl-2 ${commonModal.welcomeHdr}`}
          >
            <Row className="g-3 g-xl-4 g-xxl-5 justify-content-between">
              <Col lg={6} xl={7} xxl={8}>
                <div className={commonModal.welcomeMdlTtl}>
                  <h3>Namaste, {currentClient?.name}</h3>
                  <p>
                    Select a Company to continue
                    {/* All your policies and quotes in once place. Overview reports
                    of your current status */}
                  </p>
                </div>
              </Col>
              {currentClient?.companies?.length > 0 ? (
                <Col lg={6} xl={5} xxl={4}>
                  <Form.Group
                    className={`selectDropDiv searchDropDiv ${
                      businessSelectValue?.value ? "selectedDropDiv" : null
                    }`}
                  >
                    <SelectSearch
                      options={currentClient?.companies?.map((item) => ({
                        ...item,
                        name: item.companyName,
                        value: item.id,
                      }))}
                      name="POCCompany"
                      placeholder="Search by keyword"
                      onChange={(value, option) =>
                        setBusinessSelectValue(option)
                      }
                      search
                      value={businessSelectValue?.value}
                      required
                    />
                    <label className="d-none d-lg-block">
                      Choose the Company
                    </label>
                  </Form.Group>
                </Col>
              ) : (
                <Col lg={6} xl={5} xxl={4}>
                  <Skeleton variant="rounded" height={50} />
                </Col>
              )}
            </Row>
          </div>
          <div className={commonModal.welcomeBody}>
            <Row className="g-3 g-xl-4">
              {welcomeData.map(
                (item) =>
                  item && (
                    <Col lg={4} key={item.id} id>
                      <WelcomeCard
                        icon={item.icon}
                        title={item.title}
                        id={item.id}
                        count={item.count}
                        subtitle={item.subtitle}
                        isVisible={businessSelectValue?.value && true}
                        onClick={() => pageRouting(item.link)}
                      />
                    </Col>
                  )
              )}
            </Row>
          </div>
          {businessSelectValue?.value && (
            <div
              className={`mt-4 text-center text-lg-end ${commonModal.welcomeFtr}`}
            >
              <ButtonItem
                title="Explore more"
                size="medium"
                variante="orange"
                rightIcon={<ArrowRight />}
                onClick={goToNextPage}
              />
            </div>
          )}
        </Modal.Body>
      </Modal>
    </>
  );
}
