import React, { useState } from "react";
import BoardList from "./BoardList";
import PageList from "./PageList";
import { Board, Page } from "@paintapp/gen-shared";

const App: React.FC = () => {

  const [selectedBoard, setSelectedBoard] = useState<Board | null>(null);
  const [selectedPage, setSelectedPage] = useState<Page | null>(null);

  return (
    <div>
      {selectedBoard === null
        ? <BoardList onSelectBoard={setSelectedBoard} />
        : selectedPage === null
            ? <PageList
                  board={selectedBoard}
                  onSelectedPage={setSelectedPage} 
                  onBack={() => setSelectedBoard(null)}
              />
            : <div>Canvas coming soon</div>
      }
    </div>
  );
};

export default App;