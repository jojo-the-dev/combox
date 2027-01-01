
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Users,
  RefreshCw,
  LockKeyhole,
  UnlockKeyhole,
  Save,
  X,
} from "lucide-react";

import {
  getSeriesCreatorManagement,
  grantSeriesPermissions,
  revokeSeriesPermissions,
} from "../services/creatorManagement";

function SeriesPermissions({ comics = [], adminUserId }) {
  const [selectedComicId, setSelectedComicId] = useState("");
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(false);
  const [savingEntityId, setSavingEntityId] = useState(null);
  const [revokingId, setRevokingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [permissionDrafts, setPermissionDrafts] = useState({});
  const [expandedEntityId, setExpandedEntityId] = useState(null);

  const selectedComic = comics.find(
    (comic) => comic.id === selectedComicId
  );

  async function loadCreators(comicId = selectedComicId) {
    if (!comicId) {
      setCreators([]);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await getSeriesCreatorManagement(comicId);

      setCreators(data);

      const drafts = {};

      data.forEach((item) => {
        drafts[item.entity_id] = {
          canManageReleases:
            item.permission?.can_manage_releases ?? false,
          canManageReadingLinks:
            item.permission?.can_manage_reading_links ?? false,
          notes: item.permission?.notes ?? "",
        };
      });

      setPermissionDrafts(drafts);
    } catch (err) {
      console.error("Series permissions error:", err);
      setError(err.message || "Could not load series permissions.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (selectedComicId) {
      loadCreators(selectedComicId);
    } else {
      setCreators([]);
      setPermissionDrafts({});
    }
  }, [selectedComicId]);

  function updateDraft(entityId, field, value) {
    setPermissionDrafts((previous) => ({
      ...previous,
      [entityId]: {
        ...previous[entityId],
        [field]: value,
      },
    }));
  }

  async function handleSave(entityId) {
    const draft = permissionDrafts[entityId];

    if (!draft) return;

    setSavingEntityId(entityId);
    setError("");
    setSuccess("");

    try {
      await grantSeriesPermissions({
        comicId: selectedComicId,
        entityId,
        canManageReleases: draft.canManageReleases,
        canManageReadingLinks: draft.canManageReadingLinks,
        adminUserId,
        notes: draft.notes,
      });

      setSuccess("Creator permissions saved successfully.");
      await loadCreators(selectedComicId);
    } catch (err) {
      console.error("Save permissions error:", err);
      setError(err.message || "Could not save creator permissions.");
    } finally {
      setSavingEntityId(null);
    }
  }

  async function handleRevoke(permissionId) {
    const confirmed = window.confirm(
      "Revoke this creator's management permissions for this series?"
    );

    if (!confirmed) return;

    setRevokingId(permissionId);
    setError("");
    setSuccess("");

    try {
      await revokeSeriesPermissions(permissionId);

      setSuccess("Creator permissions have been revoked.");
      await loadCreators(selectedComicId);
    } catch (err) {
      console.error("Revoke permissions error:", err);
      setError(err.message || "Could not revoke permissions.");
    } finally {
      setRevokingId(null);
    }
  }

  const activePermissionCount = creators.filter(
    (creator) => creator.permission
  ).length;

  return (
    <section className="series-permissions-section">
      <div className="series-permissions-heading">
        <div>
          <p className="admin-eyebrow">ACCESS CONTROL</p>
          <h2>
            <ShieldCheck size={23} />
            Series Permissions
          </h2>
          <p>
            Give verified creators permission to manage releases and reading
            links for specific comic series.
          </p>
        </div>

        <button
          type="button"
          className="admin-secondary-button"
          onClick={() => loadCreators()}
          disabled={!selectedComicId || loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "admin-loading-icon" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="series-permissions-summary">
        <div>
          <span>Verified creators</span>
          <strong>{creators.length}</strong>
        </div>

        <div>
          <span>With active permissions</span>
          <strong>{activePermissionCount}</strong>
        </div>
      </div>

      {error && (
        <div className="admin-message admin-message-error">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-message admin-message-success">
          {success}
        </div>
      )}

      <div className="series-permissions-selector">
        <label htmlFor="permissionComicSelect">
          Select a comic series
        </label>

        <select
          id="permissionComicSelect"
          value={selectedComicId}
          onChange={(e) => {
            setSelectedComicId(e.target.value);
            setError("");
            setSuccess("");
          }}
        >
          <option value="">Choose a series...</option>

          {comics.map((comic) => (
            <option key={comic.id} value={comic.id}>
              {comic.title}
            </option>
          ))}
        </select>

        {selectedComic && (
          <p>
            Managing creator access for <strong>{selectedComic.title}</strong>.
          </p>
        )}
      </div>

      {!selectedComicId ? (
        <div className="series-permissions-empty">
          <LockKeyhole size={30} />
          <h3>Select a series to continue</h3>
          <p>
            Choose a comic series above to view its verified creators and
            manage their permissions.
          </p>
        </div>
      ) : loading ? (
        <div className="series-permissions-empty">
          <RefreshCw size={25} className="admin-loading-icon" />
          <p>Loading verified creators...</p>
        </div>
      ) : creators.length === 0 ? (
        <div className="series-permissions-empty">
          <Users size={30} />
          <h3>No verified registered creators yet</h3>
          <p>
            Only registered creative entities with verified credits on this
            series can receive management permissions.
          </p>
        </div>
      ) : (
        <div className="series-permissions-list">
          {creators.map((creator) => {
            const draft = permissionDrafts[creator.entity_id] ?? {};
            const permission = creator.permission;
            const isExpanded =
              expandedEntityId === creator.entity_id;

            return (
              <article
                className="series-permission-card"
                key={creator.entity_id}
              >
                <div className="series-permission-card-top">
                  <div className="series-permission-identity">
                    <div className="series-permission-avatar">
                      {creator.entity?.name?.charAt(0)?.toUpperCase() || "C"}
                    </div>

                    <div>
                      <h3>{creator.entity?.name || "Unnamed creator"}</h3>

                      <p>
                        {creator.entity?.entity_type === "studio_publisher"
                          ? "Studio / Publisher"
                          : "Creator"}
                      </p>

                      <span>
                        {creator.credits.length} verified{" "}
                        {creator.credits.length === 1 ? "credit" : "credits"}
                      </span>
                    </div>
                  </div>

                  <span
                    className={
                      permission
                        ? "series-permission-status active"
                        : "series-permission-status inactive"
                    }
                  >
                    {permission ? "Access granted" : "No access"}
                  </span>
                </div>

                <div className="series-permission-roles">
                  <span>Verified roles:</span>

                  {creator.credits.map((credit) => (
                    <span
                      className="series-permission-role"
                      key={credit.id}
                    >
                      {credit.credit_role}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  className="series-permission-expand"
                  onClick={() =>
                    setExpandedEntityId(
                      isExpanded ? null : creator.entity_id
                    )
                  }
                >
                  {isExpanded ? "Close permissions" : "Manage permissions"}
                </button>

                {isExpanded && (
                  <div className="series-permission-editor">
                    <p className="series-permission-editor-intro">
                      Select what this creator is allowed to manage.
                    </p>

                    <label className="series-permission-option">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.canManageReleases)}
                        onChange={(e) =>
                          updateDraft(
                            creator.entity_id,
                            "canManageReleases",
                            e.target.checked
                          )
                        }
                      />

                      <span>
                        <strong>Manage releases</strong>
                        <small>
                          Add, edit and manage issues, volumes, annuals and
                          other releases.
                        </small>
                      </span>
                    </label>

                    <label className="series-permission-option">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.canManageReadingLinks)}
                        onChange={(e) =>
                          updateDraft(
                            creator.entity_id,
                            "canManageReadingLinks",
                            e.target.checked
                          )
                        }
                      />

                      <span>
                        <strong>Manage reading links</strong>
                        <small>
                          Add, edit and remove reading links for releases.
                        </small>
                      </span>
                    </label>

                    <div className="series-permission-notes">
                      <label htmlFor={`permissionNotes-${creator.entity_id}`}>
                        Admin notes (optional)
                      </label>

                      <textarea
                        id={`permissionNotes-${creator.entity_id}`}
                        value={draft.notes ?? ""}
                        onChange={(e) =>
                          updateDraft(
                            creator.entity_id,
                            "notes",
                            e.target.value
                          )
                        }
                        placeholder="Add an internal note about this permission..."
                        rows={3}
                      />
                    </div>

                    <div className="series-permission-actions">
                      <button
                        type="button"
                        className="admin-primary-button"
                        onClick={() => handleSave(creator.entity_id)}
                        disabled={
                          savingEntityId === creator.entity_id ||
                          (!draft.canManageReleases &&
                            !draft.canManageReadingLinks)
                        }
                      >
                        <Save size={16} />
                        {savingEntityId === creator.entity_id
                          ? "Saving..."
                          : permission
                            ? "Update permissions"
                            : "Grant permissions"}
                      </button>

                      {permission && (
                        <button
                          type="button"
                          className="series-permission-revoke"
                          onClick={() => handleRevoke(permission.id)}
                          disabled={revokingId === permission.id}
                        >
                          <UnlockKeyhole size={15} />
                          {revokingId === permission.id
                            ? "Revoking..."
                            : "Revoke access"}
                        </button>
                      )}

                      <button
                        type="button"
                        className="admin-secondary-button"
                        onClick={() => setExpandedEntityId(null)}
                      >
                        <X size={15} />
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default SeriesPermissions;
