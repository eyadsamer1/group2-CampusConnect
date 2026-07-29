import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getUserCommunities } from "../services/communityService";
import { getPostsByUser, deletePost } from "../services/postService";
import { getCommentsByUser, deleteComment } from "../services/commentService";
import EmptyState from "../components/EmptyState";

function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString(undefined, { dateStyle: "medium" });
}

// Required screen: Profile Page.
// The logged-in user's own posts, comments, and joined communities in one place.
export default function ProfilePage() {
  const { user } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const [communitiesData, postsData, commentsData] = await Promise.all([
      getUserCommunities(user.id),
      getPostsByUser(user.id),
      getCommentsByUser(user.id),
    ]);
    setCommunities(communitiesData);
    setPosts(postsData);
    setComments(commentsData);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleDeletePost(postId) {
    if (!window.confirm("Delete this post? This cannot be undone.")) return;
    await deletePost(postId, user);
    await load();
  }

  async function handleDeleteComment(commentId) {
    if (!window.confirm("Delete this comment?")) return;
    await deleteComment(commentId, user);
    await load();
  }

  if (loading) return <div className="page"><p>Loading profile…</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>{user.username}</h1>
      </div>
      <p className="card-meta">{user.email}{user.is_admin ? " · admin" : ""}</p>

      <section className="profile-section">
        <h2>Joined communities ({communities.length})</h2>
        {communities.length === 0 ? (
          <EmptyState
            icon="🧭"
            title="No communities joined yet"
            message="Browse the directory to find one that fits you."
          />
        ) : (
          <ul className="chip-list">
            {communities.map((c) => (
              <li key={c.id}>
                <Link to={`/communities/${c.id}`} className="chip">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="profile-section">
        <h2>Your posts ({posts.length})</h2>
        {posts.length === 0 ? (
          <EmptyState icon="📝" title="You haven't posted yet" />
        ) : (
          <ul className="profile-list">
            {posts.map((post) => (
              <li key={post.id} className="profile-list-item">
                <div>
                  <Link to={`/posts/${post.id}`}>{post.title}</Link>
                  <p className="card-meta">{formatDate(post.created_at)}</p>
                </div>
                <button className="btn btn-danger btn-small" onClick={() => handleDeletePost(post.id)}>
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="profile-section">
        <h2>Your comments ({comments.length})</h2>
        {comments.length === 0 ? (
          <EmptyState icon="💬" title="You haven't commented yet" />
        ) : (
          <ul className="profile-list">
            {comments.map((comment) => (
              <li key={comment.id} className="profile-list-item">
                <div>
                  <Link to={`/posts/${comment.post_id}`}>{comment.body}</Link>
                  <p className="card-meta">{formatDate(comment.created_at)}</p>
                </div>
                <button
                  className="btn btn-danger btn-small"
                  onClick={() => handleDeleteComment(comment.id)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
