import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { createPost, getMyCommunities } from '../api/endpoints';
import { errMsg } from '../api/client';

export default function CreatePost() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [communities, setCommunities] = useState([]);
  const [communityId, setCommunityId] = useState(params.get('community') || '');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getMyCommunities()
      .then((res) => setCommunities(Array.isArray(res.data) ? res.data : []))
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoaded(true));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!communityId) return setError('Please choose a community');
    setBusy(true);
    setError('');
    try {
      const res = await createPost({ title, content, communityId });
      navigate(`/posts/${res.data._id}`);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card form-card">
      <h2>Create a post</h2>
      <form onSubmit={handleSubmit}>
        {loaded && communities.length === 0 && (
          <div className="muted small">
            You haven't joined any community yet. <Link to="/communities" className="link">Find or create one</Link>.
          </div>
        )}
        <label>Community</label>
        <select value={communityId} onChange={(e) => setCommunityId(e.target.value)} required>
          <option value="">Choose a community</option>
          {communities.map((c) => (
            <option key={c._id} value={c._id}>c/{c.name}</option>
          ))}
        </select>
        <label>Title</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        <label>Content</label>
        <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={8} required />
        {error && <div className="error">{error}</div>}
        <button className="btn" disabled={busy}>{busy ? 'Posting...' : 'Post'}</button>
      </form>
    </div>
  );
}