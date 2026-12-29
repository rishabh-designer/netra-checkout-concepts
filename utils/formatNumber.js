export const formatIndianCurrencyShort = (num) => {
  if (!num) return null;
  const value = Number(num);

  if (value >= 1e7) {
    return `${(value / 1e7).toFixed(2).replace(/\.00$/, "")} Cr`; // Crore
  } else if (value >= 1e5) {
    return `${(value / 1e5).toFixed(2).replace(/\.00$/, "")} Lakh`;
  } else if (value >= 1e3) {
    return `${(value / 1e3).toFixed(2).replace(/\.00$/, "")} K`; // Thousand
  }
  return value.toString();
};
