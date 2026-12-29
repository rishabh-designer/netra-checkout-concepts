import React, { useRef, useState } from "react";
import { toast } from "react-toastify";

import ButtonItem from "@/component/v3/Button";
import DocumentIcon from "@/component/v3/Icons/DocumentIcon";
import UploadIcon from "@/component/v3/Icons/UploadIcon";
import DownloadIcon from "@/component/v3/Icons/DownloadIcon";
import FileCloseIcon from "@/component/v3/Icons/FileCloseIcon";

import { useSigningContext } from "../context/SigningContext";
import {
  downloadBlob,
  embedSignaturesAndExport,
  loadPdfDocument,
} from "../lib/pdfUtils";

import styles from "./Toolbar.module.css";

export function Toolbar({ fromModal, title, pageHeights, onUpload, hideUpload = false, pdfUrl }) {
  const {
    pdfDocument,
    setPdfDocument,
    setCurrentPage,
    placedSignatures,
  } = useSigningContext();
  const fileInputRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handlePickFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.error("Please upload a PDF file");
      event.target.value = "";
      return;
    }

    try {
      setUploading(true);
      const arrayBuffer = await loadPdfDocument(file);
      setPdfDocument({
        file,
        arrayBuffer,
        signingBuffer: arrayBuffer.slice(0),
        numPages: 0,
      });
      setCurrentPage(1);
      toast.success("PDF uploaded successfully");
    } catch (error) {
      console.error("Error uploading PDF:", error);
      toast.error("Failed to upload PDF");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleDownload = async () => {
    if (!pdfDocument) {
      toast.warn("No PDF loaded");
      return;
    }

    if (placedSignatures.length === 0) {
      toast.warn("Please add at least one signature");
      return;
    }

    try {
      setDownloading(true);
      const blob = await embedSignaturesAndExport(
        pdfDocument.signingBuffer || pdfDocument.arrayBuffer,
        placedSignatures,
        pageHeights
      );

      if (onUpload) {
        await onUpload(blob);
        toast.success("PDF signed and uploaded successfully");
      } else {
        const originalName = pdfDocument.file.name.replace(/\.pdf$/i, "");
        downloadBlob(blob, `${originalName}_signed.pdf`);
        toast.success("PDF downloaded successfully");
      }
    } catch (error) {
      console.error("Error processing PDF:", error);
      toast.error("Failed to process PDF");
    } finally {
      setDownloading(false);
    }
  };

  const handleClear = () => {
    setPdfDocument(null);
    setCurrentPage(1);
  };

  return (
    <div className={styles.toolbar}>
      {!fromModal && <div className={styles.brand}>
        <DocumentIcon />
        <span>{title}</span>
      </div>}

      <div className={styles.actions}>
        {!hideUpload && (
          <>
            <input
              ref={fileInputRef}
              className={styles.hiddenInput}
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
            />
            <ButtonItem
              title={pdfDocument ? "Change PDF" : "Upload PDF"}
              size="medium"
              variante="white"
              leftIcon={<UploadIcon />}
              onClick={handlePickFile}
              loading={uploading}
            />
          </>
        )}

        {pdfDocument && !pdfUrl && (
          <button
            type="button"
            className={styles.iconButton}
            onClick={handleClear}
            title="Clear document"
          >
            <FileCloseIcon />
          </button>
        )}

        {pdfDocument && (
          <ButtonItem
            title={onUpload ? "Upload Signed PDF" : "Download Signed PDF"}
            size="extraSmall"
            variante="orange"
            leftIcon={<DownloadIcon />}
            onClick={handleDownload}
            loading={downloading}
            disabled={placedSignatures.length === 0}
          />
        )}
      </div>
    </div>
  );
}
