import React from "react";
import styles from "./DashboardTable.module.css";

export const StatusBadge = ({ label, tone = "", children = null }) => (
  <span className={`${styles.statusBadge} ${tone ? styles[tone] : ""}`}>
    <span className={styles.statusDot} />
    {label}
    {children}
  </span>
);

const DashboardTable = ({
  columns = [],
  rows = [],
  rowKey,
  emptyMessage = "No items found.",
  className = "",
}) => {
  const resolveRowKey = (row, index) => {
    if (typeof rowKey === "function") {
      return rowKey(row, index);
    }
    if (typeof rowKey === "string") {
      return row?.[rowKey] ?? `row-${index}`;
    }
    return row?.id ?? `row-${index}`;
  };

  return (
    <div className={`${styles.tableContainer} ${className}`}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={column.headerClassName}
                style={column.align ? { textAlign: column.align } : undefined}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length > 0 ? (
            rows.map((row, index) => (
              <>
                <tr className={styles.separatorRow}>
                  <td colSpan={columns.length}>
                    <div className={styles.separatorRowBorder}></div>
                  </td>
                </tr>
                <tr key={resolveRowKey(row, index)} className={styles.contentRow}>
                  {columns.map((column) => (
                    <td
                      key={`${column.key}-${index}`}
                      className={column.cellClassName}
                      style={column.align ? { textAlign: column.align } : undefined}
                    >
                      <div className={styles.tableCell}>
                        {column.render ? column.render(row, index) : row?.[column.key]}
                      </div>
                      <div className={styles.tableCellBorder}></div>
                    </td>
                  ))}
                </tr>
              </>
            ))
          ) : (
            <tr>
              <td className={styles.emptyCell} colSpan={columns.length}>
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default DashboardTable;
