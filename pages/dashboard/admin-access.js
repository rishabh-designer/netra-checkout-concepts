import React, { useContext, useEffect, useState } from "react";
import Head from "next/head";
import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;
import "react-select-search/style.css";


import DashboardCard from "@/component/BIDashboard/DashboardCard";
import ButtonItem from "@/component/v3/Button";
import ActionDropdown from "@/component/v3/BIDashboard/DashboardElements/ActionDropdown";
import FilterSearch from "@/component/v3/BIDashboard/DashboardElements/FillterSearch";
import AdminManageAccess from "@/component/v3/BIDashboard/AdminManageAccess";
import AddPOCModal from "@/component/v3/BIDashboard/POCModal/AddPOCModal";
import ManagePOCPermission from "@/component/v3/BIDashboard/ManagePOCPermission";
import RemovePOCModal from "@/component/v3/BIDashboard/POCModal/RemovePOCModal";
import SuccessModal from "@/component/new-components/ProfileUpdateSuccessModal";

import ShieldIcon from "@/component/v3/Icons/ShieldSmallIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

import { getUserPOCList } from "@/services/dashboardService";
import StateContext from "@/StateContext";
import { toast } from "react-toastify";
import { hasPermission, PERMISSION } from "@/utils";
import SearchIcon from "@/component/v3/Icons/SearchIcon";

import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import DashboardTable from "@/component/new-components/DashboardTable";
import tableStyles from "@/component/new-components/DashboardTable/DashboardTable.module.css";
import styles from "./AdminAccess.module.css";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

