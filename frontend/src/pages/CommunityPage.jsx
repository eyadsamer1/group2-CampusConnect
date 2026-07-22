import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getCommunityById, joinCommunity, leaveCommunity } from "../services/communityService";
import { getPostsByCommunity, deletePost } from "../services/postService";
import PostCard from "../components/PostCard";
import EmptyState from "../components/EmptyState";

// Required screen: Community Page.
// FR-9: a single community's feed of posts, plus member count and a way to
// create a new post from inside it.
export default function CommunityPage() {
  const { id } = useParams();
  const communityId = Number(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    const [communityData, postsData] = await Promise.all([
      getCommunityById(communityId, user.id),
      getPostsByCommunity(communityId),
    ]);
    if (!communityData) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    setCommunity(communityData);
    setPosts(postsData);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [communityId]);

  async function handleJoinToggle() {
    setBusy(true);
    if (community.isMember) {
      await leaveCommunity(user.id, communityId);
    } else {
      await joinCommunity(user.id, communityId);
    }
    await load();
    setBusy(false);
  }

  async function handleDeletePost(postId) {
    if (!window.confirm("Delete this post? This cannot be undone.")) return;
    await deletePost(postId, user);
    await load();
  }

  if (loading) return <div className="page"><p>Loading community…</p></div>;
  if (notFound) {
    return (
      <div className="page">
        <EmptyState icon="🚫" title="Community not found" message="It may have been removed." />
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header community-header">
        <div>
          <h1>{community.name}</h1>
          <p className="card-description">{community.description}</p>
          <p className="card-meta">
            {community.memberCount} {community.memberCount === 1 ? "member" : "members"}
          </p>
        </div>
        <div className="community-header-actions">
          <button className="btn btn-primary" onClick={handleJoinToggle} disabled={busy}>
            {community.isMember ? "Leave community" : "Join community"}
          </button>
          {community.isMember && (
            <button
              className="btn btn-secondary"
              onClick={() => navigate(`/communities/${communityId}/new-post`)}
            >
              New post
            </button>
          )}
        </div>
      </div>

      {!community.isMember && (
        <p className="hint-banner">Join this community to create a post.</p>
      )}

      {posts.length === 0 ? (
        <EmptyState
          icon="📝"
          title="No posts yet"
          message="Be the first to start a conversation in this community."
        />
      ) : (
        <div className="card-grid">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              canDelete={user.is_admin || post.user_id === user.id}
              onDelete={() => handleDeletePost(post.id)}
            />
          ))}
        </div>
      )}

      <p className="back-link">
        <Link to="/communities">&larr; Back to all communities</Link>
      </p>
    </div>
  );
}
