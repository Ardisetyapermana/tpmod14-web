import { FormEvent, useEffect, useState } from 'react';
import { createTask, fetchTasks, login, type Priority, type Task } from './lib/api';

const TOKEN_KEY = 'tpmod13_token';

export default function App() {
  const [token, setToken] = useState<string>(
    () => localStorage.getItem(TOKEN_KEY) ?? '',
  );
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('password123');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [taskError, setTaskError] = useState('');
  const [taskLoading, setTaskLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      setTasks([]);
      return;
    }

    let cancelled = false;
    fetchTasks(token)
      .then((data) => {
        if (!cancelled) setTasks(data);
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setTaskError(err.message);
          if (err.message.toLowerCase().includes('token')) {
            handleLogout();
          }
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await login(username, password);
      localStorage.setItem(TOKEN_KEY, res.access_token);
      setToken(res.access_token);
    } catch (err) {
      setAuthError((err as Error).message);
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
    setTasks([]);
  }

  async function handleCreateTask(e: FormEvent) {
    e.preventDefault();
    setTaskError('');
    setTaskLoading(true);
    try {
      const created = await createTask(token, {
        title,
        description: description.trim() || undefined,
        priority,
      });
      setTasks((prev) => [created, ...prev]);
      setTitle('');
      setDescription('');
      setPriority('medium');
    } catch (err) {
      setTaskError((err as Error).message);
    } finally {
      setTaskLoading(false);
    }
  }

  if (!token) {
    return (
      <main className="container">
        <section className="card auth-card">
          <h1>Task Manager</h1>
          <p className="subtitle">Login untuk mengelola daftar task Anda.</p>

          <form onSubmit={handleLogin} className="form">
            <label>
              Username
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            {authError && <p className="error">{authError}</p>}

            <button type="submit" disabled={authLoading}>
              {authLoading ? 'Memproses...' : 'Login'}
            </button>
          </form>

          <p className="hint">
            Akun demo: <code>admin</code> / <code>password123</code>
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="container">
      <header className="topbar">
        <div>
          <h1>Task Manager</h1>
          <p className="subtitle">TP Modul 13 — Siap untuk integrasi AI</p>
        </div>
        <button type="button" className="btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <section className="card">
        <h2>Tambah Task Baru</h2>
        <form onSubmit={handleCreateTask} className="form">
          <label>
            Judul
            <input
              type="text"
              placeholder="Contoh: Selesaikan laporan praktikum"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              minLength={3}
              maxLength={200}
              required
            />
          </label>

          <label>
            Deskripsi (opsional)
            <textarea
              rows={3}
              placeholder="Detail tugas atau tenggat waktu..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={500}
            />
          </label>

          <label>
            Prioritas
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>

          {taskError && <p className="error">{taskError}</p>}

          <button type="submit" disabled={taskLoading}>
            {taskLoading ? 'Menyimpan...' : 'Tambah Task'}
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Daftar Task ({tasks.length})</h2>
        {tasks.length === 0 ? (
          <p className="empty">Belum ada task. Tambahkan task pertama Anda di atas.</p>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id} className="task-item">
                <div className="task-header">
                  <strong>{task.title}</strong>
                  <span className={`badge badge-${task.priority}`}>
                    {task.priority}
                  </span>
                </div>
                {task.description && (
                  <p className="task-desc">{task.description}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
