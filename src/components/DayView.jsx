import { GOALS } from '../goals.js';
import { useApp } from '../store/AppState.jsx';
import { dateKey, today } from '../lib/dates.js';
import { dayProgress, doneCount } from '../lib/score.js';
import GoalCard from './GoalCard.jsx';
import Ring from './Ring.jsx';

// Everything for one day: the overall ring and a card per goal.
export default function DayView({ date, onOpenBooks }) {
  const { days } = useApp();
  const key = dateKey(date);
  const day = days[key] || {};
  const done = doneCount(day);
  const future = date > today();

  return (
    <div className="day-view">
      <div className="day-summary">
        <Ring value={dayProgress(day)} size={64} stroke={6}>
          <span className="ring-num">{done}<small>/{GOALS.length}</small></span>
        </Ring>
        <div>
          <div className="summary-title">
            {done === GOALS.length ? 'Perfect day.' : future ? 'Not here yet' : `${GOALS.length - done} to go`}
          </div>
          <div className="muted small">
            {done === GOALS.length ? 'Every goal hit. Well done.' : 'Tap a goal to check it off.'}
          </div>
        </div>
      </div>
      <div className="goal-list">
        {GOALS.map(g => <GoalCard key={g.id} goal={g} dayKey={key} day={day} onOpenBooks={onOpenBooks} />)}
      </div>
    </div>
  );
}
