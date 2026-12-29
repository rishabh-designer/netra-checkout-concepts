import React, { useContext, useEffect, useState } from "react";
import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;
import "react-select-search/style.css";

import { Modal, Form } from "react-bootstrap";

import ButtonItem from "@/component/v3/Button";
import AddPOCEmpty from "@/component/v3/BIDashboard/POCModal/POCModalElements/AddPOCEmpty";
import AddPOCBadge from "@/component/v3/BIDashboard/POCModal/POCModalElements/AddPOCBadge";

import CloseIcon from "@/component/v3/Icons/CloseIcon";
import AdminIcon from "@/component/v3/Icons/AdminIcon";
import ShieldIcon from "@/component/v3/Icons/ShieldSmallIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

import form from "@/assets/css/form.module.css";
import style from "./style.module.css";
import {
  addMoreCompanyToPOC,
  getUserPOCRolesList,
  updateCompanyToPOC,
} from "@/services/dashboardService";
import { toast } from "react-toastify";
import StateContext from "@/StateContext";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import CrossIcon from "@/component/v4/Icons/CrossIcon";

export default function AddPOCCompanyModal(props) {
  const {
    show,
    handleClose,
    isCompanyDropdownDisabled,
    currentOffice,
    companyList,
    userCompanyList,
    pocDetails,
    handleCloseManageMember,
  } = props;

  const { currentCompanyPermission } = useContext(StateContext);

  const [isPOCLastStepActive, setIsPOCLastStepActive] = useState(false);

  const [companyPOCValue, setCompanyPOCValue] = useState(null);

  const [managePOCPermissionValue, setManagePOCPermissionValue] =
    useState(null);
  const [POCPermissionList, setPOCPermissionList] = useState([]);

  useEffect(() => {
    getUserRoleList();
  }, []);

  useEffect(() => {
    if (currentOffice?.role) {
      setManagePOCPermissionValue(currentOffice.role.id);
    }
  }, [currentOffice?.role]);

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

  const handleUpdateList = async () => {
    if (isCompanyDropdownDisabled) {
      // update role
      const res = await updateCompanyToPOC({
        poc_id: pocDetails.id,
        company_id: currentOffice.company.id,
        role_id: managePOCPermissionValue,
        is_active: true,
      });
      if (res.status === 200) {
        toast.success("Update Successfully!");
        setManagePOCPermissionValue(null);
        handleClose();
        handleCloseManageMember();
      }
    } else {
      // add company with role
      const res = await addMoreCompanyToPOC({
        user_id: pocDetails.id,
        company_id: companyPOCValue,
        role_id: managePOCPermissionValue,
      });
      if (res.status === 201) {
        toast.success("Add Company Successfully!");
        setManagePOCPermissionValue(null);
        handleClose();
        handleCloseManageMember();
      }
    }
  };

  return (
    <Modal show={show} centered className={style.addPOCMdlOuter}>
      <Modal.Body className={style.addPOCMdlBody}>
        {/* <div className={style.addPOCMdlLft}>
          <AddPOCEmpty />
        </div> */}
        <div className={style.addPOCMdlRght}>
          <span
            onClick={() => {
              setManagePOCPermissionValue(null);
              handleClose();
            }}
            className={style.addPOCMdlCloseBtn}
          >
            <CrossIcon />
          </span>
          <div className={style.addPOCMdlHdr}>
            {/* <AddPOCBadge
              icon={isPOCLastStepActive ? <ShieldIcon /> : <AdminIcon />}
              title={
                isCompanyDropdownDisabled ? "Manage Role" : "Add New Company"
              }
            /> */}
            <h3 className="font28-b">
              {
                isCompanyDropdownDisabled ? "Manage Role" : "Add New Company"
              }
            </h3>
          </div>
          <div className={style.addPOCMdlFrmOuter}>
            <Form id="addPOCCompanyForm">
              <div className={style.addPOCMdlFrm}>
                {!isCompanyDropdownDisabled && (
                  <SelectDropdown
                    name="POCCompany"
                    options={companyList
                      ?.filter((item) =>
                        isCompanyDropdownDisabled
                          ? userCompanyList?.some(
                            (office) => office.company.id === item.id
                          )
                          : !userCompanyList?.some(
                            (office) => office.company.id === item.id
                          )
                      )
                      ?.map((item) => ({
                        name: item.companyName,
                        value: item.id,
                      }))}
                    label="Choose the Company"
                    placeholder="Search by keyword"
                    value={companyPOCValue}
                    required={true}
                    onChange={(value) => setCompanyPOCValue(value)}
                  />
                )}
                <div className="mt-4">
                  <SelectDropdown
                    name="POCRole"
                    options={POCPermissionList}
                    label="Choose the Role"
                    placeholder="Search by keyword"
                    value={managePOCPermissionValue}
                    required={true}
                    onChange={(value) => setManagePOCPermissionValue(value)}
                  />
                </div>
              </div>
              <div className={style.addPOCMdlFrmBtn}>
                <ButtonItem
                  title={
                    isCompanyDropdownDisabled
                      ? "Update Role"
                      : "Save Company"
                  }
                  size="medium"
                  variante="orange"
                  rightIcon={<ArrowRight />}
                  onClick={handleUpdateList}
                  className="w-100"
                />
              </div>
            </Form>
          </div>
        </div>
      </Modal.Body>
    </Modal>
  );
}
