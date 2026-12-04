import React, { useState } from 'react';
import { Clock } from 'lucide-react';

function TimePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [ampm, setAmpm] = useState('오후');
  const [hour, setHour] = useState('12');
  const [minute, setMinute] = useState('00');

  const hours = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
  const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

  const handleApply = () => {
    onChange(`${ampm} ${Number(hour)}시 ${minute}분`);
    setOpen(false);
  };

  return (
    <div style={{ position: 'relative' }}>
      <button type="button" className="chip-select" onClick={() => setOpen(!open)}
        style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
        <Clock size={13} color="#DC4C3E" />
        <span>{value || '시간 설정'}</span>
      </button>

      {open && (
        <div className="custom-time-popover">
          <div className="time-columns">
            <div className="time-col">
              {['오전', '오후'].map((ap) => (
                <div key={ap} className={`time-cell ${ampm === ap ? 'selected' : ''}`} onClick={() => setAmpm(ap)}>
                  {ap}
                </div>
              ))}
            </div>
            <div className="time-col">
              {hours.map((h) => (
                <div key={h} className={`time-cell ${hour === h ? 'selected' : ''}`} onClick={() => setHour(h)}>
                  {h}시
                </div>
              ))}
            </div>
            <div className="time-col">
              {minutes.map((m) => (
                <div key={m} className={`time-cell ${minute === m ? 'selected' : ''}`} onClick={() => setMinute(m)}>
                  {m}분
                </div>
              ))}
            </div>
          </div>
          <div className="time-popover-footer">
            <button type="button" className="btn-cancel" onClick={() => { onChange(''); setOpen(false); }}>초기화</button>
            <button type="button" className="btn-submit" onClick={handleApply}>확인</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default TimePicker;
