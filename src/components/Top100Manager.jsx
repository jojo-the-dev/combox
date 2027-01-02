
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  generateTop100Draft,
  getLatestTop100Run,
  getTop100Run,
} from "../services/top100";
import "./Top100Manager.css";

function Top100Manager() {
  const { isAdmin, adminLoading } = useAuth();

  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadLatestRun = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getLatestTop100Run();
      setDraft(result);
    } catch (err) {
      console.error("Top 100 loading error:", err);
      setError(err.message || "Unable to load the latest ranking.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!adminLoading && isAdmin) {
      loadLatestRun();
    } else if (!adminLoading) {
      setLoading(false);
    }
  }, [adminLoading, isAdmin, loadLatestRun]);

  async function handleGenerateDraft() {
    setGenerating(true);
    setError("");
    setSuccess("");

    try {
      const result = await generateTop100Draft();

      const ranking = await getTop100Run(result.ranking_run_id);

      setDraft(ranking);
      setSuccess("A new Top 100 draft has been generated successfully.");
    } catch (err) {
      console.error("Top 100 generation error:", err);
      setError(err.message || "Unable to generate the ranking draft.");
    } finally {
      setGenerating(false);
    }
  }

  if (adminLoading) {
    return null;
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <section className="top100-manager">
      <div className="top100-manager-header">
        <div>
          <span className="top100-eyebrow">RANKING CONTROL</span>
          <h2>ComBox Top 100</h2>
          <p>
            Generate and inspect ranking drafts before they are published.
          </p>
        </div>

        <button
          type="button"
          className="top100-generate-button"
          onClick={handleGenerateDraft}
          disabled={generating}
        >
          {generating ? "Generating..." : "Generate New Draft"}
        </button>
      </div>

      {error && (
        <div className="top100-message top100-error">
          {error}
        </div>
      )}

      {success && (
        <div className="top100-message top100-success">
          {success}
        </div>
      )}

      {loading ? (
        <p className="top100-loading">Loading ranking data...</p>
      ) : !draft ? (
        <div className="top100-empty">
          <h3>No ranking runs yet</h3>
          <p>
            Generate a draft when the chart has enough approved series
            and ranking activity.
          </p>
        </div>
      ) : (
        <>
          <div className="top100-run-summary">
            <div>
              <span className="top100-summary-label">Status</span>
              <strong className={`top100-status status-${draft.run.status}`}>
                {draft.run.status}
              </strong>
            </div>

            <div>
              <span className="top100-summary-label">Ranking period</span>
              <strong>
                {draft.run.period_start} to {draft.run.period_end}
              </strong>
            </div>

            <div>
              <span className="top100-summary-label">Algorithm</span>
              <strong>{draft.run.algorithm_version}</strong>
            </div>

            <div>
              <span className="top100-summary-label">Entries</span>
              <strong>{draft.entries.length} / 100</strong>
            </div>
          </div>

          <div className="top100-table-heading">
            <div>
              <h3>Ranking entries</h3>
              <p>
                This is an administrative draft. It is not publicly published.
              </p>
            </div>

            <button
              type="button"
              className="top100-refresh-button"
              onClick={loadLatestRun}
              disabled={loading}
            >
              Refresh
            </button>
          </div>

          {draft.entries.length === 0 ? (
            <div className="top100-empty">
              This ranking run has no entries.
            </div>
          ) : (
            <div className="top100-table-wrap">
              <table className="top100-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Series</th>
                    <th>Score</th>
                    <th>Previous rank</th>
                    <th>Score breakdown</th>
                  </tr>
                </thead>

                <tbody>
                  {draft.entries.map((entry) => (
                    <tr key={entry.id}>
                      <td className="top100-rank">
                        {entry.rank_position}
                      </td>

                      <td>
                        <div className="top100-series-cell">
                          {entry.comic?.cover_image_url ? (
                            <img
                              src={entry.comic.cover_image_url}
                              alt=""
                              className="top100-cover"
                            />
                          ) : (
                            <div className="top100-cover-placeholder">
                              No cover
                            </div>
                          )}

                          <strong>
                            {entry.comic?.title || "Unknown series"}
                          </strong>
                        </div>
                      </td>

                      <td className="top100-score">
                        {Number(entry.score).toFixed(2)}
                      </td>

                      <td>
                        {entry.previous_rank ?? "—"}
                      </td>

                      <td>
                        <details className="top100-breakdown">
                          <summary>View details</summary>
                          <pre>
                            {JSON.stringify(
                              entry.score_breakdown,
                              null,
                              2
                            )}
                          </pre>

                          {entry.source_confidence !== null && (
                            <p>
                              Source confidence:{" "}
                              {Number(entry.source_confidence).toFixed(2)}
                            </p>
                          )}
                        </details>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default Top100Manager;
