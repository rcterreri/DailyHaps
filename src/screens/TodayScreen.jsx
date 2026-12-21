import DayView from '../components/DayView.jsx';
import Icon from '../components/Icon.jsx';
import { useApp } from '../store/AppState.jsx';
import { formatLong, today } from '../lib/dates.js';
import { perfectStreak } from '../lib/score.js';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function TodayScreen({ onOpenBooks }) {
  const { days } = useApp();
  const now = today();
  const streak = perfectStreak(days, now);
  return (
    <div className="screen">
      <header className="screen-head">
        <div>
          <div className="eyebrow">{formatLong(now)}</div>
          <h1>{greeting()}</h1>
        </div>
        <div className={`streak ${streak ? 'on' : ''}`} title="Perfect-day streak">
          <Icon name="flame" size={18} />
          <span>{streak}</span>
        </div>
      </header>
      <DayView date={now} onOpenBooks={onOpenBooks} />
    </div>
  );
}
