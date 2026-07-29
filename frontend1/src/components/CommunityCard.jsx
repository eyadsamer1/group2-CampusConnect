import { Link } from "react-router-dom";

// Used on the Community Directory and the Recommendations panel.
// FR-4: shows name + description with a clear join/leave action.
export default function CommunityCard({ community, onJoin, onLeave, busy, reason }) {
  return (
    <div className="card community-card">
      <div className="card-body">
        <Link to={`/communities/${community.id}`} className="card-title-link">
          <h3>{community.name}</h3>
        </Link>
        <p className="card-description">{community.description}</p>
        <p className="card-meta">
          {community.memberCount} {community.memberCount === 1 ? "member" : "members"}
        </p>
        {reason && <p className="rec-reason">{reason}</p>}
      </div>
      <div className="card-actions">
        <Link to={`/communities/${community.id}`} className="btn btn-secondary">
          View
        </Link>
        {community.isMember ? (
          <button className="btn btn-outline" onClick={onLeave} disabled={busy}>
            {busy ? "Leaving…" : "Leave"}
          </button>
        ) : (
          <button className="btn btn-primary" onClick={onJoin} disabled={busy}>
            {busy ? "Joining…" : "Join"}
          </button>
        )}
      </div>
    </div>
  );
}
