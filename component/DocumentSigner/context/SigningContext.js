import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { getUserCompanyDocumentsByCompanyId } from "@/services/clientService";
import { downloadFile } from "@/services/dashboardService";

const SigningContext = createContext(null);

export function useSigningContext() {
  const context = useContext(SigningContext);
  if (!context) {
    throw new Error("useSigningContext must be used within a SigningProvider");
  }
  return context;
}

export function SigningProvider({ children, companyId = null }) {
  const [pdfDocument, setPdfDocument] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1.2);
  const [signatures, setSignatures] = useState([]);
  const [placedSignatures, setPlacedSignatures] = useState([]);
  const [selectedSignature, setSelectedSignature] = useState(null);

  useEffect(() => {
    if (!companyId) return;

    let cancelled = false;
    async function loadSignatures() {
      try {
        const res = await getUserCompanyDocumentsByCompanyId({ companyId });
        const docs = Array.isArray(res) ? res : res?.data || res?.documents || [];
        const base = docs
          .filter((doc) => doc?.enabled !== false)
          .filter((doc) => doc?.file_url && doc?.id != null)
          .filter((doc) =>
            String(doc.file_url).match(/\.(png|jpe?g|webp)(\?.*)?$/i)
          )
          .map((doc) => ({
            id: doc.id,
            fileUrl: doc.file_url,
            imageUrl: doc.file_url,
            dataUrl: null,
            type: "server",
            createdAt: null,
          }));

        const presignedResults = await Promise.allSettled(
          base.map(async (signature) => {
            const presigned = await downloadFile(signature.fileUrl);
            return {
              ...signature,
              imageUrl: presigned?.imageUrl || signature.fileUrl,
            };
          })
        );

        const next = presignedResults.map((result, index) => {
          if (result.status === "fulfilled") return result.value;
          return base[index];
        });

        if (cancelled) return;

        setSignatures((prev) => {
          const byId = new Map(prev.map((s) => [String(s.id), s]));
          for (const signature of next) {
            const key = String(signature.id);
            const existing = byId.get(key);
            byId.set(
              key,
              existing
                ? { ...signature, ...existing, imageUrl: signature.imageUrl }
                : signature
            );
          }
          return Array.from(byId.values());
        });
      } catch (error) {
        console.error("[SigningContext] Failed to load signatures", error);
      }
    }

    loadSignatures();
    return () => {
      cancelled = true;
    };
  }, [companyId]);

  const addSignature = useCallback((signature) => {
    setSignatures((prev) => [...prev, signature]);
  }, []);

  const updateSignature = useCallback((id, updates) => {
    setSignatures((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
  }, []);

  const removeSignature = useCallback((id) => {
    setSignatures((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const addPlacedSignature = useCallback((signature) => {
    setPlacedSignatures((prev) => [...prev, signature]);
  }, []);

  const updatePlacedSignature = useCallback((id, updates) => {
    setPlacedSignatures((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
  }, []);

  const removePlacedSignature = useCallback((id) => {
    setPlacedSignatures((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const value = {
    companyId,
    pdfDocument,
    setPdfDocument,
    currentPage,
    setCurrentPage,
    scale,
    setScale,
    signatures,
    addSignature,
    updateSignature,
    removeSignature,
    placedSignatures,
    addPlacedSignature,
    updatePlacedSignature,
    removePlacedSignature,
    selectedSignature,
    setSelectedSignature,
  };

  return (
    <SigningContext.Provider value={value}>{children}</SigningContext.Provider>
  );
}
