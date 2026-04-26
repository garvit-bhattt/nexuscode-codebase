# Comprehensive Discussion System - Implementation Guide

## 📊 Database Schema Overview

### Models Created

#### 1. **DiscussionThread** (Main discussion post)
```
- id (PK)
- problem (FK to Problem)
- author (FK to User)
- title (CharField, 256)
- content (TextField) - Markdown
- discussion_type (ENUM: question, solution, bug, tutorial, general)
- view_count (IntegerField)
- reply_count (IntegerField)
- is_pinned (Boolean)
- is_locked (Boolean)
- accepted_reply_id (Int, nullable)
- created_at (DateTime)
- updated_at (DateTime)

Indexes:
- (problem, -created_at)
- (author, -created_at)
- (is_pinned, -created_at)
```

#### 2. **DiscussionReply** (Comment/reply to thread)
```
- id (PK)
- thread (FK to DiscussionThread)
- author (FK to User)
- content (TextField) - Markdown
- parent_reply (FK to self, nullable) - For nested replies
- upvote_count (IntegerField)
- downvote_count (IntegerField)
- is_accepted (Boolean) - Mark as best answer
- is_edited (Boolean)
- edited_at (DateTime, nullable)
- created_at (DateTime)

Indexes:
- (thread, -created_at)
- (author, -created_at)
- (parent_reply, -created_at)
- (is_accepted)
```

#### 3. **DiscussionVote** (Upvote/downvote tracking)
```
- id (PK)
- user (FK to User)
- thread (FK to DiscussionThread, nullable)
- reply (FK to DiscussionReply, nullable)
- vote_value (ENUM: 1 upvote, -1 downvote, 0 neutral)
- created_at (DateTime)
- updated_at (DateTime)

Unique Constraints:
- (user, thread)
- (user, reply)
```

#### 4. **DiscussionTag** (Tag for categorizing)
```
- id (PK)
- name (CharField, 50, unique)
- description (TextField)
- created_at (DateTime)
```

#### 5. **DiscussionThreadTag** (M2M between Thread and Tag)
```
- id (PK)
- thread (FK to DiscussionThread)
- tag (FK to DiscussionTag)

Unique: (thread, tag)
```

#### 6. **UserReputation** (User reputation system)
```
- id (PK)
- user (OneToOne FK to User)
- total_points (IntegerField, >=0)
- helpful_answers (IntegerField, >=0)
- discussions_created (IntegerField)
- replies_created (IntegerField)
- accept_rate (FloatField, 0-100)
- badges (JSONField) - List of earned badges
- updated_at (DateTime)
```

#### 7. **UserBookmark** (Save discussions for later)
```
- id (PK)
- user (FK to User)
- thread (FK to DiscussionThread)
- created_at (DateTime)

Unique: (user, thread)
```

#### 8. **UserSubscription** (Subscribe to thread for notifications)
```
- id (PK)
- user (FK to User)
- thread (FK to DiscussionThread)
- subscribed_at (DateTime)

Unique: (user, thread)
```

#### 9. **DiscussionNotification** (User notifications)
```
- id (PK)
- user (FK to User)
- notification_type (ENUM: reply, mention, upvote, accepted, subscribe)
- thread (FK to DiscussionThread, nullable)
- reply (FK to DiscussionReply, nullable)
- actor (FK to User, nullable) - Who triggered notification
- is_read (Boolean)
- created_at (DateTime)

Indexes:
- (user, -created_at)
- (user, is_read)
```

#### 10. **DiscussionReport** (Flag inappropriate content)
```
- id (PK)
- reporter (FK to User)
- thread (FK to DiscussionThread, nullable)
- reply (FK to DiscussionReply, nullable)
- reason (ENUM: spam, offensive, misinformation, duplicate, off_topic, other)
- description (TextField)
- is_resolved (Boolean)
- created_at (DateTime)
- resolved_at (DateTime, nullable)

Index: (is_resolved, -created_at)
```

#### 11. **DiscussionEditHistory** (Track edits)
```
- id (PK)
- thread (FK to DiscussionThread, nullable)
- reply (FK to DiscussionReply, nullable)
- old_content (TextField)
- new_content (TextField)
- edited_by (FK to User, nullable)
- edit_reason (CharField, 256)
- created_at (DateTime)

Index: (-created_at)
```

## 🔌 API Endpoints

