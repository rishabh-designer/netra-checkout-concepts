import { NextResponse } from "next/server";
import {
  NETRA_UI_COOKIE,
  NETRA_UI_PARAM,
  NETRA_UI_PREFIX,
  NETRA_FORM_ROUTES,
  isNetraUiOn,
  netraUiMode,
  netraUiTarget,
} from "./netra/lib/ui-flag";

const PUBLIC_DASHBOARD_PATHS = ["/dashboard/login", "/dashboard/otp"];

function isPublicDashboardPath(pathname) {
  return PUBLIC_DASHBOARD_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

const ONE_MONTH = 60 * 60 * 24 * 30;

/** The BimaNetra UI flag (see netra/lib/ui-flag.ts). */
function netraUi(req) {
  // Off for this build: nothing is swapped, and the /netra-ui pages build as 404.
  if (netraUiMode() === "off") return null;
  const { pathname, searchParams } = req.nextUrl;

  // ?netra_ui=1 / ?netra_ui=0 switches this browser, then reloads the clean URL.
  const toggle = searchParams.get(NETRA_UI_PARAM);
  if (toggle === "1" || toggle === "0") {
    const url = req.nextUrl.clone();
    url.searchParams.delete(NETRA_UI_PARAM);
    const res = NextResponse.redirect(url);
    res.cookies.set(NETRA_UI_COOKIE, toggle, { path: "/", sameSite: "lax", maxAge: ONE_MONTH });
    return res;
  }

  // The new pages are reachable only through the real URLs they replace.
  if (pathname === NETRA_UI_PREFIX || pathname.startsWith(`${NETRA_UI_PREFIX}/`)) {
    return NextResponse.rewrite(new URL("/404/", req.url));
  }

  const target = netraUiTarget(pathname);
  if (!target || !isNetraUiOn(req.cookies.get(NETRA_UI_COOKIE)?.value)) return null;

  const url = req.nextUrl.clone();
  url.pathname = target;
  return NextResponse.rewrite(url);
}

export function middleware(req) {
  const { pathname } = req.nextUrl;

  const netra = netraUi(req);
  if (netra) return netra;

  if (!pathname.startsWith("/dashboard")) return NextResponse.next();
  if (isPublicDashboardPath(pathname)) return NextResponse.next();

  return NextResponse.next();
}

// Must be literal strings (Next reads them at build time). Every product page with the
// new form UI (NETRA_FORM_ROUTES in netra/lib/ui-flag.ts) must be listed here.
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/netra-ui/:path*",
    "/quotes",
    "/quotes/purchase-flow",
    "/quotes/risk-report",
    "/thank-you",
    "/payment-status",
    // Product pages with the new form UI (NETRA_FORM_ROUTES).
    "/directors-and-officers-insurance",
    "/professional-indemnity-insurance",
    "/errors-and-omissions-insurance",
    "/public-liability-insurance",
    "/general-liability-insurance",
    "/product-liability-insurance",
    "/cyber-insurance",
    "/commercial-crime-insurance",
    "/workmens-compensation-insurance",
    "/fire-and-burglary-insurance",
    "/contractor-all-risk-policy",
    "/erection-all-risk-insurance",
    "/contractor-plant-and-machinery-insurance",
    "/single-transit-policy",
    "/sales-turnover-policy",
    "/marine-insurance",
    "/marine-open-policy",
    "/machinery-loss-of-profit-insurance",
    "/machinery-breakdown-insurance",
    "/fire-loss-of-profit-insurance-policy",
    "/group-personal-accident-insurance",
    "/group-health-insurance",
    "/office-package-insurance",
  ],
};

if (process.env.NODE_ENV === "development") {
  const missing = NETRA_FORM_ROUTES.filter((route) => !config.matcher.includes(`/${route}`));
  if (missing.length) {
    console.warn(`[netra-ui] add these product routes to middleware.js config.matcher: ${missing.join(", ")}`);
  }
}
