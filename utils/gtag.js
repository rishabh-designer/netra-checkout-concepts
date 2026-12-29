export const getQuoteGTM = () => {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "getQuote" });
};

export const webgetQuoteGTM = (data) => {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: "webgetQuote",
    data: { ...data, mobile: `+91${data.mobile}` },
  });
};

export const verifiedQuoteGTM = () => {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "VerifiedQuote" });
};
