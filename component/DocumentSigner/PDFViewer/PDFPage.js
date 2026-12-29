import React, { useCallback, useEffect, useRef, useState } from "react";
import { Page } from "react-pdf";

import { useSigningContext } from "../context/SigningContext";
import { generateId } from "../lib/pdfUtils";

export function PDFPage({ pageNumber, onPageLoad }) {
  const containerRef = useRef(null);
  const {
    scale,
    selectedSignature,
    placedSignatures,
    addPlacedSignature,
    updatePlacedSignature,
    removePlacedSignature,
    setSelectedSignature,
    currentPage,
  } = useSigningContext();

  const [pageSize, setPageSize] = useState({ width: 0, height: 0 });
  const [dragging, setDragging] = useState(null);
  const [resizing, setResizing] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const pageSignatures = placedSignatures.filter(
    (signature) => signature.pageNumber === pageNumber
  );

  const handlePageLoadSuccess = useCallback(
    (page) => {
      setPageSize({ width: page.width, height: page.height });
      onPageLoad?.(page.width, page.height);
    },
    [onPageLoad]
  );

  const handleCanvasClick = useCallback(
    (event) => {
      if (!selectedSignature || dragging || resizing) return;

      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const newSignature = {
        id: generateId(),
        signatureDataUrl: selectedSignature.dataUrl,
        pageNumber,
        position: { x: x - 75, y: y - 25 },
        size: { width: 150, height: 50 },
      };

      addPlacedSignature(newSignature);
      setSelectedSignature(null);
    },
    [
      selectedSignature,
      pageNumber,
      addPlacedSignature,
      setSelectedSignature,
      dragging,
      resizing,
    ]
  );

  const handleMouseDown = useCallback(
    (event, signatureId, isResize = false) => {
      event.stopPropagation();
      const signature = pageSignatures.find((s) => s.id === signatureId);
      if (!signature) return;

      if (isResize) {
        setResizing(signatureId);
      } else {
        const rect = event.target.getBoundingClientRect();
        setDragOffset({
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        });
        setDragging(signatureId);
      }
    },
    [pageSignatures]
  );

  const handleMouseMove = useCallback(
    (event) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();

      if (dragging) {
        const signature = pageSignatures.find((s) => s.id === dragging);
        if (!signature) return;

        const x = Math.max(
          0,
          Math.min(
            event.clientX - rect.left - dragOffset.x,
            pageSize.width - signature.size.width
          )
        );
        const y = Math.max(
          0,
          Math.min(
            event.clientY - rect.top - dragOffset.y,
            pageSize.height - signature.size.height
          )
        );

        updatePlacedSignature(dragging, { position: { x, y } });
      } else if (resizing) {
        const signature = pageSignatures.find((s) => s.id === resizing);
        if (!signature) return;

        const newWidth = Math.max(
          50,
          event.clientX - rect.left - signature.position.x
        );
        const newHeight = Math.max(
          20,
          event.clientY - rect.top - signature.position.y
        );

        updatePlacedSignature(resizing, {
          size: { width: newWidth, height: newHeight },
        });
      }
    },
    [
      dragging,
      resizing,
      pageSignatures,
      dragOffset,
      pageSize,
      updatePlacedSignature,
    ]
  );

  const handleMouseUp = useCallback(() => {
    setDragging(null);
    setResizing(null);
  }, []);

  useEffect(() => {
    if (dragging || resizing) {
      const handleGlobalMouseUp = () => {
        setDragging(null);
        setResizing(null);
      };
      window.addEventListener("mouseup", handleGlobalMouseUp);
      return () => window.removeEventListener("mouseup", handleGlobalMouseUp);
    }
  }, [dragging, resizing]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        display: "inline-block",
        cursor: selectedSignature ? "crosshair" : "default",
      }}
      onClick={handleCanvasClick}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      <Page
        pageNumber={pageNumber}
        scale={scale}
        onLoadSuccess={handlePageLoadSuccess}
        renderTextLayer={false}
        renderAnnotationLayer={false}
      />

      {pageSignatures.map((signature) => (
        <div
          key={signature.id}
          style={{
            position: "absolute",
            left: signature.position.x,
            top: signature.position.y,
            width: signature.size.width,
            height: signature.size.height,
            border: "2px dashed var(--vt-c-blue)",
            borderRadius: 4,
            cursor: dragging === signature.id ? "grabbing" : "grab",
            background: "rgba(255,255,255,0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          onMouseDown={(event) => handleMouseDown(event, signature.id)}
        >
          <img
            src={signature.signatureDataUrl}
            alt="Signature"
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              pointerEvents: "none",
              userSelect: "none",
            }}
            draggable={false}
          />

          <button
            onClick={(event) => {
              event.stopPropagation();
              removePlacedSignature(signature.id);
            }}
            style={{
              position: "absolute",
              top: -10,
              right: -10,
              width: 20,
              height: 20,
              borderRadius: "50%",
              border: "none",
              background: "#ff4d4f",
              color: "white",
              cursor: "pointer",
              fontSize: 12,
              lineHeight: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            x
          </button>

          <div
            onMouseDown={(event) => handleMouseDown(event, signature.id, true)}
            style={{
              position: "absolute",
              bottom: -5,
              right: -5,
              width: 10,
              height: 10,
              background: "var(--vt-c-blue)",
              cursor: "nwse-resize",
              borderRadius: 2,
            }}
          />
        </div>
      ))}
    </div>
  );
}
