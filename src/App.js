import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import TimePicker from './TimePicker';
import { PrioritySelect, ProjectSelect } from './CustomSelects';
import { Plus, Inbox, Calendar, CalendarDays, CalendarRange, Hash, Clock, Check, Trash2, LogIn, LogOut } from 'lucide-react';
import CalendarView from './CalendarView';
import ReminderManager from './ReminderManager';



const api = axios.create({
  baseURL: 'http://localhost:8080',
  withCredentials: true,
});

function App() {
  const [activeTab, setActiveTab] = useState('오늘');
  const [currentUser, setCurrentUser] = useState(null);
  const [todos, setTodos] = useState([]);

  const [authModal, setAuthModal] = useState(null);
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newProject, setNewProject] = useState('피트니스');
  const [newPriority, setNewPriority] = useState(1);

    // 프로젝트 목록 상태 (백엔드 DB 연동)
  const [projects, setProjects] = useState([]);
  const [isAddingProj, setIsAddingProj] = useState(false);
  const [newProjName, setNewProjName] = useState('');
  const [newProjColor, setNewProjColor] = useState('#E05A47');

  // 서버에서 내 프로젝트 목록 불러오기
  const fetchProjects = async () => {
    try {
      const res = await api.get('/api/projects');
      setProjects(res.data);
      if (res.data.length > 0 && !newProject) {
        setNewProject(res.data[0].name);
      }
    } catch (err) {
      console.error('프로젝트 조회 실패:', err);
    }
  };

  // 프로젝트 추가 (POST /api/projects)
  const handleAddProject = async (e) => {
    e.preventDefault();
    const trimmed = newProjName.trim();
    if (!trimmed) return;
    if (!currentUser) return setAuthModal('login');
    if (projects.some((p) => p.name === trimmed)) {
      return alert('이미 존재하는 프로젝트입니다.');
    }

    try {
      await api.post('/api/projects', { name: trimmed, color: newProjColor });
      setNewProjName('');
      setIsAddingProj(false);
      fetchProjects(); // 추가 후 DB에서 다시 불러오기
    } catch (err) {
      alert('프로젝트 추가 실패');
    }
  };

  // 프로젝트 삭제 (DELETE /api/projects/{id})
  const handleDeleteProject = async (e, project) => {
    e.stopPropagation();
    if (projects.length <= 1) return alert('최소 1개의 프로젝트는 있어야 합니다.');
    if (!window.confirm(`'# ${project.name}' 프로젝트를 삭제할까요?`)) return;

    try {
      await api.delete(`/api/projects/${project.id}`);
      if (activeTab === project.name) setActiveTab('오늘');
      fetchProjects(); // 삭제 후 DB에서 다시 불러오기
    } catch (err) {
      alert('프로젝트 삭제 실패');
    }
  };


    useEffect(() => {
    fetchMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMe = async () => {
      try {
      const res = await api.get('/api/auth/me');
      if (res.data && res.data.username) {
        setCurrentUser(res.data.username);
        fetchTodos(res.data.username);
        fetchProjects(); // <-- 이 줄 추가!
      }
    } catch {
      setCurrentUser(null);
      setTodos([]);
      setProjects([]); // <-- 이 줄 추가!
    }
  };

  const fetchTodos = async (targetUser = currentUser) => {
    if (!targetUser) return setTodos([]); // 로그인 안 된 상태면 목록 비우기
    try {
      const res = await api.get('/api/board');
      const mapped = res.data
        .filter((item) => item.author && item.author.username === targetUser) // 내 할 일만 필터링
        .map((item) => {
          let extra = { desc: item.content || '', time: '', priority: 1, completed: false };
          try {
            if (item.content && item.content.startsWith('{')) {
              extra = { ...extra, ...JSON.parse(item.content) };
            }
          } catch {}
          return {
            id: item.id,
            title: item.title,
            project: item.category || '피트니스',
            author: item.author ? item.author.username : '익명',
            date: item.createAt ? item.createAt.slice(0, 10) : '',
            ...extra,
          };
        });
      setTodos(mapped);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      if (authModal === 'signup') {
        await api.post('/api/auth/signup', { username: usernameInput, password: passwordInput });
        alert('회원가입 완료! 로그인해 주세요.');
        setAuthModal('login');
      } else {
        const formData = new URLSearchParams();
        formData.append('username', usernameInput);
        formData.append('password', passwordInput);
        await api.post('/api/auth/login', formData);
        await fetchMe(); // 안에서 fetchTodos까지 한 번에 실행됨!
        setAuthModal(null);
        setUsernameInput('');
        setPasswordInput('');
      }
    } catch {
      alert('인증 실패! 아이디/비밀번호를 확인하세요.');
    }
  };

  const handleLogout = async () => {
    await api.post('/api/auth/logout');
    setCurrentUser(null);
    setTodos([]); // 로그아웃 즉시 목록 초기화
    setProjects([]); 
  };


  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    if (!currentUser) return setAuthModal('login');

    const content = JSON.stringify({ desc: newDesc, time: newTime, priority: newPriority, completed: false });
    await api.post('/api/board', { category: newProject, title: newTitle, content });
    setNewTitle('');
    setNewDesc('');
    setNewTime('');
    setIsAdding(false);
    fetchTodos();
  };

  const toggleTodo = async (todo) => {
    if (!currentUser) return alert('로그인 후 체크할 수 있습니다.');
    const content = JSON.stringify({
      desc: todo.desc, time: todo.time, priority: todo.priority, completed: !todo.completed
    });
    try {
    await api.put(`/api/board/${todo.id}`, { category: todo.project, title: todo.title, content });
    fetchTodos();
    }catch(err) {
      console.error('상태 변경 에러:', err);
      alert('상태 변경에 실패했습니다. 다시 로그인해 주세요.');
    }
  };

  const deleteTodo = async (id) => {
    if (!window.confirm('삭제할까요?')) return;
    await api.delete(`/api/board/${id}`);
    fetchTodos();
  };

  const filteredTodos = todos.filter((t) => ['관리함', '오늘', '다음'].includes(activeTab) || t.project === activeTab);
  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="user-profile">
            <div className="avatar">{currentUser ? currentUser[0].toUpperCase() : '?'}</div>
            <span className="username">{currentUser || '게스트 (로그인)'}</span>
          </div>
          {currentUser ? (
            <LogOut size={18} className="icon-btn" onClick={handleLogout} />
          ) : (
            <LogIn size={18} className="icon-btn" onClick={() => setAuthModal('login')} />
          )}
        </div>

        <button className="add-task-nav-btn" onClick={() => setIsAdding(true)}>
          <span className="plus-circle"><Plus size={16} color="#fff" /></span>
          <span>작업 추가</span>
        </button>

        <nav className="nav-menu">
          <div className={`nav-item ${activeTab === '관리함' ? 'active' : ''}`} onClick={() => setActiveTab('관리함')}>
            <Inbox size={18} color="#246FE0" /> <span>관리함</span>
          </div>
          <div className={`nav-item ${activeTab === '오늘' ? 'active' : ''}`} onClick={() => setActiveTab('오늘')}>
            <Calendar size={18} color="#058527" /> <span>오늘</span>
          </div>
          <div className={`nav-item ${activeTab === '다음' ? 'active' : ''}`} onClick={() => setActiveTab('다음')}>
            <CalendarDays size={18} color="#692FC2" /> <span>다음</span>
          </div>
          <div className={`nav-item ${activeTab === '달력' ? 'active' : ''}`} onClick={() => setActiveTab('달력')}>
          <CalendarRange size={18} color="#DC4C3E" /> <span>달력 보기</span>
          </div>

        </nav>

                  <div className="project-section">
          <div className="section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>내 프로젝트</span>
            <Plus size={15} style={{ cursor: 'pointer' }} onClick={() => setIsAddingProj(!isAddingProj)} />
          </div>

          {isAddingProj && (
            <form onSubmit={handleAddProject} className="add-project-box">
              <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                <input type="color" value={newProjColor} onChange={(e) => setNewProjColor(e.target.value)} className="color-picker-mini" />
                <input type="text" placeholder="프로젝트 이름" value={newProjName} onChange={(e) => setNewProjName(e.target.value)} className="proj-name-input" autoFocus />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px', marginTop: '6px' }}>
                <button type="button" className="btn-cancel" style={{ padding: '3px 8px', fontSize: '11px' }} onClick={() => setIsAddingProj(false)}>취소</button>
                <button type="submit" className="btn-submit" style={{ padding: '3px 8px', fontSize: '11px' }}>추가</button>
              </div>
            </form>
          )}

          {projects.map((p) => (
            <div key={p.name} className={`nav-item project-item ${activeTab === p.name ? 'active' : ''}`} onClick={() => setActiveTab(p.name)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Hash size={16} color={p.color} /> <span>{p.name}</span>
              </div>
              <Trash2 size={13} className="proj-delete-icon" onClick={(e) => handleDeleteProject(e, p)} />
            </div>
          ))}
        </div>
      </aside>

      <main className="main-content">
        <div className="content-wrapper">
          <header className="main-header">
            <h1>{activeTab}</h1>
            <span className="task-count">{filteredTodos.filter((t) => !t.completed).length}개의 할 일</span>
          </header>

          {activeTab === '달력' ? (
            <CalendarView todos={todos} onToggleTodo={toggleTodo} />
          ) : (
            <>
              <ul className="todo-list">
                {filteredTodos.map((todo) => (
                  <li key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                    <button className={`round-checkbox priority-${todo.priority} ${todo.completed ? 'checked' : ''}`} onClick={() => toggleTodo(todo)}>
                      <Check size={12} strokeWidth={3} className="check-icon" />
                    </button>
                    <div className="todo-details">
                      <div className="todo-title">{todo.title}</div>
                      {todo.desc && <div className="todo-desc">{todo.desc}</div>}
                      <div className="todo-meta">
                        {todo.date && <span className="meta-date">📅 {todo.date}</span>}
                        {todo.time && <span className="meta-time"><Clock size={12} /> {todo.time}</span>}
                        <span className="meta-project"># {todo.project} · {todo.author}</span>
                      </div>
                    </div>
                    <button className="icon-btn" style={{ background: 'none', border: 'none' }} onClick={() => deleteTodo(todo.id)}>
                      <Trash2 size={15} />
                    </button>
                  </li>
                ))}
              </ul>

              {!isAdding ? (
                <button className="inline-add-btn" onClick={() => setIsAdding(true)}>
                  <Plus size={18} className="inline-plus" /> <span>작업 추가</span>
                </button>
              ) : (
                <form className="task-editor-card" onSubmit={handleAddTodo}>
                  <input type="text" className="editor-title" placeholder="작업 이름" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} autoFocus />
                  <input type="text" className="editor-desc" placeholder="설명 또는 메모" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
                  <div className="editor-chips">
                    <TimePicker value={newTime} onChange={setNewTime} />
                    <PrioritySelect value={newPriority} onChange={setNewPriority} />
                    <ProjectSelect value={newProject} onChange={setNewProject} projects={projects} />
                  </div>
                  <div className="editor-footer">
                    <button type="button" className="btn-cancel" onClick={() => setIsAdding(false)}>취소</button>
                    <button type="submit" className="btn-submit" disabled={!newTitle.trim()}>작업 추가</button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </main>

      {authModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <form onSubmit={handleAuthSubmit} style={{ background: '#fff', padding: '24px', borderRadius: '12px', width: '320px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3>{authModal === 'login' ? '로그인' : '회원가입'}</h3>
            <input type="text" placeholder="아이디" required value={usernameInput} onChange={(e) => setUsernameInput(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ddd' }} />
            <input type="password" placeholder="비밀번호" required value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ddd' }} />
            <button type="submit" className="btn-submit" style={{ padding: '10px' }}>{authModal === 'login' ? '로그인하기' : '가입하기'}</button>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#666' }}>
              <span style={{ cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setAuthModal(authModal === 'login' ? 'signup' : 'login')}>
                {authModal === 'login' ? '회원가입하기' : '로그인하기'}
              </span>
              <span style={{ cursor: 'pointer' }} onClick={() => setAuthModal(null)}>닫기</span>
            </div>
          </form>
        </div>
      )}
      <ReminderManager todos={todos} onToggleTodo={toggleTodo} />
    </div>
  );
}

export default App;
