export const formatSeoDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
};

export const getLatestSeoDate = (...values) => {
  const validDates = values
    .filter(Boolean)
    .map((value) => new Date(value))
    .filter((date) => !Number.isNaN(date.getTime()));

  if (validDates.length === 0) return null;
  return formatSeoDate(Math.max(...validDates.map((date) => date.getTime())));
};

export const getPageLastModified = (page) =>
  getLatestSeoDate(page?.updatedAt, page?.productMeta?.updated_at);
