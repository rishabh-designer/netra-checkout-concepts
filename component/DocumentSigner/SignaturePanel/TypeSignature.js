import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

import ButtonItem from "@/component/v3/Button";
import TickIcon from "@/component/v3/Icons/TickIcon";

import { useSigningContext } from "../context/SigningContext";
import { createTextSignature } from "../lib/signatureUtils";
import { generateId } from "../lib/pdfUtils";

import toolStyles from "./SignatureTools.module.css";

const FONTS = [
  { label: "Signature 1", value: "Brush Script MT, cursive" },
  { label: "Signature 2", value: "Lucida Handwriting, cursive" },
  { label: "Signature 3", value: "Comic Sans MS, cursive" },
  { label: "Signature 4", value: "Georgia, serif" },
];

const COLORS = [
  { label: "Black", value: "#000000" },
  { label: "Blue", value: "#0066CC" },
];

export function TypeSignature({ onComplete }) {
  const [name, setName] = useState("");
  const [font, setFont] = useState(FONTS[0].value);
  const [color, setColor] = useState(COLORS[0].value);
  const [preview, setPreview] = useState(null);
  const { addSignature, setSelectedSignature } = useSigningContext();

  useEffect(() => {
    if (name.trim()) {
      const dataUrl = createTextSignature(name, font, color, 48);
      setPreview(dataUrl);
    } else {
      setPreview(null);
    }
  }, [name, font, color]);

  const handleSave = () => {
    if (!name.trim()) {
      toast.warn("Please enter your name");
      return;
    }

    const dataUrl = createTextSignature(name, font, color, 48);
    const signature = {
      id: generateId(),
      dataUrl,
      type: "type",
      createdAt: new Date(),
    };

    addSignature(signature);
    setSelectedSignature(signature);
    toast.success("Signature saved");
    setName("");
    onComplete?.();
  };

  return (
    <div>
      <div className={toolStyles.field}>
        <input
          className={toolStyles.textInput}
          placeholder="Type your name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>

      <div className={toolStyles.field}>
        <div className={toolStyles.label}>Select Font Style</div>
        <div className={toolStyles.fontList}>
          {FONTS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`${toolStyles.fontOption} ${
                font === option.value ? toolStyles.fontOptionActive : ""
              }`}
              onClick={() => setFont(option.value)}
            >
              <span style={{ fontFamily: option.value, fontSize: 20 }}>
                {name || "Your Name"}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className={toolStyles.field}>
        <div className={toolStyles.label}>Select Color</div>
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

      {preview && (
        <div className={toolStyles.previewBox}>
          <img
            src={preview}
            alt="Signature preview"
            style={{ maxWidth: "100%", maxHeight: 80 }}
          />
        </div>
      )}

      <div className={toolStyles.actionsRow}>
        <ButtonItem
          title="Save Signature"
          size="extraSmall"
          variante="orange"
          leftIcon={<TickIcon />}
          onClick={handleSave}
          disabled={!name.trim()}
        />
      </div>
    </div>
  );
}
