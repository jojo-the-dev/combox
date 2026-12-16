
import "./Home.css";
import { useEffect, useState } from "react";
import { getPublishedComics } from "../services/comics";
import { Link } from "react-router-dom";

const topComics = [
  {
    rank: "01",
    title: "Sample Comic One",
    creator: "Creator Name",
    movement: "▲ 4",
    movementType: "up",
    cover: "/covers/comic-1.jpg",
  },
  {
    rank: "02",
    title: "Sample Comic Two",
    creator: "Creator Name",
    movement: "▲ 2",
    movementType: "up",
    cover: "/covers/comic-2.jpg",
  },
  {
    rank: "03",
    title: "Sample Comic Three",
    creator: "Creator Name",
    movement: "—",
    movementType: "same",
    cover: "/covers/comic-3.jpg",
  },
  {
    rank: "04",
    title: "Sample Comic Four",
    creator: "Creator Name",
    movement: "▼ 1",
    movementType: "down",
    cover: "/covers/comic-4.jpg",
  },
  {
    rank: "05",
    title: "Sample Comic Five",
    creator: "Creator Name",
    movement: "NEW",
    movementType: "new",
    cover: "/covers/comic-1.jpg",
  },
];


const trendingComics = [
  {
    id: 1,
    title: "Sample Comic One",
    creator: "Creator Name",
    category: "Superhero",
    cover: "/covers/comic-1.jpg",
    status: "TRENDING",
  },
  {
    id: 2,
    title: "Sample Comic Two",
    creator: "Creator Name",
    category: "Fantasy",
    cover: "/covers/comic-2.jpg",
    status: "TRENDING",
  },
  {
    id: 3,
    title: "Sample Comic Three",
    creator: "Creator Name",
    category: "Action",
    cover: "/covers/comic-3.jpg",
    status: "TRENDING",
  },
  {
    id: 4,
    title: "Sample Comic Four",
    creator: "Creator Name",
    category: "Adventure",
    cover: "/covers/comic-4.jpg",
    status: "TRENDING",
  },
];


const boxwoodCreators = [
  {
    id: 1,
    name: "Creator Name",
    type: "COMIC CREATOR",
    initials: "CN",
    description:
      "Meet the creative minds bringing original Nigerian stories to life.",
  },
  {
    id: 2,
    name: "Studio Name",
    type: "COMIC STUDIO",
    initials: "SN",
    description:
      "Discover the studio developing new worlds and unforgettable characters.",
  },
  {
    id: 3,
    name: "Publisher Name",
    type: "PUBLISHER",
    initials: "PN",
    description:
      "Explore the publishers helping Nigerian comics reach more readers.",
  },
];


