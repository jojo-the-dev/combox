
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import { Plus, Save, ExternalLink } from "lucide-react";
import "./MyPortfolio.css";

const emptyForm = {
  name: "",
  bio: "",
  location: "",
  website_url: "",
  avatar_url: "",
};

const portfolioFields = `
  id,
  entity_type,
  name,
  slug,
  bio,
  location,
  website_url,
  avatar_url,
  verification_status,
  created_at
`;

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getAccountTypeLabel(type) {
  if (type === "creator") return "Creator";
  if (type === "studio_publisher") return "Studio / Publisher";
  return "Reader";
}

function MyPortfolio() {
  const { user, loading: authLoading } = useAuth();

  const [profile, setProfile] = useState(null);
  const [entities, setEntities] = useState([]);
  const [selectedEntityId, setSelectedEntityId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      if (authLoading) return;

      if (!user) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      const { data: userProfile, error: profileError } = await supabase
        .from("profiles")
        .select("id, display_name, account_type")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;

      if (profileError) {
        setError(profileError.message);
        setLoading(false);
        return;
      }

      if (!userProfile) {
        setError("We could not find your ComBox profile.");
        setLoading(false);
        return;
      }

      setProfile(userProfile);

      if (
        userProfile.account_type !== "creator" &&
        userProfile.account_type !== "studio_publisher"
      ) {
        setLoading(false);
        return;
      }

      const { data: portfolioData, error: portfolioError } = await supabase
        .from("creative_entities")
        .select(portfolioFields)
        .eq("owner_user_id", user.id)
        .order("created_at", { ascending: false });

      if (!active) return;

      if (portfolioError) {
        setError(portfolioError.message);
        setLoading(false);
        return;
      }

      const loadedEntities = portfolioData || [];

      setEntities(loadedEntities);

      if (loadedEntities.length > 0) {
        setSelectedEntityId(loadedEntities[0].id);
        setForm({
          name: loadedEntities[0].name || "",
          bio: loadedEntities[0].bio || "",
          location: loadedEntities[0].location || "",
          website_url: loadedEntities[0].website_url || "",
          avatar_url: loadedEntities[0].avatar_url || "",
        });
      }

      setLoading(false);
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  }

  function selectPortfolio(entity) {
    setSelectedEntityId(entity.id);

    setForm({
      name: entity.name || "",
      bio: entity.bio || "",
      location: entity.location || "",
      website_url: entity.website_url || "",
      avatar_url: entity.avatar_url || "",
    });

    setError("");
    setSuccess("");
  }

  function startNewPortfolio() {
    setSelectedEntityId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
  }

  async function handleSave(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Please enter a portfolio name.");
      return;
    }

    const slug = slugify(form.name);

    if (!slug) {
      setError("Please enter a valid portfolio name.");
      return;
    }

    setSaving(true);

    const portfolioData = {
      name: form.name.trim(),
      slug,
      bio: form.bio.trim() || null,
      location: form.location.trim() || null,
      website_url: form.website_url.trim() || null,
      avatar_url: form.avatar_url.trim() || null,
    };

    let result;

    if (selectedEntityId) {
      result = await supabase
        .from("creative_entities")
        .update(portfolioData)
        .eq("id", selectedEntityId)
        .eq("owner_user_id", user.id)
        .select(portfolioFields)
        .single();
    } else {
      result = await supabase
        .from("creative_entities")
        .insert({
          ...portfolioData,
          entity_type: profile.account_type,
          owner_user_id: user.id,
        })
        .select(portfolioFields)
        .single();
    }

    if (result.error) {
      setError(
        result.error.code === "23505"
          ? "That portfolio URL is already in use. Try a different name."
          : result.error.message
      );
      setSaving(false);
      return;
    }

    const savedEntity = result.data;

    setEntities((current) => {
      const alreadyExists = current.some(
        (entity) => entity.id === savedEntity.id
      );

      if (alreadyExists) {
        return current.map((entity) =>
          entity.id === savedEntity.id ? savedEntity : entity
        );
      }

      return [savedEntity, ...current];
    });

    setSelectedEntityId(savedEntity.id);

    setForm({
      name: savedEntity.name || "",
      bio: savedEntity.bio || "",
      location: savedEntity.location || "",
      website_url: savedEntity.website_url || "",
      avatar_url: savedEntity.avatar_url || "",
    });

    setSuccess("Your portfolio has been saved successfully.");
    setSaving(false);
  }

  if (authLoading || loading) {
    return (
      <main className="my-portfolio-page">
        <div className="my-portfolio-loading">
          Loading your portfolio...
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="my-portfolio-page">
        <div className="my-portfolio-message">
          <h1>Sign in to manage your portfolio.</h1>
          <p>You need a ComBox account to access this page.</p>
          <Link to="/signin" className="my-portfolio-primary-link">
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="my-portfolio-page">
        <div className="my-portfolio-message">
          <h1>We couldn't load your account.</h1>
          <p>{error || "Please try signing out and signing in again."}</p>
        </div>
      </main>
    );
  }

  if (
    profile.account_type !== "creator" &&
    profile.account_type !== "studio_publisher"
  ) {
    return (
      <main className="my-portfolio-page">
        <div className="my-portfolio-message">
          <span className="my-portfolio-eyebrow">COMBOX ACCOUNT</span>
          <h1>Portfolios are for creators and publishers.</h1>
          <p>
            Your account is registered as a Reader account. You can still
            discover comics, vote and join discussions on ComBox.
          </p>
          <Link to="/" className="my-portfolio-primary-link">
            Explore ComBox
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="my-portfolio-page">
      <div className="my-portfolio-container">

        <header className="my-portfolio-header">
          <div>
            <span className="my-portfolio-eyebrow">
              YOUR COMBOX SPACE
            </span>
            <h1>Manage your portfolio.</h1>
            <p>
              Build your professional identity and connect your work
              with readers.
            </p>
          </div>

          <span className="my-portfolio-account-type">
            {getAccountTypeLabel(profile.account_type)}
          </span>
        </header>

        <div className="my-portfolio-layout">

          <aside className="my-portfolio-sidebar">
            <div className="my-portfolio-sidebar-heading">
              <h2>Your portfolios</h2>
              <button
                type="button"
                onClick={startNewPortfolio}
                aria-label="Create a new portfolio"
                title="Create a new portfolio"
              >
                <Plus size={18} />
              </button>
            </div>

            {entities.length === 0 ? (
              <p className="my-portfolio-empty-list">
                You haven't created a portfolio yet.
              </p>
            ) : (
              <div className="my-portfolio-list">
                {entities.map((entity) => (
                  <button
                    type="button"
                    key={entity.id}
                    className={`my-portfolio-list-item ${
                      selectedEntityId === entity.id ? "active" : ""
                    }`}
                    onClick={() => selectPortfolio(entity)}
                  >
                    <span>{entity.name}</span>
                    <small>{entity.verification_status}</small>
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              className="my-portfolio-new-button"
              onClick={startNewPortfolio}
            >
              <Plus size={17} />
              Create portfolio
            </button>
          </aside>

          <section className="my-portfolio-editor">
            <div className="my-portfolio-editor-heading">
              <div>
                <span className="my-portfolio-eyebrow">
                  {selectedEntityId ? "EDIT PORTFOLIO" : "NEW PORTFOLIO"}
                </span>
                <h2>
                  {selectedEntityId
                    ? "Your public identity"
                    : "Create your portfolio"}
                </h2>
              </div>

              {selectedEntityId && (
                <Link
                  to={`/portfolios/${
                    entities.find((entity) => entity.id === selectedEntityId)
                      ?.slug
                  }`}
                  className="my-portfolio-view-link"
                  target="_blank"
                  rel="noreferrer"
                >
                  View public page
                  <ExternalLink size={15} />
                </Link>
              )}
            </div>

            <form onSubmit={handleSave} className="my-portfolio-form">

              <div className="my-portfolio-field">
                <label htmlFor="portfolio-name">
                  {profile.account_type === "creator"
                    ? "Creator name"
                    : "Studio / Publisher name"}
                </label>
                <input
                  id="portfolio-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder={
                    profile.account_type === "creator"
                      ? "Enter your professional name"
                      : "Enter your studio or publishing name"
                  }
                  required
                />
                <small>
                  This name will appear on your public ComBox portfolio.
                </small>
              </div>

              <div className="my-portfolio-field">
                <label htmlFor="portfolio-bio">About</label>
                <textarea
                  id="portfolio-bio"
                  name="bio"
                  value={form.bio}
                  onChange={handleChange}
                  placeholder="Tell readers and the industry about yourself or your organisation."
                  rows={6}
                />
              </div>

              <div className="my-portfolio-field">
                <label htmlFor="portfolio-location">Location</label>
                <input
                  id="portfolio-location"
                  name="location"
                  type="text"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="e.g. Lagos, Nigeria"
                />
              </div>

              <div className="my-portfolio-field">
                <label htmlFor="portfolio-website">Website</label>
                <input
                  id="portfolio-website"
                  name="website_url"
                  type="url"
                  value={form.website_url}
                  onChange={handleChange}
                  placeholder="https://yourwebsite.com"
                />
              </div>

              <div className="my-portfolio-field">
                <label htmlFor="portfolio-avatar">Profile image URL</label>
                <input
                  id="portfolio-avatar"
                  name="avatar_url"
                  type="url"
                  value={form.avatar_url}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                />
                <small>
                  We'll add direct image uploads through ComBox Storage
                  separately.
                </small>
              </div>

              {error && (
                <p className="my-portfolio-error">{error}</p>
              )}

              {success && (
                <p className="my-portfolio-success">{success}</p>
              )}

              <button
                type="submit"
                className="my-portfolio-save-button"
                disabled={saving}
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save portfolio"}
              </button>

            </form>
          </section>

        </div>
      </div>
    </main>
  );
}

export default MyPortfolio;
