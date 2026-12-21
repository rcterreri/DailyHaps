import { useState } from 'react';
import { GOALS } from '../goals.js';
import { useApp } from '../store/AppState.jsx';
import {
  MONTHS, WEEKDAY_LETTER, WEEKDAY_SHORT, addDays, dateKey, formatLong, formatWeekRange,
  monthWeeks, orderedWeekdays, sameDay, startOfWeek, today,
} from '../lib/dates.js';
import { dayProgress, doneCount, goalProgress, isPerfect } from '../lib/score.js';
import { useSwipe } from '../lib/useSwipe.js';
import DayView from '../components/DayView.jsx';
import Icon from '../components/Icon.jsx';
import Ring from '../components/Ring.jsx';

// Three zoom levels, like Google Calendar: month (split into weeks) → week → day.
export default function CalendarScreen({ onOpenBooks }) {
  const [view, setView] = useState('month');
  const [date, setDate] = useState(today());
  const [anim, setAnim] = useState('');

  const go = (nextView, nextDate, dir = 'in') => {
    setAnim(dir); setView(nextView); if (nextDate) setDate(nextDate);
  };

  return (
    <div className="screen">
      <div key={view + dateKey(view === 'month' ? new Date(date.getFullYear(), date.getMonth(), 1) : view === 'week' ? startOfWeek(date) : date)}
           className={`zoom-${anim}`}>
        {view === 'month' && (
          <MonthView date={date} setDate={d => { setAnim(''); setDate(d); }}
                     openWeek={d => go('week', d)} openDay={d => go('day', d)} />
        )}
        {view === 'week' && (
          <WeekView date={date} setDate={d => { setAnim(''); setDate(d); }}
                    back={() => go('month', null, 'out')} openDay={d => go('day', d)} />
        )}
        {view === 'day' && (
          <DayScreen date={date} setDate={d => { setAnim(''); setDate(d); }}
                     back={() => go('week', null, 'out')} onOpenBooks={onOpenBooks} />
        )}
      </div>
    </div>
  );
}

function NavHeader({ eyebrow, title, onPrev, onNext, back, backLabel, right }) {
  return (
    <header className="cal-head">
      {back ? (
        <button className="back" onClick={back}><Icon name="chevronLeft" size={18} />{backLabel}</button>
      ) : <span />}
      <div className="cal-title-row">
        <div>
          {eyebrow && <div className="eyebrow">{eyebrow}</div>}
          <h1>{title}</h1>
        </div>
        <div className="cal-arrows">
          {right}
          <button className="icon-btn" onClick={onPrev} aria-label="Previous"><Icon name="chevronLeft" /></button>
          <button className="icon-btn" onClick={onNext} aria-label="Next"><Icon name="chevronRight" /></button>
        </div>
      </div>
    </header>
  );
}

