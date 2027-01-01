
import "./PortfolioDetails.css";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  MapPin,
  Globe,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  BookOpen,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  getPortfolioBySlug,
  getPortfolioManagement,
  saveComicRelease,
  saveComicReadingLink,
  deleteComicReadingLink,
} from "../services/portfolios";

const releaseTypes = [
  { value: "issue", label: "Issue" },
  { value: "volume", label: "Volume" },
  { value: "annual", label: "Annual" },
  { value: "one_shot", label: "One-shot" },
  { value: "special", label: "Special edition" },
  { value: "other", label: "Other" },
];

const linkTypes = [
  { value: "read", label: "Read online" },
  { value: "buy", label: "Purchase" },
  { value: "download", label: "Download" },
  { value: "news", label: "News / Announcement" },
  { value: "official", label: "Official resource" },
];

function getTypeLabel(type) {
  const labels = {
    creator: "Comic Creator",
    studio_publisher: "Comic Studio / Publisher",
  };

  return labels[type] || "ComBox Portfolio";
}

function getReleaseLabel(release) {
  const type = releaseTypes.find(
    (item) => item.value === release.release_type
  )?.label || "Release";

  const details = [];

  if (release.volume_number) {
    details.push(`Vol. ${release.volume_number}`);
  }

  if (release.issue_number) {
    details.push(`#${release.issue_number}`);
  }

  return details.length
    ? `${type} · ${details.join(" · ")}`
    : release.title || type;
}

