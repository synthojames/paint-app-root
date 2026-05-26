import React, { useState } from "react";
import BoardList from "./BoardList";
import { Board } from "@paintapp/gen-shared";

const App: React.FC = () => {

  const [selectedBoard, setSelectedBoard] = useState<Board | null>(null);

  return (
    <div>
      {selectedBoard === null
        ? <BoardList onSelectBoard={setSelectedBoard} />
        : <div>Page list soon</div>
      }
    </div>
  );
};

export default App;