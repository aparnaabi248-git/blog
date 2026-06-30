import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Save, Eye, Edit3 } from 'lucide-react';

export default function PostForm() {
  const { id } = useParams(); // undefined if creating
  const isEditMode = !!id;
  
  const { user, token, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [activeTab, setActiveTab] = useState('write'); // 'write' | 'preview'
  
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  // Fetch post details if in edit mode
  useEffect(() => {
    if (!isEditMode) return;

    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/posts/${id}`);
        if (!response.ok) {
          throw new Error('Failed to load article details.');
        }
        const data = await response.json();
        
        // Double check ownership
        if (data.author_id !== user?.id) {
          throw new Error('You do not have permission to edit this article.');
        }

        setTitle(data.title);
        setContent(data.content);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchPost();
    }
  }, [id, isEditMode, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('Title and content are required.');
      return;
    }

    setSaving(true);
    setError('');

    const url = isEditMode ? `/api/posts/${id}` : '/api/posts';
    const method = isEditMode ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, content })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to save article.');
      }

      navigate(`/posts/${data.id}`);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  // Safe and clean regex-based markdown parser
  const parseMarkdown = (text) => {
    if (!text) return '';
    
    let html = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h2>$1</h2>');

    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');
    html = html.replace(/_(.*?)_/g, '<em>$1</em>');

    html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
    html = html.replace(/`([^`\n]+)`/g, '<code>$1</code>');

    html = html.replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>');
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" style="color: var(--accent-color); text-decoration: underline;">$1</a>');

    html = html.split('\n').map(line => {
      const trimmed = line.trim();
      if (trimmed === '') return '<br />';
      if (trimmed.match(/^<(h2|h3|pre|code|blockquote|ul|ol|li|a|br|p|strong|em)/)) {
        return line;
      }
      return `<p>${line}</p>`;
    }).join('\n');

    return html;
  };

  if (authLoading || loading) {
    return (
      <div className="container loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container fade-in" style={{ maxWidth: '840px', paddingBottom: '80px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
        <Link to={isEditMode ? `/posts/${id}` : '/'} className="btn btn-secondary">
          <ArrowLeft size={16} />
          Cancel
        </Link>
        <h2 style={{ fontSize: '1.8rem', margin: '0' }}>
          {isEditMode ? 'Edit Story' : 'Draft a Story'}
        </h2>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Title Input */}
        <div className="form-group">
          <label className="form-label" htmlFor="post-title">Title</label>
          <input
            id="post-title"
            type="text"
            className="form-input"
            style={{ fontSize: '1.4rem', fontWeight: '700', padding: '16px' }}
            placeholder="Title your story..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            autoFocus
          />
        </div>

        {/* Tab Toggle buttons */}
        <div className="glass-panel" style={{ display: 'inline-flex', padding: '4px', borderRadius: '10px', alignSelf: 'flex-start', border: '1px solid var(--border-color)' }}>
          <button
            type="button"
            className={`btn ${activeTab === 'write' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: activeTab === 'write' ? 'var(--accent-gradient)' : 'none', color: activeTab === 'write' ? '#ffffff' : 'var(--text-secondary)' }}
            onClick={() => setActiveTab('write')}
          >
            <Edit3 size={16} />
            Write
          </button>
          <button
            type="button"
            className={`btn ${activeTab === 'preview' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: activeTab === 'preview' ? 'var(--accent-gradient)' : 'none', color: activeTab === 'preview' ? '#ffffff' : 'var(--text-secondary)' }}
            onClick={() => setActiveTab('preview')}
          >
            <Eye size={16} />
            Preview
          </button>
        </div>

        {/* Form Body - Write/Preview Tab */}
        {activeTab === 'write' ? (
          <div className="form-group">
            <label className="form-label" htmlFor="post-content">Story Content (Markdown supported)</label>
            <textarea
              id="post-content"
              className="form-textarea"
              placeholder="Tell your story. Use markdown for styling... e.g. **bold**, *italics*, # Headers, [Link](url)"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              style={{ minHeight: '350px', padding: '20px', lineHeight: '1.7' }}
              required
            ></textarea>
          </div>
        ) : (
          <div className="form-group">
            <label className="form-label">Live Preview</label>
            <div 
              className="glass-panel markdown-body" 
              style={{ minHeight: '350px', padding: '32px', overflowY: 'auto', background: 'rgba(11, 15, 25, 0.4)', lineBreak: 'anywhere' }}
              dangerouslySetInnerHTML={{ __html: parseMarkdown(content) || '<p style="color: var(--text-muted); font-style: italic;">Nothing to preview yet.</p>' }}
            ></div>
          </div>
        )}

        {/* Submit */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
          <button type="submit" className="btn btn-primary" style={{ padding: '12px 28px' }} disabled={saving}>
            <Save size={18} />
            {saving ? 'Saving...' : 'Publish Story'}
          </button>
        </div>
      </form>
    </div>
  );
}
