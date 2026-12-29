import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

import ButtonItem from "@/component/v3/Button";
import CloseIcon from "@/component/v3/Icons/CloseIcon";
import TickIcon from "@/component/v3/Icons/TickIcon";

import { useSigningContext } from "../context/SigningContext";
import { generateId } from "../lib/pdfUtils";

import toolStyles from "./SignatureTools.module.css";

const COLORS = [
  { label: "Black", value: "#000000" },
  { label: "Blue", value: "#0066CC" },
  { label: "Red", value: "#CC0000" },
];

export function DrawSignature({ onComplete }) {
  const canvasRef = useRef(null);
  const fabricRef = useRef(null);
  const fabricModuleRef = useRef(null);
  const [color, setColor] = useState(COLORS[0].value);
  const [hasDrawing, setHasDrawing] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const { addSignature, setSelectedSignature } = useSigningContext();

  useEffect(() => {
    let mounted = true;

    async function initFabric() {
      if (!canvasRef.current) return;
      if (fabricRef.current) return;

      try {
        const fabricModule = await import("fabric");
        if (!mounted) return;

        const fabric =
          fabricModule.fabric ||
          fabricModule.default ||
          fabricModule;
        if (!fabric?.Canvas) {
          throw new Error("Fabric.js failed to load");
        }

        fabricModuleRef.current = fabric;

        const canvas = new fabric.Canvas(canvasRef.current, {
          backgroundColor: "#ffffff",
          width: 400,
          height: 150,
        });

        canvas.isDrawingMode = true;
        if (!canvas.freeDrawingBrush) {
          const BrushCtor = fabric.PencilBrush || fabric.BaseBrush;
          if (BrushCtor) {
            canvas.freeDrawingBrush = new BrushCtor(canvas);
          }
        }

        if (canvas.freeDrawingBrush) {
          canvas.freeDrawingBrush.color = color;
          canvas.freeDrawingBrush.width = 3;
        }

        canvas.on("path:created", () => {
          setHasDrawing(true);
        });

        fabricRef.current = canvas;
        setIsReady(true);
      } catch (error) {
        console.error(error);
        toast.error("Failed to initialize signature pad");
      }
    }

    initFabric();

    return () => {
      mounted = false;
      if (fabricRef.current) {
        fabricRef.current.dispose();
        fabricRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (fabricRef.current && fabricRef.current.freeDrawingBrush) {
      fabricRef.current.freeDrawingBrush.color = color;
    }
  }, [color]);

  const handleClear = () => {
    if (fabricRef.current) {
      fabricRef.current.clear();
      fabricRef.current.backgroundColor = "#ffffff";
      fabricRef.current.renderAll();
      setHasDrawing(false);
    }
  };

  const handleSave = () => {
    if (!fabricRef.current || !hasDrawing || !fabricModuleRef.current) {
      toast.warn("Please draw a signature first");
      return;
    }

    const fabric = fabricModuleRef.current;
    const objects = fabricRef.current.getObjects();
    if (objects.length === 0) return;

    const tempCanvas = document.createElement("canvas");
    const group = new fabric.Group(
      objects.map((obj) => fabric.util.object.clone(obj))
    );
    const bounds = group.getBoundingRect();

    const padding = 10;
    tempCanvas.width = bounds.width + padding * 2;
    tempCanvas.height = bounds.height + padding * 2;

    const tempFabric = new fabric.StaticCanvas(tempCanvas);
    objects.forEach((obj) => {
      const cloned = fabric.util.object.clone(obj);
      cloned.set({
        left: (obj.left || 0) - bounds.left + padding,
        top: (obj.top || 0) - bounds.top + padding,
      });
      tempFabric.add(cloned);
    });
    tempFabric.renderAll();

    const dataUrl = tempCanvas.toDataURL("image/png");

    const signature = {
      id: generateId(),
      dataUrl,
      type: "draw",
      createdAt: new Date(),
    };

    addSignature(signature);
    setSelectedSignature(signature);
    toast.success("Signature saved");
    handleClear();
    onComplete?.();
  };

  return (
    <div>
      <div className={toolStyles.field}>
        <div className={toolStyles.label}>Ink Color</div>
        <div className={toolStyles.colorOptions}>
          {COLORS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`${toolStyles.colorOption} ${
                color === option.value ? toolStyles.colorOptionActive : ""
              }`}
              onClick={() => setColor(option.value)}
            >
              <span
                className={toolStyles.colorSwatch}
                style={{ backgroundColor: option.value }}
              />
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className={toolStyles.canvasWrap}>
        <canvas ref={canvasRef} />
      </div>

      <div className={toolStyles.actionsRow}>
        <ButtonItem
          title="Clear"
          size="extraSmall"
          variante="white"
          leftIcon={<CloseIcon />}
          onClick={handleClear}
          disabled={!isReady}
        />
        <ButtonItem
          title="Save Signature"
          size="extraSmall"
          variante="orange"
          leftIcon={<TickIcon />}
          onClick={handleSave}
          disabled={!hasDrawing || !isReady}
        />
      </div>
    </div>
  );
}
