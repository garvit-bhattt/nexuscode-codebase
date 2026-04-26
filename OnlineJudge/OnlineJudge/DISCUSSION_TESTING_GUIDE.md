# 🧪 Testing & Setup Guide for New Discussion System

## 📋 Pre-Deployment Checklist

### 1. Apply Migrations
```bash
# Navigate to project root
cd /Users/anantvardhanpandey/Desktop/codebase-judge-system-v1

# Using development mode
./startup-dev.sh

# In another terminal, apply migrations
docker exec oj-backend-dev python manage.py migrate discussion
```

### 2. Verify Database Tables
```bash
# Check MySQL for new tables
docker exec -it oj-mysql-dev mysql -u oj_user -p oj

# List tables (should see all new discussion_* tables)
SHOW TABLES LIKE 'discussion%';
SHOW TABLES LIKE 'user_%';

# Verify structure
DESC discussion_thread;
DESC discussion_reply;
DESC discussion_vote;
DESC discussion_notification;
```

### 3. Create Initial Data

#### Option A: Via Django Shell
```bash
docker exec -it oj-backend-dev python manage.py shell

# Python code:
from discussion.models import DiscussionTag

# Create discussion tags
tags = [
    ('Dynamic Programming', 'DP solutions and approaches'),
    ('Greedy', 'Greedy algorithm problems'),
    ('Graph Theory', 'Graph-based problems'),
    ('Binary Search', 'Search and sorting'),
    ('Array', 'Array manipulation'),
    ('String', 'String processing'),
    ('Tree', 'Binary tree problems'),
    ('Backtracking', 'Backtracking solutions'),
    ('Implementation', 'Straightforward implementation'),
    ('Math', 'Mathematical problems'),
]

for name, desc in tags:
    DiscussionTag.objects.get_or_create(
        name=name,
        defaults={'description': desc}
    )

print("✅ Tags created!")

# Verify
print("Total tags:", DiscussionTag.objects.count())
```

#### Option B: Via Management Command (Create this)
```bash
# Create file: OnlineJudge/discussion/management/commands/create_discussion_tags.py

# Then run:
docker exec oj-backend-dev python manage.py create_discussion_tags
```

---

## 🧪 API Testing with cURL / Postman

### Setup: Get Auth Token
```bash
# 1. Login to get token
curl -X POST http://localhost:8000/api/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin_password"}'

# Response: {"token": "abc123..."}
# Save token for headers: Authorization: Token abc123...
```

### Test Endpoints

#### 1. **List Threads** (No auth needed)
```bash
curl -X GET "http://localhost:8000/api/threads/?limit=10&offset=0"

# With filters
curl -X GET "http://localhost:8000/api/threads/?problem_id=A&sort=-created_at"
```

**Expected Response:**
```json
{
  "data": [
    {
      "id": 1,
      "title": "...",
      "discussion_type": "question",
      "author_name": "user1",
      "view_count": 5,
      "reply_count": 2,
      "created_at": "2025-12-30T..."
    }
  ],
  "total": 15,
  "limit": 10,
  "offset": 0
}
```

#### 2. **Create Thread** (Auth required)
```bash
curl -X POST http://localhost:8000/api/threads/create/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Token YOUR_TOKEN" \
  -d '{
    "problem_id": "A",
    "title": "How to solve this optimally?",
    "content": "I am struggling with the time complexity of...",
    "discussion_type": "question",
    "tags": [1, 2]
  }'
```

**Expected Response (201 Created):**
```json
{
  "id": 1,
  "title": "How to solve this optimally?",
  "author_name": "current_user",
  "discussion_type": "question",
  "created_at": "2025-12-30T10:20:30Z",
  "reply_count": 0,
  "replies": []
}
```

#### 3. **Get Thread Detail** (No auth)
```bash
curl -X GET http://localhost:8000/api/threads/1/
```

**Expected Response:**
```json
{
  "id": 1,
  "title": "...",
  "content": "...",
  "author_name": "user1",
  "author_reputation": {
    "total_points": 45,
    "helpful_answers": 3,
    "discussions_created": 5
  },
  "replies": [
    {
      "id": 1,
      "content": "Try using DP...",
      "author_name": "user2",
      "upvote_count": 5,
      "downvote_count": 0,
      "is_accepted": false,
      "created_at": "..."
    }
  ]
}
```

