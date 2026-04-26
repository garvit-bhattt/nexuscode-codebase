import re

with open('OnlineJudgeFE/src/pages/oj/views/problem/DatabaseProblemView.vue', 'r') as f:
    content = f.read()

# Remove nexus-tabs and restore panel-header, also put nexus-dock back in
# We will just rewrite the top part of the template.
# Let's find the start of info-panel
info_panel_start = content.find('<!-- Info Panel -->')

# The original nexus-dock:
nexus_dock = """    <!-- Nexus Dock (Side Navigation) -->
    <div class="nexus-dock">
      <div class="dock-item" :class="{ active: activeTab === 'description' }" @click="activeTab = 'description'" title="Description">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
      </div>
      <div class="dock-item" :class="{ active: activeTab === 'schema' }" @click="activeTab = 'schema'" title="Database Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><path d="M12 3v18"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/></svg>
      </div>
      <div class="dock-item" :class="{ active: activeTab === 'info' }" @click="activeTab = 'info'" title="Information">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
      </div>
      <div class="dock-item" :class="{ active: activeTab === 'editorial' }" @click="activeTab = 'editorial'" title="Editorial">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
      </div>
      <div class="dock-item" :class="{ active: activeTab === 'discussion' }" @click="activeTab = 'discussion'" title="Discussion">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
      </div>
      <div class="dock-item" :class="{ active: activeTab === 'submissions' }" @click="activeTab = 'submissions'" title="My Submissions">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
      </div>
    </div>

"""

# Replace from <div class="database-problem-view"> to <!-- Info Panel -->
db_view_start = content.find('<div class="database-problem-view">')
content = content[:db_view_start + len('<div class="database-problem-view">\n')] + nexus_dock + content[info_panel_start:]

# Replace the nexus-tabs with the panel-header
tabs_pattern = r'<div class="nexus-tabs".*?</div>'
new_panel_header = """<div class="panel-header">
        <span class="panel-title">{{ activeTabTitle }}</span>
        <div class="difficulty-badge" :class="problem.difficulty.toLowerCase()">
          {{ problem.difficulty }}
        </div>
      </div>"""
content = re.sub(tabs_pattern, new_panel_header, content, flags=re.DOTALL)

# Also make sure the computed property `activeTabTitle` covers the new tabs
computed_pattern = r'activeTabTitle\(\) \{.*?\}'
new_computed = """activeTabTitle() {
      const titles = {
        description: 'Problem Description',
        schema: 'Database Schema',
        info: 'Information',
        editorial: 'Editorial',
        discussion: 'Discussion',
        submissions: 'Submissions'
      }
      return titles[this.activeTab] || 'Problem Description'
    }"""
content = re.sub(computed_pattern, new_computed, content, flags=re.DOTALL)

with open('OnlineJudgeFE/src/pages/oj/views/problem/DatabaseProblemView.vue', 'w') as f:
    f.write(content)
