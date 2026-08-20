import React, { useState, useRef, useEffect } from "react";
import "../styles/ColorPicker.css";

interface ColorPickerProps {
  color: string;
  onColorChange: (color: string) => void;
}

const DEFAULT_SWATCHES = [
  "#000000", // Black
  "#FFFFFF", // White
  "#FF0000", // Red
  "#00FF00", // Green
  "#0000FF", // Blue
  "#FFFF00", // Yellow
  "#FF00FF", // Magenta
  "#00FFFF", // Cyan
  "#FF8000", // Orange
  "#8000FF", // Purple
  "#00FF80", // Spring Green
  "#FF0080", // Rose
  "#808080", // Gray
  "#C0C0C0", // Silver
  "#800000", // Maroon
  "#008000", // Dark Green
  "#000080", // Navy
  "#808000", // Olive
];

export const ColorPicker: React.FC<ColorPickerProps> = ({
  color,
  onColorChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [customColor, setCustomColor] = useState(color);
  const pickerRef = useRef<HTMLDivElement>(null);

  // Close picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleSwatchClick = (swatchColor: string) => {
    onColorChange(swatchColor);
    setCustomColor(swatchColor);
    setIsOpen(false);
  };

  const handleCustomColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newColor = e.target.value;
    setCustomColor(newColor);
    onColorChange(newColor);
  };

  return (
    <div className="color-picker-container" ref={pickerRef}>
      <button
        className="color-picker-button"
        style={{ backgroundColor: color }}
        onClick={() => setIsOpen(!isOpen)}
        title="Choose color"
      >
        <div className="color-preview" style={{ backgroundColor: color }} />
      </button>

      {isOpen && (
        <div className="color-picker-dropdown">
          <div className="color-swatches">
            {DEFAULT_SWATCHES.map((swatch) => (
              <button
                key={swatch}
                className={`color-swatch ${
                  color === swatch ? "selected" : ""
                }`}
                style={{ backgroundColor: swatch }}
                onClick={() => handleSwatchClick(swatch)}
                title={swatch}
              />
            ))}
          </div>

          <div className="custom-color-section">
            <label htmlFor="custom-color">Custom:</label>
            <input
              id="custom-color"
              type="color"
              value={customColor}
              onChange={handleCustomColorChange}
            />
            <span className="color-hex">{customColor}</span>
          </div>
        </div>
      )}
    </div>
  );
};