#### 4. **Create Reply** (Auth required)
```bash
curl -X POST http://localhost:8000/api/threads/1/replies/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Token YOUR_TOKEN" \
  -d '{
    "content": "You can solve this using dynamic programming...",
    "parent_reply_id": null
  }'
```

#### 5. **Vote on Reply** (Auth required)
```bash
curl -X POST http://localhost:8000/api/vote/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Token YOUR_TOKEN" \
  -d '{
    "vote_value": 1,
    "reply_id": 1
  }'

# Or vote on thread
# "thread_id": 1 (instead of reply_id)
```

#### 6. **Bookmark Thread** (Auth required)
```bash
curl -X POST http://localhost:8000/api/threads/1/bookmark/ \
  -H "Authorization: Token YOUR_TOKEN"
```

#### 7. **Subscribe to Thread** (Auth required)
```bash
curl -X POST http://localhost:8000/api/threads/1/subscribe/ \
  -H "Authorization: Token YOUR_TOKEN"
```

#### 8. **Get Notifications** (Auth required)
```bash
curl -X GET http://localhost:8000/api/notifications/?unread=true \
  -H "Authorization: Token YOUR_TOKEN"
```

#### 9. **Get User Reputation** (No auth)
```bash
curl -X GET http://localhost:8000/api/users/1/reputation/
```

**Expected Response:**
```json
{
  "total_points": 50,
  "helpful_answers": 3,
  "discussions_created": 5,
  "replies_created": 12,
  "accept_rate": 33.33,
  "badges": ["first_post", "helpful_answer"]
}
```

#### 10. **Get Tags** (No auth)
```bash
curl -X GET http://localhost:8000/api/tags/
```

---

## 🐛 Debugging

### View SQL Queries
```bash
# Enable query logging
docker exec oj-backend-dev python manage.py shell

from django.db import connection
from django.test.utils import CaptureQueriesContext

from discussion.models import DiscussionThread

with CaptureQueriesContext(connection) as ctx:
    threads = DiscussionThread.objects.all()[:5]

for query in ctx:
    print(query['sql'])
```

### Check Database
```bash
# Access MySQL directly
docker exec -it oj-mysql-dev mysql -u oj_user -poj_password oj

# Check thread count
SELECT COUNT(*) FROM discussion_thread;

# Check votes
SELECT * FROM discussion_vote LIMIT 5;

# Check notifications
SELECT * FROM discussion_notification WHERE is_read = FALSE;

# Check user reputation
SELECT user_id, total_points, accept_rate FROM user_reputation;
```

### Check Django Admin
```
http://localhost:8000/admin/discussion/

# Create superuser if needed
docker exec oj-backend-dev python manage.py createsuperuser
```

---

## ✅ Test Scenarios

### Scenario 1: Complete Discussion Flow

**Step 1:** User A creates a thread
```bash
POST /api/threads/create/
{
  "problem_id": "A",
  "title": "How to optimize?",
  "content": "Looking for optimal solution...",
  "discussion_type": "question"
}
# Expected: Thread ID 1 created, author gets +5 reputation
```

**Step 2:** User B replies
```bash
POST /api/threads/1/replies/
{
  "content": "Use binary search approach..."
}
# Expected: Reply ID 1, reply_count becomes 1, User B gets +2 reputation
```

**Step 3:** User C upvotes User B's reply
```bash
POST /api/vote/
{
  "vote_value": 1,
  "reply_id": 1
}
# Expected: upvote_count becomes 1, User B gets +1 reputation (total 3)
```

**Step 4:** User A marks as accepted
```bash
PUT /api/threads/1/
{
  "accepted_reply_id": 1
}
# Expected: Reply shows as accepted, badge in UI
```

**Step 5:** User B receives notifications
```bash
GET /api/notifications/?unread=true
# Expected: 
# - "reply" notification when replied to
# - "upvote" notification when upvoted
# - "accepted" notification when marked accepted
```

