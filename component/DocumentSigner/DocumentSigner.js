import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";

import SpinnerLoader from "@/component/v4/FormElements/SpinnerLoader";
import { SigningProvider } from "./context/SigningContext";
import { Toolbar } from "./Toolbar/Toolbar";

import styles from "./DocumentSigner.module.css";

function LoadingPlaceholder({ label }) {
  return (
    <div className={styles.loading}>
      <SpinnerLoader />
      {label && <span className={styles.loadingText}>{label}</span>}
    </div>
  );
}

// Dynamic import with ssr:false - react-pdf requires browser APIs (DOMMatrix, canvas)
const PDFViewer = dynamic(
  () => import("./PDFViewer/PDFViewer").then((mod) => mod.PDFViewer),
  {
    ssr: false,
    loading: () => <LoadingPlaceholder label="Loading viewer" />,
  }
);

const SignaturePanel = dynamic(
  () => import("./SignaturePanel/SignaturePanel").then((mod) => mod.SignaturePanel),
  {
    ssr: false,
    loading: () => <LoadingPlaceholder label="Loading tools" />,
  }
);

export function DocumentSigner({
  fromModal,
  title,
  pdfUrl,
  style,
  className,
  height = "100vh",
  onUpload,
  hideUpload = false,
  companyId = null,
}) {
  const [pageHeights, setPageHeights] = useState(new Map());
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <SigningProvider companyId={companyId}>
      <div
        className={`${styles.wrapper} ${className || ""}`}
        style={{ height, ...style }}
      >
        <div className={styles.content}>
          <div className={styles.sidebar}>
            {isMounted ? <SignaturePanel /> : <LoadingPlaceholder label="" />}
          </div>

          <div className={styles.viewer}>
            {isMounted ? (
              <PDFViewer
                onPageHeightsChange={setPageHeights}
                pdfUrl={pdfUrl}
              />
            ) : (
              <LoadingPlaceholder label="" />
            )}
          </div>
        </div>
        <Toolbar
          fromModal={fromModal}
          title={title}
          pageHeights={pageHeights}
          onUpload={onUpload}
          hideUpload={hideUpload}
          pdfUrl={pdfUrl}
        />
      </div>
    </SigningProvider>
  );
}
