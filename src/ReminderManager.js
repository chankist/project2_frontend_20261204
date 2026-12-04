import React, { useState, useEffect, useRef } from 'react';
import { Bell, Check, X } from 'lucide-react';

function ReminderManager({ todos, onToggleTodo }) {
  const [activeAlert, setActiveAlert] = useState(null);
  const notifiedIds = useRef(new Set()); // 이미 울린 알림 중복 방지

  // 브라우저 푸시 알림 권한 요청
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // 현재 시간을 "오후 4시 55분" 형식으로 변환
  const getCurrentTimeLabel = () => {
    const now = new Date();
    const hour = now.getHours();
    const min = String(now.getMinutes()).padStart(2, '0');
    const ampm = hour < 12 ? '오전' : '오후';
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;
    return `${ampm} ${displayHour}시 ${min}분`;
  };

  // 오늘 날짜 "YYYY-MM-DD" 반환
  const getTodayStr = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  // 5초마다 현재 시간과 일치하는 할 일 체크
  useEffect(() => {
    const timer = setInterval(() => {
      const today = getTodayStr();
      const nowTime = getCurrentTimeLabel();

      const target = todos.find(
        (t) =>
          !t.completed &&
          t.date === today &&
          t.time === nowTime &&
          !notifiedIds.current.has(t.id)
      );

      if (target) {
        notifiedIds.current.add(target.id);
        setActiveAlert(target);

        // OS 시스템 푸시 알림 띄우기
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(`⏰ 할 일 알림: ${target.title}`, {
            body: target.desc || `# ${target.project} 일정 시간입니다!`,
          });
        }
      }
    }, 5000);

    return () => clearInterval(timer);
  }, [todos]);

  if (!activeAlert) return null;

  return (
    <div className="reminder-toast">
      <div className="reminder-icon">
        <Bell size={18} color="#DC4C3E" />
      </div>
      <div className="reminder-body">
        <div className="reminder-badge">⏰ 지금 할 일 알림 · {activeAlert.time}</div>
        <div className="reminder-title">{activeAlert.title}</div>
        {activeAlert.desc && <div className="reminder-desc">{activeAlert.desc}</div>}
        <div className="reminder-actions">
          <button
            className="btn-submit"
            style={{ padding: '4px 10px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}
            onClick={() => {
              onToggleTodo(activeAlert);
              setActiveAlert(null);
            }}
          >
            <Check size={13} /> 완료 처리
          </button>
          <button className="btn-cancel" style={{ padding: '4px 10px', fontSize: '12px' }} onClick={() => setActiveAlert(null)}>
            닫기
          </button>
        </div>
      </div>
      <X size={16} className="icon-btn" onClick={() => setActiveAlert(null)} />
    </div>
  );
}

export default ReminderManager;
