import { Link } from "react-router-dom";

function formatDate(isoString) {
  return new Date(isoString).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// Used on the Community Page feed, Profile Page, and Recommendations panel.
export default function PostCard({ post, showCommunity = false, onDelete, canDelete }) {
  return (
    <div className="card post-card">
      <div className="card-body">
        <Link to={`/posts/${post.id}`} className="card-title-link">
          <h3>{post.title}</h3>
        </Link>
        <p className="card-meta">
          by {post.authorUsername}
          {showCommunity && post.communityName ? ` in ${post.communityName}` : ""}
          {" · "}
          {formatDate(post.created_at)}
        </p>
        <p className="card-description post-preview">{post.body}</p>
      </div>
      <div className="card-actions">
        <Link to={`/posts/${post.id}`} className="btn btn-secondary">
          Read & comment
        </Link>
        {canDelete && (
          <button className="btn btn-danger" onClick={onDelete}>
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
