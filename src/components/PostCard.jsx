import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User, Clock, ArrowRight } from 'lucide-react';

export default function PostCard({ post }) {
  // Truncate content for card snippet and strip simple markdown characters
  const cleanSnippet = post.content
    .replace(/[#*`_[\]()]/g, '')
    .substring(0, 140);
  const snippet = cleanSnippet + (post.content.length > 140 ? '...' : '');

  // Calculate reading time (assuming average 200 WPM)
  const wordCount = post.content.trim().split(/\s+/).length;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const formattedDate = new Date(post.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <article className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '100%', gap: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span className="avatar" style={{ width: '20px', height: '20px', fontSize: '0.65rem' }}>
            {post.author_name.charAt(0)}
          </span>
          <span>{post.author_name}</span>
        </div>
        <span>•</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Calendar size={12} />
          <span>{formattedDate}</span>
        </div>
      </div>

      <h3 style={{ fontSize: '1.35rem', margin: '0', fontWeight: '700', color: '#ffffff', lineBreak: 'anywhere' }}>
        <Link to={`/posts/${post.id}`} style={{ color: 'inherit' }} className="post-card-title">
          {post.title}
        </Link>
      </h3>

      <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: '0', flexGrow: '1', lineBreak: 'anywhere' }}>
        {snippet}
      </p>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '12px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <Clock size={12} />
          <span>{readTime} min read</span>
        </div>
        <Link to={`/posts/${post.id}`} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.9rem', fontWeight: '600', color: 'var(--accent-color)' }}>
          Read More
          <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}
