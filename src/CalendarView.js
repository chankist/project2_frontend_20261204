import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function CalendarView({ todos, onToggleTodo }) {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 11, 1)); // 2026년 12월 기본 표시

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  // 날짜별 할 일 필터링 (YYYY-MM-DD 형식 비교)
  const getTodosForDay = (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return todos.filter((t) => t.date && t.date.startsWith(dateStr));
  };

  const blanks = Array.from({ length: firstDay }, (_, i) => <div key={`b-${i}`} className="cal-cell empty" />);
  const days = Array.from({ length: lastDate }, (_, i) => {
    const day = i + 1;
    const dayTodos = getTodosForDay(day);
    const isToday = year === 2026 && month === 11 && day === 4;

    return (
      <div key={day} className={`cal-cell ${isToday ? 'today' : ''}`}>
        <div className="cal-day-num">{day}</div>
        <div className="cal-todo-list">
          {dayTodos.map((todo) => (
            <div
              key={todo.id}
              className={`cal-todo-chip priority-bg-${todo.priority} ${todo.completed ? 'done' : ''}`}
              onClick={() => onToggleTodo(todo)}
              title={`${todo.time ? todo.time + ' - ' : ''}${todo.title}`}
            >
              {todo.title}
            </div>
          ))}
        </div>
      </div>
    );
  });

  return (
    <div className="calendar-wrapper">
      <div className="cal-header">
        <h2>{year}년 {month + 1}월</h2>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button className="btn-cancel" onClick={prevMonth}><ChevronLeft size={16} /></button>
          <button className="btn-cancel" onClick={nextMonth}><ChevronRight size={16} /></button>
        </div>
      </div>

      <div className="cal-weekdays">
        {['일', '월', '화', '수', '목', '금', '토'].map((w) => (
          <div key={w} className="cal-weekday">{w}</div>
        ))}
      </div>

      <div className="cal-grid">
        {blanks}
        {days}
      </div>
    </div>
  );
}

export default CalendarView;
