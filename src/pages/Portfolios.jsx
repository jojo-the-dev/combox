
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Search } from "lucide-react";
import { getPortfolios } from "../services/portfolios";
import "./Portfolios.css";

const filters = [
  { label: "Everyone", value: "all" },
  { label: "Creators", value: "creator" },
  { label: "Studios / Publishers", value: "studio_publisher" },
];

function getTypeLabel(type) {
  const labels = {
    creator: "CREATOR",
    studio_publisher: "STUDIO / PUBLISHER",
  };

  return labels[type] || "PORTFOLIO";
}

function Portfolios() {
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    async function loadPortfolios() {
      try {
        const data = await getPortfolios();
        setPortfolios(data);
      } catch (err) {
        console.error("Failed to load portfolios:", err);
        setError("We couldn't load the portfolios right now.");
      } finally {
        setLoading(false);
      }
    }

    loadPortfolios();
  }, []);

  const filteredPortfolios = useMemo(() => {
    return portfolios.filter((portfolio) => {
      const matchesType =
        activeFilter === "all" ||
        portfolio.entity_type === activeFilter;

      const search = searchTerm.trim().toLowerCase();

      const matchesSearch =
        !search ||
        portfolio.name?.toLowerCase().includes(search) ||
        portfolio.bio?.toLowerCase().includes(search) ||
        portfolio.location?.toLowerCase().includes(search);

      return matchesType && matchesSearch;
    });
  }, [portfolios, activeFilter, searchTerm]);

  return (
    <main className="portfolios-page">

      {/* DIRECTORY HERO */}
      <section className="portfolios-hero">
        <div className="portfolios-container">
          <span className="portfolios-eyebrow">
            THE PEOPLE BEHIND THE PANELS
          </span>

          <h1>
            Meet the minds <br />
            <span>making comics.</span>
          </h1>

          <p>
            Discover the creators, studios and publishers building
            the Nigerian comics scene.
          </p>

          <div className="portfolio-hero-count">
            <strong>{portfolios.length}</strong>
            <span>PORTFOLIOS IN THE DIRECTORY</span>
          </div>
        </div>
      </section>

      {/* PORTFOLIO DIRECTORY */}
      <section className="portfolios-content">
        <div className="portfolios-container">

          <div className="portfolios-heading">
            <div>
              <span className="portfolios-eyebrow">
                EXPLORE THE DIRECTORY
              </span>
              <h2>Portfolios</h2>
              <p>
                Find the people and organisations bringing stories to life.
              </p>
            </div>
          </div>

          {/* SEARCH */}
          <div className="portfolio-search">
            <Search size={19} />
            <input
              type="search"
              placeholder="Search names, biographies or locations..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          {/* CATEGORY FILTERS */}
          <div className="portfolio-filters">
            {filters.map((filter) => (
              <button
                key={filter.value}
                className={
                  activeFilter === filter.value ? "active" : ""
                }
                onClick={() => setActiveFilter(filter.value)}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {/* DIRECTORY RESULTS */}
          {loading ? (
            <div className="portfolio-message">
              Loading portfolios...
            </div>
          ) : error ? (
            <div className="portfolio-message portfolio-error">
              {error}
            </div>
          ) : filteredPortfolios.length === 0 ? (
            <div className="portfolio-empty">
              <h3>No portfolios found.</h3>
              <p>
                Try another search or category. New creator profiles
                will appear here as they are added to ComBox.
              </p>
            </div>
          ) : (
            <>
              <div className="portfolio-results-count">
                Showing {filteredPortfolios.length}{" "}
                {filteredPortfolios.length === 1
                  ? "portfolio"
                  : "portfolios"}
              </div>

              <div className="portfolios-grid">
                {filteredPortfolios.map((portfolio) => (
                  <Link
                    to={`/portfolios/${portfolio.slug}`}
                    className="portfolio-card"
                    key={portfolio.id}
                  >
                    <div className="portfolio-card-top">
                      {portfolio.avatar_url ? (
                        <img
                          src={portfolio.avatar_url}
                          alt={portfolio.name}
                          className="portfolio-avatar"
                        />
                      ) : (
                        <div className="portfolio-avatar-placeholder">
                          {portfolio.name.charAt(0).toUpperCase()}
                        </div>
                      )}

                      <span className="portfolio-type">
                        {getTypeLabel(portfolio.entity_type)}
                      </span>
                    </div>

                    <div className="portfolio-card-info">
                      <h3>{portfolio.name}</h3>

                      <p>
                        {portfolio.bio ||
                          "A member of the ComBox creative directory."}
                      </p>

                      {portfolio.location && (
                        <span className="portfolio-location">
                          <MapPin size={14} />
                          {portfolio.location}
                        </span>
                      )}

                      <div className="portfolio-card-footer">
                        <span>View portfolio</span>
                        <ArrowRight size={17} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* JOIN COMBOX */}
      <section className="portfolio-join">
        <div className="portfolios-container">
          <div>
            <span className="portfolios-eyebrow">
              YOUR WORK DESERVES TO BE SEEN
            </span>
            <h2>Are you building comics?</h2>
            <p>
              Get your work and creative identity in front of readers
              discovering Nigerian comics.
            </p>
          </div>

          <span className="portfolio-join-button">
            Creator registration coming soon
          </span>
        </div>
      </section>

    </main>
  );
}

export default Portfolios;
