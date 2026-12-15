
import "./Home.css";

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


function Home() {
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

      
      {/* TRENDING COMICS */}
      <section className="trending-section">
        <div className="trending-container">

          <div className="trending-heading">
            <div>
              <span className="section-eyebrow">
                WHAT'S GETTING ATTENTION
              </span>

              <h2>
                Trending <span>Comics</span>
              </h2>

              <p>
                Stories readers are discovering and talking about.
                Find your next favourite comic.
              </p>
            </div>

            <a href="/charts" className="trending-view-all">
              Explore all comics <span>→</span>
            </a>
          </div>

          <div className="trending-grid">
            {trendingComics.map((comic) => (
              <article className="trending-card" key={comic.id}>

                <div className="trending-image">
                  <img src={comic.cover} alt={comic.title} />

                  <span className="trending-tag">
                    <span className="trending-dot"></span>
                    {comic.status}
                  </span>
                </div>

                <div className="trending-card-info">

                  <span className="trending-category">
                    {comic.category}
                  </span>

                  <h3>{comic.title}</h3>

                  <p>Created by {comic.creator}</p>

                </div>

              </article>
            ))}
          </div>

        </div>
      </section>
    
    </main>
  );
}

export default Home;
