import React, { useCallback, useEffect, useRef, useState } from "react";
import { Document, pdfjs } from "react-pdf";
import { toast } from "react-toastify";

import SpinnerLoader from "@/component/v4/FormElements/SpinnerLoader";
import { readDocumentFile } from "@/services/dashboardService";

import { useSigningContext } from "../context/SigningContext";
import { PDFPage } from "./PDFPage";

import styles from "./PDFViewer.module.css";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";

export function PDFViewer({ onPageHeightsChange, pdfUrl }) {
  useEffect(() => {
    console.log("[PDFViewer] mounted");
  }, []);

  useEffect(() => {
    console.log("[PDFViewer] pdfUrl", pdfUrl);
  }, [pdfUrl]);

  const {
    pdfDocument,
    setPdfDocument,
    currentPage,
    setCurrentPage,
    scale,
    setScale,
  } = useSigningContext();
  const [numPages, setNumPages] = useState(0);
  const [urlLoading, setUrlLoading] = useState(false);
  const pageHeightsRef = useRef(new Map());

  useEffect(() => {
    if (!pdfUrl) return;

    // Clean the URL - remove surrounding quotes if present
    let cleanUrl = pdfUrl;
    if (typeof cleanUrl === 'string') {
      cleanUrl = cleanUrl.replace(/^["']|["']$/g, '').trim();
    }

    console.log("[PDFViewer] Original pdfUrl:", pdfUrl);
    console.log("[PDFViewer] Clean URL:", cleanUrl);

    let cancelled = false;

    async function loadFromUrl() {
      console.log("[PDFViewer] Starting to load PDF from URL...");
      setUrlLoading(true);
      try {
        console.log("[PDFViewer] Fetching PDF from:", cleanUrl);
        let response = null;
        try {
          const readableDocument = await readDocumentFile(cleanUrl);
          const resolvedUrl = readableDocument?.url || cleanUrl;

          response = await fetch(resolvedUrl);
          if (!response.ok) {
            throw new Error(
              `Failed to fetch resolved PDF: ${response.status} ${response.statusText}`,
            );
          }
        } catch {
          console.log("[PDFViewer] Read-document API failed, trying direct URL");
        }

        if (!response) response = await fetch(cleanUrl);
        if (!response.ok) {
          throw new Error(`Failed to fetch PDF: ${response.status} ${response.statusText}`);
        }

        const contentType = response.headers.get("content-type") || "";
        const looksLikePdf =
          contentType.includes("pdf") ||
          cleanUrl.toLowerCase().includes(".pdf");

        const arrayBuffer = await response.arrayBuffer();

        if (cancelled) return;

        setPdfDocument({
          file: new File([arrayBuffer], "document.pdf", {
            type: "application/pdf",
          }),
          arrayBuffer,
          signingBuffer: arrayBuffer.slice(0),
          numPages: 0,
        });
        if (!looksLikePdf) {
          toast.warn("File may not be a PDF. Trying to open it anyway.");
        }
      } catch (error) {
        console.error("Error loading PDF from URL:", error);
        toast.error("Failed to load PDF from URL");
      } finally {
        if (!cancelled) {
          setUrlLoading(false);
        }
      }
    }

    loadFromUrl();

    return () => {
      cancelled = true;
    };
  }, [pdfUrl, setPdfDocument]);

  const handleDocumentLoadSuccess = useCallback(
    ({ numPages: pages }) => {
      setNumPages(pages);
      setCurrentPage(1);
    },
    [setCurrentPage]
  );

  const handleDocumentLoadError = useCallback((error) => {
    console.error("Error loading PDF:", error);
    toast.error("Failed to load PDF document");
  }, []);

  const handlePageChange = useCallback(
    (page) => {
      if (page >= 1 && page <= numPages) {
        setCurrentPage(page);
      }
    },
    [numPages, setCurrentPage]
  );

  const handleZoomIn = useCallback(() => {
    setScale(Math.min(scale + 0.2, 3));
  }, [scale, setScale]);

  const handleZoomOut = useCallback(() => {
    setScale(Math.max(scale - 0.2, 0.5));
  }, [scale, setScale]);

  const handlePageLoad = useCallback(
    (width, height) => {
      pageHeightsRef.current.set(currentPage, height);
      onPageHeightsChange?.(pageHeightsRef.current);
    },
    [currentPage, onPageHeightsChange]
  );

  if (urlLoading) {
    return (
      <div className={styles.loadingState}>
        <SpinnerLoader />
        <span>Loading PDF...</span>
      </div>
    );
  }

  if (!pdfDocument) {
    return (
      <div className={styles.emptyState}>
        {pdfUrl ? "Loading PDF..." : "Upload a PDF to get started"}
      </div>
    );
  }

  return (
    <div className={styles.viewer}>
      <div className={styles.viewerToolbar}>
        <div className={`${styles.toolbarGroup} ${styles.toolbarLeft}`}>
          <span className={`font16-b ${styles.zoomLabel}`}>{Math.round(scale * 100)}%</span>
          <button
            type="button"
            className={styles.controlButton}
            onClick={handleZoomOut}
            disabled={scale <= 0.5}
            title="Zoom out"
          >
            -
          </button>
          <button
            type="button"
            className={styles.controlButton}
            onClick={handleZoomIn}
            disabled={scale >= 3}
            title="Zoom in"
          >
            +
          </button>
        </div>

        <div className={`${styles.toolbarGroup} ${styles.toolbarRight}`}>
          <span className={`font16-b ${styles.pageText}`}>
            Page {currentPage} of {numPages}
          </span>
          <button
            type="button"
            className={styles.controlButton}
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            title="Previous page"
          >
            {"<"}
          </button>
          <button
            type="button"
            className={styles.controlButton}
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage >= numPages}
            title="Next page"
          >
            {">"}
          </button>
        </div>
      </div>

      <div className={styles.pdfArea}>
        <Document
          file={pdfDocument.file || pdfDocument.arrayBuffer}
          onLoadSuccess={handleDocumentLoadSuccess}
          onLoadError={handleDocumentLoadError}
          loading={
            <div className={styles.loadingState}>
              <SpinnerLoader />
            </div>
          }
        >
          <div className={styles.pdfShell}>
            <PDFPage pageNumber={currentPage} onPageLoad={handlePageLoad} />
          </div>
        </Document>
      </div>
    </div>
  );
}
