import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CommentSection from '../components/CommentSection';
import { Calendar, User, Clock, ArrowLeft, Edit2, Trash2 } from 'lucide-react';

export default function PostDetail() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/posts/${id}`);
        if (!response.ok) {
          throw new Error('Article not found.');
        }
        const data = await response.json();
        setPost(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  const handleDeletePost = async () => {
    if (!window.confirm('Are you sure you want to delete this article? All comments will be lost.')) return;

    try {
      const response = await fetch(`/api/posts/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete article');
      }

      navigate('/');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCommentAdded = (newComment) => {
    setPost((prev) => ({
      ...prev,
      comments: [...prev.comments, newComment]
    }));
  };

  const handleCommentDeleted = (commentId) => {
    setPost((prev) => ({
      ...prev,
      comments: prev.comments.filter((c) => c.id !== commentId)
    }));
  };

  // Safe and clean regex-based markdown parser
  const parseMarkdown = (text) => {
    if (!text) return '';
    
    // HTML Escaping to prevent XSS
    let html = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Header rules
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h2>$1</h2>'); // Render h1 as h2 in content for hierarchy

    // Text formatting
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');
    html = html.replace(/_(.*?)_/g, '<em>$1</em>');

    // Code blocks & inline code
    html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
    html = html.replace(/`([^`\n]+)`/g, '<code>$1</code>');

    // Blockquotes
    html = html.replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>');

    // Links: [text](url)
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" style="color: var(--accent-color); text-decoration: underline;">$1</a>');

    // Split into paragraphs/newlines correctly
    html = html.split('\n').map(line => {
      const trimmed = line.trim();
      if (trimmed === '') return '<br />';
      // If line is already a structured HTML block, return it as-is
      if (trimmed.match(/^<(h2|h3|pre|code|blockquote|ul|ol|li|a|br|p|strong|em)/)) {
        return line;
      }
      return `<p>${line}</p>`;
    }).join('\n');

    return html;
  };

  if (loading) {
    return (
      <div className="container loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container fade-in">
        <div className="alert alert-danger" style={{ maxWidth: '600px', margin: '40px auto' }}>
          {error || 'Article not found.'}
        </div>
        <div style={{ textAlign: 'center' }}>
          <Link to="/" className="btn btn-secondary">
            <ArrowLeft size={16} /> Back to Feed
          </Link>
        </div>
      </div>
    );
  }

  const wordCount = post.content.trim().split(/\s+/).length;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const postDate = new Date(post.created_at).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const isAuthor = user && user.id === post.author_id;

  return (
    <article className="container fade-in" style={{ maxWidth: '780px', paddingBottom: '80px' }}>
      {/* Back button */}
      <Link to="/" className="btn btn-secondary" style={{ marginBottom: '32px', display: 'inline-flex', alignSelf: 'flex-start' }}>
        <ArrowLeft size={16} />
        Back to Feed
      </Link>

      {/* Article Header */}
      <header style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '24px', color: '#ffffff', lineBreak: 'anywhere' }}>{post.title}</h1>
        
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '24px' }}>
          {/* Author Block */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="avatar">
              {post.author_name.charAt(0)}
            </span>
            <div>
              <div style={{ fontWeight: '600', color: '#ffffff' }}>{post.author_name}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Calendar size={12} />
                  <span>{postDate}</span>
                </div>
                <span>•</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={12} />
                  <span>{readTime} min read</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action buttons (only for authors) */}
          {isAuthor && (
            <div style={{ display: 'flex', gap: '12px' }}>
              <Link to={`/posts/${post.id}/edit`} className="btn btn-secondary" style={{ padding: '8px 14px', fontSize: '0.9rem' }}>
                <Edit2 size={14} />
                Edit
              </Link>
              <button onClick={handleDeletePost} className="btn btn-danger" style={{ padding: '8px 14px', fontSize: '0.9rem' }}>
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Article Body */}
      <div 
        className="markdown-body" 
        style={{ lineBreak: 'anywhere' }}
        dangerouslySetInnerHTML={{ __html: parseMarkdown(post.content) }}
      ></div>

      {/* Comments Section */}
      <CommentSection 
        postId={post.id} 
        comments={post.comments} 
        postAuthorId={post.author_id}
        onCommentAdded={handleCommentAdded}
        onCommentDeleted={handleCommentDeleted}
      />
    </article>
  );
}
