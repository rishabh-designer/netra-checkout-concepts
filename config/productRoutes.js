export const PRODUCT_ROUTE_BY_SHORT_NAME = {
  "D&O": "/directors-and-officers-insurance/",
  PII: "/professional-indemnity-insurance/",
  "E&O": "/professional-indemnity-insurance/",
  Public: "/public-liability-insurance/",
  CGL: "/general-liability-insurance/",
  Product_Liability: "/product-liability-insurance/",
  Cyber: "/cyber-insurance/",
  Crime: "/commercial-crime-insurance/",
  WC: "/workmens-compensation-insurance/",
  Fire: "/fire-and-burglary-insurance/",
  CAR: "/contractor-all-risk-policy/",
  EAR: "/erection-all-risk-insurance/",
  CPM: "/contractor-plant-and-machinery-insurance/",
  STP: "/single-transit-policy/",
  STOP: "/sales-turnover-policy/",
  Marine: "/marine-insurance/",
  MOP: "/marine-open-policy/",
  MLOP: "/machinery-loss-of-profit-insurance/",
  MBD: "/machinery-breakdown-insurance/",
  FLOP: "/fire-loss-of-profit-insurance-policy/",
  GPA: "/group-personal-accident-insurance/",
  GHI: "/group-health-insurance/",
  OFFICE: "/office-package-insurance/",
};

export const PRODUCT_SHORT_NAME_BY_ROUTE = Object.entries(
  PRODUCT_ROUTE_BY_SHORT_NAME
).reduce((routes, [shortName, path]) => {
  const route = path.replace(/^\//, "").replace(/\/$/, "");
  if (!routes[route]) routes[route] = shortName;
  return routes;
}, {});

export const getLeadCategoryPath = (parentShortName, categorySlug) => {
  const parentPath = PRODUCT_ROUTE_BY_SHORT_NAME[parentShortName];
  if (!parentPath || !categorySlug) return null;
  return `${parentPath}${categorySlug}/`;
};
