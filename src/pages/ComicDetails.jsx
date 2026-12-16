
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  ExternalLink,
  Globe,
  MapPin,
} from "lucide-react";
import { getComicBySlug } from "../services/comics";
import "./ComicDetails.css";

function formatDate(date) {
  if (!date) return null;

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getEntityTypeLabel(type) {
  const labels = {
    creator: "Creator",
    studio: "Studio",
    publisher: "Publisher",
  };

  return labels[type] || "Contributor";
}

function getLinkTypeLabel(type) {
  const labels = {
    read: "Read this comic",
    buy: "Buy this comic",
    download: "Download this comic",
    news: "Related news",
    official: "Official website",
  };

  return labels[type] || "Visit link";
}

function ComicDetails() {
  const { slug } = useParams();

  const [comic, setComic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadComic() {
      setLoading(true);
      setError("");
      setComic(null);

      try {
        const data = await getComicBySlug(slug);
        setComic(data);
      } catch (err) {
        console.error("Failed to load comic details:", err);
        setError("We couldn't load this comic right now.");
      } finally {
        setLoading(false);
      }
    }

    loadComic();
  }, [slug]);

  if (loading) {
    return (
      <main className="comic-details-page">
        <div className="comic-details-container comic-details-message">
          Loading comic details...
        </div>
      </main>
    );
  }

  if (error || !comic) {
    return (
      <main className="comic-details-page">
        <div className="comic-details-container comic-details-message">
          <h2>Comic not found</h2>
          <p>
            This comic may have been moved or is not currently available.
          </p>
          <Link to="/" className="comic-back-link">
            <ArrowLeft size={16} />
            Back to ComBox
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="comic-details-page">
      <div className="comic-details-container">

        <Link to="/" className="comic-back-link">
          <ArrowLeft size={16} />
          Back to ComBox
        </Link>

        {/* MAIN COMIC INFORMATION */}
        <section className="comic-details-hero">
          <div className="comic-details-cover">
            {comic.cover_image_url ? (
              <img
                src={comic.cover_image_url}
                alt={`${comic.title} comic cover`}
              />
            ) : (
              <div className="comic-details-cover-placeholder">
                <span>COMBOX</span>
                <h2>{comic.title}</h2>
              </div>
            )}
          </div>

          <div className="comic-details-info">
            <span className="comic-details-eyebrow">
              {comic.country_code === "NG" ? "NIGERIAN COMIC" : "COMIC"}
            </span>

            <h1>{comic.title}</h1>

            <div className="comic-details-status">
              <span className="comic-status-dot"></span>
              {comic.status}
            </div>

            <p className="comic-details-synopsis">
              {comic.synopsis ||
                "More information about this comic is coming soon."}
            </p>

            <div className="comic-details-meta">
              {comic.release_date && (
                <div>
                  <CalendarDays size={17} />
                  <span>Released: {formatDate(comic.release_date)}</span>
                </div>
              )}

              <div>
                <BookOpen size={17} />
                <span>
                  {comic.status === "completed"
                    ? "Completed series"
                    : comic.status === "hiatus"
                    ? "On hiatus"
                    : "Published comic"}
                </span>
              </div>
            </div>

            {/* GENRES */}
            {comic.genres.length > 0 && (
              <div className="comic-detail-block">
                <h3>Genres</h3>
                <div className="comic-genre-list">
                  {comic.genres.map((item) => (
                    <span className="comic-genre-tag" key={item.id}>
                      {item.genre}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* CREATOR AND PUBLISHER CREDITS */}
        <section className="comic-detail-section">
          <div className="comic-section-heading">
            <span className="comic-details-eyebrow">BEHIND THE STORY</span>
            <h2>Creators & Contributors</h2>
          </div>

          {comic.credits.length > 0 ? (
            <div className="comic-credits-grid">
              {comic.credits.map((credit) => {
                const entity = credit.creative_entity;

                if (!entity) return null;

                return (
                  <article className="comic-credit-card" key={credit.id}>
                    {entity.avatar_url ? (
                      <img
                        src={entity.avatar_url}
                        alt={entity.name}
                        className="comic-credit-avatar"
                      />
                    ) : (
                      <div className="comic-credit-avatar-placeholder">
                        {entity.name.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <div className="comic-credit-info">
                      <span>{credit.credit_role}</span>
                      <h3>{entity.name}</h3>
                      <p>{getEntityTypeLabel(entity.entity_type)}</p>

                      {entity.location && (
                        <small>
                          <MapPin size={13} />
                          {entity.location}
                        </small>
                      )}

                      {entity.website_url && (
                        <a
                          href={entity.website_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="comic-entity-link"
                        >
                          Visit website
                          <ExternalLink size={13} />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="comic-section-empty">
              Creator and publisher information will be added soon.
            </p>
          )}
        </section>

        {/* WHERE TO FIND THIS COMIC */}
        <section className="comic-detail-section">
          <div className="comic-section-heading">
            <span className="comic-details-eyebrow">EXPLORE THIS COMIC</span>
            <h2>Read, Buy & Discover</h2>
          </div>

          {comic.links.length > 0 || comic.platforms.length > 0 ? (
            <div className="comic-links-grid">

              {comic.links.map((item) => (
                <a
                  href={item.url}
                  key={item.id}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="comic-external-link"
                >
                  <div>
                    <span>{getLinkTypeLabel(item.link_type)}</span>
                    <h3>{item.label || getLinkTypeLabel(item.link_type)}</h3>
                  </div>
                  <ExternalLink size={18} />
                </a>
              ))}

              {comic.platforms.map((item) => (
                item.external_url ? (
                  <a
                    href={item.external_url}
                    key={item.id}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="comic-external-link"
                  >
                    <div>
                      <span>AVAILABLE ON</span>
                      <h3>{item.platform?.name || "Comic platform"}</h3>
                    </div>
                    <ExternalLink size={18} />
                  </a>
                ) : null
              ))}

            </div>
          ) : (
            <p className="comic-section-empty">
              Reading and purchase links will be added when they are available.
            </p>
          )}
        </section>

        {/* PLATFORM PROFILES */}
        {comic.platforms.length > 0 && (
          <section className="comic-detail-section">
            <div className="comic-section-heading">
              <span className="comic-details-eyebrow">ONLINE PRESENCE</span>
              <h2>Platform Information</h2>
            </div>

            <div className="comic-platform-list">
              {comic.platforms.map((item) => (
                <div className="comic-platform-item" key={item.id}>
                  <Globe size={18} />
                  <div>
                    <strong>{item.platform?.name || "Comic platform"}</strong>
                    {item.external_id && (
                      <p>Platform ID: {item.external_id}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      </div>
    </main>
  );
}

export default ComicDetails;
