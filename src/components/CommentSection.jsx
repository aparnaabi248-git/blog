import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, Trash2, Send } from 'lucide-react';

export default function CommentSection({ postId, comments, postAuthorId, onCommentAdded, onCommentDeleted }) {
  const { user, token } = useAuth();
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setSubmitting(true);
    setError('');

    try {
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to post comment');
      }

      setContent('');
      onCommentAdded(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;

    try {
      const response = await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete comment');
      }

      onCommentDeleted(commentId);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={{ marginTop: '48px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <MessageSquare size={22} style={{ color: 'var(--accent-color)' }} />
        <h3 style={{ fontSize: '1.4rem', margin: '0' }}>Discussion ({comments.length})</h3>
      </div>

      {/* Write Comment Form */}
      {user ? (
        <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {error && <div className="alert alert-danger">{error}</div>}
          <div className="form-group" style={{ marginBottom: '0' }}>
            <label className="form-label" htmlFor="comment-input">Join the conversation</label>
            <textarea
              id="comment-input"
              className="form-textarea"
              placeholder="What are your thoughts?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows="3"
              style={{ minHeight: '80px' }}
              required
            ></textarea>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Send size={14} />
              {submitting ? 'Posting...' : 'Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          Please <Link to="/login" style={{ color: 'var(--accent-color)', fontWeight: '600' }}>log in</Link> to join the discussion.
        </div>
      )}

      {/* Comments List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {comments.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', margin: '20px 0' }}>No comments yet. Be the first to share your thoughts!</p>
        ) : (
          comments.map((comment) => {
            const isCommentAuthor = user && user.id === comment.author_id;
            const isPostAuthor = user && user.id === postAuthorId;
            const canDelete = isCommentAuthor || isPostAuthor;

            const commentDate = new Date(comment.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <div 
                key={comment.id} 
                className="glass-panel" 
                style={{ padding: '20px', display: 'flex', gap: '16px' }}
              >
                <span className="avatar" style={{ flexShrink: '0' }}>
                  {comment.author_name.charAt(0)}
                </span>
                <div style={{ flexGrow: '1', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: '600', color: '#ffffff' }}>{comment.author_name}</span>
                      {comment.author_id === postAuthorId && (
                        <span style={{ fontSize: '0.7rem', background: 'rgba(99, 102, 241, 0.2)', color: 'var(--accent-color)', padding: '2px 6px', borderRadius: '4px', fontWeight: '600' }}>Author</span>
                      )}
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{commentDate}</span>
                    </div>
                    {canDelete && (
                      <button 
                        onClick={() => handleDelete(comment.id)} 
                        className="btn btn-danger" 
                        style={{ padding: '6px', borderRadius: '6px' }}
                        title="Delete comment"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', whiteSpace: 'pre-wrap', margin: '0', lineBreak: 'anywhere' }}>
                    {comment.content}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
