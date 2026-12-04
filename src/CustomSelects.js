import React, { useState } from 'react';
import { Flag, Hash, Check } from 'lucide-react';

// 1. 우선순위 커스텀 드롭다운
export function PrioritySelect({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const options = [
    { val: 1, label: '일반', color: '#808080' },
    { val: 2, label: '중요', color: '#246FE0' },
    { val: 3, label: '매우 중요', color: '#DC4C3E' },
  ];
  const current = options.find((o) => o.val === value) || options[0];

  return (
    <div style={{ position: 'relative' }}>
      <button type="button" className="chip-select" onClick={() => setOpen(!open)}
        style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
        <Flag size={13} color={current.color} fill={current.val > 1 ? current.color : 'none'} />
        <span>{current.label}</span>
      </button>

      {open && (
        <div className="custom-dropdown-popover">
          {options.map((opt) => (
            <div key={opt.val} className={`dropdown-item ${value === opt.val ? 'selected' : ''}`}
              onClick={() => { onChange(opt.val); setOpen(false); }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Flag size={14} color={opt.color} fill={opt.val > 1 ? opt.color : 'none'} />
                <span>{opt.label}</span>
              </div>
              {value === opt.val && <Check size={14} color="#DC4C3E" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// 2. 프로젝트 커스텀 드롭다운
export function ProjectSelect({ value, onChange, projects }) {
  const [open, setOpen] = useState(false);
  const current = projects.find((p) => p.name === value) || projects[0];

  return (
    <div style={{ position: 'relative' }}>
      <button type="button" className="chip-select" onClick={() => setOpen(!open)}
        style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
        <Hash size={13} color={current.color} />
        <span>{current.name}</span>
      </button>

      {open && (
        <div className="custom-dropdown-popover">
          {projects.map((proj) => (
            <div key={proj.name} className={`dropdown-item ${value === proj.name ? 'selected' : ''}`}
              onClick={() => { onChange(proj.name); setOpen(false); }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Hash size={14} color={proj.color} />
                <span>{proj.name}</span>
              </div>
              {value === proj.name && <Check size={14} color="#DC4C3E" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
