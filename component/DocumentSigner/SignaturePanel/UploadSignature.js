import React, { useState } from "react";
import { toast } from "react-toastify";

import ButtonItem from "@/component/v3/Button";
import ImageUpload from "@/component/v4/FormElements/ImageUpload";
import {
  createUserCompanyDocument,
  uploadUserSignatureImage,
} from "@/services/clientService";
import { downloadFile } from "@/services/dashboardService";

import { useSigningContext } from "../context/SigningContext";
import {
  readFileAsDataUrl,
  removeWhiteBackground,
  resizeImage,
} from "../lib/signatureUtils";
import { generateId } from "../lib/pdfUtils";

import toolStyles from "./SignatureTools.module.css";

export function UploadSignature({ onComplete }) {
  const [fileName, setFileName] = useState("");
  const [preview, setPreview] = useState(null);
  const [processedFile, setProcessedFile] = useState(null);
  const [removeBackground, setRemoveBackground] = useState(true);
  const [saveForFutureUse, setSaveForFutureUse] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const { companyId, addSignature, setSelectedSignature } = useSigningContext();

  const handleFileUpload = async (files) => {
    const file = files?.[0];
    if (!file) return;

    const isImage = file.type?.startsWith("image/");
    if (!isImage) {
      toast.error("Please upload an image file (PNG, JPG, etc.)");
      return;
    }

    try {
      setLoading(true);
      setFileName(file.name);
      let dataUrl = await readFileAsDataUrl(file);
      dataUrl = await resizeImage(dataUrl, 400, 200);

      if (removeBackground) {
        dataUrl = await removeWhiteBackground(dataUrl);
      }

      setPreview(dataUrl);
      const blob = await fetch(dataUrl).then((res) => res.blob());
      const ext = blob.type === "image/png" ? "png" : "jpg";
      setProcessedFile(
        new File([blob], `signature.${ext}`, { type: blob.type }),
      );
    } catch (error) {
      console.error(error);
      toast.error("Failed to process image");
      setPreview(null);
      setFileName("");
      setProcessedFile(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    setFileName("");
    setPreview(null);
    setProcessedFile(null);
  };

  const handleSave = async () => {
    if (!preview) {
      toast.warn("Please upload a signature image");
      return;
    }

    if (saveForFutureUse && !companyId) {
      toast.error("Missing companyId. Please refresh and try again.");
      return;
    }

    if (saveForFutureUse && !processedFile) {
      toast.error("Unable to upload signature. Please upload again.");
      return;
    }

    try {
      setSaving(true);
      let documentId;
      let imageUrl;
      let displayImageUrl;

      if (saveForFutureUse) {
        const uploadRes = await uploadUserSignatureImage({
          file: processedFile,
          companyId,
        });

        imageUrl = uploadRes?.imageUrl;
        if (!imageUrl) {
          toast.error("Signature upload failed. Please try again.");
          return;
        }

        const documentRes = await createUserCompanyDocument({
          companyId,
          file_url: imageUrl,
          remarks: null,
        });
        documentId = documentRes?.id;

        const presignedRes = await downloadFile(imageUrl);
        displayImageUrl = presignedRes?.imageUrl || imageUrl;
      }

      const signature = {
        id: documentId ?? generateId(),
        dataUrl: preview,
        fileUrl: imageUrl,
        imageUrl: displayImageUrl,
        type: "upload",
        createdAt: new Date(),
      };

      addSignature(signature);
      setSelectedSignature(signature);
      toast.success(
        saveForFutureUse ? "Signature saved" : "Signature ready to use",
      );
      handleRemove();
      onComplete?.();
    } catch (error) {
      console.error(error);
      toast.error("Failed to save signature. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={toolStyles.container}>
      <div className={toolStyles.field}>
        <label className={toolStyles.checkboxRow}>
          <input
            type="checkbox"
            checked={removeBackground}
            onChange={(event) => setRemoveBackground(event.target.checked)}
          />
          Remove background
        </label>
      </div>

      <ImageUpload
        fileName={fileName}
        fileKey="signature_image"
        onUpload={(files) => handleFileUpload(files)}
        onRemove={() => handleRemove()}
        label={"Signature"}
        title={"Please upload your signature"}
        validExtensions={[".png", ".jpg", ".jpeg", ".webp"]}
        hideRemoveAction
      />

      <div style={{ marginTop: 12 }}>
        {preview && (
          <div className={toolStyles.previewBox}>
            <img
              src={preview}
              alt="Signature preview"
              className={toolStyles.previewImage}
            />
          </div>
        )}
        <div className={toolStyles.savePreference}>
          <label className={toolStyles.savePreferenceRow}>
            <input
              type="checkbox"
              checked={saveForFutureUse}
              onChange={(event) => setSaveForFutureUse(event.target.checked)}
            />
            <span>Save this signature for future use</span>
          </label>
          <p className={toolStyles.savePreferenceDescription}>
            If left unchecked, we won&apos;t store your signature after this session.
          </p>
        </div>
        <div className={toolStyles.actionsRowSplit}>
          <ButtonItem
            title="Reset"
            variante="white"
            onClick={handleRemove}
            disabled={!preview || loading || saving}
            btnStyle={{ height: 54 }}
          />
          <ButtonItem
            title="Use This Signature"
            variante="orange"
            onClick={handleSave}
            loading={saving}
            disabled={!preview || loading || saving}
            btnStyle={{ height: 54 }}
          />
        </div>
      </div>
    </div>
  );
}
