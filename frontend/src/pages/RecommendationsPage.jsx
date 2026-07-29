import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getRecommendedCommunities, getRecommendedPosts } from "../services/recommendationService";
import { joinCommunity, leaveCommunity } from "../services/communityService";
import CommunityCard from "../components/CommunityCard";
import PostCard from "../components/PostCard";
import EmptyState from "../components/EmptyState";

// Required screen: Recommendations.
// FR-14/FR-15: a dedicated panel, clearly separated from the plain,
// unranked directory listing, surfacing suggested communities and posts
// derived from the user's own interaction history (FR-9 in Milestone 2 spec:
// visibly differs per user).
export default function RecommendationsPage() {
  const { user } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  async function load() {
    setLoading(true);
    const [communityRecs, postRecs] = await Promise.all([
      getRecommendedCommunities(user.id),
      getRecommendedPosts(user.id),
    ]);
    setCommunities(communityRecs);
    setPosts(postRecs);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleJoin(communityId) {
    setBusyId(communityId);
    await joinCommunity(user.id, communityId);
    await load();
    setBusyId(null);
  }

  async function handleLeave(communityId) {
    setBusyId(communityId);
    await leaveCommunity(user.id, communityId);
    await load();
    setBusyId(null);
  }

  if (loading) return <div className="page"><p>Loading recommendations…</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Recommended for you</h1>
      </div>
      <p className="page-intro">
        Suggestions below are generated from your interaction history — the communities
        you've joined and the posts you've viewed or commented on — and will look different
        for every student.
      </p>

      <section className="profile-section">
        <h2>Communities you might like</h2>
        {communities.length === 0 ? (
          <EmptyState
            icon="✨"
            title="No personalized recommendations yet"
            message="Join a community or two and check back — recommendations improve as you interact more."
          />
        ) : (
          <div className="card-grid">
            {communities.map((community) => (
              <CommunityCard
                key={community.id}
                community={community}
                reason={community.reason}
                busy={busyId === community.id}
                onJoin={() => handleJoin(community.id)}
                onLeave={() => handleLeave(community.id)}
              />
            ))}
          </div>
        )}
      </section>

      <section className="profile-section">
        <h2>Posts you might like</h2>
        {posts.length === 0 ? (
          <EmptyState
            icon="✨"
            title="No personalized post recommendations yet"
            message="Interact with a few posts and communities to see suggestions here."
          />
        ) : (
          <div className="card-grid">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} showCommunity />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
