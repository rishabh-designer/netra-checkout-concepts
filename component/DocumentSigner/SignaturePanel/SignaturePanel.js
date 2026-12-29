import React, { useState } from "react";
import { toast } from "react-toastify";

import CloseIcon from "@/component/v3/Icons/CloseIcon";
import { updateUserCompanyDocument } from "@/services/clientService";
import { downloadFile, readDocumentFile } from "@/services/dashboardService";

import { UploadSignature } from "./UploadSignature";
import { useSigningContext } from "../context/SigningContext";
import { readFileAsDataUrl } from "../lib/signatureUtils";

import styles from "./SignaturePanel.module.css";

export function SignaturePanel() {
  const [activeTab, setActiveTab] = useState("create");
  const [loadingSignatureId, setLoadingSignatureId] = useState(null);
  const [deletingSignatureId, setDeletingSignatureId] = useState(null);
  const {
    signatures,
    removeSignature,
    selectedSignature,
    setSelectedSignature,
    updateSignature,
  } = useSigningContext();

  const normalizeRemoteUrl = (value) =>
    String(value || "")
      .replace(/^["']|["']$/g, "")
      .trim();

  const fetchSignatureDataUrl = async (url) => {
    const normalizedUrl = normalizeRemoteUrl(url);
    if (!normalizedUrl) return null;

    let response = null;

    try {
      const readableDocument = await readDocumentFile(normalizedUrl);
      const resolvedUrl = normalizeRemoteUrl(
        readableDocument?.url || normalizedUrl
      );
      response = await fetch(resolvedUrl);
    } catch (error) {
      console.log("Signature read-document API failed, trying direct URL", error);
    }

    if (!response) {
      response = await fetch(normalizedUrl);
    }
    if (!response.ok) {
      throw new Error(`Failed to fetch signature: ${response.status}`);
    }

    const blob = await response.blob();
    const file = new File([blob], "signature", {
      type: blob.type || "image/jpeg",
    });
    return readFileAsDataUrl(file);
  };

  const ensureSignatureDataUrl = async (signature) => {
    if (signature?.dataUrl) return signature.dataUrl;
    const initialUrl = normalizeRemoteUrl(signature?.imageUrl);
    const fallbackFileUrl = normalizeRemoteUrl(signature?.fileUrl);

    try {
      if (initialUrl) {
        const initialDataUrl = await fetchSignatureDataUrl(initialUrl);
        if (initialDataUrl) {
          updateSignature(signature.id, { dataUrl: initialDataUrl });
          return initialDataUrl;
        }
      }

      if (!fallbackFileUrl) return null;

      const refreshed = await downloadFile(fallbackFileUrl);
      const refreshedUrl = normalizeRemoteUrl(
        refreshed?.imageUrl || fallbackFileUrl
      );
      if (!refreshedUrl) return null;

      if (refreshedUrl !== initialUrl) {
        updateSignature(signature.id, { imageUrl: refreshedUrl });
      }

      const dataUrl = await fetchSignatureDataUrl(refreshedUrl);
      updateSignature(signature.id, { dataUrl });
      return dataUrl;
    } catch (error) {
      console.log("Error fetching signature image:", error);
      return null;
    }
  };

  const handleSelectSignature = async (signature) => {
    try {
      setLoadingSignatureId(signature.id);
      const dataUrl = await ensureSignatureDataUrl(signature);
      if (!dataUrl) {
        toast.error("Unable to load signature preview. Please try again.");
        return;
      }
      setSelectedSignature({ ...signature, dataUrl });
    } catch (error) {
      console.error(error);
      toast.error("Unable to load signature. Please try again.");
    } finally {
      setLoadingSignatureId(null);
    }
  };

  const handleDeleteSignature = async (event, signature, isSelected) => {
    event.stopPropagation();
    const id = signature?.id;
    if (!id) return;

    try {
      setDeletingSignatureId(id);
      await updateUserCompanyDocument({ id, body: { enabled: false } });
      removeSignature(id);
      if (isSelected) {
        setSelectedSignature(null);
      }
    } catch (error) {
      console.error("Failed to disable signature", error);
      toast.error("Unable to remove signature. Please try again.");
    } finally {
      setDeletingSignatureId(null);
    }
  };

  return (
    <div className={styles.panel}>
      <div className={styles.card}>
        <div className={styles.tabRow}>
          <button
            type="button"
            className={`${styles.tabButton} ${
              activeTab === "create" ? styles.activeTab : ""
            } font18-b`}
            onClick={() => setActiveTab("create")}
          >
            Create Signature
          </button>
          <button
            type="button"
            className={`${styles.tabButton} ${
              activeTab === "saved" ? styles.activeTab : ""
            } font18-b`}
            onClick={() => setActiveTab("saved")}
          >
            Use Signature
          </button>
        </div>

        <div className={styles.tabContentRow}>
          {activeTab === "create" ? (
            <UploadSignature onComplete={() => setActiveTab("saved")} />
          ) : (
            <>
              <div className={styles.cardHeader}>Signatures List</div>
              {signatures.length === 0 ? (
                <div className={styles.emptyState}>No signatures yet</div>
              ) : (
                <div className={styles.savedList}>
                  {signatures.map((signature) => {
                    const isSelected = selectedSignature?.id === signature.id;
                    const isLoading = loadingSignatureId === signature.id;
                    const isDeleting = deletingSignatureId === signature.id;
                    const canDeleteWithApi = Boolean(
                      signature?.type === "server" ||
                        signature?.fileUrl
                    );
                    return (
                      <div
                        key={signature.id}
                        className={`${styles.signatureItem} ${
                          isSelected ? styles.signatureItemSelected : ""
                        }`}
                        onClick={() => handleSelectSignature(signature)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            handleSelectSignature(signature);
                          }
                        }}
                      >
                        <div className={styles.signaturePreview}>
                          <img
                            src={signature.dataUrl || signature.imageUrl}
                            alt={isLoading ? "Loading signature..." : "Signature"}
                            style={{ maxWidth: "100%", maxHeight: "100%" }}
                          />
                        </div>
                        <div className={styles.signatureActions}>
                          {isLoading && <span className="font12-m">Loading...</span>}
                          {canDeleteWithApi && (
                            <button
                              type="button"
                              className={styles.actionButton}
                              title="Delete"
                              onClick={(event) =>
                                handleDeleteSignature(event, signature, isSelected)
                              }
                              disabled={isLoading || isDeleting}
                            >
                              <CloseIcon />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {selectedSignature && (
        <div className={styles.hint}>
          Click on the PDF to place your signature
        </div>
      )}
    </div>
  );
}
