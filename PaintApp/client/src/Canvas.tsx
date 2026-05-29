import React, { useState, useEffect, useRef } from "react";
import { drawServiceClient, DrawServiceClientEvent, pageServiceClient } from "@paintapp/gen-client";
import { Page, Board, DrawOperation, DrawEvent} from "@paintapp/gen-shared";
import { rootClient } from "@rootsdk/client-app";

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
    const isDrawing = useRef<boolean>(false);
    const currentStrokeID = useRef<string>("");
    const lastPos = useRef<{x: number, y: number} | null>(null);
    const userID = useRef<string>(rootClient.users.getCurrentUserId());
    const [error, setError] = useState<string | null>(null);

    //draw point function
    const drawPoint = (x: number, y: number, color: string, size: number) => {
        if (!canvasRef.current) return;
        const ctx = canvasRef.current.getContext("2d");
        if (!ctx) return;
        ctx.beginPath();
        ctx.strokeStyle = color;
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


    const handleMouseDown = (e:React.MouseEvent<HTMLCanvasElement>) => {
        lastPos.current = null
        isDrawing.current = true;
        currentStrokeID.current = crypto.randomUUID();
        if(!canvasRef.current) return;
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
        })
        drawPoint(x, y, tool === "eraser" ? "#ffffff" : color, strokeSize);
    };
    const handleMouseMove = (e:React.MouseEvent<HTMLCanvasElement>) => {
        if(isDrawing.current === true){
            if(!canvasRef.current) return;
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
            })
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

    //refetch and redraw function
    const refetchAndRedraw = () => {
        pageServiceClient.getPageOperations({pageID: page.pageID})
            .then(response => {
                if (canvasRef.current) {
                    const ctx = canvasRef.current.getContext("2d");
                    ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                }
                setDrawOperations(response.drawOperations);
            })
            .catch(() => {
                setError("Failed to redraw canvas")
            })
    }
    
    //undo function
  const handleUndo = () => {
    drawServiceClient.undo({ userID: userID.current, pageID: page.pageID })
        .then(() => refetchAndRedraw())
            .catch(() => {
                setError("Failed to undo")
            });
    };

    //clear function
    const handleClear = () => {
        drawServiceClient.clear({pageID: page.pageID})
            .then(() => refetchAndRedraw())
                .catch(() => {
                    setError("Failed to Clear")
                });
    }

    useEffect(() => {
        lastPos.current = null;
        pageServiceClient.getPageOperations({pageID: page.pageID})
            .then(response => {
                setDrawOperations(response.drawOperations);
            })
            .catch(() => {
                setError("Failed to get page operations");
            })
    }, []);

    //redraw board on reload
    useEffect(() => {
        let lastStrokeID = "";
        drawOperations.forEach(op => {
            if (op.strokeID !== lastStrokeID) {
                lastPos.current = null;  // reset between strokes
                lastStrokeID = op.strokeID;
            }
            const replayColor = op.tool === "eraser" ? "#ffffff" : op.color;
            drawPoint(op.xAxis, op.yAxis, replayColor, op.strokeSize);
        });
        lastPos.current = null;  // reset after replay
    }, [drawOperations, canvasRef.current]);

    //event handler for draw,undo,clear
    useEffect(() => {
        const onDraw = (event: DrawEvent) => {
            if(event.operation) {
                drawPoint(event.operation.xAxis, event.operation.yAxis, event.operation.color, event.operation.strokeSize);
            }
        };
        const onUndo = () =>  {refetchAndRedraw();};
        const onClear = () => {refetchAndRedraw();};
        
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
        <div className="canvas">
            <div className="canvas-header">
                <button onClick={onBack}>← BACK</button>
                <span className="canvas-title">{page.pageName}</span>
                {error && <div className="error-message">{error}</div>}
            </div>
            <div className="toolbar">
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)}/>
                <input type="range" min={1} max={20} value={strokeSize} onChange={(e) => setStrokeSize(Number(e.target.value))}/>
                <button onClick={() => setTool("pen")} className={tool === "pen" ? "active" : ""}>Pen</button>
                <button onClick={() => setTool("eraser")} className={tool === "eraser" ? "active" : ""}>Eraser</button>
                <button onClick={handleUndo}>Undo</button>
                <button onClick={handleClear}>Clear</button>
            </div>
            <canvas
                ref={canvasRef}
                width={800}
                height={600}
                onMouseDown={handleMouseDown}
                onMouseUp={handleMouseUp}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
            />
        </div>
    )
}



export default Canvas;