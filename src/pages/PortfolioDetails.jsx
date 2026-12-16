
import "./PortfolioDetails.css";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  MapPin,
  Globe,
} from "lucide-react";
import { getPortfolioBySlug } from "../services/portfolios";

function getTypeLabel(type) {
  const labels = {
    creator: "Comic Creator",
    studio_publisher: "Comic Studio / Publisher",
  };

  return labels[type] || "ComBox Portfolio";
}

function PortfolioDetails() {
  const { slug } = useParams();

  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPortfolio() {
      setLoading(true);
      setError("");
      setPortfolio(null);

      try {
        const data = await getPortfolioBySlug(slug);

        if (!data) {
          setError("We couldn't find this portfolio.");
        } else {
          setPortfolio(data);
        }
      } catch (err) {
        console.error("Failed to load portfolio:", err);
        setError("We couldn't load this portfolio right now.");
      } finally {
        setLoading(false);
      }
    }

    loadPortfolio();
  }, [slug]);

  if (loading) {
    return (
      <main className="portfolio-details-page">
        <div className="portfolio-details-container portfolio-details-message">
          Loading portfolio...
        </div>
      </main>
    );
  }

  if (error || !portfolio) {
    return (
      <main className="portfolio-details-page">
        <div className="portfolio-details-container portfolio-details-message">
          <h2>Portfolio unavailable</h2>
          <p>{error || "This portfolio could not be found."}</p>
          <Link to="/portfolios" className="portfolio-back-link">
            <ArrowLeft size={16} />
            Back to portfolios
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="portfolio-details-page">
      <div className="portfolio-details-container">

        <Link to="/portfolios" className="portfolio-back-link">
          <ArrowLeft size={16} />
          Back to portfolios
        </Link>

        {/* PROFILE HEADER */}
        <section className="portfolio-profile">
          <div className="portfolio-profile-image">
            {portfolio.avatar_url ? (
              <img
                src={portfolio.avatar_url}
                alt={portfolio.name}
              />
            ) : (
              <div className="portfolio-profile-placeholder">
                {portfolio.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          <div className="portfolio-profile-info">
            <span className="portfolio-details-eyebrow">
              {getTypeLabel(portfolio.entity_type)}
            </span>

            <h1>{portfolio.name}</h1>

            {portfolio.verification_status === "verified" && (
              <span className="portfolio-verified">
                Verified ComBox profile
              </span>
            )}

            <div className="portfolio-profile-meta">
              {portfolio.location && (
                <span>
                  <MapPin size={16} />
                  {portfolio.location}
                </span>
              )}

              {portfolio.website_url && (
                <a
                  href={portfolio.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Globe size={16} />
                  Official website
                  <ExternalLink size={13} />
                </a>
              )}
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section className="portfolio-about">
          <span className="portfolio-details-eyebrow">ABOUT</span>
          <h2>About {portfolio.name}</h2>

          <p>
            {portfolio.bio ||
              "This portfolio is part of the ComBox creative directory. More information about this contributor will be added soon."}
          </p>
        </section>

        {/* COMICS */}
        <section className="portfolio-works">
          <div className="portfolio-works-heading">
            <div>
              <span className="portfolio-details-eyebrow">
                THE BODY OF WORK
              </span>
              <h2>Comics & Contributions</h2>
            </div>

            <span className="portfolio-works-count">
              {portfolio.works.length}{" "}
              {portfolio.works.length === 1 ? "COMIC" : "COMICS"}
            </span>
          </div>

          {portfolio.works.length > 0 ? (
            <div className="portfolio-works-grid">
              {portfolio.works.map((comic) => (
                <Link
                  to={`/comics/${comic.slug}`}
                  className="portfolio-work-card"
                  key={`${comic.id}-${comic.credit_role}`}
                >
                  <div className="portfolio-work-cover">
                    {comic.cover_image_url ? (
                      <img
                        src={comic.cover_image_url}
                        alt={`${comic.title} cover`}
                      />
                    ) : (
                      <div className="portfolio-work-cover-placeholder">
                        COMBOX
                      </div>
                    )}
                  </div>

                  <div className="portfolio-work-info">
                    <span>{comic.credit_role}</span>
                    <h3>{comic.title}</h3>
                    <p>
                      {comic.synopsis ||
                        "Discover this comic on ComBox."}
                    </p>
                    <div>
                      View comic <ArrowRight size={15} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="portfolio-works-empty">
              No published comics have been connected to this portfolio yet.
            </div>
          )}
        </section>

      </div>
    </main>
  );
}

export default PortfolioDetails;