### Thread Endpoints
```
GET    /api/threads/                          # List threads (with filters)
POST   /api/threads/create/                  # Create new thread
GET    /api/threads/{id}/                    # Get thread detail
PUT    /api/threads/{id}/                    # Update thread
DELETE /api/threads/{id}/                    # Delete thread
```

### Reply Endpoints
```
POST   /api/threads/{id}/replies/            # Create reply
GET    /api/replies/{id}/                    # Get reply
PUT    /api/replies/{id}/                    # Update reply
DELETE /api/replies/{id}/                    # Delete reply
```

### Voting
```
POST   /api/vote/                            # Vote on thread/reply
```

### User Actions
```
POST   /api/threads/{id}/bookmark/           # Bookmark thread
POST   /api/threads/{id}/subscribe/          # Subscribe to thread
```

### Notifications
```
GET    /api/notifications/                   # Get user notifications
POST   /api/notifications/                   # Mark as read
```

### Reputation
```
GET    /api/users/{user_id}/reputation/     # Get user reputation
```

### Tags
```
GET    /api/tags/                            # List all tags
```

## 📥 Database Initialization

### Run Migrations
```bash
# Development mode
./startup-dev.sh

# Then in container
docker exec oj-backend-dev python manage.py migrate discussion

# Or production
docker exec oj-backend python manage.py migrate discussion
```

### Create Initial Tags
```bash
# Inside Django shell
docker exec -it oj-backend-dev python manage.py shell
```

```python
from discussion.models import DiscussionTag

tags = [
    ('DP', 'Dynamic Programming problems'),
    ('Greedy', 'Greedy algorithm problems'),
    ('Graph', 'Graph theory problems'),
    ('Array', 'Array manipulation problems'),
    ('String', 'String processing problems'),
    ('BFS/DFS', 'Tree/Graph traversal'),
    ('Math', 'Mathematical problems'),
    ('Sorting', 'Sorting-related problems'),
    ('Search', 'Binary/Linear search'),
    ('Implementation', 'Straightforward implementation'),
]

for name, desc in tags:
    DiscussionTag.objects.get_or_create(name=name, defaults={'description': desc})

print("Tags created!")
```

## 🎯 Key Features Implementation

### Phase 1: Foundation

#### ✅ Threaded Replies
- Parent/child reply relationship via `parent_reply` field
- Nested replies deeply support unlimited nesting
- Root-level replies retrieved by filtering `parent_reply__isnull=True`

#### ✅ Voting System
- `DiscussionVote` model tracks individual votes
- Vote values: 1 (upvote), -1 (downvote), 0 (neutral/removed)
- Unique constraints prevent duplicate votes
- Vote counts cached on `upvote_count` and `downvote_count` fields

#### ✅ Markdown Support
- All `content` fields store Markdown
- Frontend renders using markdown library
- Supports code syntax highlighting

#### ✅ Discussion Categories
- `discussion_type` field with 5 categories
- Filterable via API

### Phase 2: Engagement

#### ✅ Search & Filters
```python
# Available filters:
- problem_id: Filter by problem
- search: Full-text search in title/content
- type: Filter by discussion type
- tag: Filter by tag
- sort: 'created_at', '-created_at', 'popular', 'hot'
- limit: 1-100 (default 20)
- offset: Pagination
```

#### ✅ Accepted Answer
- `is_accepted` field on replies
- `accepted_reply_id` on threads
- Mark best answer when setting `is_accepted=True`
- Sorted to show accepted first

#### ✅ User Reputation
- Points for creating discussion (+5)
- Points for replies (+2)
- Points for helpful answers (+1 per upvote)
- Track acceptance rate
- Badge system via JSON array

#### ✅ Notifications
- Type: reply, mention, upvote, accepted, subscribe
- Auto-notify thread author on reply
- Auto-notify subscribers
- Mark as read functionality

### Phase 3: Polish (Ready to implement)

#### 📋 Edit History
- All edits logged in `DiscussionEditHistory`
- View edit reason
- Revert capability (application level)

#### 🚩 Moderation
- Report inappropriate content
- Flag posts for admin review
- Resolve reports

#### 📊 Analytics
- View counts per thread
- Popular threads ranking
- Top contributors leaderboard

## 🔐 Permission Model