function formatReleaseDate(date) {
  if (!date) return "Date not specified";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function PortfolioDetails() {
  const { slug } = useParams();
  const { user } = useAuth();

  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [management, setManagement] = useState([]);
  const [managementLoading, setManagementLoading] = useState(false);
  const [managementError, setManagementError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const [releaseForm, setReleaseForm] = useState(null);
  const [linkForm, setLinkForm] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadPortfolio() {
      setLoading(true);
      setError("");
      setPortfolio(null);

      try {
        const data = await getPortfolioBySlug(slug);

        if (!active) return;

        if (!data) {
          setError("We couldn't find this portfolio.");
        } else {
          setPortfolio(data);
        }
      } catch (err) {
        console.error("Failed to load portfolio:", err);

        if (active) {
          setError("We couldn't load this portfolio right now.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPortfolio();

    return () => {
      active = false;
    };
  }, [slug]);

  async function refreshManagement() {
    if (!portfolio?.id || !user?.id) {
      setManagement([]);
      return;
    }

    setManagementLoading(true);
    setManagementError("");

    try {
      const data = await getPortfolioManagement(
        portfolio.id,
        user.id
      );

      setManagement(data);
    } catch (err) {
      console.error("Failed to load creator management:", err);
      setManagementError(
        err.message || "We couldn't load your management dashboard."
      );
    } finally {
      setManagementLoading(false);
    }
  }

  useEffect(() => {
    setManagement([]);
    setReleaseForm(null);
    setLinkForm(null);

    if (portfolio?.id && user?.id) {
      refreshManagement();
    }
  }, [portfolio?.id, user?.id]);

  function showActionError(message) {
    setActionSuccess("");
    setActionError(message);
  }

  function startNewRelease(permission) {
    setActionError("");
    setActionSuccess("");

    setLinkForm(null);

    setReleaseForm({
      comicId: permission.comic_id,
      entityId: permission.entity_id,
      releaseId: null,
      title: "",
      release_type: "issue",
      issue_number: "",
      volume_number: "",
      synopsis: "",
      cover_image_url: "",
      release_date: "",
      status: "draft",
    });
  }

  function startEditRelease(permission, release) {
    setActionError("");
    setActionSuccess("");
    setLinkForm(null);

    setReleaseForm({
      comicId: permission.comic_id,
      entityId: permission.entity_id,
      releaseId: release.id,
      title: release.title || "",
      release_type: release.release_type || "issue",
      issue_number: release.issue_number || "",
      volume_number: release.volume_number || "",
      synopsis: release.synopsis || "",
      cover_image_url: release.cover_image_url || "",
      release_date: release.release_date || "",
      status: release.status || "draft",
    });
  }

  function startNewLink(permission, release) {
    setActionError("");
    setActionSuccess("");
    setReleaseForm(null);

    setLinkForm({
      comicId: permission.comic_id,
      entityId: permission.entity_id,
      releaseId: release.id,
      linkId: null,
      link_type: "read",
      label: "",
      url: "",
    });
  }

  function startEditLink(permission, release, link) {
    setActionError("");
    setActionSuccess("");
    setReleaseForm(null);

    setLinkForm({
      comicId: permission.comic_id,
      entityId: permission.entity_id,
      releaseId: release.id,
      linkId: link.id,
      link_type: link.link_type,
      label: link.label || "",
      url: link.url || "",
    });
  }

  async function handleReleaseSubmit(event) {
    event.preventDefault();

    if (!releaseForm) return;

    setSaving(true);
    setActionError("");
    setActionSuccess("");

    try {
      await saveComicRelease({
        comicId: releaseForm.comicId,
        entityId: releaseForm.entityId,
        userId: user.id,
        releaseId: releaseForm.releaseId,
        release: {
          title: releaseForm.title,
          release_type: releaseForm.release_type,
          issue_number: releaseForm.issue_number,
          volume_number: releaseForm.volume_number,
          synopsis: releaseForm.synopsis,
          cover_image_url: releaseForm.cover_image_url,
          release_date: releaseForm.release_date,
          status: releaseForm.status,
        },
      });

      setReleaseForm(null);
      setActionSuccess("Release saved successfully.");
      await refreshManagement();
    } catch (err) {
      console.error("Failed to save release:", err);
      showActionError(err.message || "We couldn't save this release.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLinkSubmit(event) {
    event.preventDefault();

    if (!linkForm) return;

    setSaving(true);
    setActionError("");
    setActionSuccess("");

    try {
      await saveComicReadingLink({
        comicId: linkForm.comicId,
        entityId: linkForm.entityId,
        releaseId: linkForm.releaseId,
        linkId: linkForm.linkId,
        link: {
          link_type: linkForm.link_type,
          label: linkForm.label,
          url: linkForm.url,
        },
      });

      setLinkForm(null);
      setActionSuccess("Reading link saved successfully.");
      await refreshManagement();
    } catch (err) {
      console.error("Failed to save reading link:", err);
      showActionError(err.message || "We couldn't save this reading link.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteLink(permission, release, link) {
    const confirmed = window.confirm(
      `Remove "${link.label}" from this release?`
    );

    if (!confirmed) return;

    setActionError("");
    setActionSuccess("");

    try {
      await deleteComicReadingLink({
        comicId: permission.comic_id,
        entityId: permission.entity_id,
        releaseId: release.id,
        linkId: link.id,
      });

      setActionSuccess("Reading link removed.");
      await refreshManagement();
    } catch (err) {
      console.error("Failed to delete reading link:", err);
      showActionError(err.message || "We couldn't remove this link.");
    }
  }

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

        {/* PUBLIC COMIC WORKS */}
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
                  key={comic.id}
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

        {/* CREATOR MANAGEMENT DASHBOARD */}
        {user && (
          <section className="creator-dashboard">
            {managementLoading ? (
              <div className="creator-dashboard-message">
                Checking your series permissions...
              </div>
            ) : managementError ? (
              <div className="creator-dashboard-message creator-dashboard-error">
                {managementError}
              </div>
            ) : management.length > 0 ? (
              <>
                <div className="creator-dashboard-heading">
                  <div>
                    <span className="portfolio-details-eyebrow">
                      CREATOR TOOLS
                    </span>
                    <h2>Manage your series</h2>
                    <p>
                      Add releases and maintain reading links for the
                      series you are authorised to manage.
                    </p>
                  </div>

                  <span className="creator-dashboard-secure">
                    <ShieldCheck size={16} />
                    Permission protected
                  </span>
                </div>

                {actionError && (
                  <div className="creator-dashboard-alert error">
                    {actionError}
                  </div>
                )}

                {actionSuccess && (
                  <div className="creator-dashboard-alert success">
                    {actionSuccess}
                  </div>
                )}

                <div className="creator-managed-series">
                  {management.map((permission) => (
                    <article
                      className="creator-managed-series-card"
                      key={permission.id}
                    >
                      <div className="creator-managed-series-header">
                        <div>
                          <span className="creator-managed-label">
                            MANAGED SERIES
                          </span>
                          <h3>{permission.comic.title}</h3>
                          <div className="creator-permission-tags">
                            {permission.can_manage_releases && (
                              <span>Manage releases</span>
                            )}
                            {permission.can_manage_reading_links && (
                              <span>Manage reading links</span>
                            )}
                          </div>
                        </div>

                        <Link
                          to={`/comics/${permission.comic.slug}`}
                          className="creator-view-series"
                        >
                          View series <ExternalLink size={14} />
                        </Link>
                      </div>

                      {permission.can_manage_releases && (
                        <div className="creator-series-toolbar">
                          <p>
                            {permission.releases.length}{" "}
                            {permission.releases.length === 1
                              ? "release"
                              : "releases"}
                          </p>

                          <button
                            type="button"
                            className="creator-primary-button"
                            onClick={() => startNewRelease(permission)}
                          >
                            <Plus size={16} />
                            Add release
                          </button>
                        </div>
                      )}

                      {releaseForm?.comicId === permission.comic_id && (
                        <form
                          className="creator-editor-form"
                          onSubmit={handleReleaseSubmit}
                        >
                          <div className="creator-editor-heading">
                            <h4>
                              {releaseForm.releaseId
                                ? "Edit release"
                                : "Add a release"}
                            </h4>
                            <button
                              type="button"
                              className="creator-icon-button"
                              onClick={() => setReleaseForm(null)}
                              aria-label="Close release form"
                            >
                              <X size={18} />
                            </button>
                          </div>

                          <div className="creator-form-grid">
                            <label>
                              Release type
                              <select
                                value={releaseForm.release_type}
                                onChange={(event) =>
                                  setReleaseForm({
                                    ...releaseForm,
                                    release_type: event.target.value,
                                  })
                                }
                              >
                                {releaseTypes.map((type) => (
                                  <option
                                    key={type.value}
                                    value={type.value}
                                  >
                                    {type.label}
                                  </option>
                                ))}
                              </select>
                            </label>

                            <label>
                              Release title
                              <input
                                type="text"
                                value={releaseForm.title}
                                onChange={(event) =>
                                  setReleaseForm({
                                    ...releaseForm,
                                    title: event.target.value,
                                  })
                                }
                                placeholder="e.g. The Beginning"
                              />
                            </label>

                            <label>
                              Issue number
                              <input
                                type="text"
                                value={releaseForm.issue_number}
                                onChange={(event) =>
                                  setReleaseForm({
                                    ...releaseForm,
                                    issue_number: event.target.value,
                                  })
                                }
                                placeholder="e.g. 01"
                              />
                            </label>

                            <label>
                              Volume number
                              <input
                                type="text"
                                value={releaseForm.volume_number}
                                onChange={(event) =>
                                  setReleaseForm({
                                    ...releaseForm,
                                    volume_number: event.target.value,
                                  })
                                }
                                placeholder="e.g. 1"
                              />
                            </label>

                            <label>
                              Release date
                              <input
                                type="date"
                                value={releaseForm.release_date}
                                onChange={(event) =>
                                  setReleaseForm({
                                    ...releaseForm,
                                    release_date: event.target.value,
                                  })
                                }
                              />
                            </label>

                            <label>
                              Publication status
                              <select
                                value={releaseForm.status}
                                onChange={(event) =>
                                  setReleaseForm({
                                    ...releaseForm,
                                    status: event.target.value,
                                  })
                                }
                              >
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                                <option value="archived">Archived</option>
                              </select>
                            </label>

                            <label className="creator-form-full">
                              Cover image URL
                              <input
                                type="url"
                                value={releaseForm.cover_image_url}
                                onChange={(event) =>
                                  setReleaseForm({
                                    ...releaseForm,
                                    cover_image_url: event.target.value,
                                  })
                                }
                                placeholder="https://..."
                              />
                            </label>

                            <label className="creator-form-full">
                              Synopsis
                              <textarea
                                rows="3"
                                value={releaseForm.synopsis}
                                onChange={(event) =>
                                  setReleaseForm({
                                    ...releaseForm,
                                    synopsis: event.target.value,
                                  })
                                }
                                placeholder="Briefly describe this release..."
                              />
                            </label>
                          </div>

                          <div className="creator-form-actions">
                            <button
                              type="button"
                              className="creator-cancel-button"
                              onClick={() => setReleaseForm(null)}
                              disabled={saving}
                            >
                              Cancel
                            </button>

                            <button
                              type="submit"
                              className="creator-primary-button"
                              disabled={saving}
                            >
                              <Save size={16} />
                              {saving ? "Saving..." : "Save release"}
                            </button>
                          </div>
                        </form>
                      )}

                      {permission.can_manage_releases && permission.releases.length > 0 ? (
                        <div className="creator-release-list">
                          {permission.releases.map((release) => {
                            const releaseLinks = permission.links.filter(
                              (link) => link.release_id === release.id
                            );

                            return (
                              <div
                                className="creator-release-item"
                                key={release.id}
                              >
                                <div className="creator-release-main">
                                  <div>
                                    <span className="creator-release-type">
                                      {getReleaseLabel(release)}
                                    </span>
                                    <h4>
                                      {release.title ||
                                        getReleaseLabel(release)}
                                    </h4>
                                    <p>
                                      {formatReleaseDate(release.release_date)}
                                    </p>
                                  </div>

                                  <span
                                    className={`creator-release-status ${release.status}`}
                                  >
                                    {release.status}
                                  </span>
                                </div>

                                {release.synopsis && (
                                  <p className="creator-release-synopsis">
                                    {release.synopsis}
                                  </p>
                                )}

                                <div className="creator-release-actions">
                                  {permission.can_manage_releases && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        startEditRelease(permission, release)
                                      }
                                    >
                                      <Pencil size={14} />
                                      Edit release
                                    </button>
                                  )}

                                  {permission.can_manage_reading_links && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        startNewLink(permission, release)
                                      }
                                    >
                                      <Plus size={14} />
                                      Add reading link
                                    </button>
                                  )}
                                </div>

                                {permission.can_manage_reading_links && (
                                  <div className="creator-link-list">
                                    {releaseLinks.map((link) => (
                                      <div
                                        className="creator-link-item"
                                        key={link.id}
                                      >
                                        <div>
                                          <span>
                                            {linkTypes.find(
                                              (type) =>
                                                type.value === link.link_type
                                            )?.label || link.link_type}
                                          </span>
                                          <a
                                            href={link.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                          >
                                            {link.label}
                                            <ExternalLink size={12} />
                                          </a>
                                        </div>

                                        <div className="creator-link-actions">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              startEditLink(
                                                permission,
                                                release,
                                                link
                                              )
                                            }
                                            aria-label="Edit reading link"
                                          >
                                            <Pencil size={14} />
                                          </button>

                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleDeleteLink(
                                                permission,
                                                release,
                                                link
                                              )
                                            }
                                            aria-label="Delete reading link"
                                          >
                                            <Trash2 size={14} />
                                          </button>
                                        </div>
                                      </div>
                                    ))}

                                    {releaseLinks.length === 0 && (
                                      <p className="creator-no-links">
                                        No reading links have been added.
                                      </p>
                                    )}
                                  </div>
                                )}

                                {linkForm?.releaseId === release.id && (
                                  <form
                                    className="creator-editor-form creator-link-form"
                                    onSubmit={handleLinkSubmit}
                                  >
                                    <div className="creator-editor-heading">
                                      <h4>
                                        {linkForm.linkId
                                          ? "Edit reading link"
                                          : "Add reading link"}
                                      </h4>
                                      <button
                                        type="button"
                                        className="creator-icon-button"
                                        onClick={() => setLinkForm(null)}
                                        aria-label="Close link form"
                                      >
                                        <X size={18} />
                                      </button>
                                    </div>

                                    <div className="creator-form-grid">
                                      <label>
                                        Link type
                                        <select
                                          value={linkForm.link_type}
                                          onChange={(event) =>
                                            setLinkForm({
                                              ...linkForm,
                                              link_type: event.target.value,
                                            })
                                          }
                                        >
                                          {linkTypes.map((type) => (
                                            <option
                                              key={type.value}
                                              value={type.value}
                                            >
                                              {type.label}
                                            </option>
                                          ))}
                                        </select>
                                      </label>

                                      <label>
                                        Link label
                                        <input
                                          type="text"
                                          value={linkForm.label}
                                          onChange={(event) =>
                                            setLinkForm({
                                              ...linkForm,
                                              label: event.target.value,
                                            })
                                          }
                                          placeholder="e.g. Read on GlobalComix"
                                          required
                                        />
                                      </label>

                                      <label className="creator-form-full">
                                        URL
                                        <input
                                          type="url"
                                          value={linkForm.url}
                                          onChange={(event) =>
                                            setLinkForm({
                                              ...linkForm,
                                              url: event.target.value,
                                            })
                                          }
                                          placeholder="https://..."
                                          required
                                        />
                                      </label>
                                    </div>

                                    <div className="creator-form-actions">
                                      <button
                                        type="button"
                                        className="creator-cancel-button"
                                        onClick={() => setLinkForm(null)}
                                        disabled={saving}
                                      >
                                        Cancel
                                      </button>

                                      <button
                                        type="submit"
                                        className="creator-primary-button"
                                        disabled={saving}
                                      >
                                        <Save size={16} />
                                        {saving ? "Saving..." : "Save link"}
                                      </button>
                                    </div>
                                  </form>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : permission.can_manage_releases ? (
                        <div className="creator-no-releases">
                          <BookOpen size={22} />
                          <p>No releases have been added to this series yet.</p>
                        </div>
                      ) : (
                        <div className="creator-no-releases">
                          <p>
                            You can manage reading links for published
                            releases in this series.
                          </p>
                        </div>
                      )}

                      {/* Link-only managers can still add links to
                          published releases returned by the service. */}
                      {!permission.can_manage_releases &&
                        permission.can_manage_reading_links &&
                        permission.releases.map((release) => {
                          const releaseLinks = permission.links.filter(
                            (link) => link.release_id === release.id
                          );

                          return (
                            <div
                              className="creator-release-item creator-link-only-release"
                              key={`link-only-${release.id}`}
                            >
                              <div className="creator-release-main">
                                <div>
                                  <span className="creator-release-type">
                                    {getReleaseLabel(release)}
                                  </span>
                                  <h4>{release.title || getReleaseLabel(release)}</h4>
                                  <p>
                                    {formatReleaseDate(release.release_date)}
                                  </p>
                                </div>
                              </div>

                              <div className="creator-release-actions">
                                <button
                                  type="button"
                                  onClick={() =>
                                    startNewLink(permission, release)
                                  }
                                >
                                  <Plus size={14} />
                                  Add reading link
                                </button>
                              </div>

                              <div className="creator-link-list">
                                {releaseLinks.map((link) => (
                                  <div
                                    className="creator-link-item"
                                    key={link.id}
                                  >
                                    <div>
                                      <span>{link.link_type}</span>
                                      <a
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                      >
                                        {link.label}
                                        <ExternalLink size={12} />
                                      </a>
                                    </div>
                                    <div className="creator-link-actions">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          startEditLink(permission, release, link)
                                        }
                                        aria-label="Edit reading link"
                                      >
                                        <Pencil size={14} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleDeleteLink(
                                            permission,
                                            release,
                                            link
                                          )
                                        }
                                        aria-label="Delete reading link"
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                  </div>
                                ))}

                                {releaseLinks.length === 0 && (
                                  <p className="creator-no-links">
                                    No reading links have been added.
                                  </p>
                                )}
                              </div>

                              {linkForm?.releaseId === release.id && (
                                <form
                                  className="creator-editor-form creator-link-form"
                                  onSubmit={handleLinkSubmit}
                                >
                                  <div className="creator-editor-heading">
                                    <h4>
                                      {linkForm.linkId
                                        ? "Edit reading link"
                                        : "Add reading link"}
                                    </h4>
                                    <button
                                      type="button"
                                      className="creator-icon-button"
                                      onClick={() => setLinkForm(null)}
                                      aria-label="Close link form"
                                    >
                                      <X size={18} />
                                    </button>
                                  </div>

                                  <div className="creator-form-grid">
                                    <label>
                                      Link type
                                      <select
                                        value={linkForm.link_type}
                                        onChange={(event) =>
                                          setLinkForm({
                                            ...linkForm,
                                            link_type: event.target.value,
                                          })
                                        }
                                      >
                                        {linkTypes.map((type) => (
                                          <option
                                            key={type.value}
                                            value={type.value}
                                          >
                                            {type.label}
                                          </option>
                                        ))}
                                      </select>
                                    </label>

                                    <label>
                                      Link label
                                      <input
                                        type="text"
                                        value={linkForm.label}
                                        onChange={(event) =>
                                          setLinkForm({
                                            ...linkForm,
                                            label: event.target.value,
                                          })
                                        }
                                        required
                                      />
                                    </label>

                                    <label className="creator-form-full">
                                      URL
                                      <input
                                        type="url"
                                        value={linkForm.url}
                                        onChange={(event) =>
                                          setLinkForm({
                                            ...linkForm,
                                            url: event.target.value,
                                          })
                                        }
                                        placeholder="https://..."
                                        required
                                      />
                                    </label>
                                  </div>

                                  <div className="creator-form-actions">
                                    <button
                                      type="button"
                                      className="creator-cancel-button"
                                      onClick={() => setLinkForm(null)}
                                      disabled={saving}
                                    >
                                      Cancel
                                    </button>

                                    <button
                                      type="submit"
                                      className="creator-primary-button"
                                      disabled={saving}
                                    >
                                      <Save size={16} />
                                      {saving ? "Saving..." : "Save link"}
                                    </button>
                                  </div>
                                </form>
                              )}
                            </div>
                          );
                        })}
                    </article>
                  ))}
                </div>
              </>
            ) : null}
          </section>
        )}
      </div>
    </main>
  );
}

export default PortfolioDetails;
