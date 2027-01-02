
import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Plus,
  Search,
  Pencil,
  X,
  RefreshCw,
  ShieldCheck,
  Users,
  Trash2,
  Mail,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  getAdminComics,
  createAdminComic,
  updateAdminComic,
  getAdminCreativeEntities,
  getComicCredits,
  saveComicCredits,
} from "../services/adminComics";

import "./Admin.css";
import CreatorCredits from "../components/CreatorCredits";
import SeriesPermissions from "../components/SeriesPermissions";
import Top100Manager from "../components/Top100Manager";

const emptyForm = {
  title: "",
  slug: "",
  synopsis: "",
  cover_image_url: "",
  release_date: "",
  country_code: "NG",
  status: "draft",
};

function makeSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function Admin() {
  const { user } = useAuth();

  const [comics, setComics] = useState([]);
  const [entities, setEntities] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [entitiesLoading, setEntitiesLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [creditsLoading, setCreditsLoading] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingComic, setEditingComic] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const [creditRows, setCreditRows] = useState([]);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [invitations, setInvitations] = useState([]);

  const loadComics = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminComics({
        search,
        status: statusFilter,
      });

      setComics(data);
    } catch (err) {
      console.error("Comic loading error:", err);
      setError(err.message || "Unable to load the comic catalogue.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    loadComics();
  }, [loadComics]);

  // Load creators and studios for the credit selector.
  useEffect(() => {
    async function loadEntities() {
      setEntitiesLoading(true);

      try {
        const data = await getAdminCreativeEntities();
        setEntities(data);
      } catch (err) {
        console.error("Creative entities loading error:", err);
        setError(
          err.message || "Unable to load creators and studios."
        );
      } finally {
        setEntitiesLoading(false);
      }
    }

    loadEntities();
  }, []);

  function openAddForm() {
    setEditingComic(null);
    setFormData(emptyForm);
    setCreditRows([]);
    setSlugManuallyEdited(false);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  async function openEditForm(comic) {
    setEditingComic(comic);

    setFormData({
      title: comic.title || "",
      slug: comic.slug || "",
      synopsis: comic.synopsis || "",
      cover_image_url: comic.cover_image_url || "",
      release_date: comic.release_date || "",
      country_code: comic.country_code || "NG",
      status: comic.status || "draft",
    });

    setSlugManuallyEdited(true);
    setCreditRows([]);
    setError("");
    setSuccess("");
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });

    setCreditsLoading(true);

    try {
      const existingCredits = await getComicCredits(comic.id);

      setCreditRows(existingCredits);
    } catch (err) {
      console.error("Credit loading error:", err);
      setError(
        err.message || "Unable to load this comic's credits."
      );
    } finally {
      setCreditsLoading(false);
    }
  }

  function closeForm() {
    setShowForm(false);
    setEditingComic(null);
    setFormData(emptyForm);
    setCreditRows([]);
    setSlugManuallyEdited(false);
    setError("");
  }

  function handleTitleChange(value) {
    setFormData((current) => ({
      ...current,
      title: value,
      slug: slugManuallyEdited ? current.slug : makeSlug(value),
    }));
  }

  function handleChange(e) {
    const { name, value } = e.target;

    if (name === "slug") {
      setSlugManuallyEdited(true);
    }

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function addCreditRow() {
    setCreditRows((current) => [
        ...current,
        {
        entity_id: "",
        manual_name: "",
        credit_role: "",
        contact_email: "",
        social_handle: "",
        },
    ]);
  }

  function updateCreditRow(index, field, value) {
  setCreditRows((current) =>
    current.map((credit, i) =>
      i === index
        ? { ...credit, [field]: value }
        : credit
    )
  );
}

function handleCreditSourceChange(index, value) {
  setCreditRows((current) =>
    current.map((credit, i) =>
      i === index
        ? {
            ...credit,
            entity_id: value === "manual"
              ? ""
              : value.replace("entity:", ""),
            manual_name: "",
            contact_email: "",
            social_handle: "",
          }
        : credit
    )
  );
}

  function removeCreditRow(index) {
    setCreditRows((current) =>
      current.filter((_, i) => i !== index)
    );
  }

async function handleSubmit(e) {
  e.preventDefault();

  setError("");
  setSuccess("");
  setInvitations([]);

  const comicData = {
    ...formData,
    title: formData.title.trim(),
    slug: makeSlug(formData.slug),
    country_code: formData.country_code.trim().toUpperCase(),
  };

  if (!comicData.title || !comicData.slug) {
    setError("Comic title and URL slug are required.");
    return;
  }

  if (
    comicData.cover_image_url &&
    !/^https?:\/\/.+/i.test(comicData.cover_image_url)
  ) {
    setError("Please enter a valid cover image URL.");
    return;
  }

  if (!/^[A-Z]{2}$/.test(comicData.country_code)) {
    setError("Enter a valid two-letter country code.");
    return;
  }

  for (const credit of creditRows) {
    if (!credit.credit_role.trim()) {
      setError("Every credit needs a role.");
      return;
    }

    if (!credit.entity_id && !credit.manual_name.trim()) {
      setError("Enter a name for every manual credit.");
      return;
    }

    if (
      credit.contact_email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        credit.contact_email.trim()
      )
    ) {
      setError(`Invalid email address for ${credit.manual_name}.`);
      return;
    }
  }

  const creditKeys = creditRows.map((credit) => {
    const identity = credit.entity_id || credit.manual_name.trim().toLowerCase();

    return `${identity}-${credit.credit_role.trim().toLowerCase()}`;
  });

  if (new Set(creditKeys).size !== creditKeys.length) {
    setError("The same person or studio cannot have the same role twice.");
    return;
  }

  setSaving(true);

  try {
    let savedComic;

    if (editingComic) {
      savedComic = await updateAdminComic(
        editingComic.id,
        comicData
      );
    } else {
      savedComic = await createAdminComic(comicData, user?.id);
      setEditingComic(savedComic);
    }

    await saveComicCredits(savedComic.id, creditRows);

    const invitationDrafts = creditRows
      .filter(
        (credit) =>
          !credit.entity_id &&
          (credit.contact_email.trim() ||
            credit.social_handle.trim())
      )
      .map((credit) => {
        const creatorName = credit.manual_name.trim();

        const subject = `Your comic is now listed on ComBox: ${savedComic.title}`;

        const message = `Hello ${creatorName},

We're reaching out from ComBox, a platform dedicated to showcasing Nigerian, African and Black comics and the people behind them.

Your comic, "${savedComic.title}", has been added to the ComBox catalogue, with you credited as ${credit.credit_role}.

We'd love to invite you to create or claim your creator account on ComBox. This will allow you to build your portfolio, connect your profile to your work and help more readers discover your comics.

You can visit ComBox here:
${window.location.origin}

If this listing needs any correction, please let us know.

Best regards,
The ComBox Team`;

        return {
          name: creatorName,
          email: credit.contact_email.trim(),
          socialHandle: credit.social_handle.trim(),
          subject,
          message,
        };
      });

    setInvitations(invitationDrafts);
    setSuccess(
      editingComic
        ? "Comic and credits updated successfully."
        : "Comic and credits added successfully."
    );

    closeForm();
    await loadComics();
  } catch (err) {
    console.error("Comic save error:", err);

    if (err.code === "23505") {
      setError(
        "A duplicate comic slug or credit already exists. Check your entries."
      );
    } else {
      setError(err.message || "Unable to save the comic and its credits.");
    }
  } finally {
    setSaving(false);
  }
}
  const totalComics = comics.length;

  const publishedComics = comics.filter(
    (comic) => comic.status === "published"
  ).length;

  const draftComics = comics.filter(
    (comic) => comic.status === "draft"
  ).length;

  return (
    <main className="admin-page">
      <section className="admin-header">
        <div>
          <p className="admin-eyebrow">COMBOX CONTROL PANEL</p>
          <h1>Comic Management</h1>
          <p>Manage the comics listed across the ComBox catalogue.</p>
        </div>

        <div className="admin-header-badge">
          <ShieldCheck size={18} />
          Administrator
        </div>
      </section>

      <section className="admin-welcome">
        <div className="admin-welcome-icon">
          <ShieldCheck size={28} />
        </div>

        <div>
          <h2>Welcome to ComBox Admin</h2>
          <p>You are signed in with a dedicated administrator account.</p>
          <span>{user?.email}</span>
        </div>
      </section>

      <CreatorCredits adminUserId={user?.id} />

      <SeriesPermissions
        comics={comics}
        adminUserId={user?.id}
      />

      <Top100Manager />

      <section className="comic-admin-section">
        <div className="comic-admin-heading">
          <div>
            <p className="admin-eyebrow">CATALOGUE</p>
            <h2>Comics</h2>
            <p>Manage comic information and publication status.</p>
          </div>

          <button
            type="button"
            className="admin-primary-button"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add Comic
          </button>
        </div>

        <div className="comic-admin-stats">
          <div className="comic-admin-stat">
            <span>Total comics</span>
            <strong>{totalComics}</strong>
          </div>

          <div className="comic-admin-stat">
            <span>Published</span>
            <strong>{publishedComics}</strong>
          </div>

          <div className="comic-admin-stat">
            <span>Drafts</span>
            <strong>{draftComics}</strong>
          </div>
        </div>

        {success && (
          <div className="admin-message admin-message-success">
            {success}
          </div>
        )}

        {invitations.length > 0 && (
            <section className="admin-invitations">
                <h3>Creator Invitations</h3>
                <p>
                These creators have contact details saved. Review and send
                their invitations manually.
                </p>

                {invitations.map((invitation, index) => (
                <div className="admin-invitation-card" key={index}>
                    <strong>{invitation.name}</strong>

                    {invitation.email && (
                    <p>Email: {invitation.email}</p>
                    )}

                    {invitation.socialHandle && (
                    <p>Social: {invitation.socialHandle}</p>
                    )}

                    <textarea
                    readOnly
                    value={invitation.message}
                    rows={7}
                    />

                    <div className="admin-invitation-actions">
                    {invitation.email && (
                        <a
                        className="admin-primary-button"
                        href={`mailto:${encodeURIComponent(invitation.email)}?subject=${encodeURIComponent(invitation.subject)}&body=${encodeURIComponent(invitation.message)}`}
                        >
                        <Mail size={16} />
                        Prepare Email
                        </a>
                    )}

                    <button
                        type="button"
                        className="admin-secondary-button"
                        onClick={async () => {
                        try {
                            await navigator.clipboard.writeText(
                            invitation.message
                            );
                            setSuccess("Invitation message copied.");
                        } catch {
                            setError("Unable to copy invitation message.");
                        }
                        }}
                    >
                        Copy DM Message
                    </button>
                    </div>
                </div>
                ))}
            </section>
        )}

        {error && (
          <div className="admin-message admin-message-error">
            {error}
          </div>
        )}

        {showForm && (
          <section className="comic-form-panel">
            <div className="comic-form-heading">
              <div>
                <h3>
                  {editingComic ? "Edit Comic" : "Add a New Comic"}
                </h3>
                <p>
                  {editingComic
                    ? "Update this comic's information and credits."
                    : "Enter the comic's information and creator credits."}
                </p>
              </div>

              <button
                type="button"
                className="admin-icon-button"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form className="comic-admin-form" onSubmit={handleSubmit}>
              <div className="comic-form-grid">
                <div className="admin-field">
                  <label htmlFor="comic-title">Comic title *</label>
                  <input
                    id="comic-title"
                    name="title"
                    value={formData.title}
                    onChange={(e) =>
                      handleTitleChange(e.target.value)
                    }
                    placeholder="Enter comic title"
                    required
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="comic-slug">URL slug *</label>
                  <input
                    id="comic-slug"
                    name="slug"
                    value={formData.slug}
                    onChange={handleChange}
                    placeholder="comic-title"
                    required
                  />
                  <small>
                    Used in the comic's ComBox web address.
                  </small>
                </div>

                <div className="admin-field admin-field-full">
                  <label htmlFor="comic-synopsis">Synopsis</label>
                  <textarea
                    id="comic-synopsis"
                    name="synopsis"
                    value={formData.synopsis}
                    onChange={handleChange}
                    placeholder="Write a short description of the comic..."
                    rows={4}
                  />
                </div>

                <div className="admin-field admin-field-full">
                  <label htmlFor="comic-cover">Cover image URL</label>
                  <input
                    id="comic-cover"
                    name="cover_image_url"
                    type="url"
                    value={formData.cover_image_url}
                    onChange={handleChange}
                    placeholder="https://example.com/comic-cover.jpg"
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="comic-release-date">Release date</label>
                  <input
                    id="comic-release-date"
                    name="release_date"
                    type="date"
                    value={formData.release_date}
                    onChange={handleChange}
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="comic-country">Country code</label>
                  <input
                    id="comic-country"
                    name="country_code"
                    value={formData.country_code}
                    onChange={handleChange}
                    maxLength={2}
                    placeholder="NG"
                  />
                  <small>Use a two-letter country code, e.g. NG.</small>
                </div>

                <div className="admin-field">
                  <label htmlFor="comic-status">
                    Publication status
                  </label>
                  <select
                    id="comic-status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="hiatus">Hiatus</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="comic-credit-section">
                <div className="comic-credit-heading">
                    <div>
                    <h3>
                        <Users size={19} />
                        Creator and Studio Credits
                    </h3>
                    <p>
                        Add registered ComBox members or enter creators manually.
                    </p>
                    </div>

                    <button
                    type="button"
                    className="admin-secondary-button"
                    onClick={addCreditRow}
                    disabled={entitiesLoading}
                    >
                    <Plus size={16} />
                    Add Credit
                    </button>
                </div>

                {entitiesLoading || creditsLoading ? (
                    <p className="comic-credit-empty">
                    Loading credit information...
                    </p>
                ) : creditRows.length === 0 ? (
                    <p className="comic-credit-empty">
                    No credits added yet. Click Add Credit to get started.
                    </p>
                ) : (
                    <div className="comic-credit-list">
                    {creditRows.map((credit, index) => {
                        const sourceValue = credit.entity_id
                        ? `entity:${credit.entity_id}`
                        : "manual";

                        return (
                        <div className="comic-credit-row" key={index}>
                            <div className="admin-field">
                            <label>Credit source</label>

                            <select
                                value={sourceValue}
                                onChange={(e) =>
                                handleCreditSourceChange(index, e.target.value)
                                }
                            >
                                <option value="manual">Manual</option>

                                {entities.map((entity) => (
                                <option
                                    key={entity.id}
                                    value={`entity:${entity.id}`}
                                >
                                    {entity.name} (
                                    {entity.entity_type === "studio_publisher"
                                    ? "Studio / Publisher"
                                    : "Creator"}
                                    )
                                </option>
                                ))}
                            </select>
                            </div>

                            {!credit.entity_id && (
                            <>
                                <div className="admin-field">
                                <label>Creator or Studio Name *</label>

                                <input
                                    value={credit.manual_name}
                                    onChange={(e) =>
                                    updateCreditRow(
                                        index,
                                        "manual_name",
                                        e.target.value
                                    )
                                    }
                                    placeholder="Enter full name or studio name"
                                    required
                                />
                                </div>

                                <div className="admin-field">
                                <label>Email (optional)</label>

                                <input
                                    type="email"
                                    value={credit.contact_email}
                                    onChange={(e) =>
                                    updateCreditRow(
                                        index,
                                        "contact_email",
                                        e.target.value
                                    )
                                    }
                                    placeholder="creator@example.com"
                                />
                                </div>

                                <div className="admin-field">
                                <label>Social media handle (optional)</label>

                                <input
                                    value={credit.social_handle}
                                    onChange={(e) =>
                                    updateCreditRow(
                                        index,
                                        "social_handle",
                                        e.target.value
                                    )
                                    }
                                    placeholder="@username or profile URL"
                                />
                                </div>
                            </>
                            )}

                            <div className="admin-field">
                            <label>Credit role *</label>

                            <input
                                value={credit.credit_role}
                                onChange={(e) =>
                                updateCreditRow(
                                    index,
                                    "credit_role",
                                    e.target.value
                                )
                                }
                                placeholder="e.g. Writer, Artist, Publisher"
                                required
                            />
                            </div>

                            <button
                            type="button"
                            className="admin-icon-button comic-credit-remove"
                            onClick={() => removeCreditRow(index)}
                            aria-label="Remove credit"
                            >
                            <Trash2 size={17} />
                            </button>
                        </div>
                        );
                    })}
                    </div>
                )}
                </div>

              {formData.cover_image_url && (
                <div className="comic-cover-preview">
                  <span>Cover preview</span>
                  <img
                    src={formData.cover_image_url}
                    alt="Comic cover preview"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    onLoad={(e) => {
                      e.currentTarget.style.display = "block";
                    }}
                  />
                </div>
              )}

              <div className="comic-form-actions">
                <button
                  type="button"
                  className="admin-secondary-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-button"
                  disabled={saving || creditsLoading}
                >
                  {saving
                    ? "Saving..."
                    : editingComic
                      ? "Save Changes"
                      : "Add Comic"}
                </button>
              </div>
            </form>
          </section>
        )}

        <div className="comic-catalogue-toolbar">
          <div className="comic-search">
            <Search size={18} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search comics by title..."
            />
          </div>

          <select
            className="comic-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter comics by status"
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="hiatus">Hiatus</option>
            <option value="completed">Completed</option>
          </select>

          <button
            className="admin-refresh-button"
            onClick={loadComics}
            disabled={loading}
            aria-label="Refresh catalogue"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        <div className="comic-catalogue">
          {loading ? (
            <div className="comic-empty-state">
              <RefreshCw
                size={22}
                className="admin-loading-icon"
              />
              <p>Loading comic catalogue...</p>
            </div>
          ) : comics.length === 0 ? (
            <div className="comic-empty-state">
              <BookOpen size={30} />
              <h3>No comics found</h3>
              <p>
                {search || statusFilter !== "all"
                  ? "Try changing your search or status filter."
                  : "Your catalogue is empty. Add your first comic to get started."}
              </p>
            </div>
          ) : (
            <div className="comic-table-wrapper">
              <table className="comic-admin-table">
                <thead>
                  <tr>
                    <th>Comic</th>
                    <th>Country</th>
                    <th>Release date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {comics.map((comic) => (
                    <tr key={comic.id}>
                      <td>
                        <div className="comic-table-title">
                          {comic.cover_image_url ? (
                            <img
                              src={comic.cover_image_url}
                              alt=""
                              className="comic-table-cover"
                            />
                          ) : (
                            <div className="comic-table-cover-placeholder">
                              <BookOpen size={19} />
                            </div>
                          )}

                          <div>
                            <strong>{comic.title}</strong>
                            <span>/{comic.slug}</span>
                          </div>
                        </div>
                      </td>

                      <td>{comic.country_code || "—"}</td>

                      <td>
                        {comic.release_date
                          ? new Date(
                              `${comic.release_date}T00:00:00`
                            ).toLocaleDateString()
                          : "—"}
                      </td>

                      <td>
                        <span
                          className={`comic-status comic-status-${comic.status}`}
                        >
                          {comic.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className="comic-edit-button"
                          onClick={() => openEditForm(comic)}
                        >
                          <Pencil size={15} />
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Admin;
