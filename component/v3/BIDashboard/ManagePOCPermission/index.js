import React, { useContext, useEffect, useState } from "react";
import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;
import "react-select-search/style.css";

import { Form } from "react-bootstrap";

import ButtonItem from "@/component/v3/Button";
import AddPOCBadge from "@/component/v3/BIDashboard/POCModal/POCModalElements/AddPOCBadge";
import PermissionFilterCard from "@/component/v3/BIDashboard/DashboardElements/PermissionFilterCard";
import EditProfileModal from "@/component/v3/BIDashboard/EditProfileModal";

import ShieldIcon from "@/component/v3/Icons/ShieldSmallIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

import style from "./style.module.css";

import StateContext from "@/StateContext";
import {
  getAllPermissionList,
  getRoleAction,
  getUserPOCRolesList,
  saveRoleAction,
} from "@/services/dashboardService";
import { toast } from "react-toastify";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import ArrowLeft from "../../Icons/ArrowLeft";

export default function ManagePOCPermission({ backClick }) {
  const {
    currentClient,
    businessSelectValue,
    currentCompanyPermission,
  } = useContext(StateContext);
  // const [companyPOCValue, setCompanyPOCValue] = useState(null);
  const [managePOCPermissionValue, setManagePOCPermissionValue] =
    useState(null);
  const [companySelectValue, setCompanySelectValue] = useState(null);

  const [permissions, setPermissions] = useState(new Set());

  const [POCPermissionList, setPOCPermissionList] = useState([]);
  const [allPermissionList, setAllPermissionList] = useState([]);
  const [showSelectionModal, setShowSelectionModal] = useState(true);
  const [selectionModalSource, setSelectionModalSource] = useState("initial");
  const [selectionForm, setSelectionForm] = useState({
    roleId: null,
    business: null,
  });
  const [selectionErrors, setSelectionErrors] = useState({});

  const handleSwitchChange = (permissionKey) => {
    if (permissions.has(permissionKey)) {
      setPermissions((prevPermissions) => {
        prevPermissions.delete(permissionKey);
        return new Set(prevPermissions);
      });
    } else {
      setPermissions((prevPermissions) => {
        prevPermissions.add(permissionKey);
        return new Set(prevPermissions);
      });
    }
  };

  useEffect(() => {
    getUserRoleList();
    getPermissionList();
  }, []);

  useEffect(() => {
    if (managePOCPermissionValue && companySelectValue?.value)
      getRoleActionList();
  }, [managePOCPermissionValue, companySelectValue?.value]);

  useEffect(() => {
    if (businessSelectValue?.value && !companySelectValue?.value) {
      setCompanySelectValue(businessSelectValue);
    }
    if (businessSelectValue?.value && !selectionForm.business) {
      setSelectionForm((prev) => ({ ...prev, business: businessSelectValue }));
    }
  }, [businessSelectValue?.value, companySelectValue?.value]);

  const getUserRoleList = async () => {
    const res = await getUserPOCRolesList();
    setPOCPermissionList(
      res
        .filter((item) =>
          item.role.toLowerCase() === "owner"
            ? false
            : currentCompanyPermission?.role?.role?.toLowerCase() === "admin" &&
              item.role.toLowerCase() === "admin"
              ? false
              : true
        )
        .map((item) => ({
          name: item.role,
          value: item.id,
        }))
    );
  };

  const getPermissionList = async () => {
    const res = await getAllPermissionList();
    setAllPermissionList(res);
  };

  const getRoleActionList = async () => {
    const res = await getRoleAction({
      role_id: managePOCPermissionValue,
      company_id: companySelectValue?.value,
    });
    setPermissions(new Set(res.map((item) => item.resource.id)));
  };

  const businessOptions =
    currentClient?.companies?.map((item) => ({
      name: item.companyName,
      value: item.id,
    })) || [];

  const handleSelectionContinue = () => {
    const nextErrors = {};
    if (!selectionForm.roleId) nextErrors.roleId = "Please select a role";
    if (!selectionForm.business?.value)
      nextErrors.business = "Please select a business";
    setSelectionErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setManagePOCPermissionValue(selectionForm.roleId);
    setCompanySelectValue(selectionForm.business);
    setShowSelectionModal(false);
  };

  const handleSelectionModalClose = () => {
    if (selectionModalSource === "initial") {
      setShowSelectionModal(false);
      backClick?.();
      return;
    }
    setShowSelectionModal(false);
  };

  const handleSavePermission = async () => {
    if (managePOCPermissionValue && companySelectValue?.value) {
      const res = await saveRoleAction({
        role_id: managePOCPermissionValue,
        company_id: companySelectValue?.value,
        resource_ids: [...permissions],
      });
      if (res) {
        toast.success("Permission update successfully!");
      }
    }
  };

  return (
    <div className={style.mngPrmsnBlock}>
      <div className={style.mngPrmsnBody}>
        <EditProfileModal
          show={showSelectionModal}
          handleClose={handleSelectionModalClose}
          title="Manage Permissions"
          description="Select a member and the business to continue"
        >
          <Form
            id="managePOCSelectionForm"
            onSubmit={(e) => {
              e.preventDefault();
              handleSelectionContinue();
            }}
          >
            <div className={style.mngPrmsnFrm}>
              <SelectDropdown
                name="managePOCPermission"
                options={POCPermissionList}
                label="Select Member"
                placeholder="Search by keyword"
                value={selectionForm.roleId}
                required={true}
                onChange={(value) =>
                  setSelectionForm((prev) => ({ ...prev, roleId: value }))
                }
                error={selectionErrors.roleId}
              />
              <SelectDropdown
                name="businessName"
                options={businessOptions}
                label="Business Name"
                placeholder="Search by keyword"
                value={selectionForm.business}
                required={true}
                onChange={(value, option) =>
                  setSelectionForm((prev) => ({ ...prev, business: option }))
                }
                error={selectionErrors.business}
              />
            </div>
            <div className={style.mngPrmsnBtn}>
              <ButtonItem
                title="Save & Continue"
                type="submit"
                size="medium"
                variante="orange"
                rightIcon={<ArrowRight />}
                disabled={!selectionForm.roleId || !selectionForm.business?.value}
                className="w-100"
              />
            </div>
          </Form>
        </EditProfileModal>
        <Form id="managePOCForm">
          <div className={style.mngPrmsnHdr}>
            <ButtonItem
              title="Go Back"
              variante="ghost"
              size="small"
              leftIcon={<ArrowLeft />}
              onClick={backClick}
            />
            <div className={style.mngPrmsnFrm}>
              <ButtonItem
                title="Change Selection"
                variante="secondary"
                size="small"
                onClick={() => {
                  setSelectionModalSource("change");
                  setShowSelectionModal(true);
                }}
              />
              {/* <SelectDropdown
                  name="POCCompany"
                  options={currentClient?.companies?.map((item) => ({
                    name: item.companyName,
                    value: item.id,
                  }))}
                  label="Choose the Company"
                  placeholder="Search by keyword"
                  value={companyPOCValue}
                  onChange={(value) => setCompanyPOCValue(value)}
                /> */}
            </div>
          </div>
          {/* <div className="mb-3">
              <AddPOCBadge
                icon={<ShieldIcon />}
                title="Page Permission"
                bg="white"
              />
            </div> */}
          {managePOCPermissionValue && companySelectValue?.value && (
            <>
              <div className={style.mngPrmsnList}>
                {allPermissionList.map((item) =>
                  managePOCPermissionValue == 3 &&
                    item.resource_name === "ADMIN_ACCESS_PAGE" ? null : (
                    <PermissionFilterCard
                      key={item.id} // Ensure each card has a unique key
                      id={item.id}
                      label={item.label}
                      value={!permissions.has(item.id)}
                      onChange={() => handleSwitchChange(item.id)}
                      subItems={item.children_resources} // Pass sub-items array
                      permissions={permissions} // Pass permissions set
                      handleSwitchChange={handleSwitchChange} // Pass handler
                    />
                  )
                )}
              </div>
              <div className={style.mngPrmsnBtn}>
                <ButtonItem
                  title="Save Permission"
                  size="medium"
                  variante="orange"
                  rightIcon={<ArrowRight />}
                  onClick={handleSavePermission}
                />
              </div>
            </>
          )}
        </Form>
      </div>
    </div>
  );
}
