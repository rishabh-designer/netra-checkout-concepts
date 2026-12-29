import React, { useContext, useMemo, useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { numberWithCommas } from "@/utils";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import {
  addPolicyLocationManagerItem,
  getPolicyLocationManager,
  updatePolicyLocationManagerItem,
} from "@/services/dashboardService";

import ContentModal from "../ContentModal";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import ButtonItem from "@/component/v3/Button";
import AddSingleLocationModal from "./AddSingleLocationModal";
import AddMultipleLocationsModal from "./AddMultipleLocationsModal";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import SingleLocationIcon from "@/pages/dashboard/components/Icons/SingleLocationIcon";
import MultipleLocationIcon from "@/pages/dashboard/components/Icons/MultipleLocationIcon";
import ActionDots from "@/pages/dashboard/components/Icons/ActionDots";
import ActionCross from "@/pages/dashboard/components/Icons/ActionCross";
import CheckBorderIcon from "@/component/v4/Icons/CheckBorderIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import ArrowRightIcon from "@/component/v4/Icons/ArrowRightIcon";
import PlusSmallIcon from "@/component/v4/Icons/PlusSmallIcon";
import UndoIcon from "@/component/Icons/Undo";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";
import StateContext from "@/StateContext";
import styles from "./LocationManagerModal.module.css";
import modalStyles from "../ContentModal/style.module.css";

const getOnlyDigits = (value) => String(value || "").replace(/\D/g, "");

const handleNumericKeyDown = (event) => {
  const allowedKeys = [
    "Backspace",
    "Delete",
    "Tab",
    "Enter",
    "Escape",
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown",
    "Home",
    "End",
  ];

  if (allowedKeys.includes(event.key)) return;
  if (event.ctrlKey || event.metaKey) return;
  if (/^\d$/.test(event.key)) return;
  event.preventDefault();
};

const LocationManagerModal = ({
  show,
  onClose,
  policyId,
  productId,
  productName = "",
  insurerName = "",
}) => {
  const { currentClientDetails, currentClient } = useContext(StateContext);
  const userId = currentClientDetails?.id || currentClient?.id;
  const [sortBy, setSortBy] = useState("lastModified");
  const [statusFilter, setStatusFilter] = useState("all");
  const [locations, setLocations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isAddLocationOpen, setIsAddLocationOpen] = useState(false);
  const [isAddSingleOpen, setIsAddSingleOpen] = useState(false);
  const [isAddMultipleOpen, setIsAddMultipleOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editStep, setEditStep] = useState(1);
  const [editRow, setEditRow] = useState(null);
  const [editItems, setEditItems] = useState([]);
  const [editError, setEditError] = useState("");
  const [isEditSubmitting, setIsEditSubmitting] = useState(false);
  const [activeActionId, setActiveActionId] = useState(null);
  const wrapperRef = useRef(null);

  const createEmptyItem = () => ({
    id: null,
    item_name: "",
    item_value: "",
    original_item_name: "",
    original_item_value: "",
    deleted: false,
    isNew: true,
  });

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(`.${styles.actions}`)) {
        setActiveActionId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!show) return;

    let isActive = true;
    setErrorMessage("");

    if (!policyId) {
      setLocations([]);
      setErrorMessage("Policy ID is missing.");
      return;
    }

    setIsLoading(true);
    getPolicyLocationManager({ policyId })
      .then((data) => {
        if (!isActive) return;
        setLocations(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!isActive) return;
        setLocations([]);
        setErrorMessage("Unable to load locations. Please try again.");
      })
      .finally(() => {
        if (!isActive) return;
        setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [show, policyId, refreshKey]);

  const formatDate = (value) => {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const yyyy = date.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  };

  const normalizeStatus = (value) =>
    String(value || "")
      .trim()
      .toLowerCase();

  const parseDate = (value) => {
    if (!value) return 0;
    const parts = String(value).split("/");
    if (parts.length !== 3) return 0;
    const [dd, mm, yyyy] = parts.map((part) => Number(part));
    if (!dd || !mm || !yyyy) return 0;
    return new Date(yyyy, mm - 1, dd).getTime();
  };

  const handleLocationCreated = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const normalizedRows = useMemo(() => {
    return locations.map((location) => ({
      id: location.id,
      pincode: location.pincode || "-",
      city: location.city || "-",
      address: location.full_address || "-",
      lastModified: formatDate(location.updatedAt),
      createdOn: formatDate(location.createdAt),
      status: location.status || (location.is_active ? "active" : "inactive"),
      isActive: Boolean(location.is_active),
      items: Array.isArray(location.items) ? location.items : [],
      raw: location,
    }));
  }, [locations]);

  const parsedRows = useMemo(() => {
    const filtered = normalizedRows.filter((row) => {
      if (statusFilter === "all") return true;
      if (statusFilter === "active") {
        return row.isActive || normalizeStatus(row.status) === "active";
      }
      if (statusFilter === "inactive") {
        return !row.isActive || normalizeStatus(row.status) === "removed";
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "createdOn") {
        return parseDate(b.createdOn) - parseDate(a.createdOn);
      }
      if (sortBy === "city") {
        return String(a.city || "").localeCompare(String(b.city || ""));
      }
      return parseDate(b.lastModified) - parseDate(a.lastModified);
    });
  }, [normalizedRows, sortBy, statusFilter]);

  const sortOptions = [
    { name: "Last Modified", value: "lastModified" },
    { name: "Created On", value: "createdOn" },
    { name: "City", value: "city" },
  ];

  const filterOptions = [
    { name: "All", value: "all" },
    { name: "Active", value: "active" },
    { name: "Inactive", value: "inactive" },
  ];

  const getAvailableActions = (status) => {
    const normalizedStatus = normalizeStatus(status);

    if (normalizedStatus === "removed") {
      return {
        canOpenMenu: false,
        canEdit: false,
      };
    }

    return {
      canOpenMenu: true,
      canEdit: true,
    };
  };

  const getStatusClassName = (status) => {
    const normalizedStatus = normalizeStatus(status);

    if (normalizedStatus === "pending") return styles.statusPending;
    if (normalizedStatus === "removed") return styles.statusError;
    if (normalizedStatus === "active") return styles.statusComplete;

    return "";
  };

  const getRowClassName = (status) => {
    const normalizedStatus = normalizeStatus(status);

    if (normalizedStatus === "removed") return styles.rowComplete;

    return "";
  };

  const openEditModal = (row) => {
    setEditRow(row);
    setEditItems(
      (row.items || []).map((item) => ({
        id: item.id,
        item_name: item.item_name || "",
        item_value:
          item.item_value || item.item_value === 0 ? String(item.item_value) : "",
        original_item_name: item.item_name || "",
        original_item_value:
          item.item_value || item.item_value === 0 ? String(item.item_value) : "",
        deleted: false,
        isNew: false,
      })),
    );
    setEditStep(1);
    setEditError("");
    setIsEditOpen(true);
  };

  const handleEditItemChange = (index, field, value) => {
    const nextValue = field === "item_value" ? getOnlyDigits(value) : value;
    setEditItems((prev) =>
      prev.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: nextValue } : item,
      ),
    );
  };

  const addNewItemRow = () => {
    setEditItems((prev) => [...prev, createEmptyItem()]);
  };

  const toggleDeleteItem = (index) => {
    setEditItems((prev) => {
      const currentItem = prev[index];

      if (currentItem?.isNew) {
        return prev.filter((_, itemIndex) => itemIndex !== index);
      }

      return prev.map((item, itemIndex) =>
        itemIndex === index ? { ...item, deleted: !item.deleted } : item,
      );
    });
  };

  const activeEditItems = editItems.filter((item) => !item.deleted);

  const handleUpdateLocation = async () => {
    if (!editRow?.id) {
      setEditError("Location ID is missing.");
      return;
    }

    const invalidItem = activeEditItems.find(
      (item) =>
        !String(item.item_name || "").trim() ||
        !(Number(String(item.item_value).replace(/,/g, "")) > 0),
    );
    if (invalidItem) {
      setEditError("Each item must have a name and value greater than 0.");
      return;
    }

    setIsEditSubmitting(true);
    setEditError("");
    try {
      for (const item of editItems) {
        if (item.deleted) {
          if (item.isNew) {
            continue;
          }
          await updatePolicyLocationManagerItem({
            id: item.id,
            body: { is_active: false },
          });
          continue;
        }

        if (item.isNew) {
          await addPolicyLocationManagerItem({
            id: editRow.id,
            body: {
              item_name: item.item_name,
              item_value: Number(String(item.item_value).replace(/,/g, "")),
            },
          });
          continue;
        }

        const nextName = String(item.item_name || "").trim();
        const originalName = String(item.original_item_name || "").trim();
        const nextValue = Number(String(item.item_value).replace(/,/g, ""));
        const originalValue = Number(
          String(item.original_item_value).replace(/,/g, ""),
        );

        if (nextValue !== originalValue || nextName !== originalName) {
          await updatePolicyLocationManagerItem({
            id: item.id,
            body: {
              item_name: nextName,
              item_value: nextValue,
            },
          });
        }
      }

      setRefreshKey((prev) => prev + 1);
      setEditStep(2);
    } catch (error) {
      setEditError("Unable to update location. Please try again.");
    } finally {
      setIsEditSubmitting(false);
    }
  };

  return (
    <>
      <ContentModal
        show={show}
        handleClose={onClose}
        size="xl"
        title="Location Manager"
        description="Add, update, and manage all your business locations in one place"
        modalClassName={styles.modal}
        bodyClassName={styles.body}
      >
        <div className={styles.header}>
          <div className={styles.controls}>
            <div className={styles.filterSelect}>
              <SelectDropdown
                legacyFloat
                name="sortBy"
                label="Sort by "
                placeholder="&nbsp;"
                options={sortOptions}
                value={sortBy}
                onChange={setSortBy}
                isFilter={true}
              />
            </div>
            <div className={styles.filterSelect}>
              <SelectDropdown
                legacyFloat
                name="filter"
                label="Filter by"
                placeholder="&nbsp;"
                options={filterOptions}
                value={statusFilter}
                onChange={setStatusFilter}
                isFilter={true}
              />
            </div>
            <ButtonItem
              title="Add Location"
              variante="orange"
              size="small"
              className={styles.addLocationButton}
              onClick={() => setIsAddLocationOpen(true)}
            />
          </div>
        </div>

        <div ref={wrapperRef} className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Pincode</th>
                <th>City</th>
                <th>Address</th>
                <th>Last Modified</th>
                <th>Created On</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
              <tr className={styles.separatorRow}>
                <td colSpan={7}>
                  <div className={styles.separatorRowBorder}></div>
                </td>
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 5 }).map((_, index) => (
                    <tr key={`skeleton-${index}`} className={styles.skeletonRow}>
                      {Array.from({ length: 7 }).map((__, cellIndex) => (
                        <td key={`skeleton-cell-${cellIndex}`}>
                          <div className={styles.skeletonCell}></div>
                        </td>
                      ))}
                    </tr>
                  ))
                : null}

              {!isLoading && errorMessage ? (
                <tr className={styles.emptyRow}>
                  <td colSpan={7} className={styles.emptyCell}>
                    {errorMessage}
                  </td>
                </tr>
              ) : null}

              {!isLoading && !errorMessage && parsedRows.length === 0 ? (
                <tr className={styles.emptyRow}>
                  <td colSpan={7} className={styles.emptyCell}>
                    No locations added yet
                  </td>
                </tr>
              ) : null}

              {!isLoading && !errorMessage
                ? parsedRows.map((row) => {
                    const availableActions = getAvailableActions(row.status);
                    return (
                      <React.Fragment key={row.id}>
                        <tr
                          className={`${styles.contentRow} ${getRowClassName(
                            row.status,
                          )} ${activeActionId === row.id ? styles.rowActive : ""}`}
                        >
                          <td>
                            {row.pincode}
                            <div className={styles.tableCellBorder}></div>
                          </td>
                          <td>
                            {row.city}
                            <div className={styles.tableCellBorder}></div>
                          </td>
                          <td>
                            {row.address}
                            <div className={styles.tableCellBorder}></div>
                          </td>
                          <td>
                            {row.lastModified}
                            <div className={styles.tableCellBorder}></div>
                          </td>
                          <td>
                            {row.createdOn}
                            <div className={styles.tableCellBorder}></div>
                          </td>
                          <td>
                            <span
                              className={`${styles.status} ${getStatusClassName(
                                row.status,
                              )}`}
                            >
                              <i></i>
                              {row.status}
                            </span>
                            <div className={styles.tableCellBorder}></div>
                          </td>
                          <td>
                            <div className={styles.actions}>
                              {availableActions.canOpenMenu ? (
                                <button
                                  className={styles.actionButton}
                                  type="button"
                                  onClick={() => {
                                    setActiveActionId(
                                      activeActionId === row.id ? null : row.id,
                                    );
                                  }}
                                >
                                  <i>
                                    {activeActionId === row.id ? <ActionCross /> : <ActionDots />}
                                  </i>
                                </button>
                              ) : null}

                              {activeActionId === row.id && availableActions.canOpenMenu ? (
                                <div className={styles.actionCntnt}>
                                  {availableActions.canEdit ? (
                                    <button
                                      className={styles.link}
                                      type="button"
                                      onClick={() => {
                                        openEditModal(row);
                                        setActiveActionId(null);
                                      }}
                                    >
                                      View / Edit
                                      <i>
                                        <CheckBorderIcon />
                                      </i>
                                    </button>
                                  ) : null}
                                </div>
                              ) : null}
                            </div>

                            <div className={styles.tableCellBorder}></div>
                          </td>
                        </tr>
                        <tr className={styles.separatorRow}>
                          <td colSpan={7}>
                            <div className={styles.separatorRowBorder}></div>
                          </td>
                        </tr>
                      </React.Fragment>
                    );
                  })
                : null}
            </tbody>
          </table>
        </div>
      </ContentModal>

      <ContentModal
        show={isAddLocationOpen}
        handleClose={() => setIsAddLocationOpen(false)}
        size=""
        title="Add Location"
        description="Add one or multiple locations"
      >
        <div className={styles.addLocationContent}>
          <div className={styles.addLocationGrid}>
            <button
              className={styles.addLocationCard}
              type="button"
              onClick={() => {
                trackDashboardCta(
                  MIXPANEL_EVENTS.LOCATION_MANAGER_OPTION_SELECTED,
                  {
                    policy_id: policyId,
                    product_id: productId,
                    "Product Name": productName,
                    "Insurer Name": insurerName,
                    "Options Selected": "Single",
                  },
                );
                setIsAddLocationOpen(false);
                setIsAddSingleOpen(true);
              }}
            >
              <span className={styles.addLocationIcon}>
                <SingleLocationIcon />
              </span>
              <span className={`${styles.addLocationText} font20-b`}>
                Single Location
              </span>
              <span className={styles.addLocationArrow}>
                <ArrowRight />
              </span>
            </button>
            <button
              className={styles.addLocationCard}
              type="button"
              onClick={() => {
                trackDashboardCta(
                  MIXPANEL_EVENTS.LOCATION_MANAGER_OPTION_SELECTED,
                  {
                    policy_id: policyId,
                    product_id: productId,
                    "Product Name": productName,
                    "Insurer Name": insurerName,
                    "Options Selected": "Multiple",
                  },
                );
                setIsAddLocationOpen(false);
                setIsAddMultipleOpen(true);
              }}
            >
              <span className={styles.addLocationIcon}>
                <MultipleLocationIcon />
              </span>
              <span className={`${styles.addLocationText} font20-b`}>
                Multiple Locations
              </span>
              <span className={styles.addLocationArrow}>
                <ArrowRight />
              </span>
            </button>
          </div>
        </div>
      </ContentModal>

      <AddSingleLocationModal
        show={isAddSingleOpen}
        onClose={() => setIsAddSingleOpen(false)}
        backButtonClick={() => {
          setIsAddSingleOpen(false);
          setIsAddLocationOpen(true);
        }}
        policyId={policyId}
        userId={userId}
        productName={productName}
        insurerName={insurerName}
        onCreated={handleLocationCreated}
      />

      <AddMultipleLocationsModal
        show={isAddMultipleOpen}
        onClose={() => setIsAddMultipleOpen(false)}
        backButtonClick={() => {
          setIsAddMultipleOpen(false);
          setIsAddLocationOpen(true);
        }}
        policyId={policyId}
        productId={productId}
        userId={userId}
        productName={productName}
        insurerName={insurerName}
        onCreated={handleLocationCreated}
      />

      <ContentModal
        show={isEditOpen}
        handleClose={() => setIsEditOpen(false)}
        backButtonClick={editStep !== 2 && (() => setIsEditOpen(false))}
        size={editStep === 2 ? "lg" : "xl"}
        title={editStep === 2 ? "Location Updated" : "View / Edit Location"}
        description={
          editStep === 2
            ? ""
            : "Address is read only here. You can add, edit, or delete insured items for this location."
        }
      >
        {editStep === 1 ? (
          <div className={modalStyles.formMdlCntnt}>
            <div className="mb-4">
              <div className="mb-3">
                <p className="font14-m text-gray-light mb-1">Full Address</p>
                <p className="font16-m text-secondary mb-0">
                  {editRow?.address || "-"}
                </p>
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <p className="font14-m text-gray-light mb-1">Pincode</p>
                  <p className="font16-m text-secondary mb-0">
                    {editRow?.pincode || "-"}
                  </p>
                </div>
                <div className="col-md-6 mb-3">
                  <p className="font14-m text-gray-light mb-1">City</p>
                  <p className="font16-m text-secondary mb-0">
                    {editRow?.city || "-"}
                  </p>
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="font16-b mb-0">Insured Items</h5>
              <ButtonItem
                title="Add More Item"
                variante="orange"
                size="small"
                leftIcon={<PlusSmallIcon />}
                onClick={addNewItemRow}
                className={styles.addMoreItemButton}
              />
            </div>

            {editItems.map((item, index) => (
              <div key={`edit-item-${item.id || index}`} className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h6 className="font16-b mb-0">{`Item ${index + 1}`}</h6>
                  <button
                    type="button"
                    aria-label={item.deleted ? "Undo delete item" : "Delete item"}
                    title={item.deleted ? "Undo Delete" : "Delete Item"}
                    onClick={() => toggleDeleteItem(index)}
                    className={`${styles.itemActionIconButton} ${item.deleted ? styles.itemActionIconButtonActive : ""}`}
                  >
                    {item.deleted ? (
                      <UndoIcon width={16} height={16} />
                    ) : (
                      <DeleteItemIcon />
                    )}
                  </button>
                </div>
                <div className="row">
                  <div className="col-md-6">
                    <FloatInput
                      legacyFloat
                      label="Item Name"
                      value={item.item_name}
                      onChange={(event) =>
                        handleEditItemChange(index, "item_name", event.target.value)
                      }
                      disabled={item.deleted}
                      customClass={modalStyles.formField}
                    />
                  </div>
                  <div className="col-md-6">
                    <FloatInput
                      legacyFloat
                      label="Item Value"
                      type="number"
                      value={item.item_value}
                      onChange={(event) =>
                        handleEditItemChange(index, "item_value", event.target.value)
                      }
                      disabled={item.deleted}
                      prefix="₹"
                      showNumberInWords={true}
                      customClass={modalStyles.formField}
                      onKeyDown={handleNumericKeyDown}
                    />
                  </div>
                </div>
              </div>
            ))}

            {editError ? <p className="text-danger font14-m">{editError}</p> : null}

            <div className={`justify-content-end ${modalStyles.modalFooter}`}>
              <ButtonItem
                title={isEditSubmitting ? "Saving..." : "Save"}
                variante="orange"
                rightIcon={<ArrowRightIcon />}
                size="medium"
                onClick={handleUpdateLocation}
                disabled={isEditSubmitting}
              />
            </div>
          </div>
        ) : (
          <>
            <div className={modalStyles.previewListOuter}>
              <p className="font16-m">
                We’ve received your location changes. Our team will review and process the updates
                shortly.
              </p>
              <div className={modalStyles.previewIconPlaceholder}>
                <div className={modalStyles.previewRotateIcon}>
                  <i>
                    <Image
                      src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/checkRotateIcon.svg`}
                      width={64}
                      height={52}
                      alt="Preview Icon"
                    />
                  </i>
                </div>
              </div>
            </div>
            <div className={`justify-content-end ${modalStyles.modalFooter}`}>
              <ButtonItem
                title="Close"
                variante="ghost"
                size="medium"
                onClick={() => {
                  setIsEditOpen(false);
                  setEditStep(1);
                  setEditError("");
                }}
                className="w-auto"
              />
            </div>
          </>
        )}
      </ContentModal>
    </>
  );
};

const DeleteItemIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M6.33333 2.66667H9.66667M2.66667 4H13.3333M12.6667 4L12 12.6667C11.9482 13.3406 11.3862 13.8614 10.7104 13.8614H5.2896C4.61382 13.8614 4.05178 13.3406 4 12.6667L3.33333 4M6.66667 6.66667V10.6667M9.33333 6.66667V10.6667"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default LocationManagerModal;
