import React, { useContext, useEffect, useState } from "react";
import { useRouter } from "next/router";
import {
  createUserPOC,
  getUserPOCRolesList,
} from "@/services/dashboardService";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;
import "react-select-search/style.css";

import { Modal, Form, FloatingLabel } from "react-bootstrap";

import ButtonItem from "@/component/v3/Button";
import AddPOCEmpty from "@/component/v3/BIDashboard/POCModal/POCModalElements/AddPOCEmpty";
import AddPOCDetails from "@/component/v3/BIDashboard/POCModal/POCModalElements/AddPOCDetails";
import AddPOCBadge from "@/component/v3/BIDashboard/POCModal/POCModalElements/AddPOCBadge";
import AddPOCProgress from "@/component/v3/BIDashboard/POCModal/POCModalElements/AddPOCProgress";
import AddPOCDetailCol from "@/component/v3/BIDashboard/POCModal/POCModalElements/AddPOCDetailCol";

import CloseIcon from "@/component/v3/Icons/CloseIcon";
import AdminIcon from "@/component/v3/Icons/AdminIcon";
import ShieldIcon from "@/component/v3/Icons/ShieldSmallIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

import form from "@/assets/css/form.module.css";
import style from "./style.module.css";
import dayjs from "dayjs";
import StateContext from "@/StateContext";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import CrossIcon from "@/component/v4/Icons/CrossIcon";
import SuccessModal from "@/component/new-components/ProfileUpdateSuccessModal";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";
const mobileRegex = /^[0-9]{10}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AddPOCModal(props) {
  const router = useRouter();
  const { currentClient, currentCompanyPermission } = useContext(StateContext);
  const {
    show,
    handleClose,
    defaultCompanyId = null,
    hideBusinessInput = false,
  } = props;

  const [isPOCFirstStepActive, setIsPOCFirstStepActive] = useState(true);
  const [isPOCLastStepActive, setIsPOCLastStepActive] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");

  const [POCPermissionList, setPOCPermissionList] = useState([]);
  const [managePOCPermissionValue, setManagePOCPermissionValue] =
    useState(null);
  const [selectedBusiness, setSelectedBusiness] = useState(null);
  const [error, setError] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [mobileError, setMobileError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    getUserRoleList();
  }, []);

  useEffect(() => {
    if (!show || !defaultCompanyId) return;
    const matchedCompany = currentClient?.companies?.find(
      (item) => Number(item.id) === Number(defaultCompanyId),
    );
    if (!matchedCompany) return;
    setSelectedBusiness({
      name: matchedCompany.companyName,
      value: matchedCompany.id,
    });
  }, [show, defaultCompanyId, currentClient?.companies]);

  const getUserRoleList = async () => {
    const res = await getUserPOCRolesList();
    if (res)
      setPOCPermissionList(
        res
          ?.filter((item) =>
            item.role.toLowerCase() === "owner"
              ? false
              : currentCompanyPermission?.role?.role?.toLowerCase() ===
                "admin" && item.role.toLowerCase() === "admin"
                ? false
                : true
          )
          ?.map((item) => ({
            name: item.role,
            value: item.id,
          }))
      );
  };

  const handleMobileChange = (event) => {
    const mobileValue = (event.target.value || "").replace(/\D/g, "").slice(0, 10);
    setMobile(mobileValue);
    setMobileError(
      mobileValue && !mobileRegex.test(mobileValue)
        ? "Please enter a valid 10-digit mobile number."
        : ""
    );
  };

  const handleEmailChange = (event) => {
    const emailValue = event.target.value.trimStart();
    setEmail(emailValue);
    setEmailError(
      emailValue && !emailRegex.test(emailValue)
        ? "Please enter a valid email address (e.g. name@domain.com)."
        : ""
    );
  };

  const createPOC = async () => {
    const isValidMobile = mobileRegex.test(mobile);
    const isValidEmail = emailRegex.test(email);

    setMobileError(
      !mobile || isValidMobile ? "" : "Please enter a valid 10-digit mobile number."
    );
    setEmailError(
      !email || isValidEmail
        ? ""
        : "Please enter a valid email address (e.g. name@domain.com)."
    );

    if (
      name &&
      email &&
      mobile &&
      isValidEmail &&
      isValidMobile &&
      managePOCPermissionValue?.value &&
      selectedBusiness?.value
    ) {
      setError(false);
      setErrorMsg("");
      setLoading(true);
      const memberDetails = {
        name,
        email,
        mobile,
        company_id: selectedBusiness?.value,
        role_id: managePOCPermissionValue?.value,
      };
      trackDashboardCta(MIXPANEL_EVENTS.ADD_MEMBER_FORM_SUBMITTED, {
        user_id: currentClient?.id,
        member_details: memberDetails,
      });
      const res = await createUserPOC({
        name,
        email,
        mobile,
        company_id: selectedBusiness?.value,
        adminUserId: currentClient.id,
        role_id: managePOCPermissionValue?.value,
      });
      if (res.status === 201) {
        trackDashboardCta(MIXPANEL_EVENTS.ADD_MEMBER_SUCCESS, {
          user_id: currentClient?.id,
        });
        setLoading(false);
        setError(false);
        setErrorMsg("");
        setSuccess(true);
        setShowSuccessModal(true);
      } else {
        if (res.status === 400) setErrorMsg(res.message);
        setIsPOCLastStepActive(true);
        setError(true);
      }
    } else {
      setError(true);
      if (!isValidMobile) setErrorMsg("Please enter a valid 10-digit mobile number.");
    }
  };

  return (
    <>
    <Modal show={show && !showSuccessModal} centered className={style.addPOCMdlOuter}>
      <Modal.Body className={style.addPOCMdlBody}>
        <span
          onClick={() => {
            setLoading(false);
            setSuccess(false);
            setError(false);
            setErrorMsg("");
            setMobileError("");
            setEmailError("");
            setIsPOCFirstStepActive(true);
            setIsPOCLastStepActive(false);
            setEmail("");
            setName("");
            setMobile("");
            setManagePOCPermissionValue(null);
            setSelectedBusiness(null);
            handleClose();
          }}
          className={style.addPOCMdlCloseBtn}
        >
          <CrossIcon />
        </span>
        {isPOCLastStepActive && error ? (
          <div className={style.addPOCMdlLft}>
            <AddPOCDetails
              name={name}
              email={email}
              phone={mobile}
              registeredOffice={selectedBusiness?.name || ""}
              addedOn={dayjs().format("DD-MMM-YYYY")}
              lastActive="N/A"
              error={error}
              errorMsg={errorMsg}
              buttonOnClick={() => {
                setLoading(false);
                setSuccess(false);
                setError(false);
                setErrorMsg("");
                setMobileError("");
                setEmailError("");
                setIsPOCFirstStepActive(true);
                setIsPOCLastStepActive(false);
                setEmail("");
                setName("");
                setMobile("");
                setManagePOCPermissionValue(null);
                setSelectedBusiness(null);
              }}
            />
          </div>
        ) : (
          <div className={style.addPOCMdlRght}>
            <div className={style.addPOCMdlHdr}>
              {/* <AddPOCBadge
                error={error}
                icon={isPOCLastStepActive ? <ShieldIcon /> : <AdminIcon />}
                title={
                  isPOCLastStepActive
                    ? error
                      ? "POC Exists as SuperAdmin"
                      : "POC Added"
                    : "Add a POC"
                }
              /> */}
              <h3 className={`font28-b ${isPOCLastStepActive ? error && "text-red" : ""}`}>
                {
                  isPOCLastStepActive
                    ? error
                      ? "Member Exists as SuperAdmin"
                      : "Member Added"
                    : "Add A Collaborator"
                }
              </h3>
              <p className="font16-m text-secondaryLight">
                {isPOCLastStepActive
                  ? error
                    ? `It looks like the Member you want to add is already registered as an administrator`
                    : "Great! Your Member is added, and will be notified with a link to login to the dashboard."
                  : "Enter details and assign policies in the next step"}
              </p>
            </div>
            <div className={style.addPOCMdlFrmOuter}>
              <Form id="addPOCForm">
                {
                  isPOCFirstStepActive ? (
                    <>
                      <div className={style.addPOCMdlFrm}>
                        <FloatInput
                          label="Enter full name"
                          name="nameOfPOC"
                          type="text"
                          value={name}
                          placeholder="Member Name"
                          required={true}
                          onChange={(event) =>
                            setName(event.target.value)
                          }
                        />
                        <FloatInput
                          label="Enter mobile number"
                          type="number"
                          placeholder="+91-XXXXX-XXXXX"
                          name="POCMobileNumber"
                          value={mobile}
                          required={true}
                          onChange={handleMobileChange}
                          errors={mobileError}
                        />
                        <FloatInput
                          label="Enter email address"
                          name="POCMailAddress"
                          type="email"
                          placeholder="ex: pocmail@bimakavach.com"
                          value={email}
                          required={true}
                          onChange={handleEmailChange}
                          errors={emailError}
                        />
                        <div className="mb-4">
                          <SelectDropdown
                            name="POCRole"
                            options={POCPermissionList}
                            label="Select role"
                            placeholder="Search by keyword"
                            value={managePOCPermissionValue?.value}
                            required={true}
                            onChange={(value, option) => {
                              setManagePOCPermissionValue(option);
                            }}
                          />
                        </div>
                        <div className="mb-4">
                          {hideBusinessInput ? (
                            <FloatInput
                              label="Business Name"
                              name="businessName"
                              type="text"
                              value={selectedBusiness?.name || ""}
                              placeholder="Business Name"
                              required={true}
                              disabled={true}
                            />
                          ) : (
                            <SelectDropdown
                              name="businessName"
                              options={
                                currentClient?.companies?.map((item) => ({
                                  name: item.companyName,
                                  value: item.id,
                                })) || []
                              }
                              label="Select business"
                              placeholder="Search by keyword"
                              value={selectedBusiness?.value}
                              required={true}
                              onChange={(value, option) => {
                                setSelectedBusiness(option);
                              }}
                            />
                          )}
                        </div>
                        {error && (
                          <p className="font14-m text-red">
                            Please fill all details.
                          </p>
                        )}
                      </div>
                      <div className={style.addPOCMdlFrmBtn}>
                        <div className="text-center text-md-start">
                          <ButtonItem
                            title="Save & Continue"
                            size="medium"
                            variante="orange"
                            rightIcon={<ArrowRight />}
                            onClick={createPOC}
                            className="w-100"
                          />
                        </div>
                      </div>
                    </>
                  ) : null
                  // <AddPOCDetailCol
                  //   error={error}
                  // />
                }
              </Form>
            </div>
          </div>
        )}
      </Modal.Body>
    </Modal>
    <SuccessModal
      show={showSuccessModal}
      handleClose={() => {
        setShowSuccessModal(false);
        setSuccess(false);
        handleClose();
      }}
      title="Collaborator Added!"
      description="Great! Your POC is added, and will be notified with a link to login to the dashboard."
      ctaLabel="Add Another Member"
      ctaAction={() => {
        setShowSuccessModal(false);
        setSuccess(false);
        setError(false);
        setErrorMsg("");
        setMobileError("");
        setEmailError("");
        setIsPOCFirstStepActive(true);
        setIsPOCLastStepActive(false);
        setEmail("");
        setName("");
        setMobile("");
        setManagePOCPermissionValue(null);
        setSelectedBusiness(null);
      }}
    />
    </>
  );
}
