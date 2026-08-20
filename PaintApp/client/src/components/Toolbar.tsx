import React from "react";

interface ToolbarProps {
    onUndo: () => void;
    onClear: () => void;
    color: string;
    strokeSize: number;
    tool: "pen" | "eraser";
    onColorChange: (newColor: string) => void;
    onStrokeSizeChange: (newStrokeSize: number) => void;
    onToolChange: (newTool: "pen" | "eraser") => void;
}

const Toolbar: React.FC<ToolbarProps> = ({
    onUndo,
    onClear,
    color,
    strokeSize,
    tool,
    onColorChange,
    onStrokeSizeChange,
    onToolChange
}) => {
    return (
        <div className="toolbar">
            <input
                type="color"
                value={color}
                onChange={(e) => onColorChange(e.target.value)}
            />
            <input
                type="range"
                min={1}
                max={20}
                value={strokeSize}
                onChange={(e) => onStrokeSizeChange(Number(e.target.value))}
            />
            <button
                onClick={() => onToolChange("pen")}
                className={tool === "pen" ? "active" : ""}
            >
                Pen
            </button>
            <button
                onClick={() => onToolChange("eraser")}
                className={tool === "eraser" ? "active" : ""}
            >
                Eraser
            </button>
            <button onClick={onUndo}>Undo</button>
            <button onClick={onClear}>Clear</button>
        </div>
    );
};

export default Toolbar;