// ── Month: each week is its own tappable band ────────────────────────────────
function MonthView({ date, setDate, openWeek, openDay }) {
  const { days } = useApp();
  const y = date.getFullYear(), m = date.getMonth();
  const weeks = monthWeeks(y, m);
  const now = today();
  const shift = n => setDate(new Date(y, m + n, 1));
  const swipe = useSwipe({ onLeft: () => shift(1), onRight: () => shift(-1) });

  const perfectThisMonth = Object.keys(days)
    .filter(k => k.startsWith(`${y}-${String(m + 1).padStart(2, '0')}`) && isPerfect(days[k])).length;

  return (
    <div {...swipe}>
      <NavHeader eyebrow={y} title={MONTHS[m]} onPrev={() => shift(-1)} onNext={() => shift(1)}
                 right={!(y === now.getFullYear() && m === now.getMonth()) &&
                   <button className="chip small" onClick={() => setDate(now)}>Today</button>} />
      <div className="month-stats">
        <span><b>{perfectThisMonth}</b> perfect {perfectThisMonth === 1 ? 'day' : 'days'} this month</span>
      </div>
      <div className="weekday-row">
        {orderedWeekdays(WEEKDAY_LETTER).map((d, i) => <span key={i}>{d}</span>)}
      </div>
      <div className="weeks">
        {weeks.map(week => {
          const past = week.filter(d => d <= now);
          const weekScore = past.length ? past.reduce((s, d) => s + dayProgress(days[dateKey(d)]), 0) / past.length : 0;
          const isCurrent = week.some(d => sameDay(d, now));
          return (
            <div key={dateKey(week[0])} className={`week-band ${isCurrent ? 'current' : ''}`}>
              <div className="week-days">
                {week.map(d => {
                  const day = days[dateKey(d)];
                  const inMonth = d.getMonth() === m;
                  const future = d > now;
                  const perfect = isPerfect(day);
                  return (
                    <button key={dateKey(d)} onClick={() => openDay(d)}
                            className={`day-cell ${inMonth ? '' : 'other'} ${future ? 'future' : ''} ${sameDay(d, now) ? 'is-today' : ''}`}>
                      <Ring value={future ? 0 : dayProgress(day)} size={38} stroke={3.5}
                            color={perfect ? 'var(--accent)' : 'var(--accent-dim)'}>
                        <span className={`day-num ${perfect ? 'perfect' : ''}`}>{d.getDate()}</span>
                      </Ring>
                    </button>
                  );
                })}
              </div>
              <button className="week-open" onClick={() => openWeek(week[0])}>
                <span>{formatWeekRange(week[0])}</span>
                <span className="week-score">
                  {past.length ? `${Math.round(weekScore * 100)}%` : '—'}
                  <Icon name="chevronRight" size={14} />
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Week: a goal × day grid ──────────────────────────────────────────────────
function WeekView({ date, setDate, back, openDay }) {
  const { days } = useApp();
  const start = startOfWeek(date);
  const week = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const now = today();
  const shift = n => setDate(addDays(start, 7 * n));
  const swipe = useSwipe({ onLeft: () => shift(1), onRight: () => shift(-1) });
  const past = week.filter(d => d <= now);

  return (
    <div {...swipe}>
      <NavHeader back={back} backLabel={MONTHS[start.getMonth()]} eyebrow="Week of"
                 title={formatWeekRange(start)} onPrev={() => shift(-1)} onNext={() => shift(1)} />

      <div className="week-grid card">
        <div className="wg-row wg-header">
          <span />
          {week.map(d => (
            <button key={dateKey(d)} className={`wg-day ${sameDay(d, now) ? 'is-today' : ''}`} onClick={() => openDay(d)}>
              <span className="wg-dow">{WEEKDAY_SHORT[d.getDay()][0]}</span>
              <span className="wg-date">{d.getDate()}</span>
            </button>
          ))}
        </div>
        {GOALS.map(g => (
          <div key={g.id} className="wg-row">
            <span className="wg-goal" title={g.label}><Icon name={g.icon} size={18} color={g.color} /></span>
            {week.map(d => {
              const p = d > now ? 0 : goalProgress(g, days[dateKey(d)]);
              return (
                <button key={dateKey(d)} className={`wg-cell ${d > now ? 'future' : ''}`} onClick={() => openDay(d)}>
                  {p >= 1
                    ? <span className="dot full" style={{ background: g.color }}><Icon name="check" size={12} stroke={3.5} color="#0D0E11" /></span>
                    : p > 0
                      ? <Ring value={p} size={24} stroke={3} color={g.color} />
                      : <span className="dot" />}
                </button>
              );
            })}
          </div>
        ))}
        <div className="wg-row wg-footer">
          <span />
          {week.map(d => (
            <span key={dateKey(d)} className="wg-total">{d > now ? '' : doneCount(days[dateKey(d)] || {})}</span>
          ))}
        </div>
      </div>

      <h2 className="section-title">This week</h2>
      <div className="week-goals">
        {GOALS.map(g => {
          const hits = past.filter(d => goalProgress(g, days[dateKey(d)]) >= 1).length;
          return (
            <div key={g.id} className="week-goal-row">
              <Icon name={g.icon} size={18} color={g.color} />
              <span className="wgr-label">{g.label}</span>
              <div className="bar thin"><div className="bar-fill" style={{ width: `${(hits / 7) * 100}%`, background: g.color }} /></div>
              <span className="wgr-count">{hits}/7</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Day ──────────────────────────────────────────────────────────────────────
function DayScreen({ date, setDate, back, onOpenBooks }) {
  const swipe = useSwipe({ onLeft: () => setDate(addDays(date, 1)), onRight: () => setDate(addDays(date, -1)) });
  const isToday = sameDay(date, today());
  return (
    <div {...swipe}>
      <NavHeader back={back} backLabel="Week" eyebrow={isToday ? 'Today' : date.getFullYear()}
                 title={formatLong(date)} onPrev={() => setDate(addDays(date, -1))} onNext={() => setDate(addDays(date, 1))} />
      <DayView date={date} onOpenBooks={onOpenBooks} />
    </div>
  );
}
