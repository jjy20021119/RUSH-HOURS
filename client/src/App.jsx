import { useState } from 'react';
import Sidebar from './components/Sidebar';
import DisplayArea from './components/DisplayArea';
import './App.css';

function App() {
  const [displayItems, setDisplayItems] = useState([]);

  return (
    <div className="app-layout">
      <Sidebar onDisplayUpdate={setDisplayItems} />
      <main className="app-main">
        <DisplayArea items={displayItems} />
      </main>
    </div>
  );
}

export default App;
