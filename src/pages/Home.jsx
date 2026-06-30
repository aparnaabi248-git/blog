import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PostCard from '../components/PostCard';
import { useAuth } from '../context/AuthContext';
import { PenSquare, Sparkles } from 'lucide-react';

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch('/api/posts');
        if (!response.ok) {
          throw new Error('Failed to fetch posts');
        }
        const data = await response.json();
        setPosts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  return (
    <div className="container fade-in">
      {/* Hero Section */}
      <header style={{ textAlign: 'center', padding: '48px 0 32px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-color)', padding: '6px 16px', borderRadius: '100px', fontSize: '0.85rem', fontWeight: '600' }}>
          <Sparkles size={14} />
          <span>Welcome to Thiranex Blog</span>
        </div>
        <h1 style={{ fontSize: '3rem', maxWidth: '800px', margin: '0 auto', background: 'linear-gradient(to right, #ffffff, #9ca3af)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Discover stories, thinking, and expertise from writers.
        </h1>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
          A modern space built to share and discuss ideas. Explore articles or write your own.
        </p>
        
        {user && (
          <div style={{ marginTop: '12px' }}>
            <Link to="/write" className="btn btn-primary">
              <PenSquare size={18} />
              Publish a Story
            </Link>
          </div>
        )}
      </header>

      {/* Main feed section */}
      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      ) : error ? (
        <div className="alert alert-danger" style={{ maxWidth: '600px', margin: '0 auto' }}>
          {error}
        </div>
      ) : posts.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px', textAlign: 'center', maxWidth: '600px', margin: '40px auto', display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.8rem' }}>No articles published yet</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Be the first contributor to share knowledge on the platform!</p>
          <Link to={user ? "/write" : "/login"} className="btn btn-primary">
            <PenSquare size={18} />
            Create First Post
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px', marginTop: '24px' }}>
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
