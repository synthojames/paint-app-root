import React, { useRef, useEffect, useState } from "react";
import { drawServiceClient, DrawServiceClientEvent, pageServiceClient } from "@paintapp/gen-client";
import { Page, Board, DrawOperation, DrawEvent } from "@paintapp/gen-shared";
import { rootClient } from "@rootsdk/client-app";

interface DrawingCanvasProps {
    board: Board;
    page: Page;
    color: string;
    strokeSize: number;
    tool: "pen" | "eraser";
}

const DrawingCanvas: React.FC<DrawingCanvasProps> = ({ board, page, color, strokeSize, tool }) => {
    const [drawOperations, setDrawOperations] = useState<DrawOperation[]>([]);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const isDrawing = useRef<boolean>(false);
    const currentStrokeID = useRef<string>("");
    const lastPos = useRef<{ x: number; y: number } | null>(null);
    const userID = useRef<string>(rootClient.users.getCurrentUserId());

    const drawPoint = (x: number, y: number, drawColor: string, size: number) => {
        if (!canvasRef.current) return;
        const ctx = canvasRef.current.getContext("2d");
        if (!ctx) return;

        ctx.beginPath();
        ctx.strokeStyle = drawColor;
        ctx.lineWidth = size;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        if (lastPos.current) {
            ctx.moveTo(lastPos.current.x, lastPos.current.y);
        } else {
            ctx.moveTo(x, y);
        }

        ctx.lineTo(x, y);
        ctx.stroke();
        lastPos.current = { x, y };
    };

    const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
        lastPos.current = null;
        isDrawing.current = true;
        currentStrokeID.current = crypto.randomUUID();

        if (!canvasRef.current) return;

        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        drawServiceClient.draw({
            pageID: page.pageID,
            boardID: board.boardID,
            xAxis: Math.round(x),
            yAxis: Math.round(y),
            tool,
            color,
            strokeSize,
            timestamp: BigInt(Date.now()),
            strokeID: currentStrokeID.current,
            userID: userID.current
        });

        drawPoint(x, y, tool === "eraser" ? "#ffffff" : color, strokeSize);
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (isDrawing.current === true) {
            if (!canvasRef.current) return;

            const rect = canvasRef.current.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            drawServiceClient.draw({
                pageID: page.pageID,
                boardID: board.boardID,
                xAxis: Math.round(x),
                yAxis: Math.round(y),
                tool,
                color,
                strokeSize,
                timestamp: BigInt(Date.now()),
                strokeID: currentStrokeID.current,
                userID: userID.current
            });

            drawPoint(x, y, tool === "eraser" ? "#ffffff" : color, strokeSize);
        }
    };

    const handleMouseUp = () => {
        isDrawing.current = false;
        currentStrokeID.current = "";
        lastPos.current = null;
    };

    const handleMouseLeave = () => {
        isDrawing.current = false;
        currentStrokeID.current = "";
        lastPos.current = null;
    };

    const refetchAndRedraw = () => {
        pageServiceClient.getPageOperations({ pageID: page.pageID })
            .then(response => {
                if (canvasRef.current) {
                    const ctx = canvasRef.current.getContext("2d");
                    ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                }
                setDrawOperations(response.drawOperations);
            })
            .catch(() => {
                console.error("Failed to redraw canvas");
            });
    };

    // Initial fetch of page operations
    useEffect(() => {
        lastPos.current = null;
        pageServiceClient.getPageOperations({ pageID: page.pageID })
            .then(response => {
                setDrawOperations(response.drawOperations);
            })
            .catch(() => {
                console.error("Failed to get page operations");
            });
    }, [page.pageID]);

    // Redraw board when operations change
    useEffect(() => {
        let lastStrokeID = "";
        drawOperations.forEach(op => {
            if (op.strokeID !== lastStrokeID) {
                lastPos.current = null;
                lastStrokeID = op.strokeID;
            }
            const replayColor = op.tool === "eraser" ? "#ffffff" : op.color;
            drawPoint(op.xAxis, op.yAxis, replayColor, op.strokeSize);
        });
        lastPos.current = null;
    }, [drawOperations]);

    // WebSocket event handlers
    useEffect(() => {
        const onDraw = (event: DrawEvent) => {
            if (event.operation) {
                drawPoint(event.operation.xAxis, event.operation.yAxis, event.operation.color, event.operation.strokeSize);
            }
        };

        const onUndo = () => { refetchAndRedraw(); };
        const onClear = () => { refetchAndRedraw(); };

        drawServiceClient.on(DrawServiceClientEvent.Draw, onDraw);
        drawServiceClient.on(DrawServiceClientEvent.Undo, onUndo);
        drawServiceClient.on(DrawServiceClientEvent.Clear, onClear);

        return () => {
            drawServiceClient.off(DrawServiceClientEvent.Draw, onDraw);
            drawServiceClient.off(DrawServiceClientEvent.Undo, onUndo);
            drawServiceClient.off(DrawServiceClientEvent.Clear, onClear);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            width={800}
            height={600}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
        />
    );
};

export default DrawingCanvas;
