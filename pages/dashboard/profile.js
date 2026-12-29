import React, { useEffect, useState, useContext, useMemo } from "react";
import Head from "next/head";
import Image from "next/image";
import { useRouter } from "next/router";
import { NEXT_IMAGE_BASE_URL, PERMISSION, hasPermission } from "@/utils";
import StateContext from "../../StateContext";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  logout,
  updateClient,
  uploadUserProfileImage,
  clearTokens,
} from "@/services/clientService";
import { sendOTPToMail, verifyMailOTP } from "@/services/emailVerfily";
import { getAllPermissionList } from "@/services/dashboardService";

import { Form } from "react-bootstrap";

import DashboardHeader from "@/component/new-components/DashboardHeader";
import ButtonItem from "@/component/v3/Button";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import NavigationBar from "@/component/new-components/NavigationBar";
import PoliciesOverview from "@/component/new-components/PoliciesOverview";
import DashboardTable from "@/component/new-components/DashboardTable";
import AdminAccessContent from "./admin-access";
import EditProfileModal from "@/component/v3/BIDashboard/EditProfileModal";
import ContentModal from "@/component/new-components/ContentModal";
import SuccessModal from "@/component/new-components/ProfileUpdateSuccessModal";
import DashboardFooter from "@/component/new-components/DashboardFooter";
import CountdownTimer from "@/component/v3/PaymentElements/ReviewConfirmForm/CountdownTimer";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";

import EditIcon from "@/component/v4/Icons/EditIcon";
import CheckIcon from "@/component/v3/Icons/CheckIcon";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

import dashboardStyle from "./DashboardPage.module.css";
import styles from "./ProfilePage.module.css";
import tableStyles from "@/component/new-components/DashboardTable/DashboardTable.module.css";
import adminAccessStyles from "./AdminAccess.module.css";
import permissionTreeStyles from "@/component/v3/BIDashboard/DashboardElements/PermissionFilterCard/style.module.css";

const formatPermissionLabel = (permissionKey) =>
  String(permissionKey || "")
    .toLowerCase()
    .split("_")
    .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1) : ""))
    .join(" ");

const hasCompanyResourcePermission = (company, resource) => {
  if (company?.role?.role?.toLowerCase() === "owner") {
    return true;
  }

  const disabledResourceIds = new Set(
    (company?.roleActions || [])
      .map((action) => action?.resource?.id ?? action?.resource_id ?? action?.id)
      .filter((value) => value !== undefined && value !== null)
      .map((value) => String(value))
  );

  if (resource?.id !== undefined && resource?.id !== null) {
    return !disabledResourceIds.has(String(resource.id));
  }

  return hasPermission(company, resource?.resource_name);
};

