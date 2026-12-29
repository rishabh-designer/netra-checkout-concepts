import React, { useContext, useEffect, useState } from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import dayjs from "dayjs";
import StateContext from "@/StateContext";
import {
  gePOCDetails,
  deactivateCompaniesByPOC,
  updateCompanyToPOC,
} from "@/services/dashboardService";

import ButtonItem from "@/component/v3/Button";
import AddPOCBadge from "@/component/v3/BIDashboard/POCModal/POCModalElements/AddPOCBadge";
import ActionDropdown from "@/component/v3/BIDashboard/DashboardElements/ActionDropdown";
import AddPOCCompanyModal from "@/component/v3/BIDashboard/POCModal/AddPOCCompanyModal";
import RemovePOCModal from "../POCModal/RemovePOCModal";
import DashboardTable from "@/component/new-components/DashboardTable";

import EditIcon from "../../Icons/EditIcon";
import ArrowLeft from "../../Icons/ArrowLeft";

import profileStyles from "../../../../pages/dashboard/ProfilePage.module.css";
import style from "./style.module.css";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

export default function AdminManageAccess({
  pocDetails,
  setShowAlertPOC,
  setCloseManageOnAlert,
  handleCloseManageMember,
  onPOCStatusChange,
  backClick,
}) {
  const { currentClient } = useContext(StateContext);
  const [currentOffice, setCurrentOffice] = useState(null);
  const [selectedPOC, setSelectedPOC] = useState(null);
  const [showRemovePOC, setShowRemovePOC] = useState(false);
  const [removeScope, setRemoveScope] = useState("company");

  const handleShowRemovePOC = (data) => {
    setCurrentOffice(data);
    setRemoveScope("company");
    setShowRemovePOC(true);
  };

  const handleShowRemovePOCComplete = () => {
    trackDashboardCta(MIXPANEL_EVENTS.DEACTIVATE_MEMBER_CLICKED, {
      user_id: currentClient?.id,
      member_id: pocDetails?.id || pocDetails?.user_uuid,
    });
    setCurrentOffice(null);
    setRemoveScope("poc");
    setShowRemovePOC(true);
  };

  const handleCloseRemovePOC = () => {
    setCurrentOffice(null);
    setShowRemovePOC(false);
  };

  useEffect(() => {
    getAllPOCCompany();
  }, [pocDetails?.user_uuid]);

  const getAllPOCCompany = async () => {
    if (!pocDetails?.user_uuid) return null;
    const res = await gePOCDetails(pocDetails.user_uuid);
    if (res) {
      setSelectedPOC(res);
      onPOCStatusChange?.(res);
    }
    return res;
  };

  const [isAddPOCCompany, setAddPOCCompany] = useState(false);
  const [isCompanyDropdownDisabled, setIsCompanyDropdownDisabled] =
    useState(false);

  const handleAddPOCCompany = () => {
    setIsCompanyDropdownDisabled(false);
    setAddPOCCompany(true);
  };

  const handleManagePOCRole = (office) => {
    setCurrentOffice(office);
    setIsCompanyDropdownDisabled(true);
    setAddPOCCompany(true);
  };

  const handleCloseManagePOCRole = () => {
    setCurrentOffice(null);
    setAddPOCCompany(false);
  };

  const handleShowAlertPOC = async (comments, is_active, scope = "company") => {
    if (!pocDetails?.id) return;

    if (scope === "poc") {
      if (!pocDetails?.user_uuid) return;
      const res = await deactivateCompaniesByPOC({
        pocUserUuid: pocDetails.user_uuid,
      });
      if (res?.status == 200) {
        setCloseManageOnAlert?.(true);
        await getAllPOCCompany();
        setShowAlertPOC({
          title: "Member Deactivated!",
          desc: "This collaborator has been deactivated and will no longer have access to the dashboard.",
        });
        handleCloseRemovePOC();
      }
      return;
    }

    if (currentOffice?.company && currentOffice?.role) {
      const res = await updateCompanyToPOC({
        poc_id: pocDetails.id,
        company_id: currentOffice.company.id,
        role_id: currentOffice.role.id,
        comments,
        is_active,
      });
      if (res?.status == 200) {
        setCloseManageOnAlert?.(false);
        await getAllPOCCompany();
        setShowAlertPOC(
          is_active
            ? {
                title: "Member Activated!",
                desc: "This collaborator has been activated and can now access the dashboard.",
              }
            : {
                title: "Member Deactivated!",
                desc: "This collaborator has been deactivated and will no longer have access to the dashboard.",
              },
        );
        handleCloseRemovePOC();
      }
    }
  };

  return (
    <>
      <div className={style.manageAccessBlock}>
        <div className={profileStyles.profileViewCard}>
          <div className={profileStyles.profileViewHdr}>
            <h4 className="font18-b">POC Details</h4>
            <div>
              <ButtonItem
                title={<span className={style.goBackLabel}>Go Back</span>}
                variante="ghost"
                size="small"
                leftIcon={<ArrowLeft />}
                onClick={backClick}
              />
              <ButtonItem
                title={<><span className={style.deactivateFullLabel}>Deactivate {pocDetails?.name.split(" ")[0]}</span><span className={style.deactivateMobileLabel}>Deactivate</span></>}
                size="small"
                variante={"red"}
                onClick={handleShowRemovePOCComplete}
              />
            </div>
          </div>
          <div className={profileStyles.profileViewBody}>
            <div className={profileStyles.profileViewPhoto}>
              <i>
                <Image
                  src={
                    pocDetails?.imageUrl
                      ? pocDetails.imageUrl
                      : `https://${NEXT_IMAGE_BASE_URL}/v4/bk-avtars/BK_Avatar_Img1.webp`
                  }
                  width={100}
                  height={100}
                  alt={pocDetails?.name || "N/A"}
                />
              </i>
              <h5 className="font16-b">
                {pocDetails?.name || "N/A"}
              </h5>
            </div>
            <div className={profileStyles.profileViewInfo}>
              <ul>
                <li>
                  <span
                    className={`font14-m ${profileStyles.profileViewLabel}`}
                  >
                    Name:
                  </span>
                  <span
                    className={`font16-m ${profileStyles.profileViewValue}`}
                  >
                    {pocDetails?.name || "N/A"}
                  </span>
                </li>

                <li>
                  <span
                    className={`font14-m ${profileStyles.profileViewLabel}`}
                  >
                    Email Address:
                  </span>
                  <span
                    className={`font16-m ${profileStyles.profileViewValue}`}
                  >
                    {pocDetails?.email || "N/A"}
                  </span>
                </li>

                <li>
                  <span
                    className={`font14-m ${profileStyles.profileViewLabel}`}
                  >
                    Phone Number:
                  </span>
                  <span
                    className={`font16-m ${profileStyles.profileViewValue}`}
                  >
                    {pocDetails?.mobile ? `+91-${pocDetails.mobile}` : "N/A"}
                  </span>
                </li>

                <li>
                  <span
                    className={`font14-m ${profileStyles.profileViewLabel}`}
                  >
                    Added On:
                  </span>
                  <span
                    className={`font16-m ${profileStyles.profileViewValue}`}
                  >
                    {dayjs(pocDetails?.createdAt).format("DD-MMM-YYYY")}
                  </span>
                </li>

                <li>
                  <span
                    className={`font14-m ${profileStyles.profileViewLabel}`}
                  >
                    Last Active:
                  </span>
                  <span
                    className={`font16-m ${profileStyles.profileViewValue}`}
                  >
                    {pocDetails?.lastLogin
                      ? dayjs(pocDetails?.lastLogin).format("DD-MMM-YYYY")
                      : "N/A"}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className={style.manageAccessTableOuter}>
          <div className={style.manageAccessTableHdr}>
            <h3 className="font18-b text-secondary">List of Business Access</h3>
            <ButtonItem
              title="Give More Company Access"
              size="small"
              variante="orange"
              onClick={() => handleAddPOCCompany()}
            />
          </div>
          <div className={style.manageAccessTable}>
            <DashboardTable
              columns={[
                {
                  key: "company",
                  header: "Company Name",
                  render: (office) => office?.company?.companyName || "-",
                },
                {
                  key: "role",
                  header: "Role",
                  render: (office) => office?.role?.role || "-",
                },
                {
                  key: "status",
                  header: "Status",
                  render: (office) => (
                    <span
                      style={{
                        color: office?.is_active
                          ? "var(--success)"
                          : "var(--error)",
                      }}
                    >
                      {office?.is_active ? "Active" : "Not Active"}
                    </span>
                  ),
                },
                {
                  key: "action",
                  header: "Action",
                  render: (office) => (
                    <ActionDropdown
                      menuItems={[
                        {
                          label: "Manage",
                          action: () =>
                            handleManagePOCRole(office, {
                              value: office.company.id,
                              name: office.company.companyName,
                            }),
                        },
                        {
                          label: !office.is_active ? "Active" : "Deactivate",
                          style: {
                            color: office.is_active
                              ? "var(--redText)"
                              : "var(--greenText)",
                          },
                          action: () => {
                            handleShowRemovePOC(office);
                          },
                        },
                      ]}
                    />
                  ),
                },
              ]}
              rows={selectedPOC?.userCompanies || []}
              rowKey={(row, index) =>
                row?.id ?? row?.company?.id ?? `office-${index}`
              }
              emptyMessage="No access records found."
            />
          </div>
        </div>
      </div>
      <AddPOCCompanyModal
        companyList={currentClient?.companies}
        userCompanyList={selectedPOC?.userCompanies}
        currentOffice={currentOffice}
        pocDetails={pocDetails}
        show={isAddPOCCompany}
        handleClose={handleCloseManagePOCRole}
        isCompanyDropdownDisabled={isCompanyDropdownDisabled}
        handleCloseManageMember={handleCloseManageMember}
      />
      <RemovePOCModal
        pocDetails={pocDetails}
        currentOffice={currentOffice}
        scope={removeScope}
        show={showRemovePOC}
        handleClose={handleCloseRemovePOC}
        handleRemove={handleShowAlertPOC}
      />
    </>
  );
}
