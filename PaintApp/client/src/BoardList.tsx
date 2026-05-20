import React, {useState, useEffect} from "react";
import {
    boardServiceClient,
} from "@paintapp/gen-client";
import {
    Board
} from "@paintapp/gen-shared"


const BoardList = () => {
    const [boards, setBoards] = useState<Board[]>([]);
    const [boardName, setBoardName] = useState("");

    useEffect(() => {
        boardServiceClient.listBoard({ channelID: "placeholder"})
            .then(response => {
                setBoards(response.boards);
            });
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        boardServiceClient.createBoard({boardName, channelID: "placeholder"})
            .then(response => {
                setBoards([...boards, { boardID: response.boardID, boardName, channelID: "placeholder", createdAt: BigInt(Date.now()), updatedAt: BigInt(Date.now())}]);
                setBoardName("");
            })

    }
    return (
        <div className="board-list">
            <h1>My Boards</h1>
            {boards.map(board => (
                <div key={board.boardID}>{board.boardName}</div>
            ))}
        <form onSubmit={handleSubmit}>
            <input type="text" value={boardName} onChange={(e) => setBoardName(e.target.value)} placeholder="Board Name.."></input>
            <button type="submit">Create Board</button>
        </form>
        </div>
    );
};


export default BoardList;