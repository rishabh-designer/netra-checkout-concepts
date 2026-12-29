import React, { useState, useEffect, useContext } from 'react';
import Link from 'next/link';
import StateContext from '@/StateContext';

import AccountIcon from '@/component/v3/Icons/AccountIcon';
import Header from '@/component/v3/Header';
import ProductListModal from '@/component/v4/CommonModal/ProductListModal';
import { readRefreshToken, readToken } from '@/services/clientService';

import style from './style.module.css';
import HomeHeaderOverride from './HomeHeaderOverride';

export default function HomeHeader(props) {
  const Override = useContext(HomeHeaderOverride);
  return Override ? <Override {...props} /> : <SiteHeader {...props} />;
}

function SiteHeader({ whatsappProductName }) {
  const [expanded, setExpanded] = useState(false);
  const [showProducts, setShowProducts] = useState(false);
  const [hasStoredDashboardSession, setHasStoredDashboardSession] = useState(false);
  const { currentClientId, setShowLoginPopup } = useContext(StateContext);

  useEffect(() => {
    const timer = setTimeout(() => setExpanded(true), 300);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setHasStoredDashboardSession(Boolean(readToken() || readRefreshToken()));
  }, [currentClientId]);

  const showAccountCta = hasStoredDashboardSession;

  return (
    <>
      {/* Mobile: standard header */}
      <div className="d-lg-none">
        <Header whatsappProductName={whatsappProductName} mobileLoginBtn />
      </div>

      {/* Desktop: animated pill header */}
      <div className={`d-none d-lg-flex ${style.headerOuter}`}>
        <div className={`${style.headerPill} ${expanded ? style.expanded : ''}`}>
          <Link href="/" className={style.logo} aria-label="Go to the homepage">
            <img src="/images/v4/bk-logo.svg" alt="BimaKavach" />
          </Link>

          <nav className={style.nav}>
            <button className={style.navItem} onClick={() => setShowProducts(true)}>
              <span className={style.navItemLine}>
                <span>Policies</span>
                <span>Policies</span>
              </span>
              <svg
                className={style.navChevron}
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2.25 4.125L6 7.875L9.75 4.125"
                  stroke="currentColor"
                  strokeWidth="1.23539"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <svg
              className={style.navDivider}
              width="12"
              height="5"
              viewBox="0 0 12 5"
              fill="none"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M2.12102 1.86351C2.38764 1.86351 2.60377 1.64737 2.60377 1.38075C2.60377 1.11413 2.81991 0.897989 3.08653 0.897989L4.13663 0.897989C4.38421 0.897989 4.58491 0.697289 4.58491 0.449713C4.58491 0.202137 4.78561 0.00143671 5.03318 0.00143671H6.96682C7.21439 0.00143671 7.41509 0.202137 7.41509 0.449713C7.41509 0.697289 7.61579 0.897989 7.86337 0.897989H9.13988C9.4065 0.897989 9.62264 1.11413 9.62264 1.38075C9.62264 1.64737 9.83878 1.86351 10.1054 1.86351L11.4253 1.86351C11.7427 1.86351 12 2.12081 12 2.43822C12 2.75562 11.7427 3.01293 11.4253 3.01293H10.1054C9.83878 3.01293 9.62264 3.22907 9.62264 3.49569C9.62264 3.76231 9.4065 3.97845 9.13988 3.97845H7.86337C7.61579 3.97845 7.41509 4.17915 7.41509 4.42672C7.41509 4.6743 7.21439 4.875 6.96682 4.875H5.03318C4.78561 4.875 4.58491 4.6743 4.58491 4.42672C4.58491 4.17915 4.38421 3.97845 4.13663 3.97845H3.08653C2.81991 3.97845 2.60377 3.76231 2.60377 3.49569C2.60377 3.22907 2.38764 3.01293 2.12102 3.01293H0.574713C0.257307 3.01293 0 2.75562 0 2.43822C0 2.12081 0.257308 1.86351 0.574713 1.86351H2.12102ZM4.86792 2.4269C4.86792 2.69977 5.08913 2.92098 5.362 2.92098L6.69461 2.92098C6.96748 2.92098 7.18868 2.69977 7.18868 2.4269C7.18868 2.15403 6.96748 1.93283 6.69461 1.93283H5.362C5.08913 1.93283 4.86792 2.15403 4.86792 2.4269Z"
                fill="currentColor"
              />
            </svg>
            <Link href="/about" className={style.navItem}>
              <span className={style.navItemLine}>
                <span>About Us</span>
                <span>About Us</span>
              </span>
            </Link>
            <svg
              className={style.navDivider}
              width="12"
              height="5"
              viewBox="0 0 12 5"
              fill="none"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M2.12102 1.86351C2.38764 1.86351 2.60377 1.64737 2.60377 1.38075C2.60377 1.11413 2.81991 0.897989 3.08653 0.897989L4.13663 0.897989C4.38421 0.897989 4.58491 0.697289 4.58491 0.449713C4.58491 0.202137 4.78561 0.00143671 5.03318 0.00143671H6.96682C7.21439 0.00143671 7.41509 0.202137 7.41509 0.449713C7.41509 0.697289 7.61579 0.897989 7.86337 0.897989H9.13988C9.4065 0.897989 9.62264 1.11413 9.62264 1.38075C9.62264 1.64737 9.83878 1.86351 10.1054 1.86351L11.4253 1.86351C11.7427 1.86351 12 2.12081 12 2.43822C12 2.75562 11.7427 3.01293 11.4253 3.01293H10.1054C9.83878 3.01293 9.62264 3.22907 9.62264 3.49569C9.62264 3.76231 9.4065 3.97845 9.13988 3.97845H7.86337C7.61579 3.97845 7.41509 4.17915 7.41509 4.42672C7.41509 4.6743 7.21439 4.875 6.96682 4.875H5.03318C4.78561 4.875 4.58491 4.6743 4.58491 4.42672C4.58491 4.17915 4.38421 3.97845 4.13663 3.97845H3.08653C2.81991 3.97845 2.60377 3.76231 2.60377 3.49569C2.60377 3.22907 2.38764 3.01293 2.12102 3.01293H0.574713C0.257307 3.01293 0 2.75562 0 2.43822C0 2.12081 0.257308 1.86351 0.574713 1.86351H2.12102ZM4.86792 2.4269C4.86792 2.69977 5.08913 2.92098 5.362 2.92098L6.69461 2.92098C6.96748 2.92098 7.18868 2.69977 7.18868 2.4269C7.18868 2.15403 6.96748 1.93283 6.69461 1.93283H5.362C5.08913 1.93283 4.86792 2.15403 4.86792 2.4269Z"
                fill="currentColor"
              />
            </svg>
            <Link href="/claims" className={style.navItem}>
              <span className={style.navItemLine}>
                <span>Claims</span>
                <span>Claims</span>
              </span>
            </Link>
          </nav>

          <div className={style.spacer} />

          {showAccountCta ? (
            <Link href="/dashboard" className={style.loginBtn}>
              <i className={style.loginIcon} aria-hidden="true">
                <AccountIcon />
              </i>
              <span className={style.loginBtnLabel}>Account</span>
            </Link>
          ) : (
            <Link
              href="/dashboard/login"
              className={style.loginBtn}
              onClick={(e) => {
                e.preventDefault();
                setShowLoginPopup(true);
              }}
            >
              <span className={style.loginBtnLabel}>Login</span>
            </Link>
          )}
        </div>
      </div>
      <ProductListModal
        show={showProducts}
        handleClose={() => setShowProducts(false)}
      />
    </>
  );
}
