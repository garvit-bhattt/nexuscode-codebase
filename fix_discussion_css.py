import re

with open('OnlineJudgeFE/src/pages/oj/views/problem/ProblemDiscussion.vue', 'r') as f:
    content = f.read()

# We want to replace the CSS inside <style scoped lang="less">.
css_start = content.find('<style scoped lang="less">')
if css_start == -1:
    print("Could not find style block")
    exit(1)

css_content = """<style scoped lang="less">
.problem-discussion {
    padding: 10px;
    font-family: inherit;
}

.nexus-glass-card {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 12px;
    transition: all 0.2s ease;
    overflow: hidden;
}

.cta-accent {
    position: relative;
    border: 1px solid rgba(99, 102, 241, 0.2);
    margin-bottom: 24px;
}

.cta-accent::before {
    content: '';
    position: absolute;
    top: 0; left: 0; width: 4px; height: 100%;
    background: linear-gradient(180deg, #6366f1, #8b5cf6);
}

.glass-inner-padding {
    padding: 24px;
}

.section-title {
    font-size: 20px;
    font-weight: 700;
    color: #fafafa;
    margin-bottom: 8px;
}

.cta-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
}

.cta-text p {
    color: #a1a1aa;
    font-size: 14px;
    margin: 0;
}

.community-title {
    font-size: 16px;
    font-weight: 600;
    color: #71717a;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 16px;
}

.loading-state {
    text-align: center;
    padding: 60px 0;
    color: #6366f1;
}

.nexus-btn-primary {
    background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%) !important;
    color: white !important;
    border: none !important;
    padding: 0 20px !important;
    border-radius: 8px !important;
    font-weight: 600 !important;
    box-shadow: 0 4px 12px rgba(99, 102, 241, 0.2) !important;
    transition: all 0.2s ease !important;
    height: 40px !important;
}

.nexus-btn-primary:hover {
    transform: translateY(-2px) !important;
    box-shadow: 0 6px 16px rgba(99, 102, 241, 0.3) !important;
}

.nexus-btn-ghost {
    background: transparent !important;
    border: 1px solid #6366f1 !important;
    color: #6366f1 !important;
    font-weight: 600 !important;
    border-radius: 8px !important;
    transition: all 0.2s ease !important;
}

.nexus-btn-ghost:hover {
    background: rgba(99, 102, 241, 0.1) !important;
}

.empty-state {
    margin-top: 10px;
}

.empty-box {
    text-align: center;
    padding: 40px 20px;
    border: 1px dashed rgba(255, 255, 255, 0.1);
}

.empty-box h3 {
    color: #fafafa;
    font-weight: 600;
    margin: 16px 0 8px 0;
}

.empty-box p {
    color: #71717a;
    margin-bottom: 20px;
}

.empty-icon {
    color: rgba(255, 255, 255, 0.1);
}

.threads-container {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.nexus-thought-card {
    cursor: pointer;
}

.nexus-thought-card:hover {
    background: rgba(255, 255, 255, 0.04);
    border-color: rgba(99, 102, 241, 0.3);
}

.thought-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
}

.user-avatar {
    background: rgba(99, 102, 241, 0.2) !important;
    color: #818cf8 !important;
    font-weight: 700;
}

.user-meta {
    flex: 1;
    display: flex;
    flex-direction: column;
}

.username {
    font-weight: 600;
    color: #fafafa;
}

.timestamp {
    font-size: 12px;
    color: #71717a;
}

.thought-votes {
    background: rgba(99, 102, 241, 0.1);
    padding: 4px 12px;
    border-radius: 20px;
    color: #818cf8;
    font-weight: 600;
    font-size: 13px;
    display: flex;
    align-items: center;
    gap: 4px;
}

.thought-title {
    font-size: 18px;
    font-weight: 600;
    color: #fafafa;
    margin-bottom: 10px;
}

.thought-excerpt {
    font-size: 14px;
    color: #a1a1aa;
    max-height: 200px;
    overflow: hidden;
    position: relative;

    /deep/ pre {
        background: #1e1e1e !important;
        padding: 16px;
        border-radius: 8px;
        margin: 10px 0;
        border: 1px solid rgba(255,255,255,0.05);
    }

    &::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        width: 100%;
        height: 60px;
        background: linear-gradient(transparent, #151515);
    }
}

.thought-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
    margin-top: 15px;
    color: #71717a;
}

.read-more {
    color: #818cf8;
    font-weight: 600;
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
"""

new_content = content[:css_start] + css_content
with open('OnlineJudgeFE/src/pages/oj/views/problem/ProblemDiscussion.vue', 'w') as f:
    f.write(new_content)
print("Updated CSS")
