import React, { useState, useEffect } from "react";
import { pageServiceClient} from "@paintapp/gen-client";
import { Page, Board } from "@paintapp/gen-shared";
import ConfirmDialog from "./ConfirmDialog";

interface PageListProps {
    board: Board;
    onSelectedPage: (page: Page) => void;
    onBack: () => void;
}

const PageList = ({board, onSelectedPage, onBack}: PageListProps) => {
    const [pages, setPages] = useState<Page[]>([]);
    const [pageName, setPageName] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [confirmTarget, setConfirmTarget] = useState<{ pageID: string; pageName: string } | null>(null);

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
                setPages([...pages, {pageID: response.pageID, boardID: board.boardID, pageName, pageOrder: pages.length, createdAt: BigInt(Date.now()), canDelete: true}]);
                setPageName("");
            })
            .catch(() => {
                setError("Could not create new page");
            })

    }

    const handleDeletePage = (pageID: string, pageName: string) => {
        setConfirmTarget({ pageID, pageName });
    }

    const confirmDeletePage = () => {
        if (!confirmTarget) return;
        const { pageID } = confirmTarget;
        pageServiceClient.deletePage({pageID})
            .then(() => {
                setPages(pages.filter(page => page.pageID !== pageID))
            })
            .catch (() => {
                setError("Unable to delete page");
            })
            .finally(() => setConfirmTarget(null));
    }

    return (
        <div className="page-list">
            <button onClick={onBack}>Go Back</button>
            <h1>{board.boardName}</h1>
            {error && <div className="error-message">{error}</div>}
            {pages.map(pages => (
                <div key={pages.pageID} className="page-item">
                <button onClick={() => onSelectedPage(pages)}>{pages.pageName}</button>
                {pages.canDelete && (
                    <button onClick={() => handleDeletePage(pages.pageID,pages.pageName)}>X</button>
                )}
                </div>
            ))}
            <form onSubmit={handleSubmit}>
                <input type="text" value={pageName} onChange={(e) => setPageName(e.target.value)} placeholder="Page Name.."></input>
                <button type="submit">New Page</button>
            </form>
            <ConfirmDialog
                open={confirmTarget !== null}
                title="Delete Page"
                message={confirmTarget ? `Delete "${confirmTarget.pageName}"? This action can not be undone.` : ""}
                onConfirm={confirmDeletePage}
                onCancel={() => setConfirmTarget(null)}
            />
        </div>
    );
};

export default PageList;