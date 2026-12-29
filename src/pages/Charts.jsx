
import { useEffect, useState } from "react";
import {
  ArrowUp,
  ArrowDown,
  Minus,
  Trophy,
  Star,
  BookOpen,
  Megaphone,
  MessageSquare,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getLatestTop100Chart } from "../services/charts";
import { getActiveComicSpotlights } from "../services/spotlights";
import "./Charts.css";

function formatDate(date) {
  if (!date) return "";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatCampaignDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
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

  const [spotlights, setSpotlights] = useState([]);
  const [spotlightsLoading, setSpotlightsLoading] = useState(true);
  const [spotlightsError, setSpotlightsError] = useState("");

  // Load the latest ComBox Top 100.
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

  // Load active sponsored Comic Spotlights.
  useEffect(() => {
    async function loadSpotlights() {
      try {
        const result = await getActiveComicSpotlights();
        setSpotlights(result);
      } catch (err) {
        console.error("Failed to load Comic Spotlights:", err);
        setSpotlightsError(
          "We couldn't load Comic Spotlights right now."
        );
      } finally {
        setSpotlightsLoading(false);
      }
    }

    loadSpotlights();
  }, []);

  return (
    <main className="charts-page">
      {/* HERO */}
      <section className="charts-hero">
        <div className="charts-container">
          <span className="charts-eyebrow">THE COMBOX SCOREBOARD</span>

          <h1>
            The Comics <span>Industry.</span>
            <br />
            On The Charts.
          </h1>

          <p>
            Discover the comics making waves, the creators pushing boundaries,
            and the stories shaping the African comics scene.
          </p>

          <div className="charts-hero-meta">
            <span>
              <Trophy size={16} />
              INDUSTRY RANKINGS
            </span>
            <span>CREATORS. COMICS. CULTURE.</span>
          </div>

          <nav className="charts-navigation">
            <a href="#top100">Top 100</a>
            <a href="#boxwood">BoxWood</a>
            <a href="#spotlights">Comic Spotlights</a>
            <a href="#review-monday">Review Monday</a>
          </nav>
        </div>
      </section>

      {/* TOP 100 */}
      <section className="charts-content" id="top100">
        <div className="charts-container">
          <div className="charts-section-heading">
            <div>
              <span className="charts-eyebrow">THE FLAGSHIP CHART</span>
              <h2>ComBox Top 100</h2>
              <p>
                The most influential and successful comics in the African
                comics ecosystem, ranked by ComBox.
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
            <div className="chart-message chart-error">{error}</div>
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
                We're building an independent ranking system that measures
                comic success and influence using available performance data
                and documented signals.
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
                          <div className="chart-cover-placeholder">CB</div>
                        )}

                        <div className="chart-comic-info">
                          <h3>{comic.title}</h3>
                          <p>
                            {comic.synopsis ||
                              "Discover this comic on ComBox."}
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

      {/* BOXWOOD */}
      <section
        className="charts-feature-section boxwood-section"
        id="boxwood"
      >
        <div className="charts-container">
          <div className="feature-section-heading">
            <div>
              <span className="charts-eyebrow">THE COMBOX EDITORIAL</span>
              <h2>BoxWood</h2>
              <p>
                A closer look at the creators, studios, publishers, and
                projects worth knowing about.
              </p>
            </div>

            <span className="feature-label">
              <BookOpen size={15} />
              EDITORIAL SPOTLIGHT
            </span>
          </div>

          <div className="feature-empty-card">
            <div className="feature-icon">
              <BookOpen size={28} />
            </div>

            <div>
              <h3>Every creator has a story.</h3>
              <p>
                BoxWood brings those stories to the forefront. Meet the people
                building the African comics industry and discover the work
                behind their worlds.
              </p>
              <span className="coming-soon-label">
                EDITORIAL FEATURES COMING SOON
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* COMIC SPOTLIGHTS */}
      <section className="charts-feature-section" id="spotlights">
        <div className="charts-container">
          <div className="feature-section-heading">
            <div>
              <span className="charts-eyebrow">DISCOVER SOMETHING NEW</span>
              <h2>Comic Spotlights</h2>
              <p>
                Discover comics, explore new worlds, and find your next
                favourite story.
              </p>
            </div>

            <span className="feature-label sponsored-label">
              <Megaphone size={15} />
              SPONSORED FEATURES
            </span>
          </div>

          {spotlightsLoading ? (
            <div className="spotlight-message">
              Loading Comic Spotlights...
            </div>
          ) : spotlightsError ? (
            <div className="spotlight-message spotlight-error">
              {spotlightsError}
            </div>
          ) : spotlights.length === 0 ? (
            <div className="feature-empty-card">
              <div className="feature-icon spotlight-icon">
                <Star size={28} />
              </div>

              <div>
                <h3>Put your comic in the spotlight.</h3>
                <p>
                  Comic Spotlights give creators and publishers a dedicated
                  space to promote their work and reach new readers.
                  Sponsored placements will be clearly labelled and will not
                  affect the ComBox Top 100 ranking.
                </p>
                <span className="coming-soon-label">
                  NO ACTIVE SPONSORED PLACEMENTS
                </span>
              </div>
            </div>
          ) : (
            <div className="spotlight-grid">
              {spotlights.map((spotlight) => {
                const comic = spotlight.comic;
                const image =
                  spotlight.image_url || comic?.cover_image_url;

                const destination =
                  spotlight.destination_url ||
                  (comic?.slug ? `/comics/${comic.slug}` : null);

                return (
                  <article
                    className="spotlight-card"
                    key={spotlight.id}
                  >
                    <div className="spotlight-image-wrap">
                      {image ? (
                        <img
                          src={image}
                          alt={spotlight.title}
                          className="spotlight-image"
                        />
                      ) : (
                        <div className="spotlight-image-placeholder">
                          <Star size={32} />
                          <span>COMBOX SPOTLIGHT</span>
                        </div>
                      )}

                      <span className="spotlight-sponsored-badge">
                        <Megaphone size={12} />
                        SPONSORED
                      </span>
                    </div>

                    <div className="spotlight-card-content">
                      {comic?.title && (
                        <span className="spotlight-comic-name">
                          {comic.title}
                        </span>
                      )}

                      <h3>{spotlight.title}</h3>

                      <p>
                        {spotlight.description ||
                          comic?.synopsis ||
                          "Discover this featured comic on ComBox."}
                      </p>

                      <div className="spotlight-card-footer">
                        <span>
                          {formatCampaignDate(spotlight.ends_at)
                            ? `Until ${formatCampaignDate(
                                spotlight.ends_at
                              )}`
                            : "Featured comic"}
                        </span>

                        {destination ? (
                          destination.startsWith("/") ? (
                            <Link
                              to={destination}
                              className="spotlight-visit-link"
                            >
                              Discover <ArrowRight size={15} />
                            </Link>
                          ) : (
                            <a
                              href={destination}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="spotlight-visit-link"
                            >
                              Discover <ExternalLink size={14} />
                            </a>
                          )
                        ) : null}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* REVIEW MONDAY */}
      <section
        className="charts-feature-section review-section"
        id="review-monday"
      >
        <div className="charts-container">
          <div className="feature-section-heading">
            <div>
              <span className="charts-eyebrow">THE COMBOX COMMUNITY</span>
              <h2>Review Monday</h2>
              <p>
                One day. New reviews. Fresh opinions. More comics worth
                discovering.
              </p>
            </div>

            <span className="feature-label review-label">
              <MessageSquare size={15} />
              COMMUNITY REVIEWS
            </span>
          </div>

          <div className="review-monday-card">
            <div className="review-monday-content">
              <span className="review-day">EVERY MONDAY</span>
              <h3>Read it. Rate it. Talk about it.</h3>
              <p>
                Review Monday is ComBox's weekly space for readers and
                administrators to share honest opinions about comics.
                New reviews will be open for submission on Mondays.
              </p>
            </div>

            <div className="review-monday-side">
              <MessageSquare size={35} />
              <span>YOUR VOICE</span>
              <strong>Matters.</strong>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER CTA */}
      <section className="charts-bottom-cta">
        <div className="charts-container">
          <span className="charts-eyebrow">BE PART OF THE MOVEMENT</span>
          <h2>A bigger industry starts with being seen.</h2>
          <p>
            Discover comics, follow creators, and help build a stronger
            comics ecosystem.
          </p>

          <Link to="/comics" className="charts-cta-link">
            Explore Comics <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Charts;
