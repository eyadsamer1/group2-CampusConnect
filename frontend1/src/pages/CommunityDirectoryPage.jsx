import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getAllCommunities, joinCommunity, leaveCommunity } from "../services/communityService";
import CommunityCard from "../components/CommunityCard";
import EmptyState from "../components/EmptyState";

// Required screen: Community Directory.
// FR-5: browsable, searchable list of all communities with name + description.
// FR-6/FR-7: join/leave action from the list.
export default function CommunityDirectoryPage() {
  const { user } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState(null);

  async function load() {
    setLoading(true);
    const data = await getAllCommunities(user.id);
    setCommunities(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return communities;
    return communities.filter(
      (c) =>
        c.name.toLowerCase().includes(term) || c.description.toLowerCase().includes(term)
    );
  }, [communities, search]);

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

  return (
    <div className="page">
      <div className="page-header">
        <h1>Communities</h1>
        <input
          type="search"
          className="search-input"
          placeholder="Search communities…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search communities"
        />
      </div>

      {loading ? (
        <p>Loading communities…</p>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No communities found"
          message={search ? "Try a different search term." : "There are no communities yet."}
        />
      ) : (
        <div className="card-grid">
          {filtered.map((community) => (
            <CommunityCard
              key={community.id}
              community={community}
              busy={busyId === community.id}
              onJoin={() => handleJoin(community.id)}
              onLeave={() => handleLeave(community.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
