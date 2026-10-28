import { useEffect, useState } from 'react';
import { api } from './api.js';

const COLUMNS = [
  { id: 'todo', label: 'To do', empty: 'Add a task to start the list.' },
  { id: 'doing', label: 'Doing', empty: 'Move a task here when you start it.' },
  { id: 'done', label: 'Done', empty: 'Finished tasks land here.' },
];

function formatAdded(iso) {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function TaskCard({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [notes, setNotes] = useState(task.notes);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setTitle(task.title);
    setNotes(task.notes);
  }, [task.title, task.notes]);

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await onUpdate(task.id, { title, notes });
      setEditing(false);
    } finally {
      setBusy(false);
    }
  }

  if (editing) {
    return (
      <form className="card card-edit" onSubmit={save}>
        <label>
          Title
          <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} required />
        </label>
        <label>
          Notes
          <textarea value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={2000} rows={3} />
        </label>
        <div className="card-actions">
          <button type="submit" disabled={busy || !title.trim()}>Save</button>
          <button type="button" className="ghost" onClick={() => setEditing(false)}>Cancel</button>
        </div>
      </form>
    );
  }

  return (
    <article className={`card status-${task.status}`}>
      <h3>{task.title}</h3>
      {task.notes ? <p>{task.notes}</p> : null}
      <p className="meta">Added {formatAdded(task.createdAt)}</p>
      <div className="card-actions">
        <label className="status-label">
          <span className="sr-only">Status for {task.title}</span>
          <select
            value={task.status}
            aria-label={`Status for ${task.title}`}
            onChange={(event) => onUpdate(task.id, { status: event.target.value })}
          >
            <option value="todo">To do</option>
            <option value="doing">Doing</option>
            <option value="done">Done</option>
          </select>
        </label>
        <button type="button" className="ghost" onClick={() => setEditing(true)}>Edit</button>
        <button type="button" className="ghost danger" onClick={() => onDelete(task)}>Delete</button>
      </div>
    </article>
  );
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    try {
      const data = await api.list();
      setTasks(data.tasks);
      setError('');
    } catch (err) {
      setError(err.message === 'Failed to fetch'
        ? 'The API is not running. Start it with npm run dev, then refresh.'
        : err.message);
    } finally {
      setLoading(false);
    }
  }