export default function AdminAccessContent() {
  const {
    currentClientDetails,
    currentClient,
    currentCompanyPermission,
    businessSelectValue,
  } = useContext(StateContext);

  const [filterCompanyValue, setFilterCompanyValue] = useState();
  const [isManageMember, setManageMember] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [selectedPOC, setSelectedPOC] = useState({ user: {} });

  const handleManageMember = (member) => {
    setSelectedPOC(member);
    setManageMember(true);
  };

  const handleCloseManageMember = () => {
    getPOCListAPI();
    setManageMember(false);
    setShowManagePOCPermission(false);
  };

  const [showAddPOC, setShowAddPOC] = useState(false);
  const handleShowAddPOC = () => {
    trackDashboardCta(MIXPANEL_EVENTS.ADD_MEMBER_CTA_CLICKED, {
      user_id: currentClientDetails?.id || currentClient?.id,
    });
    setShowAddPOC(true);
  };
  const handleCloseAddPOC = () => {
    getPOCListAPI();
    setShowAddPOC(false);
  };

  const [showManagePOCPermission, setShowManagePOCPermission] = useState(false);
  const handleShowManagePOCPermission = () => {
    trackDashboardCta(MIXPANEL_EVENTS.MANAGE_PERMISSIONS_CTA_CLICKED, {
      user_id: currentClientDetails?.id || currentClient?.id,
    });
    setShowManagePOCPermission(true);
  };

  const [showRemovePOC, setShowRemovePOC] = useState(false);
  const handleShowRemovePOC = () => setShowRemovePOC(true);
  const handleCloseRemovePOC = () => setShowRemovePOC(false);

  const [showAlertPOC, setShowAlertPOC] = useState(null);
  const [closeManageOnAlert, setCloseManageOnAlert] = useState(false);
  const [POCList, setPOCList] = useState([]);

  const getPOCListAPI = async () => {
    if (currentClientDetails.id) {
      const res = await getUserPOCList(
        currentClientDetails.id,
        businessSelectValue.value
      );
      if (res) setPOCList(res);
    }
  };

  useEffect(() => {
    // if (businessSelectValue.value) getPOCListAPI();
    // else 
    getPOCListAPI();
  }, []);

  const handleCloseAlertPOC = () => {
    if (closeManageOnAlert) {
      setCloseManageOnAlert(false);
      handleCloseManageMember();
    }
    setShowAlertPOC(null);
  };

  const handlePOCStatusChange = (updatedPOC) => {
    if (!updatedPOC) return;

    setSelectedPOC(updatedPOC);
    setPOCList((prevPOCs) =>
      prevPOCs.map((poc) =>
        poc?.user_uuid === updatedPOC?.user_uuid ||
        poc?.id === updatedPOC?.id ||
        poc?.id === updatedPOC?.poc_id
          ? { ...poc, ...updatedPOC }
          : poc,
      ),
    );
  };

  const handleCompanyFilter = (value) => {
    setFilterCompanyValue(value);
  };

  const handleSearch = (value) => {
    setSearchText(value);
  };

  const truncateEmail = (email) => {
    if (email && email?.length > 25) {
      return email?.substring(0, 25) + "...";
    }
    return email;
  };

  const [sortFilter, setSortFilter] = useState("all");
  const sortOptions = [
    { name: "Default", value: "all" },
    { name: "A-to-Z", value: "AtoZ" },
    { name: "Z-to-A", value: "ZtoA", },
  ];
  const filteredPOCList = POCList.filter((item) =>
    filterCompanyValue
      ? item.userCompanies
        .filter((company) => company.is_active)
        .map((company) => company.company.id)
        .includes(filterCompanyValue)
      : true
  )
    .filter((item) =>
      searchText
        ? item.name.toLowerCase().includes(searchText.trim().toLowerCase()) ||
        item.mobile.toLowerCase().includes(searchText.trim().toLowerCase()) ||
        item.email.toLowerCase().includes(searchText.trim().toLowerCase())
        : true
    );

  const sortedPOCList = (() => {
    if (sortFilter === "AtoZ" || sortFilter === "ZtoA") {
      const direction = sortFilter === "AtoZ" ? 1 : -1;
      return [...filteredPOCList].sort((a, b) => {
        const aName = String(a?.name || "").toLowerCase();
        const bName = String(b?.name || "").toLowerCase();
        if (aName < bName) return -1 * direction;
        if (aName > bName) return 1 * direction;
        return 0;
      });
    }
    return filteredPOCList;
  })();

  return (
    <>
      {showManagePOCPermission ? (
        <ManagePOCPermission
          backClick={handleCloseManageMember}
        />
      ) : !isManageMember ? (
        <>
          <div className={styles.adminAccessBlock}>
            <div className={styles.adminAccessHdr}>
              <div className={styles.adminAccessHdrActn}>
                <ButtonItem
                  title="Add Member"
                  size="small"
                  variante="orange"
                  onClick={handleShowAddPOC}
                  disabled={
                    !hasPermission(currentCompanyPermission, PERMISSION.WRITE_POC)
                  }
                />
                <ButtonItem
                  title="Manage Permissions"
                  size="small"
                  variante="white"
                  onClick={handleShowManagePOCPermission}
                  className={styles.secondaryHeaderButton}
                  disabled={
                    !hasPermission(currentCompanyPermission, PERMISSION.WRITE_POC)
                  }
                />
              </div>
              <div className={styles.adminAccessTopSrch}>
                <FilterSearch
                  placeholder="Search by name, phone, or email"
                  value={searchText}
                  setValue={handleSearch}
                />
              </div>
            </div>
            <div className={styles.adminAccessTableOuter}>
              <div className={styles.adminAccessTableHdr}>
                <h3 className="font18-b text-secondary">Team & Access</h3>
                <div className={styles.adminAccessHdrActn} style={{ maxWidth: "50%" }}>
                  <SelectDropdown
                    name="sort"
                    options={sortOptions}
                    label="Sort by"
                    hideLabel={true}
                    placeholder="Sort by"
                    value={sortFilter}
                    onChange={(value) => setSortFilter(value)}
                    isFilter={true}
                  />
                </div>
              </div>
              <div className={styles.adminAccessTableBody}>
                <DashboardTable
                  columns={[
                    {
                      key: "name",
                      header: "Full Name",
                      render: (poc) => poc?.name || "-",
                    },
                    {
                      key: "mobile",
                      header: "Phone Number",
                      render: (poc) => poc?.mobile || "-",
                    },
                    {
                      key: "email",
                      header: "Email Address",
                      render: (poc) => (
                        <span title={poc?.email || ""}>
                          {truncateEmail(poc?.email || "-")}
                        </span>
                      ),
                    },
                    {
                      key: "action",
                      header: "Actions",
                      render: (poc) => (
                        <ButtonItem
                          title="Manage"
                          variante="blue"
                          size="extraSmall"
                          rightIcon={<ArrowRight />}
                          onClick={() => handleManageMember(poc)}
                          className={tableStyles.actionButton}
                        />
                      ),
                    },
                  ]}
                  rows={sortedPOCList}
                  rowKey={(row, index) => row?.id ?? `poc-${index}`}
                  emptyMessage="No team members added yet"
                />
                {/* <div className="commonPgntnOuter d-flex justify-content-center justify-content-lg-end">
                    <Pagination>
                      <Pagination.First />
                      <Pagination.Prev />
                      <Pagination.Item>{1}</Pagination.Item>
                      <Pagination.Item active>{12}</Pagination.Item>
                      <Pagination.Item>{14}</Pagination.Item>
                      <Pagination.Ellipsis />
                      <Pagination.Item>{20}</Pagination.Item>
                      <Pagination.Next />
                      <Pagination.Last />
                    </Pagination>
                  </div> */}
              </div>
            </div>
          </div>
        </>
      ) : (
        <AdminManageAccess
          pocDetails={selectedPOC}
          handleShowRemovePOC={handleShowRemovePOC}
          setShowAlertPOC={setShowAlertPOC}
          setCloseManageOnAlert={setCloseManageOnAlert}
          handleCloseManageMember={handleCloseManageMember}
          onPOCStatusChange={handlePOCStatusChange}
          backClick={handleCloseManageMember}
        />
      )}
      <AddPOCModal show={showAddPOC} handleClose={handleCloseAddPOC} />
      <SuccessModal
        show={Boolean(showAlertPOC)}
        handleClose={handleCloseAlertPOC}
        title={showAlertPOC?.title || ""}
        description={showAlertPOC?.desc || ""}
        ctaLabel="Done"
        ctaAction={handleCloseAlertPOC}
      />
    </>
  );
}

export function AdminAccess() {
  return (
    <>
      <Head>
        <title>Admin Access | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <DashboardCard
        activeMenu={PERMISSION.ADMIN_ACCESS_PAGE}
        readPermission={PERMISSION.READ_POC}
      >
        <AdminAccessContent />
      </DashboardCard>
    </>
  );
}