```python
# Anonymous users can:
- View threads and replies
- View user reputation
- View tags

# Authenticated users can:
- Create threads
- Reply to threads
- Vote on content
- Bookmark and subscribe
- Edit own posts (within time limit)
- Delete own posts
- Report inappropriate content
- View notifications
- Manage subscriptions

# Moderators/Admins can:
- Pin/unpin threads
- Lock/unlock threads
- Delete any post
- Resolve reports
- Edit any post
- Manage tags
```

## 🔗 User History Integration

### User Account Profile
```python
# User can view in profile:
- Total discussions created
- Total replies posted
- Total upvotes received
- Reputation points
- Badges earned
- Recent discussions
- Recent replies
- Accepted answers count
```

### User History Tracking
All activity is tracked via:
- `created_at` timestamps
- Author/user foreign keys
- Vote records
- Notification history

## 🚀 Performance Optimizations

### Database Indexes
```
- Thread: (problem, -created_at)
- Reply: (thread, -created_at)
- Vote: (user, -created_at)
- Notification: (user, -created_at), (user, is_read)
- Bookmark: (user, -created_at)
```

### Query Optimization
- Use `select_related()` for FK lookups
- Use `prefetch_related()` for M2M and reverse FK
- Pagination: limit results to 100 max
- Cache vote counts on save

### Caching Strategy (Future)
```python
# Cache keys
- thread:{id}:views
- user:{id}:reputation
- popular_threads:week
- hot_threads
```

## 📱 Frontend Integration Points

### Components Needed
1. **DiscussionThreadList.vue** - Thread listing with filters
2. **DiscussionThreadDetail.vue** - Thread detail with replies
3. **DiscussionReplyForm.vue** - Create/edit reply
4. **VoteButtons.vue** - Upvote/downvote controls
5. **UserReputation.vue** - Show user reputation
6. **NotificationBell.vue** - Notifications dropdown
7. **MarkdownEditor.vue** - Rich content editor

### API Integration
Update `api.js`:
```javascript
// Get all thread methods
getDiscussionThreads(params)
getDiscussionThreadDetail(threadId)
createDiscussionThread(data)
updateDiscussionThread(threadId, data)
deleteDiscussionThread(threadId)

// Get all reply methods
createDiscussionReply(threadId, data)
updateDiscussionReply(replyId, data)
deleteDiscussionReply(replyId)

// Voting
voteDiscussion(data)

// User actions
bookmarkThread(threadId)
subscribeThread(threadId)
getNotifications()
markNotificationsRead(ids)

// Reputation
getUserReputation(userId)

// Tags
getDiscussionTags()
```

## 🔄 Migration Path

### Step 1: Create new models and migrations
✅ Completed

### Step 2: Run migrations
```bash
python manage.py makemigrations discussion
python manage.py migrate discussion
```

### Step 3: Migrate legacy data (optional)
```bash
# Convert DiscussionMessage → DiscussionThread
python manage.py shell
```

```python
from discussion.models import DiscussionMessage, DiscussionThread

for msg in DiscussionMessage.objects.all():
    DiscussionThread.objects.get_or_create(
        problem=msg.problem,
        author=msg.user,
        title=msg.message[:100],
        content=msg.message,
        discussion_type='general',
        created_at=msg.create_time
    )
```

### Step 4: Update frontend
- Replace DiscussionList.vue with new components
- Add new routes
- Update API calls

## 📝 Usage Examples

### Create Thread
```python
POST /api/threads/create/
{
    "problem_id": "A",
    "title": "How to optimize this algorithm?",
    "content": "# Algorithm Help\n\nI'm struggling with...",
    "discussion_type": "question",
    "tags": [1, 2]  # Tag IDs
}
```

### Create Reply
```python
POST /api/threads/1/replies/
{
    "content": "Try using dynamic programming...",
    "parent_reply_id": null  # Or specify parent for nested reply
}
```

### Vote
```python
POST /api/vote/
{
    "vote_value": 1,  # 1 = upvote, -1 = downvote
    "thread_id": 1,   # Either thread or reply
    "reply_id": null
}
```

### Filter Threads
```python
GET /api/threads/?problem_id=A&search=optimization&sort=hot&limit=20
```

## ✨ Next Steps

1. **Run migrations** to create tables
2. **Create discussion tags** via Django shell
3. **Build Vue components** for new UI
4. **Test API endpoints** with Postman
5. **Integrate frontend** with new API
6. **Deploy** to production

---

**Total Database Tables Created**: 11
**Total API Endpoints**: 15+
**Frontend Components Needed**: 7-10
**Estimated Time to Full Implementation**: 1-2 weeks
