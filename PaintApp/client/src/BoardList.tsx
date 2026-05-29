import React, {useState, useEffect} from "react";
import { boardServiceClient } from "@paintapp/gen-client";
import { Board } from "@paintapp/gen-shared";

interface BoardListProps {
    onSelectBoard: (board: Board) => void;
}

const BoardList = ({onSelectBoard}: BoardListProps) => {
    const [boards, setBoards] = useState<Board[]>([]);
    const [boardName, setBoardName] = useState("");
    const [error, setError] = useState<string | null>(null);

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
                setBoards([...boards, { boardID: response.boardID, boardName, channelID: "placeholder", createdAt: BigInt(Date.now()), updatedAt: BigInt(Date.now())}]);
                setBoardName("");
            })
            .catch(() => {
                setError("Failed to create board");
            })

    }
    return (
        <div className="board-list">
            <h1>My Boards</h1>
            {error && <div className="error-message">{error}</div>}
            {boards.map(board => (
                <button key={board.boardID} onClick={() => onSelectBoard(board)}>
                    {board.boardName}
                </button>
            ))}
        <form onSubmit={handleSubmit}>
            <input type="text" value={boardName} onChange={(e) => setBoardName(e.target.value)} placeholder="Board Name.."></input>
            <button type="submit">Create Board</button>
        </form>
        </div>
    );
};


export default BoardList;