
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  Clock3,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";

import {
  getAdminCreditReview,
  updateCreditVerification,
} from "../services/creatorManagement";

import "./CreatorCredits.css";

function CreatorCredits({ adminUserId }) {
  const [credits, setCredits] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCredits = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminCreditReview({ status: filter });
      setCredits(data);
    } catch (err) {
      console.error("Creator credits loading error:", err);
      setError(err.message || "Unable to load creator credits.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadCredits();
  }, [loadCredits]);

  const filteredCredits = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return credits;

    return credits.filter((credit) => {
      const creatorName =
        credit.entity?.name || credit.manual_name || "";

      const comicTitle = credit.comic?.title || "";

      return (
        creatorName.toLowerCase().includes(term) ||
        comicTitle.toLowerCase().includes(term) ||
        (credit.credit_role || "").toLowerCase().includes(term)
      );
    });
  }, [credits, search]);

  const counts = useMemo(() => ({
    all: credits.length,
    pending: credits.filter(
      (credit) => credit.verification_status === "pending"
    ).length,
    verified: credits.filter(
      (credit) => credit.verification_status === "verified"
    ).length,
    rejected: credits.filter(
      (credit) => credit.verification_status === "rejected"
    ).length,
  }), [credits]);

  async function handleVerification(creditId, status) {
    const action = status === "verified" ? "verify" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this creator credit?`
    );

    if (!confirmed) return;

    setUpdatingId(creditId);
    setError("");
    setSuccess("");

    try {
      await updateCreditVerification({
        creditId,
        status,
        adminUserId,
      });

      setSuccess(
        status === "verified"
          ? "Creator credit verified successfully."
          : "Creator credit rejected."
      );

      await loadCredits();
    } catch (err) {
      console.error("Credit verification error:", err);
      setError(err.message || "Unable to update this credit.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="creator-credits-section">
      <div className="creator-credits-heading">
        <div>
          <p className="admin-eyebrow">CREATOR MANAGEMENT</p>
          <h2>Creator Credits</h2>
          <p>
            Review creator and studio credits submitted to the
            ComBox catalogue.
          </p>
        </div>

        <button
          type="button"
          className="admin-secondary-button"
          onClick={loadCredits}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="creator-credit-stats">
        <div>
          <span>Total credits</span>
          <strong>{counts.all}</strong>
        </div>

        <div>
          <span>Pending</span>
          <strong>{counts.pending}</strong>
        </div>

        <div>
          <span>Verified</span>
          <strong>{counts.verified}</strong>
        </div>

        <div>
          <span>Rejected</span>
          <strong>{counts.rejected}</strong>
        </div>
      </div>

      <div className="creator-credit-toolbar">
        <div className="creator-credit-search">
          <Search size={17} />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search creator, comic or role..."
          />
        </div>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          aria-label="Filter creator credits"
        >
          <option value="all">All credits</option>
          <option value="pending">Pending verification</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>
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

      {loading ? (
        <div className="creator-credit-empty">
          <RefreshCw size={21} className="admin-loading-icon" />
          <p>Loading creator credits...</p>
        </div>
      ) : filteredCredits.length === 0 ? (
        <div className="creator-credit-empty">
          <ShieldCheck size={28} />
          <h3>No creator credits found</h3>
          <p>
            {search
              ? "Try a different search term."
              : "There are no credits in this category yet."}
          </p>
        </div>
      ) : (
        <div className="creator-credit-list">
          {filteredCredits.map((credit) => {
            const creatorName =
              credit.entity?.name || credit.manual_name || "Unknown creator";

            const isRegistered = Boolean(credit.entity_id);

            const status = credit.verification_status || "pending";

            return (
              <article className="creator-credit-card" key={credit.id}>
                <div className="creator-credit-card-main">
                  <div className="creator-credit-identity">
                    <h3>{creatorName}</h3>

                    <span className="creator-credit-type">
                      {isRegistered
                        ? credit.entity?.entity_type === "studio_publisher"
                          ? "Registered studio / publisher"
                          : "Registered creator"
                        : "Manual credit"}
                    </span>
                  </div>

                  <span className={`creator-credit-status status-${status}`}>
                    {status === "verified" && <CheckCircle2 size={14} />}
                    {status === "pending" && <Clock3 size={14} />}
                    {status === "rejected" && <XCircle size={14} />}
                    {status}
                  </span>
                </div>

                <div className="creator-credit-details">
                  <p>
                    <span>Comic</span>
                    <strong>{credit.comic?.title || "Unknown comic"}</strong>
                  </p>

                  <p>
                    <span>Credit role</span>
                    <strong>{credit.credit_role}</strong>
                  </p>

                  <p>
                    <span>Profile</span>
                    <strong>
                      {isRegistered ? "Linked to ComBox" : "Not linked"}
                    </strong>
                  </p>
                </div>

                {credit.verified_at && status === "verified" && (
                  <p className="creator-credit-verification-date">
                    Verified on{" "}
                    {new Date(credit.verified_at).toLocaleDateString()}
                  </p>
                )}

                <div className="creator-credit-actions">
                  {status !== "verified" && (
                    <button
                      type="button"
                      className="admin-primary-button"
                      onClick={() =>
                        handleVerification(credit.id, "verified")
                      }
                      disabled={updatingId === credit.id}
                    >
                      <CheckCircle2 size={16} />
                      {updatingId === credit.id
                        ? "Updating..."
                        : "Verify credit"}
                    </button>
                  )}

                  {status !== "rejected" && (
                    <button
                      type="button"
                      className="admin-secondary-button"
                      onClick={() =>
                        handleVerification(credit.id, "rejected")
                      }
                      disabled={updatingId === credit.id}
                    >
                      <XCircle size={16} />
                      Reject
                    </button>
                  )}

                  {status === "rejected" && (
                    <button
                      type="button"
                      className="admin-secondary-button"
                      onClick={() =>
                        handleVerification(credit.id, "pending")
                      }
                      disabled={updatingId === credit.id}
                    >
                      Return to pending
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default CreatorCredits;
