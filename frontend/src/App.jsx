import { BrowserRouter as Router, Route, Routes, Link, useLocation } from 'react-router-dom';
import CharacterForm from './CharacterForm';
import './App.css';

const tabs = [
  { name: 'Characters', path: '/' },
  { name: 'New Character', path: '/new' },
  { name: 'Tags', path: '/tags' },
];

function TabNav() {
  const location = useLocation();
  return (
    <nav className="tab-nav">
      {tabs.map(tab => (
        <Link key={tab.name} to={tab.path} className={`tab-link${location.pathname === tab.path ? ' active' : ''}`}>{tab.name}</Link>
      ))}
    </nav>
  );
}

function CharacterList() {
  return <div>Recent Characters List (to be built)</div>;
}
function TagManager() {
  return <div>Tags Management (to be built)</div>;
}

function App() {
  // Mobile-responsive, top-aligned notebook stack
  const stackCount = 6;
  const stackGapX = 17; // px left for each layer
  const minCardW = 280;
  const maxCardW = 450;
  
  // Fixed minHeight to match the maximum height the form reaches on any page
  // Based on the tallest page (Basic Info with 3 inputs + 6 textareas)
  const formMinHeight = 900;

  // Farthest left background (hardcover) = largest negative X offset
  const hardcoverStyle = {
    width: Math.max(Math.min(maxCardW + stackCount * stackGapX + 21, maxCardW + stackCount * stackGapX + 21), minCardW + stackCount * stackGapX + 21),
    height: formMinHeight + 49,
    left: -(stackCount * stackGapX),
    top: 0,
    position: 'absolute',
    zIndex: 0,
  };

  // Other backgrounds (pages) = less negative offset
  const stackedPages = Array.from({ length: stackCount }).map((_, idx) => {
    const pageOffset = stackCount - idx - 1;
    return (
      <div
        key={idx}
        className={`page-bg page-bg${idx + 1}`}
        style={{
          width: Math.max(Math.min(maxCardW + pageOffset * 10 + 13, maxCardW + pageOffset * 10 + 13), minCardW + pageOffset * 10 + 13),
          height: formMinHeight + 25 + pageOffset * 5,
          left: -(pageOffset * stackGapX),
          top: 0,
          position: 'absolute',
          zIndex: idx + 1,
        }}
      ></div>
    );
  });

  return (
    <Router>
      <div className="app-journal-bg">
        <header className="journal-header">
          <h1>Character Journal</h1>
        </header>
        <TabNav />
        <div className="notebook-flex-row" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start', width: '100%' }}>
          <div className="notebook-stack-container" style={{ position: 'relative', margin: '0 auto', maxWidth: maxCardW + 12, minWidth: minCardW, paddingBottom: '2em', minHeight: formMinHeight + 49 }}>
            <div className="hardcover-bg" style={hardcoverStyle}></div>
            {stackedPages}
            <main
              className="journal-main"
              style={{
                position: 'relative',
                minHeight: formMinHeight,
                width: '100%',
                maxWidth: maxCardW,
                minWidth: minCardW,
                margin: 0,
                boxSizing: 'border-box',
                top: 0,
                left: 0,
              }}
            >
              <Routes>
                <Route path="/" element={<CharacterList />} />
                <Route path="/new" element={<CharacterForm />} />
                <Route path="/tags" element={<TagManager />} />
              </Routes>
            </main>
          </div>
        </div>
      </div>
    </Router>
  );
}

export default App;
