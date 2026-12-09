import { useEffect, useState } from 'react';
import PostCard from '../components/PostCard';
import Pagination from '../components/Pagination';
import { getFeed, getCommunities } from '../api/endpoints';
import { errMsg } from '../api/client';

const LIMIT = 10;

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [communityNames, setCommunityNames] = useState({});
  const [sort, setSort] = useState('new');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  //community id -> name, so cards can show c/name
  useEffect(() => {
    getCommunities()
      .then((res) => {
        const map = {};
        (Array.isArray(res.data) ? res.data : res.data.communities || []).forEach((c) => (map[c._id] = c.name));
        setCommunityNames(map);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    getFeed(sort, page, LIMIT)
      .then((res) => {
        setPosts(res.data);
        setError('');
      })
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, [sort, page]);

  return (
    <div>
      <div className="toolbar">
        <button className={`tab ${sort === 'new' ? 'active' : ''}`} onClick={() => { setSort('new'); setPage(1); }}>New</button>
        <button className={`tab ${sort === 'top' ? 'active' : ''}`} onClick={() => { setSort('top'); setPage(1); }}>Top</button>
      </div>

      {loading && <p className="muted">Loading posts...</p>}
      {error && <div className="error">{error}</div>}
      {!loading && !error && posts.length === 0 && <p className="muted">No posts yet.</p>}

      {/* key forces vote state to reset when the list changes */}
      {!loading && posts.map((p) => (
        <PostCard key={p._id} post={p} communityName={communityNames[p.communityId]} />
      ))}

      <Pagination page={page} setPage={setPage} hasMore={posts.length === LIMIT} />
    </div>
  );
}
