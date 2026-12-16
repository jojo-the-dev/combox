
import { useEffect, useState } from "react";
import { ArrowUp, ArrowDown, Minus, Trophy } from "lucide-react";
import { getLatestTop100Chart } from "../services/charts";
import "./Charts.css";
import { Link } from "react-router-dom";

function formatDate(date) {
  if (!date) return "";

  return new Date(`${date}T00:00:00`).toLocaleDateString(
    "en-GB",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
}

function getMovement(entry) {
  if (!entry.previous_rank) {
    return {
      label: "NEW",
      type: "new",
      icon: null,
    };
  }

  const difference = entry.previous_rank - entry.rank_position;

  if (difference > 0) {
    return {
      label: difference,
      type: "up",
      icon: <ArrowUp size={14} />,
    };
  }

  if (difference < 0) {
    return {
      label: Math.abs(difference),
      type: "down",
      icon: <ArrowDown size={14} />,
    };
  }

  return {
    label: "—",
    type: "same",
    icon: <Minus size={14} />,
  };
}

function Charts() {
  const [chart, setChart] = useState(null);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadChart() {
      try {
        const result = await getLatestTop100Chart();

        setChart(result.chart);
        setEntries(result.entries);
      } catch (err) {
        console.error("Failed to load ComBox chart:", err);
        setError("We couldn't load the charts right now.");
      } finally {
        setLoading(false);
      }
    }

    loadChart();
  }, []);

  return (
    <main className="charts-page">

      {/* CHART HERO */}
      <section className="charts-hero">
        <div className="charts-container">
          <span className="charts-eyebrow">
            THE COMBOX SCOREBOARD
          </span>

          <h1>
            ComBox <span>Top 100</span>
          </h1>

          <p>
            The comics getting attention. The creators making moves.
            Discover the stories shaping the Nigerian comics scene.
          </p>

          <div className="charts-hero-meta">
            <span>
              <Trophy size={16} />
              100 RANKING POSITIONS
            </span>
            <span>COMBOX CHARTS</span>
          </div>
        </div>
      </section>

      {/* CHART CONTENT */}
      <section className="charts-content">
        <div className="charts-container">

          <div className="charts-section-heading">
            <div>
              <span className="charts-eyebrow">
                THE RANKINGS
              </span>
              <h2>Top 100 Comics</h2>
              <p>
                A snapshot of comic performance across eligible platforms.
              </p>
            </div>

            {chart && (
              <div className="chart-period">
                <span>CHART PERIOD</span>
                <strong>
                  {formatDate(chart.period_start)} –{" "}
                  {formatDate(chart.period_end)}
                </strong>
              </div>
            )}
          </div>

          {loading ? (
            <div className="chart-message">
              Loading ComBox rankings...
            </div>
          ) : error ? (
            <div className="chart-message chart-error">
              {error}
            </div>
          ) : !chart || entries.length === 0 ? (
            <div className="chart-empty-state">
              <div className="chart-empty-icon">
                <Trophy size={30} />
              </div>

              <span className="charts-eyebrow">
                THE FIRST CHART IS ON THE WAY
              </span>

              <h3>The rankings are being prepared.</h3>

              <p>
                We're building a reliable ranking system that measures
                comic performance across eligible platforms.
                The ComBox Top 100 will appear here once the first
                chart has been calculated and published.
              </p>

              <span className="chart-empty-note">
                NO RANKINGS PUBLISHED YET
              </span>
            </div>
          ) : (
            <>
              <div className="chart-table-heading">
                <span>RANK</span>
                <span>COMIC</span>
                <span>SCORE</span>
                <span>MOVEMENT</span>
              </div>

              <div className="chart-list">
                {entries.map((entry) => {
                  const movement = getMovement(entry);
                  const comic = entry.comic;

                  return (
                    <Link
                    to={`/comics/${comic.slug}`}
                    className="chart-row"
                    key={entry.id}
                    >
                      <div className="chart-rank">
                        {String(entry.rank_position).padStart(2, "0")}
                      </div>

                      <div className="chart-comic">
                        {comic.cover_image_url ? (
                          <img
                            src={comic.cover_image_url}
                            alt={`${comic.title} cover`}
                          />
                        ) : (
                          <div className="chart-cover-placeholder">
                            CB
                          </div>
                        )}

                        <div className="chart-comic-info">
                          <h3>{comic.title}</h3>
                          <p>
                            {comic.synopsis || "Discover this comic on ComBox."}
                          </p>
                        </div>
                      </div>

                      <div className="chart-score">
                        {Number(entry.score).toFixed(1)}
                      </div>

                      <div className={`chart-movement ${movement.type}`}>
                        {movement.icon}
                        <span>{movement.label}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <p className="chart-results-count">
                Showing {entries.length} of 100 ranking positions
              </p>
            </>
          )}

        </div>
      </section>

    </main>
  );
}

export default Charts;
