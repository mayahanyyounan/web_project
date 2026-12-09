import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import VoteButtons from '../components/VoteButtons';
import Comments from '../components/Comments';
import ConfirmModal from '../components/ConfirmModal';
import { useAuth } from '../context/AuthContext';
import { getPost, editPost, deletePost, generateSummary, getCommunities } from '../api/endpoints';
import { errMsg } from '../api/client';
import { timeAgo, idOf, nameOf } from '../utils';

export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [communityName, setCommunityName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editError, setEditError] = useState('');

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  //the summary is only fetched and shown when the user asks for it
  const [summary, setSummary] = useState('');
  const [showSummary, setShowSummary] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState('');

  useEffect(() => {
    setLoading(true);
    setSummary('');
    setShowSummary(false);
    getPost(id)
      .then(async (res) => {
        setPost(res.data);
        try {
          const cs = await getCommunities();
          const list = Array.isArray(cs.data) ? cs.data : cs.data.communities || [];
          const c = list.find((x) => x._id === idOf(res.data.communityId));
          if (c) setCommunityName(c.name);
        } catch {
          /* community name is optional */
        }
      })
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="muted">Loading...</p>;
  if (error) return <div className="error">{error}</div>;
  if (!post) return null;

  const mine = user && idOf(post.authorId) === user.id;
  const author = nameOf(post.authorId);

  function startEdit() {
    setTitle(post.title);
    setContent(post.content);
    setEditError('');
    setEditing(true);
  }

  async function saveEdit(e) {
    e.preventDefault();
    try {
      const res = await editPost(post._id, { title, content });
      setPost(res.data);
      setSummary(''); //text changed, so the old summary is gone
      setShowSummary(false);
      setEditing(false);
    } catch (err) {
      setEditError(errMsg(err));
    }
  }

  async function handleDelete() {
    try {
      await deletePost(post._id);
      navigate('/');
    } catch (err) {
      setConfirmDelete(false);
      setDeleteError(errMsg(err));
    }
  }

  async function handleSummary() {
    //already loaded: just show or hide it
    if (summary) return setShowSummary(!showSummary);
    setSummaryLoading(true);
    setSummaryError('');
    try {
      const res = await generateSummary(post._id);
      setSummary(res.data.summary);
      setShowSummary(true);
    } catch (err) {
      setSummaryError(errMsg(err));
    } finally {
      setSummaryLoading(false);
    }
  }

  return (
    <div>
      <article className="card post-card">
        <VoteButtons post={post} />
        <div className="post-body">
          <div className="meta">
            {idOf(post.communityId) && (
              <Link to={`/community/${idOf(post.communityId)}`} className="community-link">
                c/{communityName || 'community'}
              </Link>
            )}
            {author && <span> · u/{author}</span>}
            <span> · {timeAgo(post.createdAt)}</span>
          </div>

          {editing ? (
            <form onSubmit={saveEdit}>
              <input value={title} onChange={(e) => setTitle(e.target.value)} required />
              <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={8} required />
              {editError && <div className="error">{editError}</div>}
              <div className="row">
                <button className="btn btn-small">Save</button>
                <button type="button" className="btn btn-ghost btn-small" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </form>
          ) : (
            <>
              <h2 className="post-heading">{post.title}</h2>
              <p className="post-content">{post.content}</p>
              {post.image && <img className="post-image" src={post.image} alt="" />}
            </>
          )}

          {!editing && (
            <div className="row">
              {user && (
                <button className="btn btn-ghost btn-small" onClick={handleSummary} disabled={summaryLoading}>
                  {summaryLoading ? 'Summarizing...' : summary ? (showSummary ? 'Hide summary' : 'Show summary') : '✨ AI summary'}
                </button>
              )}
              {mine && <button className="btn btn-ghost btn-small" onClick={startEdit}>Edit</button>}
              {mine && <button className="btn btn-danger btn-small" onClick={() => setConfirmDelete(true)}>Delete</button>}
            </div>
          )}

          {deleteError && <div className="error">{deleteError}</div>}
          {summaryError && <div className="error">{summaryError}</div>}
          {summary && showSummary && (
            <div className="summary">
              <strong>AI summary</strong>
              <p>{summary}</p>
            </div>
          )}
        </div>
      </article>

      <Comments postId={post._id} />

      {confirmDelete && (
        <ConfirmModal
          title="Delete this post?"
          message="Its comments and votes will be deleted too. This can't be undone."
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </div>
  );
}
