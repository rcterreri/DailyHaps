import { useState } from 'react';
import TodayScreen from './screens/TodayScreen.jsx';
import CalendarScreen from './screens/CalendarScreen.jsx';
import BooksScreen from './screens/BooksScreen.jsx';
import Icon from './components/Icon.jsx';

// To add a tab: add an entry here and a screen in src/screens/.
const TABS = [
  { id: 'today', label: 'Today', icon: 'sun', Screen: TodayScreen },
  { id: 'calendar', label: 'Calendar', icon: 'calendar', Screen: CalendarScreen },
  { id: 'books', label: 'Books', icon: 'library', Screen: BooksScreen },
];

export default function App() {
  const [tab, setTab] = useState('today');
  const { Screen } = TABS.find(t => t.id === tab);
  const openTab = id => { setTab(id); window.scrollTo(0, 0); };

  return (
    <div className="app">
      <main className="content">
        <Screen onOpenBooks={() => openTab('books')} />
      </main>
      <nav className="tabbar">
        {TABS.map(t => (
          <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => openTab(t.id)}>
            <Icon name={t.icon} size={22} />
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
