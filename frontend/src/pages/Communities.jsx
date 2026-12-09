import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCommunities, createCommunity } from '../api/endpoints';
import { errMsg } from '../api/client';

export default function Communities() {
  const { user } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  const load = () =>
    getCommunities()
      .then((res) => setCommunities(Array.isArray(res.data) ? res.data : res.data.communities || []))
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setFormError('');
    try {
      await createCommunity({ name, description });
      setName('');
      setDescription('');
      load();
    } catch (err) {
      setFormError(errMsg(err));
    }
  }

  return (
    <div>
      <h2>Communities</h2>

      {user && (
        <form onSubmit={handleCreate} className="card form-card">
          <h3>Create a community</h3>
          <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
          {formError && <div className="error">{formError}</div>}
          <button className="btn btn-small">Create</button>
        </form>
      )}

      {loading && <p className="muted">Loading...</p>}
      {error && <div className="error">{error}</div>}
      {!loading && communities.length === 0 && <p className="muted">No communities yet.</p>}

      {communities.map((c) => (
        <Link key={c._id} to={`/community/${c._id}`} className="card community-card">
          <strong>c/{c.name}</strong>
          {c.description && <p className="muted">{c.description}</p>}
        </Link>
      ))}
    </div>
  );
}
