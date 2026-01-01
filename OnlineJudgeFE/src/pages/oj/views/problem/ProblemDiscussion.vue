<template>
    <div class="problem-discussion">
        <!-- CTA / Contribution Section -->
        <div class="cta-section nexus-glass-card cta-accent" v-if="isAuthenticated">
            <div class="glass-inner-padding">
                <div class="cta-content" v-if="!userThread || isEditing">
                    <div class="cta-text">
                        <h3 class="section-title">{{ isEditing ? 'Refine Your Thought ✍️' : 'Share Your Perspective 💡'
                            }}</h3>
                        <p v-if="!isEditing">Your unique approach could be the key for someone else! Sharing helps
                            everyone grow.</p>
                        <p v-else>Update your explanation or share a new version of your code block.</p>
                    </div>
                    <Button type="primary" size="large" @click="toggleForm" class="nexus-btn-primary">
                        {{ showPostForm ? 'Cancel' : (isEditing ? 'Cancel Edit' : 'Share Thought') }}
                    </Button>
                </div>
                <div class="cta-content" v-else>
                    <div class="cta-text">
                        <h3 class="section-title">Contribution Recognized! ✨</h3>
                        <p>You've already shared a thought here. You can refine it or update your code anytime.</p>
                    </div>
                    <Button type="primary" ghost size="large" @click="handleEditOwn" class="nexus-btn-ghost">
                        Edit Your Thought
                    </Button>
                </div>

                <!-- Post/Edit Form (Conditional) -->
                <transition name="fade-slide">
                    <div v-if="showPostForm" class="post-form-container">
                        <Divider />
                        <Form ref="postForm" :model="postForm" :rules="postRules" label-position="top">
                            <FormItem label="Title" prop="title">
                                <Input v-model="postForm.title" placeholder="A descriptive title" />
                            </FormItem>
                            <FormItem label="Explanation" prop="content">
                                <Input v-model="postForm.content" type="textarea" :rows="8"
                                    placeholder="Markdown supported..." />
                            </FormItem>

                            <div class="form-actions">
                                <Checkbox v-model="postForm.shareCode" class="nexus-checkbox">
                                    Include my current Monaco code
                                </Checkbox>
                                <Button type="primary" @click="handlePost" :loading="submitting"
                                    class="nexus-btn-primary">
                                    {{ isEditing ? 'Save Changes' : 'Publish Now' }}
                                </Button>
                            </div>
                        </Form>
                    </div>
                </transition>
            </div>
        </div>

        <!-- Thoughts List -->
        <div class="thoughts-list-section">
            <h3 class="community-title" v-if="threads && threads.length > 0">Community Insights</h3>

            <div v-if="loading" class="loading-state">
                <Spin size="large"></Spin>
                <p class="loading-text">Loading...</p>
            </div>

            <div v-else-if="!threads || threads.length === 0" class="empty-state">
                <div class="empty-box nexus-glass-card">
                    <div class="glass-inner-padding">
                        <Icon type="md-chatbubbles" size="64" class="empty-icon" />
                        <h3>Quiet in here...</h3>
                        <p>Be the first to share your implementation logic!</p>
                        <Button v-if="isAuthenticated" type="primary" @click="showPostForm = true"
                            class="nexus-btn-primary mt-4">
                            Start Discussion
                        </Button>
                    </div>
                </div>
            </div>

            <div v-else class="threads-container">
                <div v-for="thread in threads" :key="thread.id" class="thought-item nexus-glass-card nexus-thought-card"
                    @click="goToThread(thread.id)">
                    <div class="glass-inner-padding">
                        <div class="thought-header">
                            <Avatar class="user-avatar">{{ getInitials(thread.author_name) }}</Avatar>
                            <div class="user-meta">
                                <span class="username">{{ thread.author_name || 'Anonymous' }}</span>
                                <span class="timestamp">{{ formatTime(thread.created_at) }}</span>
                            </div>
                            <div class="thought-votes">
                                <Icon type="md-arrow-up" />
                                <span>{{ thread.upvote_count || 0 }}</span>
                            </div>
                        </div>
                        <h4 class="thought-title">{{ thread.title || 'Untitled' }}</h4>
                        <div class="thought-excerpt nexus-code-preview" v-html="renderMarkdown(thread.content)"></div>
                        <div class="thought-footer">
                            <span class="stat-item">
                                <Icon type="md-chatbubbles" /> {{ thread.reply_count || 0 }} replies
                            </span>
                            <span class="read-more">
                                Read More
                                <Icon type="md-arrow-forward" />
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import api from '@oj/api'
import { mapGetters } from 'vuex'
import moment from 'moment'
import MarkdownIt from 'markdown-it'

const md = new MarkdownIt()

