import express from 'express';
import { database } from '../database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Create a comment
router.post('/posts/:postId/comments', authenticateToken, async (req, res) => {
  const { postId } = req.params;
  const { content } = req.body;

  if (!content) {
    return res.status(400).json({ error: 'Comment content is required.' });
  }

  try {
    // Verify post exists
    const post = await database.posts.findOne(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    const newComment = await database.comments.insert({
      content,
      post_id: parseInt(postId),
      author_id: req.user.id
    });

    // Attach author name for UI rendering
    const commentWithAuthor = {
      ...newComment,
      author_name: req.user.username
    };

    res.status(201).json(commentWithAuthor);
  } catch (err) {
    console.error('Create comment error:', err);
    res.status(500).json({ error: 'Server error creating comment.' });
  }
});

// Delete a comment
router.delete('/comments/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    // Retrieve comment which includes the associated post's author ID (post_author_id)
    const comment = await database.comments.findOne(id);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found.' });
    }

    // A comment can be deleted by either the comment creator OR the post creator
    const isCommentAuthor = comment.author_id === req.user.id;
    const isPostAuthor = comment.post_author_id === req.user.id;

    if (!isCommentAuthor && !isPostAuthor) {
      return res.status(403).json({ error: 'Access denied. You do not have permission to delete this comment.' });
    }

    await database.comments.delete(id);
    res.json({ message: 'Comment deleted successfully.' });
  } catch (err) {
    console.error('Delete comment error:', err);
    res.status(500).json({ error: 'Server error deleting comment.' });
  }
});

export default router;
