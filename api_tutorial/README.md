# Modern REST API Tutorial

## Quick Start

```bash
cd api_tutorial
npm install
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create user
- `POST /api/auth/login` - Login user

### Posts
- `GET /api/posts` - List posts
- `POST /api/posts` - Create post (auth required)
- `GET /api/posts/:id` - Get post
- `PUT /api/posts/:id` - Update post (auth required)
- `DELETE /api/posts/:id` - Delete post (auth required)

### Users
- `GET /api/users/profile` - Get user profile (auth required)
- `GET /api/users/posts` - Get user's posts (auth required)

## Example Usage

### Register User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123","name":"John Doe"}'
```

### Create Post
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"title":"My First Post","content":"Hello world!","category":"technology"}'
```
