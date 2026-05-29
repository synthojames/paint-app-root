import React, { useState, useEffect } from "react";
import { pageServiceClient} from "@paintapp/gen-client";
import { Page, Board } from "@paintapp/gen-shared";

interface PageListProps {
    board: Board;
    onSelectedPage: (page: Page) => void;
    onBack: () => void;
}

const PageList = ({board, onSelectedPage, onBack}: PageListProps) => {
    const [pages, setPages] = useState<Page[]>([]);
    const [pageName, setPageName] = useState("");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        pageServiceClient.listPages({ boardID: board.boardID})
            .then(response => {
                setPages(response.pages);
            })
            .catch(() => {
                setError("Could not list pages");
            })
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        pageServiceClient.createPage({pageName, boardID: board.boardID})
            .then(response => {
                setPages([...pages, {pageID: response.pageID, boardID: board.boardID, pageName, pageOrder: pages.length, createdAt: BigInt(Date.now())}]);
                setPageName("");
            })
            .catch(() => {
                setError("Could not create new page");
            })

    }
    return (
        <div className="page-list">
            <button onClick={onBack}>Go Back</button>
            <h1>{board.boardName}</h1>
            {error && <div className="error-message">{error}</div>}
            {pages.map(pages => (
                <button key={pages.pageID} onClick={() => onSelectedPage(pages)}>
                    {pages.pageName}
                </button>
            ))}
            <form onSubmit={handleSubmit}>
                <input type="text" value={pageName} onChange={(e) => setPageName(e.target.value)} placeholder="Page Name.."></input>
                <button type="submit">New Page</button>
            </form>
        </div>
    );
};

export default PageList;