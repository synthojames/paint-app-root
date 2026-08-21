import React, {useState, useEffect} from "react";
import { boardServiceClient } from "@paintapp/gen-client";
import { Board } from "@paintapp/gen-shared";
import ConfirmDialog from "./ConfirmDialog";

//prop interface
interface BoardListProps {
    onSelectBoard: (board: Board) => void;
}

const BoardList = ({onSelectBoard}: BoardListProps) => {
    const [boards, setBoards] = useState<Board[]>([]);
    const [boardName, setBoardName] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [confirmTarget, setConfirmTarget] = useState<{ boardID: string; boardName: string } | null>(null);

    useEffect(() => {
        boardServiceClient.listBoard({})
            .then(response => {
                setBoards(response.boards);
            })
            .catch(() => {
                setError("Failed to load boards");
            })
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        boardServiceClient.createBoard({boardName})
            .then(response => {
                setBoards([...boards, { boardID: response.boardID, boardName, channelID: "placeholder", createdAt: BigInt(Date.now()), updatedAt: BigInt(Date.now()), canDelete: true}]);
                setBoardName("");
            })
            .catch(() => {
                setError("Failed to create board");
            })
    }

    const handleDeleteBoard = (boardID: string, boardName: string) => {
        setConfirmTarget({ boardID, boardName });
    }

    const confirmDeleteBoard = () => {
        if (!confirmTarget) return;
        const { boardID } = confirmTarget;
        boardServiceClient.deleteBoard({boardID})
            .then(() => {
                setBoards(boards.filter(board => board.boardID !== boardID));
            })
            .catch (() => {
                setError("Unable to delete board");
            })
            .finally(() => setConfirmTarget(null));
    }
    return (
        <div className="board-list">
            <h1>My Boards</h1>
            {error && <div className="error-message">{error}</div>}
            {boards.map(board => (
                <div key={board.boardID} className="board-item">
                    <button onClick={() => onSelectBoard(board)}>{board.boardName}</button>
                    {board.canDelete && (
                        <button onClick={() => handleDeleteBoard(board.boardID,board.boardName)}>X</button>
                    )}
                </div>
            ))}
        <form onSubmit={handleSubmit}>
            <input type="text" value={boardName} onChange={(e) => setBoardName(e.target.value)} placeholder="Board Name.."></input>
            <button type="submit">Create Board</button>
        </form>
        <ConfirmDialog
            open={confirmTarget !== null}
            title="Delete Board"
            message={confirmTarget ? `Delete "${confirmTarget.boardName}"? This action can not be undone.` : ""}
            onConfirm={confirmDeleteBoard}
            onCancel={() => setConfirmTarget(null)}
        />
        </div>
    );
};


export default BoardList;