function Home() {

  const [comics, setComics] = useState([]);
  const [loadingComics, setLoadingComics] = useState(true);
  const [comicError, setComicError] = useState(null);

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

    loadComics();
  }, []);

  return (
    <main className="home-page">

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-content">

          <span className="hero-label">
            THE HOME OF NIGERIAN COMICS
          </span>

          <h1>
            Discover the comics.
            <span> Discover the creators.</span>
          </h1>

          <p>
            Explore Nigerian comics, discover the people creating them,
            and follow the stories making waves across the industry.
          </p>

          <div className="hero-buttons">
            <a href="/charts" className="hero-primary-button">
              Explore the Charts
            </a>

            <a href="/portfolios" className="hero-secondary-button">
              Discover Creators
            </a>
          </div>

        </div>

        
    <div className="hero-visual">

    <div className="comic-showcase">

        <div className="comic-cover cover-one">
        <img src="/covers/akogun.jpg" alt="Comic cover 1" />
        </div>

        <div className="comic-cover cover-two">
        <img src="/covers/celestial eyes.jpg" alt="Comic cover 2" />
        </div>

        <div className="comic-cover cover-three">
        <img src="/covers/e.x.o.jpg" alt="Comic cover 3" />
        </div>

        <div className="comic-cover cover-four">
        <img src="/covers/g.prime.jpg" alt="Comic cover 4" />
        </div>

        <div className="showcase-label">
        <span>THE COMBOX COLLECTION</span>
        <p>Discover your next favourite story.</p>
        </div>

    </div>

    </div>


      </section>
              {/* COMBOX TOP 100 PREVIEW */}
      <section className="top100-section">
        <div className="top100-container">

          <div className="top100-heading">
            <div>
              <span className="section-eyebrow">THE COMBOX CHARTS</span>
              <h2>ComBox <span>Top 100</span></h2>
              <p>
                The comics getting noticed. Discover what's rising,
                what's trending, and who's making moves.
              </p>
            </div>

            <a href="/charts" className="top100-view-all">
              View full chart <span>→</span>
            </a>
          </div>

          <div className="top100-list">

            {topComics.map((comic) => (
              <div className="top100-item" key={comic.rank}>

                <div className="comic-rank">
                  {comic.rank}
                </div>

                <div className="top100-cover">
                  <img src={comic.cover} alt={comic.title} />
                </div>

                <div className="top100-info">
                  <h3>{comic.title}</h3>
                  <p>by {comic.creator}</p>
                </div>

                <div className={`comic-movement ${comic.movementType}`}>
                  {comic.movement}
                </div>

                <div className="top100-arrow">
                  →
                </div>

              </div>
            ))}

          </div>

          <div className="top100-footer">
            <span>COMBOX TOP 100</span>
          </div>

        </div>
      </section>

      
      
      {/* EXPLORE COMICS SECTION */}
      <section className="trending-section">
        <div className="trending-container">

          <div className="trending-heading">
            <div>
              <span className="section-eyebrow">
                DISCOVER ORIGINAL STORIES
              </span>

              <h2>
                Explore <span>Comics</span>
              </h2>

              <p>
                Discover Nigerian comics, meet new characters
                and find your next favourite story.
              </p>
            </div>

            <a href="/charts" className="trending-view-all">
              Explore all comics <span>→</span>
            </a>
          </div>

          {loadingComics ? (
            <p className="comics-message">
              Loading comics...
            </p>
          ) : comicError ? (
            <p className="comics-message comics-error">
              {comicError}
            </p>
          ) : comics.length === 0 ? (
            <p className="comics-message">
              No comics have been added yet. Check back soon.
            </p>
          ) : (

          <div className="trending-grid">
            {comics.map((comic) => (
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
                    {comic.country_code === "NG"
                      ? "NIGERIAN COMIC"
                      : "COMIC"}
                  </span>

                </div>

                <div className="trending-card-info">

                  <span className="trending-category">
                    {comic.status === "completed"
                      ? "COMPLETED"
                      : "PUBLISHED"}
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

        </div>
      </section>

      {/* BOXWOOD SPOTLIGHT */}
      <section className="boxwood-section">
        <div className="boxwood-container">

          <div className="boxwood-heading">
            <div>
              <span className="section-eyebrow">
                THE PEOPLE BEHIND THE PANELS
              </span>

              <h2>
                Welcome to <span>BoxWood.</span>
              </h2>

              <p>
                Meet the creators, studios and publishers shaping
                the Nigerian comics industry.
              </p>
            </div>

            <a href="/portfolios" className="boxwood-view-all">
              Explore all portfolios <span>→</span>
            </a>
          </div>

          <div className="boxwood-grid">

            {boxwoodCreators.map((creator) => (
              <article className="boxwood-card" key={creator.id}>

                <div className="boxwood-card-top">
                  <span className="boxwood-label">
                    BOXWOOD SPOTLIGHT
                  </span>

                  <div className="boxwood-avatar">
                    {creator.initials}
                  </div>

                  <span className="boxwood-type">
                    {creator.type}
                  </span>
                </div>

                <div className="boxwood-card-info">

                  <h3>{creator.name}</h3>

                  <p>{creator.description}</p>

                  <a href="/portfolios" className="boxwood-link">
                    View portfolio <span>→</span>
                  </a>

                </div>

              </article>
            ))}

          </div>

          <div className="boxwood-bottom">
            <p>
              Every great comic universe starts with a creator.
            </p>

            <a href="/portfolios">
              Discover the people behind the stories
            </a>
          </div>

        </div>
      </section>


      {/* JOIN COMBOX SECTION */}
      <section className="join-combox-section">
        <div className="join-combox-container">

          <div className="join-combox-heading">
            <span className="join-eyebrow">
              THE FUTURE OF NIGERIAN COMICS
            </span>

            <h2>
              The stories are being told.
              <span> Be part of the movement.</span>
            </h2>

            <p>
              Whether you're here to discover great stories or
              share the ones you're creating, there's a place for
              you at ComBox.
            </p>
          </div>

          <div className="join-combox-grid">

            {/* READERS */}
            <div className="join-card reader-card">
              <div className="join-card-icon">
                <span>01</span>
              </div>

              <span className="join-card-label">
                FOR READERS
              </span>

              <h3>Find your next favourite story.</h3>

              <p>
                Explore Nigerian comics, discover new creators,
                follow your favourites and join conversations
                with other readers.
              </p>

              <a href="/signup?type=reader" className="join-card-button">
                Join as a Reader <span>→</span>
              </a>
            </div>

            {/* CREATORS */}
            <div className="join-card creator-card">
              <div className="join-card-icon">
                <span>02</span>
              </div>

              <span className="join-card-label">
                FOR CREATORS & STUDIOS
              </span>

              <h3>Put your work on the map.</h3>

              <p>
                Create your ComBox portfolio, showcase your
                projects and make it easier for readers and
                industry professionals to discover your work.
              </p>

              <a href="/signup?type=creator" className="join-card-button">
                Create Your Portfolio <span>→</span>
              </a>
            </div>

          </div>

          <div className="join-combox-footer">
            <p>
              Nigerian comics deserve a bigger audience.
            </p>
            <span>COMICS BOX OFFICE</span>
          </div>

        </div>
      </section>

    </main>
  );
}

export default Home;
