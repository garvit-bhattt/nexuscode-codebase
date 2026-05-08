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
    padding: 16px;
    background: transparent;
}

.nexus-glass-card {
    background: var(--nexus-surface);
    border: var(--nexus-border-width) solid var(--nexus-border-solid);
    box-shadow: var(--nexus-shadow-brutal);
    transition: var(--nexus-transition);
}

.cta-accent {
    position: relative;
    border: var(--nexus-border-width) solid var(--nexus-primary);
    margin-bottom: 24px;
}

.cta-accent::before {
    content: '';
    position: absolute;
    top: 0; left: 0; width: 4px; height: 100%;
    background: var(--nexus-primary);
}

.glass-inner-padding {
    padding: 24px;
}

.section-title {
    font-family: var(--font-heading, 'Space Grotesk', sans-serif);
    font-size: 20px;
    font-weight: 900;
    color: var(--nexus-text-primary);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 8px;
}

.cta-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
}

.cta-text p {
    color: var(--nexus-text-secondary);
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 13px;
    margin: 0;
}

.community-title {
    font-family: var(--font-heading, 'Space Grotesk', sans-serif);
    font-size: 12px;
    font-weight: 900;
    color: var(--nexus-primary);
    text-transform: uppercase;
    letter-spacing: 0.15em;
    margin-bottom: 20px;
}

.loading-state {
    text-align: center;
    padding: 60px 0;
    color: var(--nexus-primary);
}

.nexus-btn-primary {
    background: var(--nexus-primary) !important;
    color: var(--nexus-bg) !important;
    border: var(--nexus-border-width) solid var(--nexus-primary-dark) !important;
    border-radius: 0 !important;
    font-family: var(--font-subheading, 'Inter', sans-serif) !important;
    font-weight: 800 !important;
    text-transform: uppercase !important;
    letter-spacing: 0.05em !important;
    box-shadow: 4px 4px 0px rgba(0, 0, 0, 0.3) !important;
    height: 44px !important;
}

.nexus-btn-primary:hover {
    transform: translate(-2px, -2px) !important;
    box-shadow: 6px 6px 0px rgba(0, 0, 0, 0.4) !important;
}

.nexus-btn-ghost {
    background: transparent !important;
    border: var(--nexus-border-width) solid var(--nexus-primary) !important;
    color: var(--nexus-primary) !important;
    border-radius: 0 !important;
    font-family: var(--font-subheading, 'Inter', sans-serif) !important;
    font-weight: 800 !important;
    text-transform: uppercase !important;
    transition: var(--nexus-transition) !important;
}

.nexus-btn-ghost:hover {
    background: rgba(var(--nexus-primary-rgb), 0.1) !important;
    transform: translate(-2px, -2px) !important;
    box-shadow: 4px 4px 0px rgba(var(--nexus-primary-rgb), 0.2) !important;
}

.empty-box {
    text-align: center;
    padding: 40px 24px;
    border: var(--nexus-border-width) dashed var(--nexus-border);
}

.empty-box h3 {
    font-family: var(--font-heading, 'Space Grotesk', sans-serif);
    color: var(--nexus-text-primary);
    font-weight: 900;
    margin: 16px 0 8px 0;
}

.empty-box p {
    color: var(--nexus-text-muted);
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 13px;
}

.thought-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: var(--nexus-border-width) solid var(--nexus-border);
}

.user-avatar {
    background: var(--nexus-primary) !important;
    color: var(--nexus-bg) !important;
    border-radius: 0 !important;
    font-weight: 900;
}

.username {
    font-family: var(--font-subheading, 'Inter', sans-serif);
    font-weight: 800;
    color: var(--nexus-text-primary);
    font-size: 14px;
}

.timestamp {
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 11px;
    color: var(--nexus-text-muted);
    text-transform: uppercase;
}

.thought-votes {
    background: rgba(var(--nexus-primary-rgb), 0.08);
    padding: 4px 12px;
    border: var(--nexus-border-width) solid var(--nexus-border);
    color: var(--nexus-primary);
    font-family: var(--font-heading, 'Space Grotesk', sans-serif);
    font-weight: 900;
    font-size: 13px;
    display: flex;
    align-items: center;
    gap: 6px;
}

.thought-title {
    font-family: var(--font-subheading, 'Inter', sans-serif);
    font-size: 18px;
    font-weight: 800;
    color: var(--nexus-text-primary);
    margin-bottom: 12px;
}

.thought-excerpt {
    font-size: 14px;
    color: var(--nexus-text-secondary);
    max-height: 180px;
    overflow: hidden;
    position: relative;

    /deep/ pre {
        background: var(--nexus-surface-deep) !important;
        padding: 16px;
        border: var(--nexus-border-width) solid var(--nexus-border);
        margin: 12px 0;
    }

    &::after {
        content: '';
        position: absolute;
        bottom: 0; left: 0; width: 100%; height: 60px;
        background: linear-gradient(transparent, var(--nexus-surface));
    }
}

.thought-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12px;
    margin-top: 16px;
    padding-top: 12px;
    border-top: var(--nexus-border-width) solid var(--nexus-border);
    color: var(--nexus-text-muted);
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    text-transform: uppercase;
    font-weight: 600;
}

.read-more {
    color: var(--nexus-primary);
    font-weight: 900;
    display: flex;
    align-items: center;
    gap: 4px;
}

.fade-slide-enter-active,
.fade-slide-leave-active {
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.fade-slide-enter,
.fade-slide-leave-to {
    opacity: 0;
    transform: translateY(-8px);
}
</style>
