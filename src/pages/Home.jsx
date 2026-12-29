
import "./Home.css";
import { useEffect, useState } from "react";
import {
  Trophy,
  Star,
  BookOpen,
  MessageSquare,
  ArrowRight,
  Megaphone,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getPublishedComics } from "../services/comics";
import { getLatestTop100Chart } from "../services/charts";

function Home() {
  const [comics, setComics] = useState([]);
  const [loadingComics, setLoadingComics] = useState(true);
  const [comicError, setComicError] = useState(null);

  const [chart, setChart] = useState(null);
  const [chartEntries, setChartEntries] = useState([]);
  const [loadingChart, setLoadingChart] = useState(true);
  const [chartError, setChartError] = useState("");

  useEffect(() => {
    async function loadComics() {
      try {
        const data = await getPublishedComics();
        setComics(data);
      } catch (error) {
        console.error("Failed to load comics:", error);
        setComicError("Unable to load comics right now.");
      } finally {
        setLoadingComics(false);
      }
    }

    async function loadChart() {
      try {
        const result = await getLatestTop100Chart();
        setChart(result.chart);
        setChartEntries(result.entries || []);
      } catch (error) {
        console.error("Failed to load ComBox Top 100:", error);
        setChartError("Unable to load the rankings right now.");
      } finally {
        setLoadingChart(false);
      }
    }

    loadComics();
    loadChart();
  }, []);

  function getMovement(entry) {
    if (!entry.previous_rank) {
      return { label: "NEW", type: "new" };
    }

    const difference = entry.previous_rank - entry.rank_position;

    if (difference > 0) {
      return { label: `▲ ${difference}`, type: "up" };
    }

    if (difference < 0) {
      return { label: `▼ ${Math.abs(difference)}`, type: "down" };
    }

    return { label: "—", type: "same" };
  }

  return (
    <main className="home-page">
      {/* HERO */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-label">
            THE HOME OF AFRICAN COMICS
          </span>

          <h1>
            Discover the comics.
            <span> Discover the creators.</span>
          </h1>

          <p>
            Explore original African comics, discover the people creating
            them, and follow the stories shaping the industry.
          </p>

          <div className="hero-buttons">
            <Link to="/charts" className="hero-primary-button">
              Explore the Charts
            </Link>

            <Link to="/portfolios" className="hero-secondary-button">
              Discover Creators
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="comic-showcase">
            <div className="comic-cover cover-one">
              <img src="/covers/akogun.jpg" alt="Akogun comic cover" />
            </div>

            <div className="comic-cover cover-two">
              <img
                src="/covers/celestial eyes.jpg"
                alt="Celestial Eyes comic cover"
              />
            </div>

            <div className="comic-cover cover-three">
              <img src="/covers/e.x.o.jpg" alt="E.X.O comic cover" />
            </div>

            <div className="comic-cover cover-four">
              <img src="/covers/g.prime.jpg" alt="G.Prime comic cover" />
            </div>

            <div className="showcase-label">
              <span>THE COMBOX COLLECTION</span>
              <p>Discover your next favourite story.</p>
            </div>
          </div>
        </div>
      </section>

      {/* COMBOX TOP 100 */}
      <section className="top100-section">
        <div className="top100-container">
          <div className="top100-heading">
            <div>
              <span className="section-eyebrow">
                THE FLAGSHIP INDUSTRY CHART
              </span>

              <h2>
                ComBox <span>Top 100</span>
              </h2>

              <p>
                The most influential and successful comics in the African
                comics ecosystem, ranked by ComBox.
              </p>
            </div>

            <Link to="/charts" className="top100-view-all">
              View full chart <span>→</span>
            </Link>
          </div>

          {loadingChart ? (
            <div className="home-chart-message">
              Loading ComBox rankings...
            </div>
          ) : chartError ? (
            <div className="home-chart-message home-chart-error">
              {chartError}
            </div>
          ) : !chart || chartEntries.length === 0 ? (
            <div className="home-chart-empty">
              <Trophy size={28} />

              <h3>The first chart is on the way.</h3>

              <p>
                We're building an independent ranking system to measure
                comic success and influence. The ComBox Top 100 will
                appear here when the first chart is published.
              </p>

              <span>NO RANKINGS PUBLISHED YET</span>
            </div>
          ) : (
            <div className="top100-list">
              {chartEntries.slice(0, 5).map((entry) => {
                const comic = entry.comic;
                const movement = getMovement(entry);

                return (
                  <Link
                    to={`/comics/${comic.slug}`}
                    className="top100-item"
                    key={entry.id}
                  >
                    <div className="comic-rank">
                      {String(entry.rank_position).padStart(2, "0")}
                    </div>

                    <div className="top100-cover">
                      {comic.cover_image_url ? (
                        <img
                          src={comic.cover_image_url}
                          alt={`${comic.title} cover`}
                        />
                      ) : (
                        <div className="home-cover-placeholder">CB</div>
                      )}
                    </div>

                    <div className="top100-info">
                      <h3>{comic.title}</h3>
                      <p>
                        {comic.synopsis || "Discover this comic on ComBox."}
                      </p>
                    </div>

                    <div className={`comic-movement ${movement.type}`}>
                      {movement.label}
                    </div>

                    <div className="top100-arrow">→</div>
                  </Link>
                );
              })}
            </div>
          )}

          <div className="top100-footer">
            <span>COMBOX TOP 100</span>
            {chart && <span>OFFICIAL CHART</span>}
          </div>
        </div>
      </section>

      {/* COMIC SPOTLIGHTS */}
      <section className="trending-section">
        <div className="trending-container">
          <div className="trending-heading">
            <div>
              <span className="section-eyebrow">
                DISCOVER SOMETHING NEW
              </span>

              <h2>
                Comic <span>Spotlights</span>
              </h2>

              <p>
                Find your next favourite comic. Explore new worlds,
                discover fresh stories, and support the creators behind them.
              </p>
            </div>

            <Link to="/charts#spotlights" className="trending-view-all">
              View Spotlights <span>→</span>
            </Link>
          </div>

          {loadingComics ? (
            <p className="comics-message">Loading comics...</p>
          ) : comicError ? (
            <p className="comics-message comics-error">{comicError}</p>
          ) : comics.length === 0 ? (
            <div className="spotlights-empty">
              <Star size={28} />

              <h3>Great stories deserve the spotlight.</h3>

              <p>
                Comic Spotlights will help readers discover comics
                and give creators a new way to promote their work.
              </p>

              <Link to="/charts#spotlights">
                Learn about Comic Spotlights <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="trending-grid">
              {comics.slice(0, 4).map((comic) => (
                <Link
                  to={`/comics/${comic.slug}`}
                  className="trending-card"
                  key={comic.id}
                >
                  <div className="trending-image">
                    {comic.cover_image_url ? (
                      <img
                        src={comic.cover_image_url}
                        alt={`${comic.title} comic cover`}
                      />
                    ) : (
                      <div className="trending-image-placeholder">
                        <span>COMBOX</span>
                        <p>{comic.title}</p>
                      </div>
                    )}

                    <span className="trending-tag">
                      <span className="trending-dot"></span>
                      COMIC SPOTLIGHT
                    </span>
                  </div>

                  <div className="trending-card-info">
                    <span className="trending-category">
                      {comic.country_code === "NG"
                        ? "NIGERIAN COMIC"
                        : "AFRICAN COMIC"}
                    </span>

                    <h3>{comic.title}</h3>

                    <p>
                      {comic.synopsis || "Discover this comic on ComBox."}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="spotlights-promo-note">
            <Megaphone size={18} />

            <p>
              Want more readers to discover your comic?
              <strong> Sponsored Spotlights are coming soon.</strong>
              All sponsored placements will be labelled and will not
              influence the ComBox Top 100.
            </p>
          </div>
        </div>
      </section>

      {/* BOXWOOD */}
      <section className="boxwood-section">
        <div className="boxwood-container">
          <div className="boxwood-heading">
            <div>
              <span className="section-eyebrow">
                THE COMBOX EDITORIAL
              </span>

              <h2>
                Welcome to <span>BoxWood.</span>
              </h2>

              <p>
                Meet the creators, studios and publishers shaping
                the African comics industry.
              </p>
            </div>

            <Link to="/portfolios" className="boxwood-view-all">
              Explore portfolios <span>→</span>
            </Link>
          </div>

          <div className="boxwood-grid">
            {[
              {
                id: 1,
                name: "Creators",
                type: "COMIC CREATORS",
                initials: "CR",
                description:
                  "Meet the creative minds bringing original African stories to life.",
              },
              {
                id: 2,
                name: "Studios",
                type: "COMIC STUDIOS",
                initials: "ST",
                description:
                  "Discover the studios developing new worlds and unforgettable characters.",
              },
              {
                id: 3,
                name: "Publishers",
                type: "PUBLISHERS",
                initials: "PB",
                description:
                  "Explore the publishers helping African comics reach more readers.",
              },
            ].map((item) => (
              <article className="boxwood-card" key={item.id}>
                <div className="boxwood-card-top">
                  <span className="boxwood-label">
                    BOXWOOD SPOTLIGHT
                  </span>

                  <div className="boxwood-avatar">{item.initials}</div>

                  <span className="boxwood-type">{item.type}</span>
                </div>

                <div className="boxwood-card-info">
                  <h3>{item.name}</h3>

                  <p>{item.description}</p>

                  <Link to="/portfolios" className="boxwood-link">
                    Discover {item.name.toLowerCase()} <span>→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="boxwood-bottom">
            <p>Every great comic universe starts with a creator.</p>

            <Link to="/portfolios">
              Discover the people behind the stories
            </Link>
          </div>
        </div>
      </section>

      {/* REVIEW MONDAY */}
      <section className="review-monday-home">
        <div className="review-monday-container">
          <div className="review-monday-copy">
            <span className="section-eyebrow">
              THE COMBOX COMMUNITY
            </span>

            <h2>
              Every Monday, <span>the readers speak.</span>
            </h2>

            <p>
              Review Monday is our weekly space for readers and
              administrators to share honest opinions about comics.
              Read reviews, discover new stories, and join the conversation.
            </p>

            <Link to="/charts#review-monday" className="review-home-link">
              Discover Review Monday <ArrowRight size={17} />
            </Link>
          </div>

          <div className="review-monday-visual">
            <MessageSquare size={35} />

            <span>REVIEW MONDAY</span>

            <h3>Read it.<br />Rate it.<br />Talk about it.</h3>

            <div className="review-day-tag">EVERY MONDAY</div>
          </div>
        </div>
      </section>

      {/* JOIN COMBOX */}
      <section className="join-combox-section">
        <div className="join-combox-container">
          <div className="join-combox-heading">
            <span className="join-eyebrow">
              THE FUTURE OF AFRICAN COMICS
            </span>

            <h2>
              The stories are being told.
              <span> Be part of the movement.</span>
            </h2>

            <p>
              Whether you're here to discover great stories or share
              the ones you're creating, there's a place for you at ComBox.
            </p>
          </div>

          <div className="join-combox-grid">
            <div className="join-card reader-card">
              <div className="join-card-icon">
                <span>01</span>
              </div>

              <span className="join-card-label">FOR READERS</span>

              <h3>Find your next favourite story.</h3>

              <p>
                Explore African comics, discover new creators,
                follow your favourites and join conversations
                with other readers.
              </p>

              <Link to="/signup?type=reader" className="join-card-button">
                Join as a Reader <span>→</span>
              </Link>
            </div>

            <div className="join-card creator-card">
              <div className="join-card-icon">
                <span>02</span>
              </div>

              <span className="join-card-label">
                FOR CREATORS & STUDIOS
              </span>

              <h3>Put your work on the map.</h3>

              <p>
                Create your ComBox portfolio, showcase your projects,
                and make it easier for readers and industry professionals
                to discover your work.
              </p>

              <Link to="/signup?type=creator" className="join-card-button">
                Create Your Portfolio <span>→</span>
              </Link>
            </div>
          </div>

          <div className="join-combox-footer">
            <p>African comics deserve a bigger audience.</p>
            <span>COMICS BOX OFFICE</span>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;
