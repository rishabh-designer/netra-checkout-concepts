import React from "react";
import Image from "next/image";
import ButtonItem from "@/component/v3/Button";
import styles from "./RewardsCard.module.css";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

const RewardsCard = ({
  title = "Reward",
  subtitle = "",
  provider = "-",
  providerImageUrl = "",
  status = "New",
  icon,
  onLearnMore,
  onRedeem,
  isRedeeming = false,
  showLearnMore = true,
}) => {
  const isRedeemed = status === "Redeemed";
  const isExpired = status === "Expired";
  const actionLabel = isExpired ? "Expired" : isRedeemed ? "Visit Site" : "Redeem Now";

  const isRemoteImage =
    typeof providerImageUrl === "string" &&
    /^https?:\/\//i.test(providerImageUrl);

  return (
    <div className={styles.rewardCard}>
      <div className={styles.rewardCardHdr}>
        <div className={styles.rewardCardIcon}>
          {isRemoteImage ? (
            <i>
              <img src={providerImageUrl} alt={title} width={80} height={80} />
            </i>
          ) : icon ? (
            <i>
              <Image src={icon} alt={title} width={80} height={80} />
            </i>
          ) : (
            <span className="font20-b text-secondary">RW</span>
          )}
        </div>
        <div className={`font12-m ${styles.rewardStatusBadge} ${isRedeemed ? styles.statusRedeemed : styles.statusNew} ${isExpired ? styles.statusExpired : styles.statusNew}`}>
          <i></i>
          <span>{status}</span>
        </div>
      </div>
      <div className={styles.rewardCardBody}>
        <h3 className="font24-m">{title}</h3>
        <h5 className="font14-m text-gray-extraLight">by <span className="text-blue">{provider}</span></h5>
        <p className={`font18-m text-gray-light ${styles.rewardSubtitle}`}>
          {subtitle}
        </p>
      </div>

      <div className={styles.rewardCardFtr}>
        {showLearnMore ? (
          <ButtonItem
            title="View Details"
            variante="ghost"
            size="medium"
            onClick={onLearnMore}
            className={styles.actionButton}
          />
        ) : null}
        <ButtonItem
          title={actionLabel}
          variante={isRedeemed ? "secondary" : "secondary"}
          size="medium"
          rightIcon={<ArrowRight />}
          onClick={onRedeem}
          className={styles.actionButton}
          disabled={isExpired || isRedeeming}
        />
      </div>
    </div>
  );
};

export default RewardsCard;
