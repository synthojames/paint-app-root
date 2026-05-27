import React, { useState, useEffect, useRef } from "react";
import { DrawServiceClient, pageServiceClient } from "@paintapp/gen-client";
import { Page, Board, DrawOperation } from "@paintapp/gen-shared";

interface CanvasProps {
    board: Board;
    page: Page;
    onBack: () => void;
}

const Canvas = ({board, page, onBack}: CanvasProps) => {
    const [drawOperations, setDrawOperations] = useState<DrawOperation[]>([]);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [color, setColor] = useState("#000000");
    const [strokeSize, setStrokeSize] = useState(4);
    const [tool, setTool] = useState("pen");

    useEffect(() => {
        pageServiceClient.getPageOperations({pageID: page.pageID})
            .then(response => {
                setDrawOperations(response.drawOperations);
            });
    }, []);

    return (
        <div className="canvas">
            <button onClick={onBack}>Choose another canvas</button>
            <h1>{page.pageName}</h1>
            <div className="toolbar">Coming Soon</div>
            <canvas>Coming Soon</canvas>
        </div>
    )
}

export default Canvas;