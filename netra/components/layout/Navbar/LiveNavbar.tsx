"use client";

import { useContext, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import StateContext from "@/StateContext";
import ProductListModal from "@/component/v4/CommonModal/ProductListModal";
import { readRefreshToken, readToken } from "@/services/clientService";
import type { NavContent } from "@netra/types/productPage";
import { Navbar } from "./Navbar";

// Loaded on Login hover or click, not with the page.
const loadLoginModal = () => import("@netra/components/features/login/LoginModal").then((m) => m.LoginModal);
const LoginModal = dynamic(loadLoginModal, { ssr: false });

/** Navbar wired to the site's real product list, login and dashboard link. */
export function LiveNavbar({ content }: { content: NavContent }) {
  const { currentClientId } = useContext(StateContext);
  const [showProducts, setShowProducts] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  // Tokens live in the browser, so check after mount and again on sign-in.
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    setSignedIn(Boolean(readToken() || readRefreshToken()));
  }, [currentClientId]);

  return (
    <>
      <Navbar
        content={content}
        onMenu={() => setShowProducts(true)}
        onLogin={() => setShowLogin(true)}
        onLoginIntent={loadLoginModal}
        accountHref={signedIn ? "/dashboard" : undefined}
      />
      <ProductListModal show={showProducts} handleClose={() => setShowProducts(false)} />
      <LoginModal open={showLogin} onClose={() => setShowLogin(false)} content={content.login} />
    </>
  );
}
