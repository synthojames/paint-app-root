import React, { useState } from "react";
import BoardList from "./components/BoardList";
import PageList from "./components/PageList";
import Canvas from "./Canvas";
import { Board, Page} from "@paintapp/gen-shared";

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
            : <Canvas
                    board={selectedBoard}
                    page={selectedPage}
                    onBack={() => setSelectedPage(null)}
              />
      }
    </div>
  );
};

export default App;