export default function Profile() {
  const { currentClientDetails, currentClient, setCurrentClientDetails, resetState } =
    useContext(StateContext);
  const [companyName, setCompanyName] = useState("");
  const [yourName, setYourName] = useState("");
  const [emailId, setEmailId] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [initialValues, setInitialValues] = useState({
    companyName: "",
    yourName: "",
    emailId: "",
    phoneNumber: "",
  });
  const [errors, setErrors] = useState({});
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditMode, setIsEditMode] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [isEmailOtpModalOpen, setIsEmailOtpModalOpen] = useState(false);
  const [emailOtp, setEmailOtp] = useState("");
  const [emailOtpUuid, setEmailOtpUuid] = useState("");
  const [emailOtpError, setEmailOtpError] = useState("");
  const [emailOtpLoading, setEmailOtpLoading] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [pendingProfileBody, setPendingProfileBody] = useState(null);
  const [profileImageLoading, setProfileImageLoading] = useState(false);
  const [selectedMemberCompany, setSelectedMemberCompany] = useState(null);
  const [memberRoleFilter, setMemberRoleFilter] = useState("all");
  const [allPermissionList, setAllPermissionList] = useState([]);
  const [permissionTreeLoading, setPermissionTreeLoading] = useState(false);
  const [showProfileSuccessModal, setShowProfileSuccessModal] = useState(false);
  const router = useRouter();

  const memberCompanies = useMemo(() => {
    const companies = Array.isArray(currentClient?.companies)
      ? currentClient.companies
      : Array.isArray(currentClientDetails?.companies)
        ? currentClientDetails.companies
        : [];

    const permissionKeys = Object.values(PERMISSION);

    return companies.map((company) => ({
      ...company,
      roleLabel:
        company?.role?.role ||
        company?.role?.name ||
        "Member",
      permissionLabels: permissionKeys
        .filter((permissionKey) => hasPermission(company, permissionKey))
        .map((permissionKey) => formatPermissionLabel(permissionKey)),
    }));
  }, [currentClient?.companies, currentClientDetails?.companies]);

  const memberRoleOptions = useMemo(() => {
    const uniqueRoles = Array.from(
      new Set(
        memberCompanies
          .map((company) => String(company?.roleLabel || "").trim())
          .filter(Boolean)
      )
    ).sort((a, b) => a.localeCompare(b));

    return [
      { name: "All Roles", value: "all" },
      ...uniqueRoles.map((role) => ({ name: role, value: role })),
    ];
  }, [memberCompanies]);

  const filteredMemberCompanies = useMemo(() => {
    if (memberRoleFilter === "all") {
      return memberCompanies;
    }

    return memberCompanies.filter(
      (company) => company?.roleLabel === memberRoleFilter
    );
  }, [memberCompanies, memberRoleFilter]);

  const selectedMemberPermissionTree = useMemo(() => {
    if (!selectedMemberCompany) return [];

    return allPermissionList.map((permissionGroup) => {
      const isGroupEnabled = hasCompanyResourcePermission(
        selectedMemberCompany,
        permissionGroup
      );

      return {
        ...permissionGroup,
        isGroupEnabled,
        children_resources: (permissionGroup?.children_resources || []).map(
          (childPermission) => ({
            ...childPermission,
            isEnabled: hasCompanyResourcePermission(
              selectedMemberCompany,
              childPermission
            ),
          })
        ),
      };
    });
  }, [allPermissionList, selectedMemberCompany]);

  useEffect(() => {
    if (currentClientDetails) {
      const nextCompanyName = currentClientDetails?.companyName || "";
      const nextYourName = currentClientDetails?.name || "";
      const nextEmailId = currentClientDetails?.email || "";
      const nextPhoneNumber = currentClientDetails?.mobile
        ? String(currentClientDetails.mobile)
        : "";
      setCompanyName(nextCompanyName);
      setYourName(nextYourName);
      setEmailId(nextEmailId);
      setPhoneNumber(nextPhoneNumber);
      setInitialValues({
        companyName: nextCompanyName,
        yourName: nextYourName,
        emailId: nextEmailId,
        phoneNumber: nextPhoneNumber,
      });
    }
  }, [currentClientDetails]);

  useEffect(() => {
    const loadPermissionTree = async () => {
      setPermissionTreeLoading(true);
      const res = await getAllPermissionList();
      if (Array.isArray(res)) {
        setAllPermissionList(res);
      }
      setPermissionTreeLoading(false);
    };

    loadPermissionTree();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    if (name === "companyName") {
      setCompanyName(value);
    }
    if (name === "yourName") {
      setYourName(value);
    }
    if (name === "phoneNumber") {
      setPhoneNumber(value);
    }

    if (name === "emailId") {
      setEmailId(value);
    }
  };

  const resetForm = () => {
    setCompanyName(initialValues.companyName);
    setYourName(initialValues.yourName);
    setEmailId(initialValues.emailId);
    setPhoneNumber(initialValues.phoneNumber);
    setErrors({});
  };

  const closeEditModal = () => {
    resetForm();
    setIsEditMode(false);
  };

  const closeEmailOtpModal = () => {
    setIsEmailOtpModalOpen(false);
    setEmailOtp("");
    setEmailOtpUuid("");
    setEmailOtpError("");
    setEmailOtpLoading(false);
    setProfileLoading(false);
    setPendingEmail("");
    setPendingProfileBody(null);
    setIsEditMode(true);
  };

  const sendEmailOtp = async (email) => {
    if (!currentClientDetails?.id) {
      toast.error("Unable to verify email right now. Please try again.");
      return null;
    }

    setEmailOtpLoading(true);
    const res = await sendOTPToMail({
      id: currentClientDetails.id,
      body: { email },
    });
    setEmailOtpLoading(false);

    if (res?.otp_uuid) {
      if (res?.message) toast.success(res.message);
      return res.otp_uuid;
    }

    toast.error("Unable to send OTP. Please try again.");
    return null;
  };

  const submitData = async (event) => {
    event.preventDefault();
    let _errors = {};
    setProfileLoading(true);
    if (!companyName) {
      _errors.companyName = "Company name is required";
    }
    if (!yourName) {
      _errors.name = "Name is required";
    }
    if (phoneNumber.length < 10 || phoneNumber.length > 10) {
      _errors.phoneNumber = "Phone Number should be 10 digits:";
    }
    if (!phoneNumber) {
      _errors.phoneNumber = "Phone Number is required";
    }
    const phoneNumberPattern = /^[0-4]\d{9}$/;
    if (phoneNumberPattern.test(phoneNumber)) {
      _errors.phoneNumber =
        "Phone Number should be starting with 5, 6, 7, 8 or 9";
    }
    setErrors(_errors);
    if (Object.keys(_errors).length > 0) {
      setProfileLoading(false);
      return;
    }
    const nextBody = {
      name: yourName,
      email: emailId,
      mobile: phoneNumber,
      companyName: companyName,
    };

    const initialEmail = (initialValues.emailId || "").trim().toLowerCase();
    const updatedEmail = (emailId || "").trim().toLowerCase();
    const isEmailChanged = initialEmail !== updatedEmail;

    if (isEmailChanged) {
      const otpUuid = await sendEmailOtp(emailId);
      if (!otpUuid) {
        setProfileLoading(false);
        return;
      }

      setPendingEmail(emailId);
      setPendingProfileBody(nextBody);
      setEmailOtpUuid(otpUuid);
      setIsEditMode(false);
      setIsEmailOtpModalOpen(true);
      setProfileLoading(false);
      return;
    }

    const data = await updateClient(currentClientDetails.id, nextBody);
    if (data?.id) {
      setCurrentClientDetails({
        ...currentClientDetails,
        ...nextBody,
      });
      setIsEditMode(false);
      setProfileLoading(false);
      setShowProfileSuccessModal(true);
      return;
    }

    toast.error("There is an issue, Please try again after sometime.");
    setProfileLoading(false);
  };

  const handleVerifyEmailOtp = async () => {
    const otpValue = String(emailOtp || "").trim();
    if (!otpValue || otpValue.length !== 6) {
      setEmailOtpError("OTP should be 6 digits");
      return;
    }
    if (!pendingEmail || !emailOtpUuid || !currentClientDetails?.id) {
      toast.error("OTP session expired. Please resend OTP.");
      return;
    }

    setEmailOtpLoading(true);
    const res = await verifyMailOTP({
      id: currentClientDetails.id,
      body: {
        email: pendingEmail,
        otp: otpValue,
        otp_uuid: emailOtpUuid,
      },
    });
    setEmailOtpLoading(false);

    if (!res?.id) {
      // toast.error("The OTP Entered is Incorrect", {
      //   position: "top-center",
      //   hideProgressBar: true,
      // });
      return;
    }

    const profileUpdateNeeded = Boolean(
      pendingProfileBody &&
        (pendingProfileBody.name !== (currentClientDetails?.name || "") ||
          pendingProfileBody.companyName !==
            (currentClientDetails?.companyName || "") ||
          String(pendingProfileBody.mobile || "") !==
            String(currentClientDetails?.mobile || ""))
    );

    let profileUpdateSucceeded = false;
    if (profileUpdateNeeded) {
      const updateRes = await updateClient(currentClientDetails.id, {
        name: pendingProfileBody.name,
        mobile: pendingProfileBody.mobile,
        companyName: pendingProfileBody.companyName,
      });
      profileUpdateSucceeded = Boolean(updateRes?.id);

      if (!profileUpdateSucceeded) {
        toast.error(
          "Email verified, but profile update failed. Please try again."
        );
      }
    }

    setCurrentClientDetails({
      ...currentClientDetails,
      ...(profileUpdateNeeded && profileUpdateSucceeded
        ? {
            name: pendingProfileBody.name,
            mobile: pendingProfileBody.mobile,
            companyName: pendingProfileBody.companyName,
          }
        : {}),
      email: pendingEmail,
      isEmailVerified: true,
    });

    setIsEmailOtpModalOpen(false);
    setShowProfileSuccessModal(true);
    setEmailOtp("");
    setEmailOtpUuid("");
    setEmailOtpError("");
    setPendingEmail("");
    setPendingProfileBody(null);
  };

  const handleProfileImageChange = async (event) => {
    const file = event?.target?.files?.[0];
    event.target.value = "";
    if (!file) return;

    // if (!/^image\\//i.test(file.type || "")) {
    //   toast.error("Please upload an image file.");
    //   return;
    // }

    setProfileImageLoading(true);
    const res = await uploadUserProfileImage(file);
    setProfileImageLoading(false);

    if (res?.imageUrl) {
      if (res?.message) toast.success(res.message);
      setCurrentClientDetails((prev) => ({
        ...(prev || {}),
        imageUrl: res.imageUrl,
      }));
      return;
    }

    toast.error(res?.message || "Unable to upload profile image. Please try again.");
  };

  const tooltipText = "This field cannot be updated.";
  const isDisabled =
    companyName !== initialValues.companyName ||
    yourName !== initialValues.yourName ||
    emailId !== initialValues.emailId ||
    phoneNumber !== initialValues.phoneNumber;

  const handleLogout = async () => {
    trackDashboardCta(MIXPANEL_EVENTS.LOGOUT_CLICKED, {
      user_id: currentClientDetails?.id || currentClient?.id,
    });
    try {
      await logout();
    } catch (error) {
      console.error("Logout API failed:", error);
    } finally {
      resetState();
      clearTokens();
      sessionStorage.clear();
      localStorage.clear();
      router.replace("/dashboard/login");
    }
  };

  return (
    <>
      <Head>
        <title>Profile & Settings | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <PoliciesOverview
          title="Profile & Team Settings"
          description="Manage your profile, team members, and access permissions"
          breadcrumbLabel="PROFILE"
          metrics={[]}
          actions={[
            {
              label: "Talk to an Expert",
              variant: "outline",
              modalType: "contact-support",
            },
            {
              label: "Logout",
              variant: "primary",
              onClick: handleLogout,
            },
          ]}
        />
        <section className={styles.profileBlock}>
          <div className={styles.container}>
            <div className={styles.profileContent}>
              <div className={styles.tabRow}>
                <button
                  type="button"
                  className={`${styles.tabButton} ${activeTab === "profile" ? styles.activeTab : ""
                    } font18-b`}
                  onClick={() => setActiveTab("profile")}
                >
                  Your Profile
                </button>
                <button
                  type="button"
                  className={`${styles.tabButton} ${activeTab === "team" ? styles.activeTab : ""
                    } font18-b`}
                  onClick={() => setActiveTab("team")}
                >
                  Team
                </button>
                <button
                  type="button"
                  className={`${styles.tabButton} ${activeTab === "member" ? styles.activeTab : ""
                    } font18-b`}
                  onClick={() => setActiveTab("member")}
                >
                  Member
                </button>
              </div>
              <div className={styles.tabContentRow}>
                {activeTab === "profile" ? (
                  <>
                    <div className={styles.profileViewCard}>
                      <div className={styles.profileViewHdr}>
                        <h4 className="font18-b">Your Details</h4>
                        <ButtonItem
                          title="Edit Profile"
                          variante="ghost"
                          size="small"
                          onClick={() => setIsEditMode(true)}
                        />
                      </div>
                      <div className={styles.profileViewBody}>
                        <div className={styles.profileViewPhoto}>
                          <i>
                            <Image
                              src={
                                currentClientDetails?.imageUrl
                                  ? currentClientDetails.imageUrl
                                  : `https://${NEXT_IMAGE_BASE_URL}/v4/bk-avtars/BK_Avatar_Img1.webp`
                              }
                              width={100}
                              height={100}
                              alt={currentClientDetails?.name || "N/A"}
                              unoptimized
                            />
                            <span className={styles.profileEditIcon}>
                              <EditIcon />
                              <input
                                type="file"
                                accept="image/*"
                                disabled={profileImageLoading}
                                onChange={handleProfileImageChange}
                              />
                            </span>
                          </i>
                          <span className="font12-m text-blue ">You</span>
                          <h5 className="font16-b">{currentClientDetails?.name || "N/A"}</h5>
                        </div>
                        <div className={styles.profileViewInfo}>
                          <ul>
                            <li>
                              <span className={`font14-m ${styles.profileViewLabel}`}>
                                Name:
                              </span>
                              <span className={`font16-m ${styles.profileViewValue}`}>
                                {currentClientDetails?.name || "N/A"}
                              </span>
                            </li>

                            <li>
                              <span className={`font14-m ${styles.profileViewLabel}`}>
                                Email Address:
                              </span>
                              <span className={`font16-m ${styles.profileViewValue}`}>
                                {currentClientDetails?.email || "N/A"}
                              </span>
                            </li>

                            <li>
                              <span className={`font14-m ${styles.profileViewLabel}`}>
                                Phone Number:
                              </span>
                              <span className={`font16-m ${styles.profileViewValue}`}>
                                {currentClientDetails?.mobile
                                  ? `+91-${currentClientDetails.mobile}`
                                  : "N/A"}
                              </span>
                            </li>

                            {/* <li>
                              <span className={`font14-m ${styles.profileViewLabel}`}>
                                Last Active:
                              </span>
                              <span className={`font16-m ${styles.profileViewValue}`}>
                                {currentClientDetails?.lastActive || "N/A"}
                              </span>
                            </li> */}
                          </ul>
                        </div>
                      </div>
                    </div>
                    <EditProfileModal
                      show={isEditMode}
                      handleClose={closeEditModal}
                      title="Edit Profile"
                      description="Update your name and email address below."
                    >
                      <Form onSubmit={submitData}>
                        <FloatInput
                          label="Full Name*"
                          name="yourName"
                          type="text"
                          value={yourName}
                          onChange={handleChange}
                          required={true}
                          errors={errors?.name}
                        />
                        <FloatInput
                          label="Your Work Email Address"
                          name="emailId"
                          type="email"
                          value={emailId}
                          onChange={handleChange}
                          required={true}
                          isValidateIcon={true}
                        />
                        <FloatInput
                          label="Your Phone Number"
                          name="phoneNumber"
                          type="number"
                          value={phoneNumber}
                          onChange={handleChange}
                          disabled
                          tooltip={tooltipText}
                          required={true}
                          errors={errors?.phoneNumber}
                        />
                        <div className={styles.profileFormBtns}>
                          <ButtonItem
                            title="Update Details"
                            type="submit"
                            size="medium"
                            variante="secondary"
                            className="w-100"
                            loading={profileLoading}
                            disabled={!isDisabled || profileLoading}
                          />
                        </div>
                      </Form>
                    </EditProfileModal>

                    <EditProfileModal
                      show={isEmailOtpModalOpen}
                      handleClose={closeEmailOtpModal}
                      handleBack={closeEmailOtpModal}
                      title="Verify OTP"
                      description="Enter the OTP sent to your updated email address to complete this change."
                    >
                      <Form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleVerifyEmailOtp();
                        }}
                      >
                        <p className="font14-m text-black-regular mb-4">
                          OTP has been sent to{" "}
                          <span className="text-blue text-decoration-underline">
                            {pendingEmail}
                          </span>
                          .{" "}
                          <CountdownTimer
                            onResend={async () => {
                              if (!pendingEmail) return;
                              const otpUuid = await sendEmailOtp(pendingEmail);
                              if (otpUuid) {
                                setEmailOtpUuid(otpUuid);
                                setEmailOtp("");
                                setEmailOtpError("");
                              }
                            }}
                            autoResetAfterResend
                          />
                        </p>

                        <FloatInput
                          label="Your 6-Digit OTP"
                          name="emailOtp"
                          type="number"
                          value={emailOtp}
                          onChange={(e) => {
                            if (e?.target?.value <= 999999) {
                              setEmailOtp(e.target.value);
                              setEmailOtpError("");
                            }
                          }}
                          required={true}
                          errors={emailOtpError}
                        />

                        <div className={styles.profileFormBtns}>
                          <ButtonItem
                            title="Verify OTP"
                            type="submit"
                            size="medium"
                            variante="secondary"
                            className="w-100"
                            loading={emailOtpLoading}
                            disabled={!emailOtp || String(emailOtp).length !== 6}
                          />
                        </div>
                      </Form>
                    </EditProfileModal>
                  </>
                ) : activeTab === "team" ? (
                  <AdminAccessContent />
                ) : activeTab === "member" ? (
                  <div className={adminAccessStyles.adminAccessTableOuter}>
                    <div className={adminAccessStyles.adminAccessTableHdr}>
                      <h3 className="font18-b text-secondary">Company Roles</h3>
                      <div className={adminAccessStyles.adminAccessHdrActn} style={{ maxWidth: "50%" }}>
                        <SelectDropdown
                          name="memberRoleFilter"
                          options={memberRoleOptions}
                          label="Filter by role"
                          hideLabel={true}
                          placeholder="Filter by role"
                          value={memberRoleFilter}
                          onChange={(value) => setMemberRoleFilter(value)}
                          isFilter={true}
                        />
                      </div>
                    </div>
                    <DashboardTable
                      columns={[
                        {
                          key: "company",
                          header: "Company Name",
                          render: (company) => company?.companyName || "-",
                        },
                        {
                          key: "role",
                          header: "Role",
                          render: (company) => company?.roleLabel || "-",
                        },
                        {
                          key: "action",
                          header: "Actions",
                          render: (company) => (
                            <ButtonItem
                              title="View Permission"
                              variante="blue"
                              size="extraSmall"
                              onClick={() => setSelectedMemberCompany(company)}
                              className={tableStyles.actionButton}
                            />
                          ),
                        },
                      ]}
                      rows={filteredMemberCompanies}
                      rowKey={(row, index) =>
                        row?.id ?? row?.company_uuid ?? `member-company-${index}`
                      }
                      emptyMessage="No company memberships available"
                    />
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>
        <ContentModal
          show={Boolean(selectedMemberCompany)}
          handleClose={() => setSelectedMemberCompany(null)}
          title={selectedMemberCompany?.companyName || "Company Permissions"}
          description={
            selectedMemberCompany?.roleLabel
              ? `Role: ${selectedMemberCompany.roleLabel}`
              : ""
          }
          isScroll={true}
        >
          <div className={styles.permissionTree}>
            {selectedMemberPermissionTree.length ? (
              selectedMemberPermissionTree.map((permissionGroup) => (
                <div
                  key={permissionGroup?.id || permissionGroup?.resource_name}
                  className={permissionTreeStyles.prmsnFltrCol}
                >
                  <div className={permissionTreeStyles.prmsnFltrHdr}>
                    <h3
                      className={`font20-b ${
                        permissionGroup?.isGroupEnabled ? "text-secondary" : ""
                      }`}
                    >
                      {permissionGroup?.label || "-"}
                    </h3>
                    <span
                      className={`${styles.permissionStatusBadge} ${
                        permissionGroup?.isGroupEnabled
                          ? styles.permissionStatusEnabled
                          : styles.permissionStatusDisabled
                      }`}
                    >
                      {permissionGroup?.isGroupEnabled ? (
                        <>
                          <CheckIcon />
                          Enabled
                        </>
                      ) : (
                        "Not Enabled"
                      )}
                    </span>
                  </div>
                  {permissionGroup?.isGroupEnabled &&
                    !!permissionGroup?.children_resources?.length && (
                    <div className={permissionTreeStyles.prmsnFltrBody}>
                      <ul>
                        {permissionGroup.children_resources.map((childPermission) => (
                          <li
                            key={
                              childPermission?.id || childPermission?.resource_name
                            }
                            className={
                              childPermission?.isEnabled
                                ? permissionTreeStyles.unchecked
                                : ""
                            }
                          >
                            <h4 className="font16-m">
                              {childPermission?.label || "-"}
                            </h4>
                            <span
                              className={`${styles.permissionStatusBadge} ${
                                childPermission?.isEnabled
                                  ? styles.permissionStatusEnabled
                                  : styles.permissionStatusDisabled
                              }`}
                            >
                              {childPermission?.isEnabled ? (
                                <>
                                  <CheckIcon />
                                  Enabled
                                </>
                              ) : (
                                "Not Enabled"
                              )}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))
            ) : permissionTreeLoading ? (
              <p className={styles.permissionEmpty}>Loading permissions...</p>
            ) : (
              <p className={styles.permissionEmpty}>
                No permissions available for this company.
              </p>
            )}
          </div>
        </ContentModal>
        <DashboardFooter />
      </main>
      <SuccessModal
        show={showProfileSuccessModal}
        handleClose={() => setShowProfileSuccessModal(false)}
        title="Profile Updated"
        description="Your profile details have been updated successfully."
        ctaLabel="Edit Again"
        ctaAction={() => {
          setShowProfileSuccessModal(false);
          setIsEditMode(true);
        }}
      />
    </>
  );
}
