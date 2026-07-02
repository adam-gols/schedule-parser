import { FormEvent, useEffect, useState } from 'react';
import type { HealthResponse, SheetSource } from '@shared/types';
import { Logo } from './components/Logo';
import { SyncWizard } from './components/SyncWizard';
import './App.css';

type FormState = {
  name: string;
  spreadsheetId: string;
  sheetName: string;
};

const emptyForm: FormState = {
  name: '',
  spreadsheetId: '',
  sheetName: 'Sheet1',
};

export function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [sources, setSources] = useState<SheetSource[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    setError(null);

    const maxAttempts = 5;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const [healthRes, sourcesRes] = await Promise.all([
          fetch('/health'),
          fetch('/api/sources'),
        ]);

        if (!healthRes.ok) {
          throw new Error('API health check failed');
        }

        setHealth(await healthRes.json());

        if (sourcesRes.ok) {
          setSources(await sourcesRes.json());
        }

        setLoading(false);
        return;
      } catch (loadError) {
        if (attempt < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
          continue;
        }

        setError(loadError instanceof Error ? loadError.message : 'Failed to load data');
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    const response = await fetch('/api/sources', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      setError(body.error ?? 'Failed to save source');
      return;
    }

    setForm(emptyForm);
    await loadData();
  }

  return (
    <div className="app">
      <header className="header">
        <div className="brand-lockup">
          <Logo variant="primary" height={36} />
          <h1>Schedule Scout</h1>
        </div>
        {health ? <span className="status-pill">API {health.status}</span> : null}
      </header>

      <main className="main">
        <p className="muted">
          Upload competition schedules to Airtable from Kahuna Events and other sources.
        </p>

        {loading ? <p className="muted">Loading…</p> : null}
        {error ? (
          <p className="error">
            {error}{' '}
            <button type="button" className="link-button" onClick={() => void loadData()}>
              Retry
            </button>
          </p>
        ) : null}

        <SyncWizard />

        <section className="card">
          <h2>Connected sources</h2>
          {sources.length === 0 ? (
            <p className="muted">No Google Sheet sources yet. Add one below.</p>
          ) : (
            <ul className="source-list">
              {sources.map((source) => (
                <li key={source.id}>
                  <strong>{source.name}</strong>
                  <div className="muted">
                    Spreadsheet {source.spreadsheetId} · Sheet {source.sheetName}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <h2>Add Google Sheet source</h2>
          <form className="source-form" onSubmit={handleSubmit}>
            <label>
              Display name
              <input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Spring schedule"
                required
              />
            </label>
            <label>
              Spreadsheet ID
              <input
                value={form.spreadsheetId}
                onChange={(event) => setForm({ ...form, spreadsheetId: event.target.value })}
                placeholder="1abc..."
                required
              />
            </label>
            <label>
              Sheet name
              <input
                value={form.sheetName}
                onChange={(event) => setForm({ ...form, sheetName: event.target.value })}
              />
            </label>
            <button type="submit" className="gols-btn-primary">
              Save source
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
