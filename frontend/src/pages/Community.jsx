import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PostCard from '../components/PostCard';
import Pagination from '../components/Pagination';
import { useAuth } from '../context/AuthContext';
import { getCommunities, getCommunityPosts, joinCommunity, leaveCommunity } from '../api/endpoints';
import { errMsg } from '../api/client';

const LIMIT = 10;

export default function Community() {
  const { id } = useParams();
  const { user } = useAuth();
  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [joined, setJoined] = useState(() => localStorage.getItem(`joined:${id}`) === '1');

  useEffect(() => {
    setPage(1);
    getCommunities()
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data.communities || [];
        setCommunity(list.find((c) => c._id === id) || null);
      })
      .catch(() => {});
  }, [id]);

  useEffect(() => {
    setLoading(true);
    getCommunityPosts(id, page, LIMIT)
      .then((res) => {
        setPosts(res.data);
        setError('');
      })
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, [id, page]);

  async function toggleJoin() {
    try {
      if (joined) {
        await leaveCommunity(id);
        localStorage.removeItem(`joined:${id}`);
        setJoined(false);
      } else {
        await joinCommunity(id);
        localStorage.setItem(`joined:${id}`, '1');
        setJoined(true);
      }
    } catch (err) {
      alert(errMsg(err));
    }
  }

  return (
    <div>
      <div className="card community-header">
        <div>
          <h2>c/{community?.name || 'community'}</h2>
          {community?.description && <p className="muted">{community.description}</p>}
        </div>
        <div className="row">
          {user && (
            <>
              <button className="btn btn-ghost btn-small" onClick={toggleJoin}>{joined ? 'Leave' : 'Join'}</button>
              <Link to={`/create?community=${id}`} className="btn btn-small">+ Post here</Link>
            </>
          )}
        </div>
      </div>

      {loading && <p className="muted">Loading posts...</p>}
      {error && <div className="error">{error}</div>}
      {!loading && !error && posts.length === 0 && <p className="muted">No posts in this community yet.</p>}

      {!loading && posts.map((p) => (
        <PostCard key={p._id} post={p} communityName={community?.name} />
      ))}

      <Pagination page={page} setPage={setPage} hasMore={posts.length === LIMIT} />
    </div>
  );
}
