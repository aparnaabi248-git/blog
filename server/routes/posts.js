import express from 'express';
import { database } from '../database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all posts
router.get('/', async (req, res) => {
  try {
    const posts = await database.posts.findAll();
    res.json(posts);
  } catch (err) {
    console.error('Fetch posts error:', err);
    res.status(500).json({ error: 'Server error fetching posts.' });
  }
});

// Get post by ID, including its comments
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const post = await database.posts.findOne(id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    const comments = await database.comments.findForPost(id);
    res.json({
      ...post,
      comments
    });
  } catch (err) {
    console.error('Fetch post error:', err);
    res.status(500).json({ error: 'Server error fetching post.' });
  }
});

// Create post
router.post('/', authenticateToken, async (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required.' });
  }

  try {
    const newPost = await database.posts.insert({
      title,
      content,
      author_id: req.user.id
    });
    
    // Add author name back for response matching
    const postWithAuthor = {
      ...newPost,
      author_name: req.user.username
    };

    res.status(201).json(postWithAuthor);
  } catch (err) {
    console.error('Create post error:', err);
    res.status(500).json({ error: 'Server error creating post.' });
  }
});

// Update post
router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required.' });
  }

  try {
    const post = await database.posts.findOne(id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    if (post.author_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. You can only edit your own posts.' });
    }

    const updatedPost = await database.posts.update(id, { title, content });
    
    // Attach author name for response consistency
    const postWithAuthor = {
      ...updatedPost,
      author_name: req.user.username
    };

    res.json(postWithAuthor);
  } catch (err) {
    console.error('Update post error:', err);
    res.status(500).json({ error: 'Server error updating post.' });
  }
});

// Delete post
router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const post = await database.posts.findOne(id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    if (post.author_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. You can only delete your own posts.' });
    }

    await database.posts.delete(id);
    res.json({ message: 'Post deleted successfully.' });
  } catch (err) {
    console.error('Delete post error:', err);
    res.status(500).json({ error: 'Server error deleting post.' });
  }
});

export default router;
