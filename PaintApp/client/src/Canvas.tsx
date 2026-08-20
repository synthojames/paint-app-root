import { useState } from "react";
import { Page, Board } from "@paintapp/gen-shared";
import { drawServiceClient } from "@paintapp/gen-client";
import { rootClient } from "@rootsdk/client-app";
import Toolbar from "./components/Toolbar";
import DrawingCanvas from "./components/DrawingCanvas";

interface CanvasProps {
    board: Board;
    page: Page;
    onBack: () => void;
}

const Canvas = ({ board, page, onBack }: CanvasProps) => {
    const [color, setColor] = useState("#000000");
    const [strokeSize, setStrokeSize] = useState(4);
    const [tool, setTool] = useState<"pen" | "eraser">("pen");

    const handleUndo = () => {
        drawServiceClient.undo({ userID: rootClient.users.getCurrentUserId(), pageID: page.pageID })
            .catch(() => {
                console.error("Failed to undo");
            });
    };

    const handleClear = () => {
        drawServiceClient.clear({ pageID: page.pageID })
            .catch(() => {
                console.error("Failed to clear");
            });
    };

    return (
        <div className="canvas">
            <div className="canvas-header">
                <button onClick={onBack}>← BACK</button>
                <span className="canvas-title">{page.pageName}</span>
            </div>
            <Toolbar
                color={color}
                strokeSize={strokeSize}
                tool={tool}
                onColorChange={setColor}
                onStrokeSizeChange={setStrokeSize}
                onToolChange={setTool}
                onUndo={handleUndo}
                onClear={handleClear}
            />
            <DrawingCanvas
                board={board}
                page={page}
                color={color}
                strokeSize={strokeSize}
                tool={tool}
            />
        </div>
    )
}



export default Canvas;