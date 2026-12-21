import { useState } from 'react';
import Icon from './Icon.jsx';
import Ring from './Ring.jsx';
import { goalProgress } from '../lib/score.js';
import { useApp } from '../store/AppState.jsx';
import { haptic } from '../lib/haptics.js';
import { compactRef, readingsFor } from '../lib/biblePlan.js';

export default function GoalCard({ goal, dayKey, day, onOpenBooks }) {
  const { toggleGoal, setNote, addToGoal, setGoalValue, books } = useApp();
  const progress = goalProgress(goal, day);
  const done = progress >= 1;
  const value = day[goal.id] || 0;
  const note = day.notes?.[goal.id] || '';
  const [noteOpen, setNoteOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const style = { '--goal': goal.color };

  if (goal.type === 'check') {
    const plan = goal.biblePlan ? readingsFor(dayKey, goal.biblePlan) : null;
    return (
      <div className={`goal-card ${done ? 'done' : ''}`} style={style}>
        <button className="goal-main" onClick={() => { haptic(); toggleGoal(dayKey, goal.id); }}>
          <span className="goal-icon"><Icon name={goal.icon} size={22} color={goal.color} /></span>
          <span className="goal-text">
            <span className="goal-label">{goal.label}</span>
            <span className="goal-detail">{note || (plan ? `${goal.detail} · Day ${plan.day} of ${plan.total}` : goal.detail)}</span>
          </span>
          <span className={`checkbox ${done ? 'on' : ''}`}>{done && <Icon name="check" size={18} stroke={3} />}</span>
        </button>
        {plan && <BibleReadings plan={plan} />}
        {goal.notePlaceholder && (
          noteOpen ? (
            <input className="goal-note" autoFocus value={note} placeholder={goal.notePlaceholder}
                   onChange={e => setNote(dayKey, goal.id, e.target.value)}
                   onBlur={() => setNoteOpen(false)}
                   onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} />
          ) : (
            <button className="note-link" onClick={() => setNoteOpen(true)}>{note ? 'Edit note' : '+ Add note'}</button>
          )
        )}
      </div>
    );
  }

  const book = goal.linkedToBook ? books.reading[0] : null;
  return (
    <div className={`goal-card ${done ? 'done' : ''}`} style={style}>
      <div className="goal-main static">
        <Ring value={progress} size={44} stroke={4} color={goal.color}>
          <Icon name={done ? 'check' : goal.icon} size={18} color={goal.color} stroke={done ? 3 : 2} />
        </Ring>
        <span className="goal-text">
          <span className="goal-label">{goal.label}</span>
          {editing ? (
            <input className="value-input" type="number" inputMode="numeric" autoFocus defaultValue={value}
                   onBlur={e => { setGoalValue(dayKey, goal.id, e.target.value); setEditing(false); }}
                   onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} />
          ) : (
            <button className="goal-value" onClick={() => setEditing(true)}>
              <b>{value}</b> / {goal.target} {goal.unit}
            </button>
          )}
        </span>
        <button className="step-btn minus" aria-label="Undo"
                onClick={() => { haptic(); addToGoal(dayKey, goal, -goal.steps[0]); }} disabled={value === 0}>
          <Icon name="minus" size={16} />
        </button>
      </div>
      <div className="bar"><div className="bar-fill" style={{ width: `${progress * 100}%` }} /></div>
      <div className="steps">
        {goal.steps.map(s => (
          <button key={s} className="chip" onClick={() => { haptic(); addToGoal(dayKey, goal, s); }}>
            +{s} {goal.unit === 'oz' ? 'oz' : ''}
          </button>
        ))}
      </div>
      {goal.linkedToBook && (
        book ? (
          <button className="book-link" onClick={onOpenBooks}>
            <span>📖 {book.title}</span>
            <span className="muted">p. {book.currentPage}{book.totalPages ? ` / ${book.totalPages}` : ''}</span>
          </button>
        ) : (
          <button className="book-link" onClick={onOpenBooks}><span className="muted">+ Add the book you're reading</span></button>
        )
      )}
    </div>
  );
}

// Today's three passages from the Bible-in-a-Year plan, with a link that opens
// all of them together on BibleGateway.
function BibleReadings({ plan }) {
  return (
    <div className="readings">
      {plan.readings.map(r => (
        <div key={r.label} className="reading">
          <span className="reading-label">{r.label}</span>
          <span className="reading-ref">{compactRef(r.ref)}</span>
        </div>
      ))}
      <a className="reading-link" href={plan.url} target="_blank" rel="noopener noreferrer">
        Read on BibleGateway <Icon name="external" size={14} />
      </a>
    </div>
  );
}
