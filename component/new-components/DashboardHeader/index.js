import React, { useContext, useMemo, useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import StateContext from "@/StateContext";
import {
  getMyNotifications,
  getNotificationUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/services/dashboardService";

import BIHdrLogo from "@/component/v3/Icons/BIHdrLogo";
import BIHdrLogoIcon from "@/component/v3/Icons/BIHdrLogoIcon";

import styles from "./DashboardHeader.module.css";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import CrossIcon from "@/component/v4/Icons/CrossIcon";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export default function DashboardHeader(props) {
  const router = useRouter();
  const isProfileActive = router?.pathname === "/dashboard/profile";
  const isSupportActive = router?.pathname === "/dashboard/support";
  const { currentClient, businessSelectValue, setBusinessSelectValue, currentClientDetails } = useContext(StateContext);

  const profileName = useMemo(() => {
    if (currentClientDetails?.name) return currentClientDetails.name;
    if (currentClientDetails?.companyName) return currentClientDetails.companyName;
    return "Profile";
  }, [currentClientDetails?.companyName, currentClientDetails?.name]);

  const profileInitial = useMemo(() => {
    const source = String(profileName || "").trim();
    return source ? source[0].toUpperCase() : "P";
  }, [profileName]);

  const [showNotify, setShowNotify] = useState(false);
  const [activeTab, setActiveTab] = useState("new"); // new | old
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifyRef = useRef(null);

  const businessSelectOptions = [
    { name: "All Companies", value: "0" },
    ...(currentClient?.companies?.map((item) => ({
      ...item,
      name: item.companyName + ` (${item.role.role})`,
      value: item.id,
    })) || []),
  ];

  // close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifyRef.current && !notifyRef.current.contains(e.target)) {
        setShowNotify(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const response = await getNotificationUnreadCount();
        if (mounted) {
          setUnreadCount(Number(response?.unreadCount || 0));
        }
      } catch {
        if (mounted) {
          setUnreadCount(0);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!showNotify) return;
    let mounted = true;
    (async () => {
      try {
        const response = await getMyNotifications();
        if (!mounted) return;
        setNotifications(Array.isArray(response) ? response : []);
      } catch {
        if (!mounted) return;
        setNotifications([]);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [showNotify]);

  const unreadNotifications = useMemo(
    () => notifications.filter((item) => item?.isRead === false),
    [notifications],
  );
  const readNotifications = useMemo(
    () => notifications.filter((item) => item?.isRead === true),
    [notifications],
  );
  const visibleUnreadNotifications = useMemo(
    () => (activeTab === "new" ? unreadNotifications : readNotifications),
    [activeTab, readNotifications, unreadNotifications],
  );

  const formatNotificationDate = (value) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-GB");
  };

  const getModuleBadgeClass = (moduleName) => {
    const normalized = String(moduleName || "").toLowerCase();
    if (normalized.includes("claim")) return styles.claimsBadge;
    if (normalized.includes("request")) return styles.requestBadge;
    if (normalized.includes("payment")) return styles.paymentBadge;
    return styles.policyBadge;
  };

  const refreshNotifications = async () => {
    const [allRes, unreadRes] = await Promise.all([
      getMyNotifications(),
      getNotificationUnreadCount(),
    ]);
    setNotifications(Array.isArray(allRes) ? allRes : []);
    setUnreadCount(Number(unreadRes?.unreadCount || 0));
  };

  const handleMarkNotificationRead = async (notificationId) => {
    if (!notificationId) return;
    try {
      await markNotificationRead(notificationId);
      await refreshNotifications();
    } catch {
      // keep silent to match dashboard behavior
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    try {
      await markAllNotificationsRead();
      await refreshNotifications();
    } catch {
      // keep silent to match dashboard behavior
    }
  };

  const handleNotificationNavigate = async (notification) => {
    const redirectUrl = notification?.event?.redirectUrl;
    if (notification?.isRead === false && notification?.id) {
      await handleMarkNotificationRead(notification.id);
    }
    if (redirectUrl) {
      setShowNotify(false);
      router.push(redirectUrl);
    }
  };
  return (
    <header className={`${styles.dashboardHeader} ${showNotify && styles.dashboardNotifyHeader}`}>
      <div className={styles.container}>
        <div className={styles.headerContent}>
          <div className={styles.headerLogo}>
            <button
              type="button"
              className={styles.logoButton}
              onClick={() => router.push("/dashboard")}
              aria-label="Go to dashboard home"
            >
              <i className="d-none d-lg-block">
                <img
                  src={`https://${NEXT_IMAGE_BASE_URL}/2026/dashboard/bk.dashboard.logo.webp`}
                  alt="BimaKavach"
                  width={52}
                  height={48}
                  loading="lazy"
                  className={styles.logoImage}
                />
              </i>
              <i className="d-lg-none">
                  <img
                    src={`https://${NEXT_IMAGE_BASE_URL}/2026/common/logo/bk-small.svg`}
                    alt="BimaKavach"
                    width={52}
                    height={48}
                    loading="lazy"
                    className={styles.logoImage}
                />
              </i>
            </button>
          </div>
          <div className={styles.headerRight}>
            {/* <div className={`${styles.headerSearch} ${styles.disableNo}`}>
              <input
                type="search"
                placeholder="Search for documents, files, and pending actions"
                className="font12-m"
              />
              <i><SearchIcon /></i>
            </div> */}
            <div></div>
            <div className={styles.headerActions}>
              <button
                type="button"
                className={`${styles.helpBtn} ${isSupportActive ? styles.helpBtnActive : ""}`}
                onClick={() => {
                  trackDashboardCta(MIXPANEL_EVENTS.GET_HELP_CLICKED, {
                    user_id: currentClient?.id,
                  });
                  router.push("/dashboard/support");
                }}
                aria-label="Get help"
              >
                <span className="font14-m">Get Help</span>
                <i>
                  <HelpIcon />
                </i>
              </button>

              <div className={styles.notifyWrapper} ref={notifyRef}>
                <button
                  type="button"
                  className={`${styles.notificationBtn} ${showNotify && styles.active}`}
                  onClick={() => setShowNotify(!showNotify)}
                >
                  <i><NotifyIcon /></i>
                  {unreadCount > 0 ? (
                    <span className={styles.notificationBadge} />
                  ) : null}
                </button>

                {showNotify && (
                  <div className={styles.notifyDropdown}>
                    <div className={styles.notifyDropHdr}>
                      <h3 className="font24-b">Recent Activity</h3>
                      <div className={styles.notifyDropHdrActn}>
                        {unreadNotifications.length > 0 ? (
                          <button
                            type="button"
                            className={styles.notifyMarkAllBtn}
                            onClick={handleMarkAllNotificationsRead}
                            aria-label="Mark all notifications as read"
                            title="Mark all as read"
                          >
                            Mark All as Read
                          </button>
                        ) : null}
                        <button
                          type="button"
                          className={styles.notifyCloseIcon}
                          onClick={() => setShowNotify(false)}
                          aria-label="Close notifications"
                        >
                          <i>
                            <CrossIcon />
                          </i>
                        </button>
                      </div>
                    </div>
                    <div className={styles.notifyDropBody}>
                      <div className={styles.notifyDropTabs}>
                        <button
                          className={`font12-b ${styles.tabBtn} ${activeTab === "new" ? styles.activeTab + " text-secondary" : "text-gray-light"}`}
                          onClick={() => setActiveTab("new")}
                        >
                          New Notifications
                        </button>
                        <button
                          className={`font12-b ${styles.tabBtn} ${activeTab === "old" ? styles.activeTab + " text-secondary" : "text-gray-light"}`}
                          onClick={() => setActiveTab("old")}
                        >
                          Old Notifications
                        </button>
                      </div>
                      {/* Tabs Content */}
                      <div className={styles.notifyDropTabCntnt}>
                        {visibleUnreadNotifications.length ? (
                          visibleUnreadNotifications.map((item) => (
                            <div className={styles.notifyDropItem} key={item.id}>
                              <div className={styles.notifyItemHdr}>
                                <div className={styles.notifyItemStatus}>
                                  <i className="font14-m text-gray-light">
                                    {formatNotificationDate(item?.event?.createdAt)}
                                  </i>
                                  <span className={`font12-m ${getModuleBadgeClass(item?.event?.module)}`}>
                                    {String(item?.event?.module || "Notification").replaceAll("_", " ")}
                                  </span>
                                </div>
                                <div className={styles.notifyItemActn}>
                                  {!item?.isRead ? (
                                    <button
                                      type="button"
                                      onClick={() => handleMarkNotificationRead(item.id)}
                                    >
                                      <NotifyCheckIcon />
                                    </button>
                                  ) : null}
                                </div>
                              </div>
                              <p className="font16-m">
                                <Link
                                  href={item?.event?.redirectUrl || ""}
                                  className="text-blue"
                                  onClick={(event) => {
                                    event.preventDefault();
                                    handleNotificationNavigate(item);
                                  }}
                                >
                                  {item?.event?.title || "Notification"}
                                </Link>
                                {item?.event?.message ? ` - ${item.event.message}` : ""}
                              </p>
                            </div>
                          ))
                        ) : (
                          <div className={styles.notifyDropItem}>
                            <p className="font16-m text-secondaryLight m-0">
                              No notifications found.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className={styles.hdrCmpnyDrpdwn}>
                <SelectDropdown
                  legacyFloat
                  id="buinessSelect"
                  icon={<DropdownIcon />}
                  options={businessSelectOptions}
                  name="businessSelect"
                  placeholder="Select your Business"
                  onChange={(value, option) => setBusinessSelectValue(option)}
                  value={businessSelectValue.value}
                  customClass="selectBusinessDropDiv"
                />
              </div>

              <button
                type="button"
                className={`${styles.profileBtn} ${isProfileActive ? styles.profileBtnActive : ""}`}
                onClick={() => {
                  trackDashboardCta(MIXPANEL_EVENTS.PROFILE_PAGE_CTA_CLICKED, {
                    user_id: currentClient?.id,
                  });
                  router.push("/dashboard/profile");
                }}
              >
                <span className={`${styles.profileName} font14-m`}>
                  {profileName}
                </span>
                <div className={`${styles.profileAvatar} font12-m text-white`}>
                  {profileInitial}
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

const DropdownIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M5.20573 10.8337C4.86055 10.8337 4.58073 11.1135 4.58073 11.4587C4.58073 11.8038 4.86055 12.0837 5.20573 12.0837H5.6224C5.96757 12.0837 6.2474 11.8038 6.2474 11.4587C6.2474 11.1135 5.96757 10.8337 5.6224 10.8337H5.20573Z" fill="currentColor" />
    <path d="M4.58073 8.54199C4.58073 8.19681 4.86055 7.91699 5.20573 7.91699H5.6224C5.96757 7.91699 6.2474 8.19681 6.2474 8.54199C6.2474 8.88717 5.96757 9.16699 5.6224 9.16699H5.20573C4.86055 9.16699 4.58073 8.88717 4.58073 8.54199Z" fill="currentColor" />
    <path d="M5.20573 5.00033C4.86055 5.00033 4.58073 5.28015 4.58073 5.62533C4.58073 5.9705 4.86055 6.25033 5.20573 6.25033H5.6224C5.96757 6.25033 6.2474 5.9705 6.2474 5.62533C6.2474 5.28015 5.96757 5.00033 5.6224 5.00033H5.20573Z" fill="currentColor" />
    <path d="M7.4974 11.4587C7.4974 11.1135 7.77722 10.8337 8.1224 10.8337H8.53906C8.88424 10.8337 9.16406 11.1135 9.16406 11.4587C9.16406 11.8038 8.88424 12.0837 8.53906 12.0837H8.1224C7.77722 12.0837 7.4974 11.8038 7.4974 11.4587Z" fill="currentColor" />
    <path d="M8.1224 7.91699C7.77722 7.91699 7.4974 8.19681 7.4974 8.54199C7.4974 8.88717 7.77722 9.16699 8.1224 9.16699H8.53906C8.88424 9.16699 9.16406 8.88717 9.16406 8.54199C9.16406 8.19681 8.88424 7.91699 8.53906 7.91699H8.1224Z" fill="currentColor" />
    <path d="M7.4974 5.62533C7.4974 5.28015 7.77722 5.00033 8.1224 5.00033H8.53906C8.88424 5.00033 9.16406 5.28015 9.16406 5.62533C9.16406 5.9705 8.88424 6.25033 8.53906 6.25033H8.1224C7.77722 6.25033 7.4974 5.9705 7.4974 5.62533Z" fill="currentColor" />
    <path d="M11.0391 10.8337C10.6939 10.8337 10.4141 11.1135 10.4141 11.4587C10.4141 11.8038 10.6939 12.0837 11.0391 12.0837H11.4557C11.8009 12.0837 12.0807 11.8038 12.0807 11.4587C12.0807 11.1135 11.8009 10.8337 11.4557 10.8337H11.0391Z" fill="currentColor" />
    <path d="M10.4141 8.54199C10.4141 8.19681 10.6939 7.91699 11.0391 7.91699H11.4557C11.8009 7.91699 12.0807 8.19681 12.0807 8.54199C12.0807 8.88717 11.8009 9.16699 11.4557 9.16699H11.0391C10.6939 9.16699 10.4141 8.88717 10.4141 8.54199Z" fill="currentColor" />
    <path d="M11.0391 5.00033C10.6939 5.00033 10.4141 5.28015 10.4141 5.62533C10.4141 5.9705 10.6939 6.25033 11.0391 6.25033H11.4557C11.8009 6.25033 12.0807 5.9705 12.0807 5.62533C12.0807 5.28015 11.8009 5.00033 11.4557 5.00033H11.0391Z" fill="currentColor" />
    <path fillRule="evenodd" clipRule="evenodd" d="M1.66406 17.5003C1.66406 18.4208 2.41025 19.167 3.33073 19.167H6.45573C6.80091 19.167 7.08073 18.8872 7.08073 18.542V16.667H9.58073V18.542C9.58073 18.8872 9.86055 19.167 10.2057 19.167H13.3307C13.4076 19.167 13.4833 19.1618 13.5574 19.1517C13.6018 19.1617 13.6479 19.167 13.6953 19.167H17.081C18.0016 19.167 18.7474 18.4206 18.7474 17.5003V11.1461C18.7474 10.6215 18.5004 10.1276 18.0807 9.81281L17.2474 9.18781C16.9713 8.9807 16.5795 9.03667 16.3724 9.31281C16.1653 9.58895 16.2213 9.9807 16.4974 10.1878L17.3307 10.8128C17.4356 10.8915 17.4974 11.015 17.4974 11.1461V17.5003C17.4974 17.7306 17.3109 17.917 17.081 17.917H14.9449C14.9792 17.7838 14.9974 17.6442 14.9974 17.5003V3.33366C14.9974 2.41319 14.2512 1.66699 13.3307 1.66699H3.33073C2.41025 1.66699 1.66406 2.41319 1.66406 3.33366V17.5003ZM3.33073 17.917C3.10061 17.917 2.91406 17.7304 2.91406 17.5003V3.33366C2.91406 3.10354 3.10061 2.91699 3.33073 2.91699H13.3307C13.5608 2.91699 13.7474 3.10354 13.7474 3.33366V17.5003C13.7474 17.7304 13.5608 17.917 13.3307 17.917H10.8307V16.042C10.8307 15.6968 10.5509 15.417 10.2057 15.417H6.45573C6.11055 15.417 5.83073 15.6968 5.83073 16.042V17.917H3.33073Z" fill="currentColor" />
  </svg>
);

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M7.84935 1.5C8.10334 1.53959 8.36278 1.5607 8.61131 1.61876C10.1653 1.98032 11.3287 2.84067 12.0196 4.23413C12.8553 5.92053 12.6833 7.55678 11.6345 9.11386C11.5963 9.17192 11.5471 9.22734 11.5035 9.28277C11.4598 9.33819 11.4161 9.39361 11.3642 9.45959C11.3942 9.49126 11.4215 9.52029 11.4516 9.55196C12.391 10.4941 13.3305 11.4389 14.2672 12.3811C14.5212 12.6371 14.5677 12.9327 14.4011 13.2019C14.199 13.5265 13.732 13.6004 13.4315 13.3549C13.3851 13.318 13.3414 13.2758 13.3005 13.2335C12.361 12.2914 11.4215 11.3466 10.4848 10.4044C10.4575 10.3754 10.4384 10.3411 10.4274 10.3279C10.1052 10.4915 9.82115 10.663 9.51527 10.7871C8.1443 11.3466 6.7706 11.3466 5.41875 10.7343C4.00682 10.093 3.08373 9.02941 2.67954 7.57262C2.32178 6.28209 2.4993 5.04434 3.20663 3.89368C3.95766 2.67705 5.06099 1.91962 6.48931 1.60556C6.72145 1.55542 6.95904 1.53431 7.19391 1.5C7.41239 1.5 7.63087 1.5 7.84935 1.5ZM7.51617 9.92671C9.54532 9.94255 11.2085 8.33796 11.2249 6.35598C11.2413 4.39512 9.57809 2.77997 7.53529 2.76678C5.50068 2.75358 3.83749 4.35025 3.81838 6.33223C3.79926 8.29837 5.45972 9.91088 7.51617 9.92671Z" fill="currentColor" />
  </svg>
);

const HelpIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clip-path="url(#clip0_3266_734)">
      <path d="M8.6683 10.6668C8.6683 11.0348 8.36964 11.3335 8.00164 11.3335C7.63364 11.3335 7.33497 11.0348 7.33497 10.6668C7.33497 10.2988 7.63364 10.0002 8.00164 10.0002C8.36964 10.0002 8.6683 10.2988 8.6683 10.6668ZM8.00164 4.66684C6.67497 4.66684 6.00164 5.3395 6.00164 6.66684C6.00164 7.03484 6.29964 7.3335 6.6683 7.3335C7.03697 7.3335 7.33497 7.03484 7.33497 6.66684C7.33497 6.0815 7.41564 6.00017 8.00164 6.00017C8.58764 6.00017 8.6683 6.0815 8.6683 6.66684C8.6683 7.20084 8.5363 7.2475 8.4483 7.27817C7.76164 7.51884 7.33497 8.05084 7.33497 8.66684C7.33497 9.0355 7.63164 9.3375 8.0003 9.3375C8.36897 9.3375 8.66564 9.04284 8.66564 8.67484C8.68097 8.64484 8.76964 8.57817 8.8883 8.53684C9.62697 8.27817 10.0016 7.6495 10.0016 6.66684C10.0016 5.3395 9.3283 4.66684 8.00164 4.66684ZM15.2303 8.3595C15.205 8.39884 14.6303 9.29417 13.7603 10.3862C13.6036 11.7728 13.3776 12.8122 13.367 12.8575C13.3116 13.1122 13.113 13.3108 12.8583 13.3662C12.813 13.3768 11.7736 13.6022 10.387 13.7595C9.29497 14.6295 8.4003 15.2042 8.36097 15.2295C8.25164 15.2988 8.1263 15.3342 8.00164 15.3342C7.87697 15.3342 7.75164 15.2988 7.6423 15.2295C7.60297 15.2042 6.7083 14.6295 5.6163 13.7595C4.22964 13.6028 3.1903 13.3768 3.14497 13.3662C2.8903 13.3108 2.69164 13.1122 2.6363 12.8575C2.62564 12.8122 2.4003 11.7728 2.24297 10.3862C1.37297 9.29417 0.798302 8.3995 0.772969 8.3595C0.632969 8.14084 0.632969 7.86017 0.772969 7.64084C0.798302 7.6015 1.37297 6.70684 2.24297 5.61484C2.39964 4.22817 2.62564 3.18817 2.6363 3.14284C2.69164 2.88884 2.8903 2.69017 3.14497 2.63484C3.1903 2.62484 4.22964 2.39884 5.61697 2.2415C6.7083 1.3715 7.60297 0.796837 7.6423 0.771504C7.86097 0.631504 8.1423 0.631504 8.36097 0.771504C8.4003 0.796837 9.2943 1.37084 10.3856 2.24084C11.6816 2.37817 11.7556 2.39284 12.8583 2.63484C13.113 2.69017 13.3116 2.88884 13.367 3.14284C13.3776 3.18817 13.603 4.22817 13.7603 5.61484C14.6303 6.70617 15.205 7.6015 15.2303 7.64084C15.3703 7.86017 15.3703 8.14084 15.2303 8.3595ZM13.8663 8.00017C13.6083 7.6235 13.159 6.99084 12.601 6.30017C12.5203 6.20017 12.4696 6.07884 12.4563 5.9515C12.3616 5.06217 12.231 4.29284 12.147 3.84484C11.4463 3.69417 11.265 3.6755 10.0503 3.54684C9.92297 3.53284 9.80164 3.48284 9.70164 3.40217C9.01097 2.8435 8.37897 2.39417 8.00164 2.13617C7.62497 2.39417 6.9923 2.8435 6.30164 3.40217C6.20164 3.4835 6.0803 3.5335 5.95297 3.54684C5.06897 3.64017 4.30364 3.7695 3.85497 3.8535C3.77097 4.30217 3.64164 5.0675 3.54764 5.9515C3.5343 6.07884 3.48364 6.20084 3.40297 6.30017C2.8423 6.99284 2.3943 7.62417 2.13697 8.00017C2.39564 8.37684 2.8443 9.0095 3.40297 9.70084C3.48364 9.80084 3.5343 9.92217 3.54764 10.0495C3.64164 10.9335 3.77097 11.6982 3.85497 12.1468C4.3043 12.2308 5.0683 12.3602 5.9523 12.4542C6.07964 12.4675 6.20097 12.5182 6.30097 12.5988C6.9923 13.1582 7.6243 13.6068 8.00164 13.8648C8.3783 13.6062 9.01097 13.1575 9.7023 12.5988C9.8023 12.5182 9.92364 12.4675 10.051 12.4542C10.935 12.3602 11.6996 12.2308 12.1483 12.1468C12.2323 11.6975 12.3616 10.9335 12.4556 10.0495C12.469 9.92217 12.5196 9.80084 12.6003 9.70084C13.159 9.01017 13.6083 8.3775 13.8656 8.00017H13.8663Z" fill="currentColor" />
    </g>
    <defs>
      <clipPath id="clip0_3266_734">
        <rect width="16" height="16" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

const NotifyIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clip-path="url(#clip0_3266_738)">
      <path d="M15.505 10.7998L13.7716 4.55246C13.4015 3.21607 12.595 2.04188 11.4805 1.21678C10.366 0.391678 9.00751 -0.0369281 7.62128 -0.000821666C6.23505 0.0352848 4.90074 0.534029 3.83069 1.41603C2.76064 2.29804 2.01636 3.51261 1.7163 4.86646L0.375634 10.8998C0.310762 11.1921 0.312345 11.4952 0.380264 11.7868C0.448183 12.0784 0.580707 12.351 0.768057 12.5846C0.955407 12.8181 1.1928 13.0066 1.46273 13.1362C1.73266 13.2658 2.02823 13.3331 2.32763 13.3331H4.7323C4.88531 14.0866 5.29412 14.7641 5.88946 15.2507C6.4848 15.7373 7.23006 16.0031 7.99897 16.0031C8.76787 16.0031 9.51313 15.7373 10.1085 15.2507C10.7038 14.7641 11.1126 14.0866 11.2656 13.3331H13.579C13.887 13.333 14.1909 13.2617 14.4669 13.1248C14.7429 12.9879 14.9835 12.789 15.17 12.5438C15.3565 12.2986 15.4838 12.0136 15.542 11.7111C15.6002 11.4086 15.5871 11.0967 15.505 10.7998ZM7.99897 14.6665C7.58679 14.6647 7.18521 14.5357 6.84917 14.2971C6.51312 14.0584 6.25902 13.7217 6.12163 13.3331H9.8763C9.73891 13.7217 9.48481 14.0584 9.14877 14.2971C8.81272 14.5357 8.41114 14.6647 7.99897 14.6665ZM14.109 11.7365C14.0468 11.8189 13.9661 11.8857 13.8735 11.9314C13.7809 11.9771 13.6789 12.0005 13.5756 11.9998H2.32763C2.22781 11.9998 2.12926 11.9773 2.03927 11.9341C1.94927 11.8909 1.87012 11.8281 1.80767 11.7502C1.74522 11.6723 1.70105 11.5814 1.67843 11.4842C1.6558 11.387 1.6553 11.2859 1.67697 11.1885L3.01763 5.15512C3.25387 4.09259 3.83851 3.13953 4.6786 2.44742C5.5187 1.75532 6.56605 1.3639 7.65415 1.3354C8.74225 1.30689 9.80865 1.64293 10.6838 2.2901C11.559 2.93727 12.1928 3.85842 12.4843 4.90712L14.2176 11.1545C14.2459 11.2532 14.2509 11.3573 14.232 11.4583C14.2131 11.5593 14.171 11.6545 14.109 11.7365Z" fill="currentColor" />
    </g>
    <defs>
      <clipPath id="clip0_3266_738">
        <rect width="16" height="16" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

const NotifyCheckIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clip-path="url(#clip0_3386_23659)">
      <path d="M14.932 7.30982C13.4395 9.62565 12.172 11.4082 9.4287 13.2623C9.2912 13.3548 9.1137 13.3582 8.9737 13.2698C7.7712 12.5148 6.4087 11.5648 5.42036 10.2507C5.28203 10.0665 5.3187 9.80565 5.50286 9.66732C5.6887 9.52899 5.9487 9.56565 6.0862 9.74982C6.93286 10.8748 8.10786 11.7282 9.1862 12.4182C11.647 10.7065 12.7904 9.09398 14.232 6.85815C14.3562 6.66482 14.6154 6.60982 14.807 6.73398C15.0004 6.85898 15.0579 7.11648 14.932 7.30982ZM19.1654 10.0007C19.1654 16.5115 16.5095 19.1673 9.9987 19.1673C3.48786 19.1673 0.832031 16.5115 0.832031 10.0007C0.832031 3.48982 3.48786 0.833984 9.9987 0.833984C16.5095 0.833984 19.1654 3.48982 19.1654 10.0007ZM18.332 10.0007C18.332 4.00398 15.9954 1.66732 9.9987 1.66732C4.00203 1.66732 1.66536 4.00398 1.66536 10.0007C1.66536 15.9973 4.00203 18.334 9.9987 18.334C15.9954 18.334 18.332 15.9973 18.332 10.0007Z" fill="currentColor" />
    </g>
    <defs>
      <clipPath id="clip0_3386_23659">
        <rect width="20" height="20" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

const NotifyDeleteIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clip-path="url(#clip0_3386_23663)">
      <path d="M9.9987 0.833984C3.48786 0.833984 0.832031 3.48982 0.832031 10.0007C0.832031 16.5115 3.48786 19.1673 9.9987 19.1673C16.5095 19.1673 19.1654 16.5115 19.1654 10.0007C19.1654 3.48982 16.5095 0.833984 9.9987 0.833984ZM9.9987 18.334C4.00203 18.334 1.66536 15.9973 1.66536 10.0007C1.66536 4.00398 4.00203 1.66732 9.9987 1.66732C15.9954 1.66732 18.332 4.00398 18.332 10.0007C18.332 15.9973 15.9954 18.334 9.9987 18.334ZM14.282 7.20482C14.2345 7.19148 13.4995 6.98148 12.3587 6.82815C12.2204 6.24898 11.8754 5.42148 11.8604 5.38648C11.8079 5.26065 11.6962 5.16732 11.5612 5.13982C11.5345 5.13398 10.892 5.00232 9.99953 5.00232C9.10703 5.00232 8.47786 5.13398 8.4512 5.13982C8.3062 5.17148 8.18787 5.27815 8.14203 5.41982C8.13037 5.45398 7.87203 6.25648 7.7362 6.81815C6.54203 6.97232 5.76287 7.19232 5.71453 7.20648C5.4937 7.27148 5.36703 7.50232 5.4312 7.72315C5.49453 7.94649 5.73203 8.07065 5.94787 8.00732C5.95286 8.00565 6.08786 7.96815 6.31536 7.91565C6.2712 8.54982 6.24786 9.26732 6.24786 10.0623C6.24786 12.6598 6.66203 14.2032 6.67953 14.2673C6.7162 14.4007 6.8162 14.5065 6.9462 14.5515C6.99953 14.5698 8.28203 15.0032 9.99786 15.0032C11.7137 15.0032 12.9962 14.5698 13.0495 14.5515C13.1795 14.5065 13.2795 14.4007 13.3162 14.2673C13.3337 14.2032 13.7479 12.6598 13.7479 10.0623C13.7479 9.27232 13.7245 8.55482 13.6804 7.91565C13.9087 7.96815 14.0437 8.00648 14.0479 8.00732C14.2704 8.06815 14.4995 7.94398 14.5637 7.72315C14.6279 7.50232 14.502 7.27148 14.2804 7.20648L14.282 7.20482ZM8.85953 5.91398C9.0987 5.87982 9.50453 5.83398 9.99953 5.83398C10.5129 5.83398 10.937 5.88315 11.177 5.91815C11.257 6.12148 11.377 6.43898 11.4679 6.73315C11.012 6.69482 10.5237 6.66732 9.9987 6.66732C9.50786 6.66732 9.0512 6.69232 8.62036 6.72648C8.69953 6.43398 8.79453 6.12148 8.8587 5.91398H8.85953ZM12.9154 10.0607C12.9154 11.9898 12.6737 13.324 12.5645 13.8265C12.1504 13.9407 11.1795 14.1682 9.9987 14.1682C8.81786 14.1682 7.8462 13.9407 7.43203 13.8265C7.3237 13.324 7.08203 11.9907 7.08203 10.0607C7.08203 9.18565 7.1112 8.41232 7.16537 7.74482C7.88703 7.62148 8.8762 7.50148 9.9987 7.50148C11.1212 7.50148 12.1112 7.62232 12.8329 7.74482C12.887 8.41898 12.9154 9.19315 12.9154 10.0607Z" fill="currentColor" />
    </g>
    <defs>
      <clipPath id="clip0_3386_23663">
        <rect width="20" height="20" fill="white" />
      </clipPath>
    </defs>
  </svg>
);
