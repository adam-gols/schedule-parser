import { useEffect, useState } from 'react';
import type { KahunaCompetitionSummary, KahunaSyncResult, SyncProvider } from '@shared/types';

type WizardStep = 'provider' | 'competition' | 'result';

function formatCompetitionDates(startDate: string, endDate: string): string {
  const start = new Date(startDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const end = new Date(endDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return start === end ? start : `${start} – ${end}`;
}

export function SyncWizard() {
  const [step, setStep] = useState<WizardStep>('provider');
  const [providers, setProviders] = useState<SyncProvider[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [competitions, setCompetitions] = useState<KahunaCompetitionSummary[]>([]);
  const [selectedCompetitionId, setSelectedCompetitionId] = useState<string | null>(null);
  const [syncResult, setSyncResult] = useState<KahunaSyncResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void loadProviders();
  }, []);

  async function loadProviders() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/sync/providers');
      if (!response.ok) {
        throw new Error('Failed to load sync providers');
      }

      const data = await response.json();
      setProviders(data.providers ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load providers');
    } finally {
      setLoading(false);
    }
  }

  async function selectProvider(providerId: string) {
    const provider = providers.find((item) => item.id === providerId);
    if (!provider?.available) {
      return;
    }

    setSelectedProvider(providerId);
    setError(null);

    if (providerId !== 'kahuna-events') {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/kahuna/competitions');
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error ?? 'Failed to load Kahuna events');
      }

      const data = await response.json();
      setCompetitions(data.competitions ?? []);
      setStep('competition');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }

  async function uploadToAirtable() {
    if (!selectedCompetitionId) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/kahuna/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ competitionId: selectedCompetitionId }),
      });

      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(body.error ?? 'Upload to Airtable failed');
      }

      setSyncResult(body as KahunaSyncResult);
      setStep('result');
    } catch (syncError) {
      setError(syncError instanceof Error ? syncError.message : 'Upload failed');
    } finally {
      setLoading(false);
    }
  }

  function resetWizard() {
    setStep('provider');
    setSelectedProvider(null);
    setCompetitions([]);
    setSelectedCompetitionId(null);
    setSyncResult(null);
    setError(null);
  }

  const selectedCompetition = competitions.find((item) => item.id === selectedCompetitionId);

  return (
    <section className="card">
      <h2>Upload schedule to Airtable</h2>
      <p className="muted">
        Choose an event source, pick a competition, and sync game rows into your Airtable base.
      </p>

      {step === 'provider' ? (
        <div className="wizard-step">
          <h3>What kind of event?</h3>
          <div className="provider-grid">
            {providers.map((provider) => (
              <button
                key={provider.id}
                type="button"
                className={`provider-card${provider.available ? '' : ' provider-card--disabled'}${
                  selectedProvider === provider.id ? ' provider-card--selected' : ''
                }`}
                disabled={!provider.available || loading}
                onClick={() => void selectProvider(provider.id)}
              >
                <strong>{provider.name}</strong>
                <span className="muted">{provider.description}</span>
                {!provider.available && provider.unavailableReason ? (
                  <span className="provider-hint">{provider.unavailableReason}</span>
                ) : null}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {step === 'competition' ? (
        <div className="wizard-step">
          <div className="wizard-toolbar">
            <button type="button" className="link-button" onClick={resetWizard}>
              ← Back
            </button>
            <span className="muted">Kahuna Events</span>
          </div>

          <h3>Select an event</h3>
          {competitions.length === 0 ? (
            <p className="muted">No competitions found for this tenant.</p>
          ) : (
            <ul className="competition-list">
              {competitions.map((competition) => (
                <li key={competition.id}>
                  <label className="competition-option">
                    <input
                      type="radio"
                      name="competition"
                      value={competition.id}
                      checked={selectedCompetitionId === competition.id}
                      onChange={() => setSelectedCompetitionId(competition.id)}
                    />
                    <span>
                      <strong>{competition.title}</strong>
                      <span className="muted">
                        {formatCompetitionDates(competition.startDate, competition.endDate)}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            className="gols-btn-primary"
            disabled={!selectedCompetitionId || loading}
            onClick={() => void uploadToAirtable()}
          >
            {loading ? 'Uploading…' : 'Upload to Airtable'}
          </button>
        </div>
      ) : null}

      {step === 'result' && syncResult ? (
        <div className="wizard-step">
          <h3>Upload complete</h3>
          <p>
            <strong>{syncResult.competitionTitle}</strong> — {syncResult.matchCount} games
            processed.
          </p>
          <ul className="result-stats">
            <li>{syncResult.created} created</li>
            <li>{syncResult.updated} updated</li>
            {syncResult.skipped > 0 ? <li>{syncResult.skipped} skipped (no game ID)</li> : null}
          </ul>
          <div className="wizard-actions">
            <button type="button" className="gols-btn-primary" onClick={resetWizard}>
              Upload another event
            </button>
          </div>
        </div>
      ) : null}

      {loading && step !== 'competition' ? <p className="muted">Loading…</p> : null}
      {loading && step === 'competition' && !syncResult ? (
        <p className="muted">Syncing {selectedCompetition?.title ?? 'event'} to Airtable…</p>
      ) : null}
      {error ? <p className="error">{error}</p> : null}
    </section>
  );
}