export default {
    name: 'ProblemDiscussion',
    props: {
        problemID: { type: [String, Number], required: true },
        contestID: { type: [String, Number], default: '' },
        currentCode: { type: String, default: '' }
    },
    data() {
        return {
            loading: false,
            submitting: false,
            showPostForm: false,
            isEditing: false,
            editingThreadId: null,
            threads: [],
            userThread: null,
            postForm: { title: '', content: '', shareCode: false },
            postRules: {
                title: [{ required: true, message: 'Title required', trigger: 'blur' }],
                content: [{ required: true, message: 'Content required', trigger: 'blur' }]
            }
        }
    },
    computed: {
        ...mapGetters(['user', 'isAuthenticated'])
    },
    mounted() { this.fetchThreads() },
    watch: { problemID() { this.fetchThreads() } },
    methods: {
        async fetchThreads() {
            this.loading = true
            try {
                const params = { problem_id: this.problemID, contest_id: this.contestID, limit: 20, sort: 'newest' }
                const res = await api.getDiscussionThreads(params)
                this.threads = res.data.data.results || []
                if (this.isAuthenticated && this.user) {
                    this.userThread = this.threads.find(t => t.author_id === this.user.id) || null
                }
            } catch (err) {
                this.$Message.error('Load failed')
            } finally {
                setTimeout(() => { this.loading = false }, 300)
            }
        },
        toggleForm() {
            this.showPostForm = !this.showPostForm
            if (!this.showPostForm) {
                this.isEditing = false
                this.editingThreadId = null
                this.postForm.title = ''
                this.postForm.content = ''
            }
        },
        async handlePost() {
            if (!this.isAuthenticated) return
            this.$refs.postForm.validate(async (valid) => {
                if (!valid) return
                this.submitting = true
                try {
                    let finalContent = this.postForm.content
                    if (this.postForm.shareCode && this.currentCode) {
                        if (!finalContent.includes('### Reference Implementation')) {
                            finalContent += '\n\n### Reference Implementation\n```\n' + this.currentCode + '\n```'
                        }
                    }
                    const data = {
                        title: this.postForm.title,
                        content: finalContent,
                        discussion_type: 'question',
                        problem_id: this.problemID,
                        contest_id: this.contestID
                    }
                    if (this.isEditing) {
                        await api.updateDiscussionThread(this.editingThreadId, data)
                        this.$Message.success('Updated!')
                    } else {
                        await api.createDiscussionThread(data)
                        this.$Message.success('Shared!')
                    }
                    this.showPostForm = false
                    this.isEditing = false
                    await this.fetchThreads()
                } catch (e) {
                    this.$Message.error('Save failed')
                } finally { this.submitting = false }
            })
        },
        handleEditOwn() {
            if (this.userThread) {
                this.isEditing = true
                this.editingThreadId = this.userThread.id
                this.postForm.title = this.userThread.title
                this.postForm.content = this.userThread.content
                this.showPostForm = true
                this.$el.scrollIntoView({ behavior: 'smooth' })
            }
        },
        formatTime(t) { return t ? moment(t).fromNow() : 'now' },
        getInitials(n) { return (n && n[0]) ? n[0].toUpperCase() : '?' },
        renderMarkdown(c) { return c ? md.render(c) : '' },
        goToThread(id) { if (id && !this.showPostForm) this.$router.push({ name: 'discussion-detail', params: { id } }) }
    }
}
</script>

<style scoped lang="less">
.problem-discussion {
    display: flex;
    flex-direction: column;
    gap: 24px;
    padding-bottom: 40px;
}

.nexus-glass-card {
    background: rgba(30, 41, 59, 0.45);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    overflow: hidden;
}

.cta-accent {
    border-left: 4px solid #3b82f6;
}

.nexus-thought-card {
    border-left: 4px solid rgba(59, 130, 246, 0.3);

    &:hover {
        transform: translateY(-4px);
        border-color: #3b82f6;
        box-shadow: 0 10px 25px -5px rgba(59, 130, 246, 0.2);
    }
}

.glass-inner-padding {
    padding: 24px;
}

.section-title {
    font-size: 22px;
    font-weight: 800;
    color: #f1f5f9;
}

.cta-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
}

.cta-text p {
    color: rgba(226, 232, 240, 0.7);
    font-size: 15px;
}

.community-title {
    font-size: 19px;
    font-weight: 700;
    color: #cbd5e1;
    margin-bottom: 20px;
}

.loading-state {
    text-align: center;
    padding: 60px 0;
    color: #3b82f6;
}

.nexus-btn-primary {
    background: #3b82f6;
    border: none;
    font-weight: 700;
}

.nexus-btn-ghost {
    border: 2px solid #3b82f6;
    color: #3b82f6;
    font-weight: 700;
}

.threads-container {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.thought-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
}

.user-avatar {
    background: #3b82f6;
    font-weight: 800;
}

.user-meta {
    flex: 1;
    display: flex;
    flex-direction: column;
}

.username {
    font-weight: 700;
    color: #f1f5f9;
}

.timestamp {
    font-size: 12px;
    color: #64748b;
}

.thought-votes {
    background: rgba(59, 130, 246, 0.1);
    padding: 4px 12px;
    border-radius: 20px;
    color: #3b82f6;
    font-weight: 800;
}

.thought-title {
    font-size: 18px;
    font-weight: 700;
    color: #f1f5f9;
    margin-bottom: 10px;
}

.thought-excerpt {
    font-size: 15px;
    color: #94a3b8;
    max-height: 350px;
    overflow: hidden;
    position: relative;

    /deep/ pre {
        background: rgba(15, 23, 42, 0.8) !important;
        padding: 16px;
        border-radius: 8px;
        margin: 10px 0;
    }

    &::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        width: 100%;
        height: 60px;
        background: linear-gradient(transparent, rgba(30, 41, 59, 0.8));
    }
}

.thought-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
    margin-top: 15px;
}

.read-more {
    color: #3b82f6;
    font-weight: 700;
    cursor: pointer;
}

.fade-slide-enter-active,
.fade-slide-leave-active {
    transition: all 0.3s;
}

.fade-slide-enter,
.fade-slide-leave-to {
    opacity: 0;
    transform: translateY(-10px);
}
</style>
