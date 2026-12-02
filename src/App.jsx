import React, { useState } from 'react';
import Terminal from './components/Terminal.jsx';
import PortfolioPage from './components/PortfolioPage.jsx';

export default function App() {
  const [view, setView] = useState('terminal'); // terminal | page
  // Only play the boot sequence on the first terminal visit of a page load
  const [hasBooted, setHasBooted] = useState(false);

  if (view === 'page') {
    return <PortfolioPage onSwitchView={() => setView('terminal')} />;
  }
  return (
    <Terminal
      skipBoot={hasBooted}
      onBooted={() => setHasBooted(true)}
      onSwitchView={() => setView('page')}
    />
  );
}
