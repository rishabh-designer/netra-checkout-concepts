import React from "react";

const DashboardListView = ({
  items = [],
  isLoading = false,
  threshold = 6,
  renderGrid,
  renderTable,
  renderEmpty,
  renderLoading,
}) => {
  if (isLoading) {
    return renderLoading ? renderLoading() : null;
  }

  if (!items || items.length === 0) {
    return renderEmpty ? renderEmpty() : null;
  }

  if (items.length > threshold) {
    return renderTable ? renderTable() : null;
  }

  return renderGrid ? renderGrid() : null;
};

export default DashboardListView;
