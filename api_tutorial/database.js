// Database Module
// SQLite database with proper schema and queries

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class Database {
  constructor(dbPath = './database.sqlite') {
    this.dbPath = path.resolve(dbPath);
    this.db = null;
  }

  async initialize() {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          console.error('Error opening database:', err.message);
          reject(err);
        } else {
          console.log('Connected to SQLite database');
          this.createTables().then(resolve).catch(reject);
        }
      });
    });
  }

  async createTables() {
    const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        passwordHash TEXT NOT NULL,
        name TEXT NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    const createPostsTable = `
      CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        category TEXT DEFAULT 'other',
        authorId INTEGER NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (authorId) REFERENCES users (id) ON DELETE CASCADE
      )
    `;

    const createIndexes = `
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_posts_authorId ON posts(authorId);
      CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category);
      CREATE INDEX IF NOT EXISTS idx_posts_createdAt ON posts(createdAt);
    `;

    return new Promise((resolve, reject) => {
      this.db.serialize(() => {
        this.db.run(createUsersTable);
        this.db.run(createPostsTable);
        this.db.run(createIndexes, (err) => {
          if (err) {
            reject(err);
          } else {
            console.log('Database tables created successfully');
            resolve();
          }
        });
      });
    });
  }

  // User operations
  async createUser(userData) {
    const { email, passwordHash, name } = userData;
    const sql = `
      INSERT INTO users (email, passwordHash, name)
      VALUES (?, ?, ?)
    `;

    return new Promise((resolve, reject) => {
      this.db.run(sql, [email, passwordHash, name], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({
            id: this.lastID,
            email,
            name,
            createdAt: new Date().toISOString()
          });
        }
      });
    });
  }

  async getUserByEmail(email) {
    const sql = `
      SELECT id, email, passwordHash, name, createdAt, updatedAt
      FROM users
      WHERE email = ?
    `;

    return new Promise((resolve, reject) => {
      this.db.get(sql, [email], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  async getUserById(id) {
    const sql = `
      SELECT id, email, name, createdAt, updatedAt
      FROM users
      WHERE id = ?
    `;

    return new Promise((resolve, reject) => {
      this.db.get(sql, [id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  // Post operations
  async createPost(postData) {
    const { title, content, category, authorId } = postData;
    const sql = `
      INSERT INTO posts (title, content, category, authorId)
      VALUES (?, ?, ?, ?)
    `;

    return new Promise((resolve, reject) => {
      this.db.run(sql, [title, content, category, authorId], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({
            id: this.lastID,
            title,
            content,
            category,
            authorId,
            createdAt: new Date().toISOString()
          });
        }
      });
    });
  }

  async getPostById(id) {
    const sql = `
      SELECT p.id, p.title, p.content, p.category, p.authorId, p.createdAt, p.updatedAt,
             u.name as authorName, u.email as authorEmail
      FROM posts p
      JOIN users u ON p.authorId = u.id
      WHERE p.id = ?
    `;

    return new Promise((resolve, reject) => {
      this.db.get(sql, [id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          if (row) {
            resolve({
              ...row,
              author: {
                name: row.authorName,
                email: row.authorEmail
              }
            });
          } else {
            resolve(null);
          }
        }
      });
    });
  }

  async getPosts(options = {}) {
    const { page = 1, limit = 10, category, search } = options;
    const offset = (page - 1) * limit;
    
    let sql = `
      SELECT p.id, p.title, p.content, p.category, p.authorId, p.createdAt,
             u.name as authorName
      FROM posts p
      JOIN users u ON p.authorId = u.id
    `;
    
    const params = [];
    
    if (category) {
      sql += ` WHERE p.category = ?`;
      params.push(category);
    }
    
    if (search) {
      sql += category ? ` AND` : ` WHERE`;
      sql += ` (p.title LIKE ? OR p.content LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }
    
    sql += ` ORDER BY p.createdAt DESC LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          const posts = rows.map(row => ({
            ...row,
            author: {
              name: row.authorName
            }
          }));
          resolve(posts);
        }
      });
    });
  }

  async getPostsCount(options = {}) {
    const { category, search } = options;
    
    let sql = `SELECT COUNT(*) as count FROM posts p`;
    const params = [];
    
    if (category) {
      sql += ` WHERE p.category = ?`;
      params.push(category);
    }
    
    if (search) {
      sql += category ? ` AND` : ` WHERE`;
      sql += ` (p.title LIKE ? OR p.content LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row.count);
        }
      });
    });
  }

  async updatePost(id, updates) {
    const { title, content, category } = updates;
    const sql = `
      UPDATE posts
      SET title = COALESCE(?, title),
          content = COALESCE(?, content),
          category = COALESCE(?, category),
          updatedAt = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    return new Promise((resolve, reject) => {
      this.db.run(sql, [title, content, category, id], function(err) {
        if (err) {
          reject(err);
        } else {
          if (this.changes === 0) {
            resolve(null);
          } else {
            resolve({ id, ...updates });
          }
        }
      });
    });
  }

  async deletePost(id) {
    const sql = `DELETE FROM posts WHERE id = ?`;

    return new Promise((resolve, reject) => {
      this.db.run(sql, [id], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.changes > 0);
        }
      });
    });
  }

  async getUserPosts(userId, options = {}) {
    const { page = 1, limit = 10 } = options;
    const offset = (page - 1) * limit;
    
    const sql = `
      SELECT id, title, content, category, createdAt, updatedAt
      FROM posts
      WHERE authorId = ?
      ORDER BY createdAt DESC
      LIMIT ? OFFSET ?
    `;

    return new Promise((resolve, reject) => {
      this.db.all(sql, [userId, limit, offset], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  async getUserPostsCount(userId) {
    const sql = `SELECT COUNT(*) as count FROM posts WHERE authorId = ?`;

    return new Promise((resolve, reject) => {
      this.db.get(sql, [userId], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row.count);
        }
      });
    });
  }

  // Utility methods
  async close() {
    return new Promise((resolve, reject) => {
      if (this.db) {
        this.db.close((err) => {
          if (err) {
            reject(err);
          } else {
            console.log('Database connection closed');
            resolve();
          }
        });
      } else {
        resolve();
      }
    });
  }

  // Database statistics
  async getStats() {
    const userCount = `SELECT COUNT(*) as count FROM users`;
    const postCount = `SELECT COUNT(*) as count FROM posts`;
    const categoryStats = `
      SELECT category, COUNT(*) as count
      FROM posts
      GROUP BY category
    `;

    return new Promise((resolve, reject) => {
      Promise.all([
        new Promise((res, rej) => {
          this.db.get(userCount, (err, row) => err ? rej(err) : res(row.count));
        }),
        new Promise((res, rej) => {
          this.db.get(postCount, (err, row) => err ? rej(err) : res(row.count));
        }),
        new Promise((res, rej) => {
          this.db.all(categoryStats, (err, rows) => err ? rej(err) : res(rows));
        })
      ]).then(([users, posts, categories]) => {
        resolve({
          totalUsers: users,
          totalPosts: posts,
          postsByCategory: categories
        });
      }).catch(reject);
    });
  }
}

module.exports = { Database };
