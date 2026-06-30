import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, 'db_data');

// Helper to ensure data directory and files exist
async function initDb() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    
    const tables = ['users', 'posts', 'comments'];
    for (const table of tables) {
      const filePath = path.join(DATA_DIR, `${table}.json`);
      try {
        await fs.access(filePath);
      } catch {
        // File doesn't exist, create it with empty array
        await fs.writeFile(filePath, JSON.stringify([]));
      }
    }
  } catch (err) {
    console.error('Failed to initialize JSON database:', err);
  }
}

// Read table helper
async function readTable(table) {
  const filePath = path.join(DATA_DIR, `${table}.json`);
  const data = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(data);
}

// Write table helper
async function writeTable(table, data) {
  const filePath = path.join(DATA_DIR, `${table}.json`);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}

// Initialize immediately
initDb();

export const database = {
  // USERS COLLECTION
  users: {
    async findOne(queryFn) {
      const users = await readTable('users');
      return users.find(queryFn) || null;
    },
    async findById(id) {
      const users = await readTable('users');
      return users.find(u => u.id === parseInt(id)) || null;
    },
    async insert(user) {
      const users = await readTable('users');
      const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
      const newUser = { 
        id: newId, 
        created_at: new Date().toISOString(), 
        ...user 
      };
      users.push(newUser);
      await writeTable('users', users);
      return newUser;
    }
  },
  
  // POSTS COLLECTION
  posts: {
    async findAll() {
      const posts = await readTable('posts');
      const users = await readTable('users');
      // Perform join to get author username
      return posts.map(post => {
        const author = users.find(u => u.id === post.author_id);
        return {
          ...post,
          author_name: author ? author.username : 'Unknown Author'
        };
      }).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    },
    async findOne(id) {
      const posts = await readTable('posts');
      const users = await readTable('users');
      const post = posts.find(p => p.id === parseInt(id));
      if (!post) return null;
      
      const author = users.find(u => u.id === post.author_id);
      return {
        ...post,
        author_name: author ? author.username : 'Unknown Author'
      };
    },
    async insert(post) {
      const posts = await readTable('posts');
      const newId = posts.length > 0 ? Math.max(...posts.map(p => p.id)) + 1 : 1;
      const newPost = {
        id: newId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...post
      };
      posts.push(newPost);
      await writeTable('posts', posts);
      return newPost;
    },
    async update(id, updates) {
      const posts = await readTable('posts');
      const index = posts.findIndex(p => p.id === parseInt(id));
      if (index === -1) return null;
      
      posts[index] = {
        ...posts[index],
        ...updates,
        updated_at: new Date().toISOString()
      };
      await writeTable('posts', posts);
      return posts[index];
    },
    async delete(id) {
      const posts = await readTable('posts');
      const filtered = posts.filter(p => p.id !== parseInt(id));
      await writeTable('posts', filtered);
      
      // Cascade delete comments belonging to this post
      const comments = await readTable('comments');
      const remainingComments = comments.filter(c => c.post_id !== parseInt(id));
      await writeTable('comments', remainingComments);
      
      return true;
    }
  },

  // COMMENTS COLLECTION
  comments: {
    async findForPost(postId) {
      const comments = await readTable('comments');
      const users = await readTable('users');
      return comments
        .filter(c => c.post_id === parseInt(postId))
        .map(c => {
          const author = users.find(u => u.id === c.author_id);
          return {
            ...c,
            author_name: author ? author.username : 'Unknown User'
          };
        })
        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    },
    async findOne(id) {
      const comments = await readTable('comments');
      const posts = await readTable('posts');
      const comment = comments.find(c => c.id === parseInt(id));
      if (!comment) return null;
      
      const post = posts.find(p => p.id === comment.post_id);
      return {
        ...comment,
        post_author_id: post ? post.author_id : null
      };
    },
    async insert(comment) {
      const comments = await readTable('comments');
      const newId = comments.length > 0 ? Math.max(...comments.map(c => c.id)) + 1 : 1;
      const newComment = {
        id: newId,
        created_at: new Date().toISOString(),
        ...comment
      };
      comments.push(newComment);
      await writeTable('comments', comments);
      return newComment;
    },
    async delete(id) {
      const comments = await readTable('comments');
      const filtered = comments.filter(c => c.id !== parseInt(id));
      await writeTable('comments', filtered);
      return true;
    }
  }
};
