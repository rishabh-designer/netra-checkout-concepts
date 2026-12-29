import React, { useMemo, useState } from "react";
import CoverageCardItem from "@/component/BIDashboard/DashboardElements/CoverageCard";
import SwitchFilterButton from "@/component/v4/FormElements/Filters/SwitchFilterButton";
import styles from "./CoverageContainer.module.css";

const CoverageContainer = ({
  products = [],
  onBuy,
  internalScroll = false,
  showImmediatePurchaseOnly = false,
  onImmediatePurchaseToggle,
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredProducts = useMemo(() => {
    if (!searchTerm.trim()) return products;
    const query = searchTerm.toLowerCase();
    return products.filter((item) => {
      const name = (item?.name || "").toLowerCase();
      const description = (item?.description || "").toLowerCase();
      return name.includes(query) || description.includes(query);
    });
  }, [products, searchTerm]);

  return (
    <div className={styles.coverageBlock}>
      <div className={styles.container}>
        <div className={`${styles.coverageContent} ${internalScroll ? styles.coverageContentScroll : ""}`}>
          <div className={styles.containerHeader}>
            <div className={styles.headerControls}>
              <div className={styles.searchBox}>
                <input
                  type="search"
                  placeholder="Search Policies"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  className="font12-m"
                />
                <i><SearchIcon /></i>
              </div>
              <span className={styles.separatorLine}></span>
              <div className={styles.filterSwitch}>
                <SwitchFilterButton
                  id="shop-immediate-purchase-only"
                  label="Immediate Purchase"
                  value={showImmediatePurchaseOnly}
                  onChange={(value) => onImmediatePurchaseToggle?.(value)}
                  variant={3}
                />
              </div>
            </div>
          </div>
          <div className={styles.grid}>
            {filteredProducts.map((item) => (
              <CoverageCardItem
                key={item.id}
                icon={item.image}
                title={item.name}
                description={item.description || ""}
                immediatePurchase={Boolean(item?.immediate_purchase)}
                actionLabel="Buy Now"
                onAction={() => onBuy?.(item)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoverageContainer;

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M7.84923 1.5C8.10322 1.53959 8.36266 1.5607 8.61119 1.61876C10.1651 1.98032 11.3285 2.84067 12.0195 4.23413C12.8552 5.92053 12.6831 7.55678 11.6344 9.11386C11.5962 9.17192 11.547 9.22734 11.5033 9.28277C11.4596 9.33819 11.4159 9.39361 11.364 9.45959C11.3941 9.49126 11.4214 9.52029 11.4514 9.55196C12.3909 10.4941 13.3304 11.4389 14.2671 12.3811C14.5211 12.6371 14.5675 12.9327 14.4009 13.2019C14.1988 13.5265 13.7318 13.6004 13.4314 13.3549C13.385 13.318 13.3413 13.2758 13.3003 13.2335C12.3609 12.2914 11.4214 11.3466 10.4847 10.4044C10.4574 10.3754 10.4382 10.3411 10.4273 10.3279C10.1051 10.4915 9.82103 10.663 9.51515 10.7871C8.14418 11.3466 6.77048 11.3466 5.41863 10.7343C4.00669 10.093 3.08361 9.02941 2.67942 7.57262C2.32166 6.28209 2.49917 5.04434 3.20651 3.89368C3.95754 2.67705 5.06087 1.91962 6.48919 1.60556C6.72132 1.55542 6.95892 1.53431 7.19379 1.5C7.41227 1.5 7.63075 1.5 7.84923 1.5ZM7.51605 9.92671C9.54519 9.94255 11.2084 8.33796 11.2248 6.35598C11.2412 4.39512 9.57797 2.77997 7.53517 2.76678C5.50056 2.75358 3.83737 4.35025 3.81825 6.33223C3.79914 8.29837 5.45959 9.91088 7.51605 9.92671Z" fill="currentColor" />
  </svg>
);
