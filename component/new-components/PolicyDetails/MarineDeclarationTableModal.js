import React, { useMemo, useState } from "react";
import dayjs from "dayjs";
import ContentModal from "../ContentModal";
import ButtonItem from "@/component/v3/Button";
import DownloadIcon from "@/component/v3/Icons/DownloadIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import styles from "./LocationManagerModal.module.css";

const shortMonthLabels = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const quarterLabels = {
  1: "Q1",
  2: "Q2",
  3: "Q3",
  4: "Q4",
};

const halfLabels = {
  1: "H1",
  2: "H2",
};

const MarineDeclarationTableModal = ({
  show,
  onClose,
  items,
  onDownload,
  onFileNow,
  policyStartDate,
  declarationType,
}) => {
  const [selectedCardId, setSelectedCardId] = useState(null);

  const periodMap = {
    monthly: [
      "1st Month", "2nd Month", "3rd Month", "4th Month",
      "5th Month", "6th Month", "7th Month", "8th Month",
      "9th Month", "10th Month", "11th Month", "12th Month",
    ],
    quarterly: ["1st quarter", "2nd quarter", "3rd quarter", "4th quarter"],
    "half-yearly": ["1st half", "2nd half"],
  };

  const periodMonths = {
    monthly: 1,
    quarterly: 3,
    "half-yearly": 6,
  };

  const formatDate = (value) => {
    if (!value) return "-";
    const parsed = dayjs(value);
    if (!parsed.isValid()) return "-";
    return parsed.format("DD MMM YYYY");
  };

  const formatDayjsDate = (value) => {
    if (!value || !value.isValid()) return "-";
    return value.format("DD MMM YYYY");
  };

  const normalize = (value) =>
    String(value || "").trim().toLowerCase();

  const normalizePeriodValue = (value) =>
    normalize(value).replace(/\bmonth\b/g, "").replace(/\s+/g, " ").trim();

  const getPeriodIndex = (label) => {
    const list = periodMap[declarationType] || [];
    const normalizedList = list.map((item) => normalizePeriodValue(item));
    const matchIndex = normalizedList.indexOf(normalizePeriodValue(label));
    return matchIndex === -1 ? null : matchIndex + 1;
  };

  const getShortLabel = (label) => {
    const idx = getPeriodIndex(label);
    if (!idx) return label || "-";
    if (declarationType === "monthly") {
      const startDate = policyStartDate ? dayjs(policyStartDate) : null;
      if (startDate?.isValid()) {
        return startDate.add(idx - 1, "month").format("MMM");
      }
      return shortMonthLabels[idx - 1] || label;
    }
    if (declarationType === "quarterly") return quarterLabels[idx] || label;
    if (declarationType === "half-yearly") return halfLabels[idx] || label;
    return label;
  };

  const getQuarterRange = (idx) => {
    if (declarationType !== "quarterly" || !idx) return null;
    const startDate = policyStartDate ? dayjs(policyStartDate) : null;
    if (startDate?.isValid()) {
      const startMonth = startDate.add((idx - 1) * 3, "month");
      const endMonth = startMonth.add(2, "month");
      return `${startMonth.format("MMM")} \u2013 ${endMonth.format("MMM")}`;
    }
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const startMonth = (idx - 1) * 3;
    return `${monthNames[startMonth]} \u2013 ${monthNames[startMonth + 2]}`;
  };

  const currentPeriodIndex = useMemo(() => {
    const startDate = policyStartDate ? dayjs(policyStartDate) : null;
    const today = dayjs();
    if (!startDate || !startDate.isValid()) return 0;
    const monthsSinceStart = today.diff(startDate, "month");
    if (monthsSinceStart < 0) return 0;
    const step = periodMonths[declarationType] || 1;
    return Math.floor(monthsSinceStart / step) + 1;
  }, [policyStartDate, declarationType]);

  const totalPeriods = (periodMap[declarationType] || []).length;

  const getRowPhase = (row) => {
    if (!row.periodIndex || currentPeriodIndex === 0) return "future";
    if (row.periodIndex < currentPeriodIndex) return "past";
    if (row.periodIndex === currentPeriodIndex) return "current";
    return "future";
  };

  const rows = useMemo(() => {
    if (!Array.isArray(items)) return [];
    return items
      .map((item) => ({
        id: item?.id ?? `${item?.declarationPeriod || "row"}-${item?.updatedAt}`,
        declarationPeriod: item?.declarationPeriod || "-",
        declarationValue:
          item?.declarationValue || item?.declarationValue === 0
            ? item.declarationValue
            : "-",
        submissionDate: formatDate(item?.updatedAt),
        periodIndex: getPeriodIndex(item?.declarationPeriod),
        file: item?.file || "",
        source: item,
      }))
      .sort((a, b) => {
        const aIndex = a.periodIndex ?? Number.MAX_SAFE_INTEGER;
        const bIndex = b.periodIndex ?? Number.MAX_SAFE_INTEGER;
        if (aIndex !== bIndex) return aIndex - bIndex;
        return String(a.declarationPeriod).localeCompare(String(b.declarationPeriod));
      });
  }, [items, declarationType]);

  const fileNowRowId = useMemo(() => {
    const nextDueRow = rows.find((row) => {
      const phase = getRowPhase(row);
      return (phase === "past" || phase === "current") && !row.file;
    });
    return nextDueRow?.id || null;
  }, [rows, currentPeriodIndex]);

  const isSoonPeriod = (row) => {
    if (!row.periodIndex || currentPeriodIndex === 0) return false;
    const diff = row.periodIndex - currentPeriodIndex;
    const soonRange = declarationType === "monthly" ? 5 : 2;
    return diff > 0 && diff <= soonRange;
  };

  // Stats
  const uploadedCount = rows.filter((r) => Boolean(r.file)).length;
  const pendingCount = rows.filter((r) => {
    const phase = getRowPhase(r);
    return (phase === "past" || phase === "current") && !r.file;
  }).length;
  const upcomingCount = rows.filter((r) => getRowPhase(r) === "future").length;

  const getCardVariant = (row) => {
    const phase = getRowPhase(row);
    if (row.file) return styles.cardDone;
    if (phase === "past" && !row.file) return `${styles.cardPending} ${styles.cardOverdue}`;
    if (phase === "current" && !row.file) return styles.cardPending;
    if (isSoonPeriod(row)) return styles.cardSoon;
    return styles.cardFuture;
  };

  const getChip = (row) => {
    const phase = getRowPhase(row);
    if (row.file) return { label: "Done", cls: styles.chipDone };
    if (phase === "past")
      return { label: "Overdue", cls: styles.chipOverdue };
    if (phase === "current")
      return { label: "Pending", cls: styles.chipPending };
    if (isSoonPeriod(row)) return { label: "Soon", cls: styles.chipSoon };
    return { label: "Future", cls: styles.chipFuture };
  };

  const getValueDisplay = (row) => {
    const phase = getRowPhase(row);
    if (row.file && row.declarationValue !== "-") {
      return `\u20B9 ${row.declarationValue.toLocaleString?.("en-IN") ?? row.declarationValue}`;
    }
    if ((phase === "past" || phase === "current") && !row.file) {
      return "Not declared";
    }
    return "\u2014";
  };

  const getDateDisplay = (row) => {
    const phase = getRowPhase(row);
    if (row.file) return row.submissionDate;
    if (phase === "future" || isSoonPeriod(row)) {
      if (!policyStartDate || !row.periodIndex) return "\u2014";
      const step = periodMonths[declarationType] || 1;
      const dueDate = dayjs(policyStartDate).add(row.periodIndex * step, "month");
      const text = formatDayjsDate(dueDate);
      return text !== "-" ? `Due ${text}` : "\u2014";
    }
    if ((phase === "past" || phase === "current") && !row.file) {
      if (!policyStartDate || !row.periodIndex) return "\u2014";
      const step = periodMonths[declarationType] || 1;
      const dueDate = dayjs(policyStartDate).add(row.periodIndex * step, "month");
      const text = formatDayjsDate(dueDate);
      return text !== "-" ? `Due ${text}` : "\u2014";
    }
    return "\u2014";
  };

  const selectedRow = rows.find((r) => r.id === selectedCardId) || null;
  const nextDueRow = rows.find((row) => row.id === fileNowRowId) || null;
  const selectedPhase = selectedRow ? getRowPhase(selectedRow) : null;
  const isUploadAllowed =
    Boolean(selectedRow) &&
    !selectedRow.file &&
    fileNowRowId === selectedRow.id;
  const blockedUploadTitle = nextDueRow
    ? `Upload ${getShortLabel(nextDueRow.declarationPeriod)} Declaration first`
    : "Upload earlier due declaration first";

  const handleCardClick = (row) => {
    setSelectedCardId((prev) => (prev === row.id ? null : row.id));
  };

  const gridClass = `${styles.declarationCardsGrid}${
    declarationType === "quarterly" ? ` ${styles.gridQuarterly}` : ""
  }${declarationType === "half-yearly" ? ` ${styles.gridHalfYearly}` : ""}`;

  const periodLabel = declarationType === "quarterly"
    ? "Quarterly"
    : declarationType === "half-yearly"
      ? "Half-yearly"
      : "Monthly";

  const policyYear = policyStartDate
    ? dayjs(policyStartDate).format("YYYY")
    : "";

  return (
    <ContentModal
      show={show}
      handleClose={() => {
        setSelectedCardId(null);
        onClose();
      }}
      title="Marine Declaration"
      description={`${periodLabel} declarations${policyYear ? ` \u00B7 Policy year ${policyYear}` : ""}`}
      modalClassName={`${styles.modal}${
        declarationType === "monthly" ? ` ${styles.modalMonthly}` : ""
      }`}
      bodyClassName={styles.body}
    >
      {rows.length === 0 ? (
        <div className={`${styles.declarationCardsEmpty} font14-m`}>
          No declarations found.
        </div>
      ) : (
        <div className={styles.declarationContentWrap}>
          {/* Cards */}
          <div className={styles.declarationCardsWrap}>
            <div className={gridClass}>
              {rows.map((row) => {
                const chip = getChip(row);
                const isSelected = selectedCardId === row.id;
                return (
                  <div
                    key={row.id}
                    className={`${styles.declarationCard} ${getCardVariant(row)}${
                      isSelected ? ` ${styles.cardSelected}` : ""
                    }`}
                    onClick={() => handleCardClick(row)}
                  >
                    <div className={styles.cardHeader}>
                      <h4 className={`${styles.cardPeriodLabel} font18-b`}>
                        {getShortLabel(row.declarationPeriod)}
                        {declarationType === "quarterly" && row.periodIndex && (
                          <> &middot; {getQuarterRange(row.periodIndex)}</>
                        )}
                      </h4>
                      <span className={`${styles.cardStatusChip} ${chip.cls} font14-b`}>
                        <i></i>
                        {chip.label}
                      </span>
                    </div>
                    <div className={styles.cardBody}>
                      <p className={`${styles.cardValueText} font16-b`}>
                        {getValueDisplay(row)}
                      </p>
                      <p className={`${styles.cardDateText} font14-m`}>
                        {getDateDisplay(row)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Action Bar */}
          {selectedRow && (selectedPhase === "past" || selectedPhase === "current") ? (
            <div className={styles.declarationActionBar}>
              <div className={styles.actionBarInfo}>
                <p className={`${styles.actionBarTitle} font16-b`}>
                  {getShortLabel(selectedRow.declarationPeriod)}
                  {policyYear ? ` ${policyYear}` : ""}
                  {" \u2014 "}
                  {selectedRow.file ? "uploaded" : "action required"}
                </p>
                <p
                  className={`${styles.actionBarSub} font12-m${
                    !selectedRow.file && !isUploadAllowed
                      ? ` ${styles.actionBarSubWarning}`
                      : ""
                  }`}
                >
                  {!selectedRow.file && !isUploadAllowed
                    ? "This declaration will unlock after the earlier due upload is completed."
                    : getDateDisplay(selectedRow)}
                </p>
              </div>
              <div className={styles.actionBarButtons}>
                {selectedRow.file ? (
                  <ButtonItem
                    title="Download"
                    size="small"
                    variante="ghost"
                    rightIcon={<DownloadIcon />}
                    onClick={() => {
                      if (onDownload) onDownload(selectedRow.file, selectedRow);
                    }}
                  />
                ) : isUploadAllowed ? (
                  <ButtonItem
                    title="Upload"
                    size="small"
                    variante="secondary"
                    rightIcon={<ArrowRight />}
                    onClick={() => {
                      if (onFileNow) onFileNow(selectedRow.source || selectedRow);
                    }}
                  />
                ) : (
                  <div className={styles.actionBarBlockedCta}>
                    <p className={`${styles.actionBarBlockedTitle} font16-b`}>
                      {blockedUploadTitle}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) :null}
        </div>
      )}
    </ContentModal>
  );
};

export default MarineDeclarationTableModal;