### Scenario 2: Search and Filter
```bash
# Search for "binary" in problem A
GET /api/threads/?problem_id=A&search=binary&sort=popular

# Expected: Filtered threads by search term and problem

# Filter by type
GET /api/threads/?type=solution

# Expected: Only solution-type discussions

# Hot threads (recent + engagement)
GET /api/threads/?sort=hot

# Expected: Recently active threads with good engagement
```

### Scenario 3: Nested Replies
```bash
# Create root reply
POST /api/threads/1/replies/
{
  "content": "Solution 1..."
}
# Expected: Reply ID 1, parent_reply = NULL

# Create reply to reply
POST /api/threads/1/replies/
{
  "content": "I agree, but also consider...",
  "parent_reply_id": 1
}
# Expected: Reply ID 2, parent_reply = 1, appears as nested
```

---

## 📊 Data Verification Queries

### Check Reputation System
```sql
SELECT 
  user.username,
  ur.total_points,
  ur.discussions_created,
  ur.replies_created,
  ur.helpful_answers
FROM user_reputation ur
JOIN user ON ur.user_id = user.id
ORDER BY ur.total_points DESC;
```

### Check Vote System
```sql
SELECT 
  COUNT(*) as total_votes,
  SUM(CASE WHEN vote_value = 1 THEN 1 ELSE 0 END) as upvotes,
  SUM(CASE WHEN vote_value = -1 THEN 1 ELSE 0 END) as downvotes
FROM discussion_vote;
```

### Check Notifications
```sql
SELECT 
  notification_type,
  is_read,
  COUNT(*) as count
FROM discussion_notification
GROUP BY notification_type, is_read;
```

### Check User History
```sql
-- User's discussions
SELECT COUNT(*) as discussions FROM discussion_thread WHERE author_id = 1;

-- User's replies
SELECT COUNT(*) as replies FROM discussion_reply WHERE author_id = 1;

-- User's votes
SELECT COUNT(*) as votes FROM discussion_vote WHERE user_id = 1;

-- User's bookmarks
SELECT COUNT(*) as bookmarks FROM user_bookmark WHERE user_id = 1;
```

---

## 🚀 Performance Test

### Load Test
```bash
# Create 100 threads
for i in {1..100}; do
  curl -X POST http://localhost:8000/api/threads/create/ \
    -H "Content-Type: application/json" \
    -H "Authorization: Token YOUR_TOKEN" \
    -d "{\"problem_id\": \"A\", \"title\": \"Test $i\", \"content\": \"Content...\", \"discussion_type\": \"question\"}"
done

# List with pagination (should be fast)
time curl -X GET "http://localhost:8000/api/threads/?limit=20"

# Search (check query performance)
time curl -X GET "http://localhost:8000/api/threads/?search=binary"
```

### Expected Times
- List 20 threads: < 100ms
- Get thread detail: < 150ms
- Create reply: < 200ms
- Search: < 250ms

---

## 🔍 Monitoring

### Check Container Logs
```bash
docker logs oj-backend-dev -f

# Filter for errors
docker logs oj-backend-dev | grep ERROR

# Check database logs
docker logs oj-mysql-dev | tail -50
```

### Monitor Database
```bash
# Check active connections
docker exec -it oj-mysql-dev mysql -u oj_user -poj_password oj -e "SHOW PROCESSLIST;"

# Check table sizes
docker exec -it oj-mysql-dev mysql -u oj_user -poj_password oj -e "
  SELECT table_name, ROUND(((data_length + index_length) / 1024 / 1024), 2) as size_mb
  FROM information_schema.TABLES
  WHERE table_schema = 'oj' AND table_name LIKE 'discussion%'
  ORDER BY (data_length + index_length) DESC;
"
```

---

## ✨ Next Steps After Testing

1. ✅ Verify all tables created
2. ✅ Create initial tags
3. ✅ Test each API endpoint
4. ✅ Verify permissions work
5. ✅ Check database performance
6. ⏭️ Build Vue components (see component specs)
7. ⏭️ Integrate with frontend
8. ⏭️ Deploy to production

---

**Testing Status**: Ready to execute
**All Endpoints**: 15+ available
**Database**: 11 tables ready
**Performance**: Optimized with indexes

Ready to test? Start with `./startup-dev.sh` and follow the endpoint tests above!
