import { Link } from 'react-router-dom';
import VoteButtons from './VoteButtons';
import { timeAgo, idOf, nameOf } from '../utils';
import { useCommunity } from '../communityCache';

export default function PostCard({ post, communityName }) {
  const author = nameOf(post.authorId);
  const communityId = idOf(post.communityId);
  //if the parent did not pass the name, look it up (cached, so each community is fetched once)
  const fetched = useCommunity(communityName ? null : communityId);
  const cname = communityName || fetched?.name;

  return (
    <article className="card post-card">
      <VoteButtons post={post} />
      <div className="post-body">
        <div className="meta">
          {communityId && (
            <Link to={`/community/${cname || communityId}`} className="community-link">
              c/{cname || 'community'}
            </Link>
          )}
          {author && <span> · u/{author}</span>}
          <span> · {timeAgo(post.createdAt)}</span>
        </div>
        <Link to={`/posts/${post._id}`} className="post-title">{post.title}</Link>
        <p className="post-snippet">
          {post.content?.length > 200 ? post.content.slice(0, 200) + '…' : post.content}
        </p>
        <Link to={`/posts/${post._id}`} className="muted small">💬 {post.commentCount || 0} comments</Link>
      </div>
    </article>
  );
}