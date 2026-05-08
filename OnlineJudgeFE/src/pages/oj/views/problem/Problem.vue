```html
<template>
  <div>
    <!-- Mobile Device Warning -->
    <div class="mobile-warning-overlay">
      <div class="mobile-warning-content">
        <div class="mobile-warning-icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
            stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
            <line x1="8" y1="21" x2="16" y2="21"></line>
            <line x1="12" y1="17" x2="12" y2="21"></line>
          </svg>
        </div>
        <h2 class="mobile-warning-title">Desktop Experience Required</h2>
        <p class="mobile-warning-text">NexusCode's coding environment is optimized for larger screens. Please switch to
          a <strong>desktop</strong> or <strong>tablet</strong> for the best experience.</p>
        <a href="/" class="mobile-warning-btn">← Back to Problems</a>
      </div>
    </div>
    <WorkspaceSettingsModal v-model="settingsModalVisible" @on-action="handleSettingsAction" />
    <div v-if="!isFinished">
      <div v-if="problem.id" id="problem-main">
        <!-- Full-Screen Immersive IDE for Project Types -->
          <ProjectProblemView
            v-if="problem.problem_type === 'Project'"
            ref="projectIDE"
            :problem="problem"
            :is-contest="!!contestID"
            @change="onProjectCodeChange"
            @submit="submitCode"
          />

          <!-- Specialized SQL Layout -->
          <DatabaseProblemView
            v-else-if="problem.problem_type === 'SQL'"
            :problem="problem"
            :contest-id="contestID"
            @submit="submitCode"
            @toggle-settings="settingsModalVisible = true"
          />

          <!-- Standard Split-Screen Layout for Algo/Standard Types -->
          <div v-else class="nexus-problem-container flex-container standard-algo-view">
          <!-- Nexus Dock (Side Navigation) -->
          <div class="nexus-dock">
            <div class="dock-item" :class="{ active: activePanel === 'description' }" @click="activePanel = 'description'" title="Description">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
            </div>
            <div class="dock-item" :class="{ active: activePanel === 'info' }" @click="activePanel = 'info'" title="Information">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            </div>
            <div v-if="showEditorial" class="dock-item" :class="{ active: activePanel === 'editorial' }" @click="activePanel = 'editorial'" title="Editorial">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
            </div>
            <div v-if="showDiscussion && !isContestUnderway" class="dock-item" :class="{ active: activePanel === 'discussion' }" @click="activePanel = 'discussion'" title="Discussion">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </div>
            <div class="dock-item" :class="{ active: activePanel === 'submissions' }" @click="activePanel = 'submissions'" title="Submissions">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
            </div>
          </div>

          <!-- Left Panel: Problem Discovery -->
          <div class="problem-intel nexus-panel" :style="{ width: leftPanelWidth + '%' }">
        <div class="panel-header nexus-forge-header">
          <span class="panel-title">{{ activeTabTitle }}</span>
          <div class="header-right">
            <div v-if="problem.difficulty" class="difficulty-badge" :class="problem.difficulty.toLowerCase()">
              {{ problem.difficulty }}
            </div>

            <template v-if="isContestMode">
              <div class="contest-mini-controls">
                <Tooltip content="Back to Lobby">
                  <button class="icon-nav-btn" @click="handleViewOverview">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M20 12H4M4 12L10 18M4 12L10 6" stroke="currentColor" stroke-width="2.5"
                        stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </button>
                </Tooltip>

                <div class="contest-mini-timer" :class="{ 'warning': contestStatus === 1 }">
                  <Icon type="ios-time-outline" />
                  <span>{{ countdown }}</span>
                </div>
              </div>
            </template>
          </div>
        </div>

        <div class="panel-content nexus-scrollbar">
          <transition name="fade-fast" mode="out-in">
            <div :key="activePanel">
              <!-- Description Tab -->
              <template v-if="activePanel === 'description'">
                <h1 class="problem-title">{{ problem.title }}</h1>
                <div v-if="problemLoading" class="problem-skeleton-wrapper" style="padding: 20px;">
                  <div class="nexus-skeleton skeleton-title" style="height: 32px; width: 60%;"></div>
                  <div class="nexus-skeleton skeleton-text w-95"></div>
                  <div class="nexus-skeleton skeleton-text w-90"></div>
                  <div class="nexus-skeleton skeleton-text w-75" style="margin-bottom: 30px;"></div>
                  <div class="nexus-skeleton skeleton-title" style="height: 28px; width: 40%;"></div>
                  <div class="nexus-skeleton skeleton-text w-100" style="height: 60px;"></div>
                </div>
                <template v-else>
                  <section class="content-section">
                    <div class="section-heading">
                      <FlameIcon :size="18" color="#f87171" style="margin-right: 8px;"></FlameIcon>
                      Question
                    </div>
                    <div class="markdown-body" v-html="problem.description" v-katex></div>
                  </section>
                  <section class="content-section" v-if="problem.input_description">
                    <div class="section-heading">
                      <FlameIcon :size="18" color="#fb923c" style="margin-right: 8px;"></FlameIcon>
                      Input
                    </div>
                    <div class="markdown-body" v-html="problem.input_description"></div>
                  </section>
                  <section class="content-section" v-if="problem.output_description">
                    <div class="section-heading">
                      <FlameIcon :size="18" color="#fbbf24" style="margin-right: 8px;"></FlameIcon>
                      Output
                    </div>
                    <div class="markdown-body" v-html="problem.output_description"></div>
                  </section>
                  <section class="content-section" v-if="problem.constraints">
                    <div class="section-heading">
                      <FlameIcon :size="18" color="#10b981" style="margin-right: 8px;"></FlameIcon>
                      Constraints
                    </div>
                    <div class="markdown-body" v-html="problem.constraints"></div>
                  </section>
                  <section v-if="problem.samples && problem.samples.length" class="content-section">
                    <div class="section-heading">
                      <FlameIcon :size="18" color="#f472b6" style="margin-right: 8px;"></FlameIcon>
                      Example Cases
                    </div>
                    <div v-for="(sample, index) in problem.samples" :key="index" class="sample-pair">
                      <div class="sample-box">
                        <header><span class="box-label">Input</span><button class="copy-btn"
                            v-clipboard:copy="sample.input" v-clipboard:success="onCopy">
                            <Icon type="ios-copy-outline"></Icon>
                          </button></header>
                        <pre class="code-block">{{ sample.input }}</pre>
                      </div>
                      <div class="sample-box">
                        <header><span class="box-label">Output</span></header>
                        <pre class="code-block">{{ sample.output }}</pre>
                      </div>
                    </div>
                  </section>
                  <section v-if="problem.hint" class="content-section">
                    <div class="section-heading">
                      <FlameIcon :size="18" color="#a78bfa" style="margin-right: 8px;"></FlameIcon>
                      Hint
                    </div>
                    <div class="markdown-body" v-html="problem.hint"></div>
                  </section>
                </template>
              </template>

              <!-- Information Tab -->
              <template v-if="activePanel === 'info'">
                <div class="nexus-info-grid">
                  <div class="info-card">
                    <label>Difficulty</label>
                    <div class="value" v-if="problem.difficulty">
                      <span :class="'diff-' + problem.difficulty.toLowerCase()">{{ problem.difficulty }}</span>
                    </div>
                  </div>
                  <div class="info-card">
                    <label>Success Rate</label>
                    <div class="value">{{ getAcRate(problem.accepted_number, problem.submission_number) }}</div>
                  </div>
                  <div class="info-card">
                    <label>Total Attempts</label>
                    <div class="value">{{ problem.submission_number }}</div>
                  </div>
                  <div class="info-card">
                    <label>Total Accepted</label>
                    <div class="value">{{ problem.accepted_number }}</div>
                  </div>
                  <div class="info-card">
                    <label>Time Limit</label>
                    <div class="value">{{ problem.time_limit }}ms</div>
                  </div>
                  <div class="info-card">
                    <label>Memory Limit</label>
                    <div class="value">{{ problem.memory_limit }}MB</div>
                  </div>
                </div>

                <!-- Interactive Statistics -->
                <ProblemStatsChart v-if="problem.statistic_info" :stats="problem.statistic_info"
                  :total="problem.submission_number" />

                <div v-if="problem.tags && problem.tags.length" class="nexus-tags-container">
                  <div class="section-heading">Tags</div>
                  <div class="tags-list">
                    <span v-for="(tag, index) in problem.tags" :key="tag" class="nexus-chip"
                      :class="'nexus-tag-' + (index % 6 + 1)">
                      {{ tag }}
                    </span>
                  </div>
                </div>
              </template>

              <!-- Editorial Panel -->
              <template v-if="activePanel === 'editorial'">
                <div class="editorial-view">
                  <div v-if="editorialLoading" class="loading-state">
                    <Spin size="large"></Spin>
                  </div>
                  <div v-else-if="editorial" class="markdown-body" v-html="editorial"></div>
                  <div v-else class="empty-state">
                    <p>Solve this problem to unlock the solution.</p>
                    <button class="action-btn unlock-btn" @click="loadEditorial">Unlock Editorial</button>
                  </div>
                </div>
              </template>

              <!-- Submissions Panel with Inner Tabs -->
              <template v-if="activePanel === 'submissions' || activePanel === 'my-submissions'">
                <div class="submission-panel-wrapper">
                  <!-- Detailed View (LeetCode Style) -->
                  <transition name="fade-fast">
                    <div v-if="showSubmissionDetail && selectedSubmission"
                      class="submission-detail-view nexus-scrollbar">
                      <div class="detail-content">
                        <!-- Verdict Card -->
                        <div class="verdict-banner" :class="getVerdictClass(selectedSubmission.result)">
                          <button class="back-btn-banner" @click="showSubmissionDetail = false"
                            title="Back to Submissions">
                            <Icon type="ios-arrow-back" />
                          </button>
                          <div class="verdict-icon">
                            <Icon
                              :type="selectedSubmission.result === 0 ? 'ios-checkmark-circle' : 'ios-close-circle'" />
                          </div>
                          <div class="verdict-info">
                            <h2 class="verdict-title">{{ getResultName(selectedSubmission.result) }}</h2>
                            <p class="submission-timestamp">Submitted on {{
                              formatSubmissionTime(selectedSubmission.create_time) }}</p>
                          </div>
                        </div>

                        <!-- Metrics Cards -->
                        <div class="metrics-grid" v-if="selectedSubmission.result === 0">
                          <div class="metric-card runtime">
                            <label>Runtime</label>
                            <div class="metric-value">{{ getTimeDisplay(selectedSubmission) }}</div>
                            <!-- Integrated Chart -->
                            <div class="performance-chart-mini" v-if="performanceData">
                              <PerformanceChart title="Runtime" :percentile="performanceData.runtime_beats || 0"
                                :is-mini="true" />
                            </div>
                            <div class="metric-beats" v-if="performanceData && performanceData.runtime_beats">
                              Beats <span>{{ performanceData.runtime_beats.toFixed(1) }}%</span> of users
                            </div>
                          </div>
                          <div class="metric-card memory">
                            <label>Memory</label>
                            <div class="metric-value">{{ getMemoryDisplay(selectedSubmission) }}</div>
                            <!-- Integrated Chart -->
                            <div class="performance-chart-mini" v-if="performanceData">
                              <PerformanceChart title="Memory" :percentile="performanceData.memory_beats || 0"
                                :is-mini="true" />
                            </div>
                            <div class="metric-beats" v-if="performanceData && performanceData.memory_beats">
                              Beats <span>{{ performanceData.memory_beats.toFixed(1) }}%</span> of users
                            </div>
                          </div>
                        </div>

                        <!-- Code Preview Section -->
                        <div class="code-preview-section">
                          <div class="preview-header">
                            <span class="lang-tag">{{ selectedSubmission.language }}</span>
                            <button class="copy-tiny-btn" v-clipboard:copy="submissionCode"
                              v-clipboard:success="onCopy">
                              <Icon type="ios-copy-outline" /> Copy
                            </button>
                          </div>
                          <div class="code-wrapper">
                            <pre class="nexus-code-block"><code>{{ submissionCode }}</code></pre>
                          </div>
                        </div>

                        <!-- Submission Actions Removed per user request -->

                      </div>
                    </div>

                    <!-- List View -->
                    <div v-else class="submission-list-view">
                      <div v-if="submissionsLoading" class="nexus-submissions-loading">
                        <div class="nexus-skeleton skeleton-text w-100" v-for="i in 5" :key="i"
                          style="height: 64px; margin-bottom: 8px;"></div>
                      </div>
                      <template v-else>
                        <div class="inner-tabs">
                          <button class="inner-tab" :class="{ active: !submissionTabMyself }"
                            @click="submissionTabMyself = false; fetchSubmissions(false)">all submissions</button>
                          <button class="inner-tab" :class="{ active: submissionTabMyself }"
                            @click="submissionTabMyself = true; fetchSubmissions(true)">my submissions</button>
                        </div>

                        <!-- My Submissions List -->
                        <div v-if="submissionTabMyself && mySubmissions.length > 0" class="older-submissions">
                          <div v-for="(submission, index) in mySubmissions" :key="submission.id" class="submission-row"
                            @click="showSolution(submission)">
                            <div class="row-verdict">
                              <Tag :color="JUDGE_STATUS[submission.result].color">{{
                                JUDGE_STATUS[submission.result].name
                                }}
                              </Tag>
                            </div>
                            <div class="row-details">
                              <span class="row-time">{{ formatSubmissionTime(submission.create_time) }}</span>
                              <span class="row-metrics">{{ getTimeDisplay(submission) }} · {{
                                getMemoryDisplay(submission)
                                }}</span>
                              <span class="row-language">{{ submission.language }}</span>
                            </div>
                          </div>
                        </div>

                        <!-- All Submissions Table -->
                        <Table v-if="!submissionTabMyself" :columns="allSubmissionColumns" :data="allSubmissions"
                          disabled-hover size="small" class="nexus-table" @on-row-click="showSolution"></Table>
                      </template>
                    </div>
                  </transition>
                </div>
              </template>

              <!-- Discussion Panel -->
              <template v-if="activePanel === 'discussion'">
                <ProblemDiscussion :problemID="problem._id" :contestID="contestID" :currentCode="code">
                </ProblemDiscussion>
              </template>
            </div>
          </transition>
        </div>
      </div>

      <!-- Draggable Resizer (v3.1) -->
      <div class="nexus-resizer" :class="{ dragging: isResizing }" @mousedown="startResizing">
        <div class="resizer-nub"></div>
      </div>

      <!-- Right Panel: Code Hub -->
      <div class="workspace-area">
        <!-- Editor Stage -->
        <div class="editor-stage">
          <div class="stage-header nexus-forge-header">
            <div class="language-label">
              <NexusLanguageSelector :value="language" :languages="problem.languages.filter(l => l !== 'Python2')"
                @on-change="onChangeLang">
              </NexusLanguageSelector>
            </div>
            <div class="stage-actions">
              <div class="auto-save-indicator" :class="{ syncing: syncing }">
                <Icon type="md-checkmark-circle-outline" v-if="!syncing" />
                <Icon type="ios-loading" class="ivu-load-loop" v-else />
                <span v-if="!syncing">Saved</span>
                <span v-else>Saving...</span>
              </div>
              <button class="icon-btn nexus-reset-btn nexus-forge-btn-icon" @click="onResetToTemplate" title="Reset Code">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4.06189 13C4.02104 12.6724 4 12.3387 4 12C4 7.58172 7.58172 4 12 4C14.5006 4 16.7332 5.14727 18.2002 6.94488" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                  <path d="M19.9381 11C19.979 11.3276 20 11.6613 20 12C20 16.4183 16.4183 20 12 20C9.49942 20 7.26677 18.8527 5.7998 17.0551" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                  <path d="M3 17L6 17L6 20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M21 7L18 7L18 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
              <button class="action-btn run nexus-forge-btn-secondary" @click="runCode" :disabled="submitting || runningCode">
                <Icon type="ios-play" /> Run Code
              </button>
              <button class="action-btn submit nexus-forge-btn-primary" @click="submitCode" :disabled="submitting || runningCode">
                <Icon type="ios-cloud-upload" /> Submit
              </button>
            </div>
          </div>
          <div class="editor-wrapper">
            <MonacoEditor ref="monacoEditor" v-model="code" :language="language" theme="vs-dark" @change="onCodeChange">
            </MonacoEditor>
          </div>
        </div>

        <!-- Terminal Panel (Hidden for Project Type because it has its own) -->
        <div v-if="problem.problem_type !== 'Project'" class="result-stage">
          <div class="stage-header nexus-forge-header">
            <div class="terminal-tabs">
              <button class="term-tab" :class="{ 'active': terminalTab === 'console' }"
                @click="terminalTab = 'console'">
                <i class="ivu-icon ivu-icon-ios-monitor"></i>
                <span>Console</span>
              </button>
              <button class="term-tab" :class="{ 'active': terminalTab === 'testcase' }"
                @click="terminalTab = 'testcase'">
                <i class="ivu-icon ivu-icon-ios-flask"></i>
                <span>Testcase</span>
              </button>
            </div>
            <div class="terminal-actions">
              <button v-show="terminalTab === 'testcase'" class="clear-terminal-icon-btn action-icon-btn"
                @click="resetTerminal" title="Clear Terminal">
                <Icon type="ios-trash-outline" />
              </button>
            </div>
          </div>

          <!-- Practice Mode Trigger (if ended and not in practice mode) -->
          <div v-if="contestID && contestEnded && !isPracticeMode" class="practice-mode-recovery-bar">
            <Icon type="ios-information-circle-outline" />
            <span>Contest has ended. Enable practice mode to submit.</span>
            <Button type="success" size="small" @click="enablePracticeMode" ghost>Solve for Practice</Button>
          </div>

          <!-- Status Indicator Bar -->
          <div v-if="(submitting || submitted || runningCode) && problem.problem_type !== 'Project'" class="status-indicator-bar"
            :class="{ 'submitting': submitting, 'running': runningCode, 'accepted': result.result === 0, 'error': result.result !== 0 && result.result !== 9 && result.result !== 7 && result.result !== 6 && !submitting && !runningCode }">
            <template v-if="submitting">
              <Icon type="load-c" class="ivu-load-loop"></Icon>
              <span>Submitting to Judge...</span>
            </template>
            <template v-else-if="runningCode">
              <Icon type="load-c" class="ivu-load-loop"></Icon>
              <span>Executing Code...</span>
            </template>
            <template v-else-if="result.result === 9">
              <Icon type="load-c" class="ivu-load-loop"></Icon>
              <span>Pending in Queue...</span>
            </template>
            <template v-if="terminalTab === 'console'">
              <span class="status-label">Status:</span>
              <span :class="['status-value', statusClass]">{{ statusText }}</span>
              <span class="metrics" v-if="result.time && result.memory">
                ({{ result.time }}ms, {{ result.memory }}KB)
              </span>
            </template>
            <template v-else>
              <span class="status-label">Terminal</span>
              <span class="status-value active">Interactive Mode</span>
            </template>
          </div>

          <div class="terminal-content">
            <!-- Console Tab Content -->
            <transition name="fade-fast">
              <div v-show="terminalTab === 'console'" class="terminal-body nexus-scrollbar" ref="terminalLogs">
                <div v-if="logs.length === 0" class="terminal-placeholder">
                  <div class="placeholder-icon">
                    <Icon type="ios-code-working" />
                  </div>
                  <p>Ready to execute. Click 'Run' to test your code or 'Submit' to judge.</p>
                </div>
                <div v-else class="logs-container">
                  <div v-for="(log, index) in logs" :key="index" class="log-entry" :class="log.type">
                    <div v-if="log.type === 'output'" class="output-block-wrapper">
                      <span class="log-content output-block">{{ log.message }}</span>
                      <button v-if="log.raw" class="copy-output-btn" v-clipboard:copy="log.raw"
                        v-clipboard:success="onCopy">
                        <Icon type="ios-copy-outline" /> Copy Result
                      </button>
                    </div>
                    <span v-else class="log-content">{{ log.message }}</span>
                  </div>

                  <!-- Phase 18: Performance Analytics Charts (Moved) -->
                </div>
              </div>
            </transition>

            <!-- Testcase Tab Content (Hybrid Terminal v3.0) -->
            <transition name="fade-fast">
              <div v-show="terminalTab === 'testcase'" class="terminal-body nexus-terminal-view" ref="terminalView">

                <!-- Animated History Section -->
                <div class="terminal-history-list">
                  <transition-group name="terminal-slide" tag="div">
                    <div v-for="item in terminalHistory" :key="item.id" class="history-item-pair">
                      <div v-if="item.input && item.input !== 'None'" class="history-line input">
                        <span class="prompt">$</span>
                        <span class="content">{{ item.input }}</span>
                      </div>
                      <div class="history-line output" :class="item.type">
                        <span class="prompt">>></span>
                        <div class="content-wrapper">
                          <div v-if="item.banner" class="status-banner-wrapper" v-html="item.banner"></div>
                          <div class="content" v-html="item.output"></div>
                        </div>
                      </div>
                    </div>
                  </transition-group>
                </div>

                <!-- Active Xterm Prompt (Persistent at bottom) -->
                <div id="xterm-container" ref="xtermContainer" @click="focusTerminalInput"></div>

                <!-- v2.9.1 Restored Custom Input for Multi-line Support -->
                <div class="custom-input-section">
                  <label>Custom Input</label>
                  <textarea v-model="customInput"
                    placeholder="Enter multi-line input here... Use 'Run' button above to execute."></textarea>
                </div>
              </div>
            </transition>
          </div>
        </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Submission Completed Lockout View -->
    <div v-else class="finished-lockout-overlay">
      <div class="finished-lockout-content">
        <div class="lock-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"
            stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
        </div>
        <h1>Contest Already Submitted</h1>
        <p>You have already finalized your submission for this contest. Access to individual problems is restricted to
          preserve the integrity of the live contest leaderboard.</p>
        <div class="lockout-actions">
          <button class="nexus-btn primary" @click="handleViewOverview">
            <Icon type="ios-arrow-back"></Icon> Return to Lobby
          </button>
        </div>
        <p class="practice-note">Problems will be available for practice once the contest officially ends.</p>
      </div>
    </div>

    <!-- Submission Modal -->
    <Modal v-model="codeModalVisible" title="Submission Detail" width="800" class-name="nexus-modal">
      <div v-if="submissionModalLoading" class="loading-state">
        <Spin size="large"></Spin>
      </div>
      <div v-else class="modal-editor-container">
        <MonacoEditor v-model="submissionCode" :language="language" :options="{ readOnly: true, automaticLayout: true }"
          theme="vs-dark"></MonacoEditor>
      </div>
      <div slot="footer">
        <Button ghost v-clipboard:copy="submissionCode" v-clipboard:success="onCopy">Copy Code</Button>
        <Button type="primary" @click="codeModalVisible = false">Close</Button>
      </div>
    </Modal>

    <transition name="fade">
      <div v-if="showClassStage" class="live-class-immersive-overlay">
        <div class="class-stage-header">
          <div class="session-info">
            <span class="live-badge">PAUSED</span>
            <h2 class="session-title">Live classes temporarily disabled</h2>
          </div>
        </div>
        <div class="class-stage-body">
          <div class="conference-disabled-card panel-surface">
            <h3>Jitsi conferencing is offline</h3>
            <p>
              The live class surface is paused while course and conference features are temporarily disabled.
            </p>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
// Rebuild trigger 2025-12-07
import { mapGetters, mapActions, mapState } from 'vuex'
import { types } from '@/store'
import moment from 'moment'
import MonacoEditor from '@oj/components/MonacoEditor.vue'
import NexusLanguageSelector from '@oj/components/NexusLanguageSelector.vue'
import storage from '@/utils/storage'
import { FormMixin } from '@oj/components/mixins'
import { JUDGE_STATUS, CONTEST_STATUS, buildProblemCodeKey } from '@/utils/constants'
import api from '@oj/api'
import ojUtils from '@/utils/utils'
import { pie, largePie } from './chartData'
import FlameIcon from '@oj/components/FlameIcon.vue'
import ProblemDiscussion from './ProblemDiscussion.vue'
import SubmissionAnalysis from './SubmissionAnalysis.vue'
import ProjectProblemView from './ProjectProblemView.vue'
import DatabaseProblemView from './DatabaseProblemView.vue'
import { Terminal } from 'xterm'
import { FitAddon } from 'xterm-addon-fit'
import 'xterm/css/xterm.css'
import PerformanceChart from '@oj/components/PerformanceChart.vue'
import ProblemStatsChart from '@oj/components/ProblemStatsChart.vue'

// 只显示这些状态的图形占用
const filtedStatus = ['-1', '-2', '0', '1', '2', '3', '4', '8']

export default {
  name: 'Problem',
  components: {
    MonacoEditor,
    FlameIcon,
    ProblemDiscussion,
    SubmissionAnalysis,
    NexusLanguageSelector,
    WorkspaceSettingsModal: () => import('@oj/components/WorkspaceSettingsModal.vue'),
    PerformanceChart,
    ProblemStatsChart,
    ProjectProblemView,
    DatabaseProblemView,
    WebContainerIDE: () => import('@oj/components/WebContainerIDE.vue'),
  },
  mixins: [FormMixin],
  data() {
    return {
      JUDGE_STATUS, // Make JUDGE_STATUS available in template
      statusVisible: false,
      captchaRequired: false,
      graphVisible: false,
      syncing: false,
      problemLoading: true,
      performanceData: null,
      commandPaletteVisible: false,
      syncTimeout: null,
      isResizing: false,

      // ...
      mySubmissionCount: 0,
      mySubmissions: [],
      allSubmissions: [],
      codeModalVisible: false,
      submissionCode: '',
      submissionModalLoading: false,
      mySubmissionColumns: [
        {
          title: 'Status',
          align: 'center',
          width: 150,
          render: (h, params) => {
            return h('Tag', {
              props: {
                color: JUDGE_STATUS[params.row.result].color
              }
            }, JUDGE_STATUS[params.row.result].name)
          }
        },
        {
          title: 'Time',
          align: 'center',
          render: (h, params) => {
            if (!params.row.statistic_info) {
              console.log('Missing statistic_info for row:', params.row)
            }
            // Use algorithm_time (pure execution) if available, fallback to time_cost
            const time = params.row.algorithm_time !== undefined ? params.row.algorithm_time :
              (params.row.statistic_info && params.row.statistic_info.time_cost)
            return h('span', time !== undefined ? time + 'ms' : '--')
          }
        },
        {
          title: 'Memory',
          align: 'center',
          render: (h, params) => {
            const memory = params.row.statistic_info && params.row.statistic_info.memory_cost
            return h('span', memory !== undefined ? (parseInt(memory) / 1024 / 1024).toFixed(0) + 'MB' : '--')
          }
        },
        {
          title: 'Language',
          align: 'center',
          key: 'language'
        }
      ],
      allSubmissionColumns: [
        {
          title: 'User',
          align: 'center',
          render: (h, params) => {
            return h('span', params.row.username)
          }
        },
        {
          title: 'Status',
          align: 'center',
          width: 150,
          render: (h, params) => {
            return h('Tag', {
              props: {
                color: JUDGE_STATUS[params.row.result].color
              }
            }, JUDGE_STATUS[params.row.result].name)
          }
        },
        {
          title: 'Time',
          align: 'center',
          render: (h, params) => {
            // Use algorithm_time (pure execution) if available, fallback to time_cost
            const time = params.row.algorithm_time !== undefined ? params.row.algorithm_time :
              (params.row.statistic_info && params.row.statistic_info.time_cost)
            return h('span', time !== undefined ? time + 'ms' : '--')
          }
        },
        {
          title: 'Memory',
          align: 'center',
          render: (h, params) => {
            const memory = params.row.statistic_info && params.row.statistic_info.memory_cost
            return h('span', memory !== undefined ? (parseInt(memory) / 1024 / 1024).toFixed(0) + 'MB' : '--')
          }
        },
        {
          title: 'Language',
          align: 'center',
          key: 'language'
        }
      ],
      // ...

      // ...
      captchaSrc: '',
      contestID: '',
      problemID: '',
      submitting: false,
      submissionExists: false,
      statusVisible: false,
      code: '',
      language: 'Python3',
      theme: 'solarized',
      submissionId: '',
      submitted: false,
      result: {
        result: 9
      },
      problem: {
        title: '',
        description: '',
        hint: '',
        my_status: '',
        template: {},
        languages: [],
        created_by: {
          username: ''
        },
        tags: [],
        io_mode: { 'io_mode': 'Standard IO' },
        prev_id: null,
        next_id: null
      },
      selectedSubmission: null,
      showSubmissionDetail: false,
      submissionCodeVisible: false, // For the old modal (fallback)
      pie: pie,
      largePie: largePie,
      // echarts 无法获取隐藏dom的大小，需手动指定
      largePieInitOpts: {
        width: '500',
        height: '480'
      },
      editorial: null,
      editorialLoading: false,
      editorialError: null,
      activePanel: 'description', // set default to description
      submissionTabMyself: false,
      discussionMessage: '',
      hintLoading: false,
      hintVisible: false,
      hintContent: '',
      // Console / Test Runner
      consoleExpanded: false,
      customInput: '',
      runningCode: false,
      runOutput: null,
      runError: false,
      runStats: null,
      latestSubmission: null,
      showAnalysis: false,
      logs: [],
      terminalTab: 'console',
      // Xterm.js Terminal Instance (v2.9.0)
      term: null,
      fitAddon: null,
      terminalInputBuffer: '',
      terminalHistory: [], // Hybrid History (v3.0)
      isTermInitialized: false,
      submissionsLoading: false,
      userOverview: null,
      projectFiles: {}, // Added for Phase 3
      showClassStage: false
    }
  },
  beforeRouteEnter(to, from, next) {
    let problemCode = storage.get(buildProblemCodeKey(to.params.problemID, to.params.contestID))
    if (problemCode) {
      // Migrate old format
      if (problemCode.code !== undefined && !problemCode.languages) {
        problemCode.languages = {}
        if (problemCode.language) problemCode.languages[problemCode.language] = problemCode.code
        delete problemCode.code
        storage.set(buildProblemCodeKey(to.params.problemID, to.params.contestID), problemCode)
      }

      next(vm => {
        // Skip code buffer loading for projects (webcontainer handles its own VFS)
        if (vm.problem && vm.problem.problem_type === 'Project') return

        vm.language = problemCode.language
        vm.theme = problemCode.theme
        if (problemCode.languages && problemCode.languages[problemCode.language]) {
          vm.code = problemCode.languages[problemCode.language]
        } else {
          vm.code = problemCode.code || ''
        }
      })
    } else {
      next()
    }
  },
  mounted() {
    this.$store.commit(types.CHANGE_CONTEST_ITEM_VISIBLE, { menu: false })
    // Ensure scrolling works in fullscreen during contest? No, user wants disabled scrolling for the page.
    // We enforce hidden overflow on the body to let the split-container handle internal scrolling.
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'

    // Set default editor theme based on global theme
    this.updateThemeFromGlobal()

    // Listen for theme changes
    this.themeObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          this.updateThemeFromGlobal()
        }
      })
    })
    this.themeObserver.observe(document.body, { attributes: true })

    this.init()
    window.addEventListener('beforeunload', this.handleBeforeUnload)
    window.addEventListener('keydown', this.handleGlobalKeydown)

    // Load persistent split ratio
    const savedWidth = localStorage.getItem('workspace_split_ratio')
    if (savedWidth) {
      this.leftPanelWidth = parseFloat(savedWidth)
    }

    // Initialize Xterm.js
    this.$nextTick(() => {
      this.initTerminal()
    })
  },
  activated() {
    this.init();
    window.addEventListener('beforeunload', this.handleBeforeUnload)
  },
  deactivated() {
    window.removeEventListener('beforeunload', this.handleBeforeUnload)
  },
  beforeDestroy() {
    document.documentElement.style.overflow = ''
    document.body.style.overflow = ''
    if (this.themeObserver) {
      this.themeObserver.disconnect()
    }
    if (this.term) {
      this.term.dispose()
    }
    if (this.autosaveInterval) {
      clearInterval(this.autosaveInterval)
    }
    window.removeEventListener('beforeunload', this.handleBeforeUnload)
    window.removeEventListener('mousemove', this.doResize)
    window.removeEventListener('keydown', this.handleGlobalKeydown)
    clearInterval(this.refreshStatus)
    window.removeEventListener('mouseup', this.stopResizing)
  },
  methods: {
    handleSettingsAction(action) {
      if (action === 'reset-layout') {
        this.resetLayout()
        this.$Message.success('Workspace layout restored')
      } else if (action === 'toggle-fullscreen') {
        this.toggleFullscreen()
      }
    },
    toggleFullscreen() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
          this.$Message.error(`Error attempting to enable full-screen mode: ${err.message}`)
        })
      } else {
        document.exitFullscreen()
      }
    },
    ...mapActions(['updateProblemSettings', 'resetLayout', 'toggleWorkspaceSettings']),
    enablePracticeMode() {
      if (this.contestID) {
        localStorage.setItem(`practice_mode_${this.contestID}`, 'true')
        this.init()
        this.$success('Practice mode enabled!')
      }
    },
    handleTabClick(name) {
      if (name === 'my-submissions') {
        this.fetchSubmissions(true)
      } else if (name === 'all-submissions' || name === 'submissions') {
        this.fetchSubmissions(false)
      }
    },

    // Helper methods for submission card display
    getVerdictClass(result) {
      const verdictClasses = {
        0: 'verdict-accepted',
        1: 'verdict-wa',
        2: 'verdict-tle',
        3: 'verdict-mle',
        4: 'verdict-re',
        5: 'verdict-se',
        6: 'verdict-ce',
        7: 'verdict-pe',
        8: 'verdict-runtime'
      }
      return verdictClasses[result] || 'verdict-default'
    },

    getResultName(result) {
      return JUDGE_STATUS[result] ? JUDGE_STATUS[result].name : 'Pending'
    },

    formatSubmissionTime(timestamp) {
      if (!timestamp) return '--'
      const date = moment(timestamp)
      const now = moment()

      // If today, show time
      if (date.isSame(now, 'day')) {
        return date.format('HH:mm')
      }
      // If yesterday
      if (date.isSame(now.subtract(1, 'day'), 'day')) {
        return 'Yesterday ' + date.format('HH:mm')
      }
      // Otherwise show date
      return date.format('MMM D, HH:mm')
    },

    getTimeDisplay(submission) {
      // Use algorithm_time (pure execution) if available, fallback to time_cost
      if (submission.algorithm_time !== undefined) {
        return submission.algorithm_time + 'ms'
      }
      if (!submission.statistic_info || !submission.statistic_info.time_cost) {
        return '--'
      }
      return submission.statistic_info.time_cost + 'ms'
    },

    getMemoryDisplay(submission) {
      if (!submission.statistic_info || !submission.statistic_info.memory_cost) {
        return '--'
      }
      return (parseInt(submission.statistic_info.memory_cost) / 1024 / 1024).toFixed(0) + 'MB'
    },

    getLanguageIcon(language) {
      const iconMap = {
        'C++': 'logo-codepen',
        'C': 'ios-code',
        'Java': 'logo-java',
        'Python3': 'logo-python',
        'Python2': 'logo-python',
        'JavaScript': 'logo-javascript',
        'Go': 'ios-code-working',
        'Ruby': 'ios-code'
      }
      return iconMap[language] || 'ios-code'
    },

    ...mapActions(['changeDomTitle', 'updateProblemRunning', 'updateProblemSubmitting', 'changeModalStatus']),
    updateThemeFromGlobal() {
      if (document.body.classList.contains('dark-mode')) {
        this.theme = 'nexus-dark'
      } else {
        this.theme = 'vs'
      }
    },
    handleBeforeUnload(e) {
      if (this.isContestMode && this.contestStatus === CONTEST_STATUS.UNDERWAY && !this.isFinished) {
        const message = 'Contest in progress. Are you sure you want to leave? Your code changes may not be saved if you haven\'t submitted.';
        e.returnValue = message;
        return message;
      }
    },
    fetchPerformanceAnalysis() {
      api.getSubmissionAnalysis(this.submissionId).then(res => {
        this.performanceData = res.data.data
      }).catch(() => { })
    },
    handleViewOverview() {
      if (this.contestID) {
        this.$router.push({ name: 'contest-lobby', params: { contestID: this.contestID } })
      } else {
        this.$router.push({ name: 'problem-list' })
      }
    },
    handleSubmitContest() {
      this.$Modal.confirm({
        title: 'Submit Contest',
        content: 'Are you sure you want to finish and submit the contest? You will be redirected to the overview page.',
        onOk: () => {
          // Submit all localStorage data to backend
          this.$store.dispatch('submitContestFromLocal', this.contestID).then(() => {
            this.$store.commit(types.CONTEST_RESET_LOCK, { contestID: this.contestID })
            document.documentElement.style.overflow = ''
            document.body.style.overflow = ''
            this.$Message.success('Contest submitted successfully')
            this.$router.push({ name: 'contest-details', params: { contestID: this.contestID } })
          }).catch(() => {
            this.$Message.error('Failed to submit contest')
          })
        }
      })
    },
    sendDiscussion() {
      const msg = this.discussionMessage.trim()
      if (!msg) { return }
      if (!this.$store.getters.isAuthenticated) {
        this.$Message.warning('Please login to post a discussion message')
        this.changeModalStatus({ mode: 'login', visible: true })
        return
      }
      const payload = { problem_id: this.problemID, message: msg }
      api.createDiscussion(payload).then(() => {
        this.$Message.success('Message sent')
        this.discussionMessage = ''
      }).catch((err) => {
        const msg = (err && err.data && err.data.data) || 'Failed to send message'
        this.$Message.error(msg)
      })
    },
    goToSubmissions() {
      this.$router.push(this.submissionRoute)
    },
    init() {
      this.performanceData = null // Reset on init
      this.$Loading.start()
      this.contestID = this.$route.params.contestID
      this.problemID = this.$route.params.problemID

      if (this.contestID && this.isAuthenticated) {
        api.getContestUserOverview(this.contestID).then(res => {
          this.userOverview = res.data.data
        }).catch(() => { })
      }

      this.fetchMySubmissionCount()
      this.problemLoading = true
      let func = this.$route.name === 'problem-details' ? 'getProblem' : 'getContestProblem'
      api[func](this.problemID, this.contestID).then(res => {
        this.$Loading.finish()
        this.problemLoading = false
        let problem = res.data.data
        this.changeDomTitle({
          title: problem.title,
          description: `Solve '${problem.title}' on NexusCode. Level: ${problem.difficulty}. Tags: ${problem.tags.join(', ')}. Master algorithms and improve your competitive programming skills.`
        })
        api.submissionExists(problem.id, this.contestID).then(res => {
          this.submissionExists = res.data.data
        })
        problem.languages = problem.languages.sort()
        console.log('[Problem] Problem data loaded:', problem)
        this.problem = problem
        this.$store.dispatch('setProblemType', problem.problem_type)
        // Update global navigation IDs for the NavBar
        this.$store.dispatch('setProblemNavigation', {
          prev_id: problem.prev_id,
          next_id: problem.next_id
        })
        if (problem.statistic_info) {
          this.changePie(problem)
        }

        // Fetch contest data separately for the timer if in contest mode
        if (this.contestID) {
          api.getContest(this.contestID).then(res => {
            this.contestTimerData = res.data.data
          }).catch(() => {
            console.error('Failed to load contest details for timer')
          })
        }

        // 在beforeRouteEnter中修改了, 说明本地有code，无需加载template
        if (this.code !== '') {
          return
        }
        // try to load problem template
        // Force Python3 as default if available
        const preferredLang = 'Python3'
        if (this.problem.languages.includes(preferredLang)) {
          this.language = preferredLang
        } else {
          this.language = this.problem.languages[0]
        }
        let template = this.problem.template
        if (template && template[this.language]) {
          this.code = template[this.language]
        }
      }, () => {
        this.$Loading.error()
        this.problemLoading = false
      })

      // Fetch contest problems list if in contest mode
      if (this.contestID) {
        this.fetchContestProblems()
      }
    },
    async fetchContestProblems() {
      // Unused in unified view, removed.
    },
    goToNextProblem() {
      // Unused
    },
    goToPreviousProblem() {
      // Unused
    },

    changePie(problemData) {
      // 只显示特定的一些状态
      for (let k in problemData.statistic_info) {
        if (filtedStatus.indexOf(k) === -1) {
          delete problemData.statistic_info[k]
        }
      }
      let acNum = problemData.accepted_number
      let data = [
        { name: 'WA', value: problemData.submission_number - acNum },
        { name: 'AC', value: acNum }
      ]
      this.pie.series[0].data = data
      // 只把大图的AC selected下，这里需要做一下deepcopy
      let data2 = JSON.parse(JSON.stringify(data))
      data2[1].selected = true
      this.largePie.series[1].data = data2

      // 根据结果设置legend,没有提交过的legend不显示
      let legend = Object.keys(problemData.statistic_info).map(ele => JUDGE_STATUS[ele].short)
      if (legend.length === 0) {
        legend.push('AC', 'WA')
      }
      this.largePie.legend.data = legend

      // 把ac的数据提取出来放在最后
      let acCount = problemData.statistic_info['0']
      delete problemData.statistic_info['0']

      let largePieData = []
      Object.keys(problemData.statistic_info).forEach(ele => {
        largePieData.push({ name: JUDGE_STATUS[ele].short, value: problemData.statistic_info[ele] })
      })
      largePieData.push({ name: 'AC', value: acCount })
      this.largePie.series[0].data = largePieData
    },
    handleRoute(route) {
      this.$router.push(route)
    },
    onChangeLang(newLang) {
      let saved = storage.get(buildProblemCodeKey(this.$route.params.problemID, this.$route.params.contestID)) || {}

      let hasSavedCode = saved.languages && saved.languages[newLang] !== undefined

      if (hasSavedCode) {
        this.code = saved.languages[newLang]
      } else if (this.problem.template && this.problem.template[newLang]) {
        this.code = this.problem.template[newLang]
      } else {
        this.code = ''
      }

      this.language = newLang
    },
    onChangeTheme(newTheme) {
      this.theme = newTheme
    },
    renderSubmissionTime(h, params) {
      return h('span', params.row.statistic_info ? ojUtils.submissionTimeFormat(params.row.statistic_info.time_cost) : '--')
    },
    renderSubmissionMemory(h, params) {
      return h('span', params.row.statistic_info ? ojUtils.submissionMemoryFormat(params.row.statistic_info.memory_cost) : '--')
    },
    onResetToTemplate() {
      this.$Modal.confirm({
        content: this.$i18n.t('m.Are_you_sure_you_want_to_reset_your_code'),
        onOk: () => {
          let template = this.problem.template
          if (template && template[this.language]) {
            this.code = template[this.language]
          } else {
            this.code = ''
          }
        }
      })
    },
    formatCode() {
      this.$refs.monacoEditor.formatCode()
    },

    // ... (previous methods)
    fetchMySubmissionCount() {
      if (!this.$store.getters.isAuthenticated) {
        this.mySubmissionCount = 0
        return
      }
      let func = this.isContestMode ? 'getContestSubmissionList' : 'getSubmissionList'
      let params = {
        problem_id: this.problemID,
        myself: '1',
        contest_id: this.contestID
      }
      api[func](0, 1, params).then(res => {
        this.mySubmissionCount = res.data.data.total
      })
    },
    fetchSubmissions(myself) {
      this.submissionsLoading = true
      let params = {
        problem_id: this.problemID,
        myself: myself ? '1' : '0',
        limit: 20,
        offset: 0
      }
      if (this.isContestMode) {
        params.contest_id = this.contestID
      }
      let func = this.isContestMode ? 'getContestSubmissionList' : 'getSubmissionList'
      api[func](0, 20, params).then(res => {
        this.submissionsLoading = false
        if (myself) {
          this.mySubmissions = res.data.data.results
        } else {
          this.allSubmissions = res.data.data.results
        }
      }).catch(() => {
        this.submissionsLoading = false
      })
    },
    showSolution(row) {
      this.selectedSubmission = row
      this.submissionId = row.id // Sync ID for performance analysis
      this.showSubmissionDetail = true
      this.submissionCode = ''
      this.submissionModalLoading = true

      // Auto-switch left panel to submissions if not already there
      if (this.activePanel !== 'submissions') {
        this.activePanel = 'submissions'
      }

      api.getSubmission(row.id).then(res => {
        this.submissionModalLoading = false
        if (res.data.data && res.data.data.code) {
          this.submissionCode = res.data.data.code
          // Fetch performance data if accepted
          if (row.result === 0) {
            this.fetchPerformanceAnalysis()
          }
        } else {
          this.submissionCode = '// Code not available or access denied.'
        }
      }).catch(() => {
        this.submissionModalLoading = false
        this.submissionCode = '// Error fetching code. You may not have permission.'
      })
    },
    onEditCodeFromSubmission() {
      if (this.submissionCode) {
        this.code = this.submissionCode
        this.showSubmissionDetail = false
        // Smooth scroll to top
        this.$nextTick(() => {
          const leftPanel = document.querySelector('.problem-content-panel .panel-content')
          if (leftPanel) {
            leftPanel.scrollTo({ top: 0, behavior: 'smooth' })
          }
        })
        this.$Message.info('Code restored to editor')
      }
    },
    handleNextProblem() {
      if (this.problem.next_id) {
        this.$router.push({ name: 'problem-details', params: { problemID: this.problem.next_id } })
      }
    },
    checkSubmissionStatus() {
      // 使用setTimeout避免一些问题
      if (this.refreshStatus) {
        // 如果之前的提交状态检查还没有停止,则停止,否则将会失去timeout的引用造成无限请求
        clearTimeout(this.refreshStatus)
      }
      const checkStatus = () => {
        let id = this.submissionId
        api.getSubmission(id).then(res => {
          this.result = res.data.data
          if (Object.keys(res.data.data.statistic_info).length !== 0) {
            this.submitting = false
            this.submitted = false
            clearTimeout(this.refreshStatus)

            const finalStatus = JUDGE_STATUS[this.result.result]
            const msgType = this.result.result === 0 ? 'success' : 'error'
            const logIndex = this.logs.length
            this.logs.push({ type: msgType, message: 'Result: ' })
            this.scrambleLog(logIndex, `Result: ${finalStatus.name}`)

            // Update Realtime Metrics
            this.mySubmissionCount++
            this.problem.submission_number++
            if (this.result.result === 0) {
              this.problem.accepted_number++
            }

            // Realtime Update of Submission Lists
            this.fetchSubmissions(true) // Update "My Submissions"
            this.fetchSubmissions(false) // Update "All Submissions"

            // Show toast notification and auto-switch to detail
            const isAccepted = this.result.result === 0
            if (isAccepted) {
              this.triggerConfetti()
              this.$store.dispatch('triggerCelebration')
              this.fetchPerformanceAnalysis()
            }

            // Auto-switch to detailed result view
            this.showSolution(this.result)

            this.$Message[isAccepted ? 'success' : 'warning']({
              content: `${isAccepted ? '✅' : '❌'} ${finalStatus.name}`,
              duration: 3
            })

            // Log details
            if (this.result.result === 0) {
              // Use algorithm_time (pure execution) if available, fallback to time_cost
              const execTime = this.result.algorithm_time !== undefined ? this.result.algorithm_time : this.result.statistic_info.time_cost
              this.logs.push({ type: 'info', message: `Time: ${execTime}ms | Memory: ${(this.result.statistic_info.memory_cost / 1024 / 1024).toFixed(2)}MB` })
            } else {
              if (this.result.statistic_info.err_info) {
                this.logs.push({ type: 'error', message: 'Error Info:' })
                this.logs.push({ type: 'output', message: this.result.statistic_info.err_info, raw: this.result.statistic_info.err_info })
              }
            }
            this.logs.push({ type: 'timestamp', message: new Date().toLocaleString() })
            this.scrollToBottom()


            // Update problem stats in localStorage if in contest
            if (this.contestID && this.$store.state.contest.started) {
              const submissionResult = res.data.data
              const info = submissionResult.info || {}
              const testcases = info.data || []
              const passedCases = testcases.filter(tc => tc.result === 0).length
              const totalCases = testcases.length

              this.$store.dispatch('updateProblemStatsLocal', {
                contestID: this.contestID,
                problemID: this.problemID,
                stats: {
                  attempts: 1, // will be incremented in store
                  result: submissionResult.result,
                  passed_cases: passedCases,
                  total_cases: totalCases,
                  score: totalCases > 0 ? Math.floor((passedCases / totalCases) * 100) : 0
                }
              })
            }

            this.init()

            // Verdict is now shown in popup modal, no need to switch tabs
          } else {
            // Still judging
            // Avoid spamming logs, maybe just update a status line? For now, we wait.
            // this.logs.push({ type: 'info', message: 'Judging...' }) // Can be too spammy
            this.refreshStatus = setTimeout(checkStatus, 2000)
          }
        }, res => {
          this.submitting = false
          clearTimeout(this.refreshStatus)
          this.logs.push({ type: 'error', message: 'Error checking status: ' + (res.data.data || 'Unknown') })
        })
      }
      this.refreshStatus = setTimeout(checkStatus, 2000)
    },
    triggerConfetti() {
      const duration = 2.5 * 1000
      const end = Date.now() + duration

        ; (function frame() {
          if (window.confetti) {
            window.confetti({
              particleCount: 5,
              angle: 60,
              spread: 55,
              origin: { x: 0 },
              colors: ['#00e676', '#00c853', '#69f0ae', '#ffffff', '#ffd700']
            })
            window.confetti({
              particleCount: 5,
              angle: 120,
              spread: 55,
              origin: { x: 1 },
              colors: ['#00e676', '#00c853', '#69f0ae', '#ffffff', '#ffd700']
            })
          }

          if (Date.now() < end) {
            requestAnimationFrame(frame)
          }
        }())
    },
    onProjectCodeChange(files) {
      this.projectFiles = files
      // Syncing indicator
      if (this.syncTimeout) {
        clearTimeout(this.syncTimeout)
        this.syncTimeout = null
      }
      this.syncing = true
      this.syncTimeout = setTimeout(() => {
        this.syncing = false
      }, 1000)

      // Start the persistent autosave loop if not already running
      if (!this.autosaveInterval) {
        this.startAutosaveLoop()
      }
    },
    startAutosaveLoop() {
      this.autosaveInterval = setInterval(async () => {
        if (this.problem.problem_type === 'Project' && this.$refs.projectIDE) {
          try {
            const zip = await this.$refs.projectIDE.getVFSSnapshot()
            const base64 = await zip.generateAsync({ type: 'base64' })
            const storageKey = `vfs_snapshot_${this.problem.id}_${this.contestID || 'practice'}`
            storage.set(storageKey, base64)
            this.syncing = true
            setTimeout(() => { this.syncing = false }, 500)
          } catch (e) {
            console.error('[Autosave] Failed to cache VFS:', e)
          }
        }
      }, 30000) // 30s interval
    },
    async submitCode() {
      if (!this.isAuthenticated) {
        this.$router.push({
          name: 'login',
          query: { redirect: this.$route.fullPath }
        })
        return
      }
      if (this.submitting || this.runningCode) return
      
      const isProject = this.problem.problem_type === 'Project'
      if (!isProject && this.code.trim() === '') {
        this.$error(this.$i18n.t('m.Code_can_not_be_empty'))
        return
      }

      this.submissionId = ''
      this.result = { result: 9 }
      this.submitting = true

      // Check if contest has ended (but allow practice mode)
      const isPracticeMode = this.contestID && localStorage.getItem(`practice_mode_${this.contestID}`) === 'true'

      if (this.contestID && this.contestEnded && !isPracticeMode) {
        this.$error('Contest has ended. Enable practice mode to continue solving problems.')
        return
      }

      let submittedZip = null
      if (isProject && this.$refs.projectIDE) {
        this.logs.push({ type: 'info', message: 'Generating project archive...' })
        const zip = await this.$refs.projectIDE.getVFSSnapshot()
        submittedZip = await zip.generateAsync({ type: 'base64' })
        this.logs.push({ type: 'success', message: 'Archive generated successfully.' })
      }

      const data = {
        problem_id: this.problem.id,
        language: isProject ? 'Project' : this.language,
        code: isProject ? 'PROJECT_SUBMISSION' : this.code,
        contest_id: this.contestID,
        captcha: this.captchaCode,
        submitted_zip: submittedZip
      }
      console.log('[Problem] Submitting code with data:', data)

      // Add practice_mode flag if practicing on ended contest
      if (isPracticeMode) {
        data.practice_mode = true
      }

      if (this.captchaRequired) {
        data.captcha = this.captchaCode
      }
      const submitFunc = (data, detailsVisible) => {
        this.statusVisible = true
        // Initialize Console for Submission
        this.consoleExpanded = true
        this.terminalTab = 'console'
        this.logs = []
        this.logs.push({ type: 'info', message: 'Submitting code...' })

        api.submitCode(data).then(res => {
          this.submissionId = res.data.data && res.data.data.submission_id
          this.logs.push({ type: 'success', message: `Submission ID: ${this.submissionId}` })

          // Save submission to localStorage if in contest
          if (this.contestID && this.$store.state.contest.started) {
            this.$store.dispatch('saveSubmissionLocal', {
              contestID: this.contestID,
              submissionData: {
                submission_id: this.submissionId,
                problem_id: this.problem.id,
                problem_title: this.problem.title,
                language: this.language,
                code: this.code,
                result: 9 // pending initially
              }
            })
          }

          // Auto-redirect to My Submissions tab
          this.activePanel = 'submissions'
          this.submissionTabMyself = true

          // 定时检查状态
          this.submitting = false
          this.submissionExists = true
          if (!detailsVisible) {
            this.$Modal.success({
              title: this.$i18n.t('m.Success'),
              content: this.$i18n.t('m.Submit_code_successfully')
            })
            return
          }
          this.submitted = true
          this.checkSubmissionStatus()
        }, res => {
          this.getCaptchaSrc()
          if (res.data.data.startsWith('Captcha is required')) {
            this.captchaRequired = true
          }
          this.submitting = false
          this.statusVisible = false
          this.logs.push({ type: 'error', message: 'Submission Failed: ' + (res.data.data || 'Unknown error') })
        })
      }

      if (this.contestRuleType === 'OI' && !this.OIContestRealTimePermission) {
        if (this.submissionExists) {
          this.$Modal.confirm({
            title: '',
            content: '<h3>' + this.$i18n.t('m.You_have_submission_in_this_problem_sure_to_cover_it') + '<h3>',
            onOk: () => {
              // 暂时解决对话框与后面提示对话框冲突的问题(否则一闪而过）
              setTimeout(() => {
                submitFunc(data, false)
              }, 1000)
            },
            onCancel: () => {
              this.submitting = false
            }
          })
        } else {
          submitFunc(data, false)
        }
      } else {
        submitFunc(data, true)
      }
    },
    onCopy(event) {
      this.$success('Code copied')
    },
    onCopyError(e) {
      this.$error('Failed to copy code')
    },
    loadEditorial() {
      this.editorialLoading = true
      this.editorialError = null
      api.getProblemEditorial(this.problem.id).then(res => {
        this.editorial = res.data.data.editorial
        this.editorialLoading = false
      }).catch(err => {
        this.editorialLoading = false
        if (err.response && err.response.status === 403) {
          this.editorialError = 'You need to solve this problem first to view the editorial, or wait for the contest to end.'
        } else if (err.response && err.response.data && err.response.data.error) {
          this.editorialError = err.response.data.error
        } else {
          this.editorialError = 'Failed to load editorial. Please try again later.'
        }
      })
    },
    getAIHint() {
      if (this.code.trim() === '') {
        this.$error('Please write some code first so I can help you!')
        return
      }
      this.hintLoading = true
      let data = {
        problem_id: this.problem._id,
        code: this.code,
        language: this.language,
        question: this.discussionMessage // optional: use discussion input as context
      }
      api.getProblemHint(data).then(res => {
        this.hintLoading = false
        // Simple markdown to html conversion (basic) or just display text
        // Since we have v-katex and markdown-body, we can try to render it.
        // For now, let's just wrap in p tags if it's plain text, or rely on existing markdown renderers if available.
        // Actually, let's just use a simple replace for newlines to br for now if not using a full renderer
        this.hintContent = res.data.data.replace(/\n/g, '<br>')
        this.hintVisible = true
      }, _ => {
        this.hintLoading = false
      })
    },
    scrollToBottom() {
      this.$nextTick(() => {
        const logsDiv = this.$refs.terminalLogs
        if (logsDiv) {
          logsDiv.scrollTop = logsDiv.scrollHeight
        }
      })
    },
    getAcRate(ac, total) {
      if (!total) return '0.0%'
      return (ac / total * 100).toFixed(1) + '%'
    },
    getResultName(result) {
      return (JUDGE_STATUS[result] && JUDGE_STATUS[result].name) || 'Unknown'
    },
    runCode(inputOverride = null) {
      if (!this.isAuthenticated) {
        this.changeModalStatus({ mode: 'login', visible: true })
        return
      }
      if (this.runningCode || this.submitting) return
      if (this.code.trim() === '') {
        this.$error('Please write some code first!')
        return
      }
      this.runningCode = true
      this.runOutput = '' // reset
      this.runError = false
      this.logs = []
      this.logs.push({ type: 'info', message: 'Running...' })
      this.terminalTab = 'testcase' // Switch to testcase tab on run
      this.scrollToBottom()

      // Single-Cycle Focus Mode v3.1: Clear history and terminal on every run
      this.terminalHistory = []
      if (this.term) {
        this.term.reset()
        this.term.write('\x1b[1;34m$ \x1b[0m')
      }
      // this.scrollToBottomTestcase()

      // v2.9.2 Logic: Correctly resolve input from multiple sources
      // Priority: 1. inputOverride (for manual calls), 2. customInput (textarea), 3. terminalInputBuffer (unsent typing)
      let inputSource = 'manual'
      let sanitizedInput = ''

      if (typeof inputOverride === 'string') {
        sanitizedInput = inputOverride
        inputSource = 'override'
      } else if (this.terminalInputBuffer.trim()) {
        sanitizedInput = this.terminalInputBuffer
        inputSource = 'terminal'
        // Cleanup terminal UI since we are "sending" this buffer via the button
        this.term.write('\r\n')
        this.terminalInputBuffer = ''
      } else if (this.customInput.trim()) {
        sanitizedInput = this.customInput
        inputSource = 'custom'
      }

      // AUTO-FILL: If still empty, try to use the first sample input
      if (!sanitizedInput.trim()) {
        if (this.problem.samples && this.problem.samples.length > 0) {
          sanitizedInput = this.problem.samples[0].input
        }
      }

      if (sanitizedInput && !sanitizedInput.endsWith('\n')) {
        sanitizedInput += '\n'
      }

      let data = {
        problem_id: this.problem.id,
        code: this.code,
        language: this.language,
        input: sanitizedInput
      }

      api.runCode(data).then(res => {
        this.runningCode = false
        const result = res.data.data

        if (result.status === 'error') {
          this.logs.push({ type: 'error', message: 'Nexus Engine Error:' })
          this.logs.push({ type: 'error', message: result.error })
          this.runError = true

          // Redirect error to terminal-style interactive box
          this.writeToTerminal(`[System Error] Internal Engine Fault: ${result.error || 'Unknown'}`, 'error')
        } else {
          // Check execution result
          // For Run Test, -1 (Wrong Answer) is fine, we just want output.
          // 0 is Accepted. Anything strictly > 0 is TLE/MLE/RE/SE. -2 is CE.
          if (result.result !== 0 && result.result !== -1) {
            this.runError = true
            const resultMap = {
              '-2': 'Compile Error',
              '1': 'Time Limit Exceeded',
              '2': 'Time Limit Exceeded',
              '3': 'Memory Limit Exceeded',
              '4': 'Runtime Error',
              '5': 'System Error'
            }
            const errorMsg = resultMap[result.result] || 'Unknown Error'
            this.logs.push({ type: 'error', message: `Execution Failed (Code ${result.result}): ${errorMsg}` })
            if (result.error) {
              this.logs.push({ type: 'error', message: result.error })
            }

            // Redirect failure to terminal-style interactive box
            const detailedError = result.error ? `${errorMsg}\n${result.error}` : errorMsg
            const label = result.result === -2 ? '[Compile Error]' : `[${errorMsg}]`
            this.writeToTerminal(`${label} ${detailedError}`, 'error')
          } else {
            // Success (0) or Wrong Answer (-1) -> Both mean code ran and produced output
            const memoryMB = (result.memory / 1024 / 1024).toFixed(2)
            let terminalMessage = ''
            if (result.result === 0) {
              this.logs.push({ type: 'success', message: 'Success! (Matches Expected)' })
              terminalMessage = `<div class="terminal-status-banner success">
                <i class="ivu-icon ivu-icon-ios-checkmark-circle"></i>
                <span class="status-title">Accepted</span>
                <span class="status-metrics">(${result.cpu_time}ms, ${memoryMB}MB)</span>
              </div>`
            } else {
              this.logs.push({ type: 'warning', message: 'Executed (Output Generated)' })
              terminalMessage = `<div class="terminal-status-banner warning">
                <i class="ivu-icon ivu-icon-ios-close-circle"></i>
                <span class="status-title">Wrong Answer</span>
                <span class="status-metrics">(${result.cpu_time}ms, ${memoryMB}MB)</span>
              </div>`
            }

            // Show stats
            this.logs.push({ type: 'info', message: `Time: ${result.cpu_time}ms | Memory: ${memoryMB}MB` })

            // Show output
            if (result.output) {
              this.logs.push({ type: 'info', message: 'Output:' })
              this.logs.push({ type: 'output', message: result.output.replace(/\n/g, '<br>'), raw: result.output })
              this.runOutput = result.output

              // Redirect output to terminal-style interactive box
              this.writeToTerminal(result.output, 'output', sanitizedInput, terminalMessage)
            } else {
              this.logs.push({ type: 'info', message: 'Output: (None)' })
              this.runOutput = ''
              this.writeToTerminal('(No output)', 'output', sanitizedInput, terminalMessage)
            }
          }
        }
        // Timestamp
        this.logs.push({ type: 'timestamp', message: new Date().toLocaleString() })
        this.scrollToBottom()
        this.$nextTick(() => {
          // this.scrollToBottomTestcase()
        })
      }, err => {
        this.runningCode = false
        this.runError = true
        const errMsg = (err.data && err.data.error) || err.message
        this.logs.push({ type: 'error', message: `Network/Server Error: ${errMsg}` })

        // Redirect network error to terminal-style interactive box
        this.writeToTerminal(`[Network Error] Failed to reach judge server: ${errMsg}`, 'error', sanitizedInput)

        this.scrollToBottom()
        // this.scrollToBottomTestcase()
      })
    },
    scrollToBottomTestcase() {
      this.$nextTick(() => {
        if (this.$refs.terminalView) {
          this.$refs.terminalView.scrollTop = this.$refs.terminalView.scrollHeight
        }
      })
    },
    focusTerminalInput() {
      if (this.term) {
        this.term.focus()
      }
    },
    initTerminal() {
      if (this.isTermInitialized) return
      const termContainer = this.$refs.xtermContainer
      if (!termContainer) return

      this.term = new Terminal({
        cursorBlink: true,
        fontSize: 14,
        fontFamily: "'JetBrains Mono', monospace",
        theme: {
          background: '#0c0806', // Solar Dark Bg
          foreground: '#fff7ed',
          cursor: '#f97316',
          selection: 'rgba(249, 115, 22, 0.3)'
        },
        convertEol: true,
        scrollback: 5000,
        disableStdin: false
      })

      this.fitAddon = new FitAddon()
      this.term.loadAddon(this.fitAddon)
      this.term.open(termContainer)
      this.fitAddon.fit()

      this.term.onData(data => {
        const code = data.charCodeAt(0)
        if (code === 13) { // Enter
          this.term.write('\r\n')
          this.handleTerminalCommand()
        } else if (code === 127) { // Backspace
          if (this.terminalInputBuffer.length > 0) {
            this.terminalInputBuffer = this.terminalInputBuffer.slice(0, -1)
            this.term.write('\b \b')
          }
        } else {
          this.terminalInputBuffer += data
          this.term.write(data)
        }
      })

      this.term.writeln('\x1b[1;34m$ \x1b[0mNexus Terminal ready...')
      this.isTermInitialized = true
    },
    handleTerminalCommand() {
      const input = this.terminalInputBuffer.trim()
      if (input) {
        this.runCode(input + '\n')
      }
      this.terminalInputBuffer = ''
      this.term.write('\x1b[1;34m$ \x1b[0m')
    },
    writeToTerminal(text, type = 'output', input = '', banner = '') {
      // Hybrid Model v3.0: Push to history instead of just writing to Xterm
      const id = Date.now() + Math.random().toString(36).substr(2, 9)

      // Sanitize output for HTML (preserve newlines but fix entities)
      const sanitizedOutput = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br>')

      this.terminalHistory.push({
        id,
        input: input.trim() || '(No input)',
        output: sanitizedOutput,
        banner,
        type
      })

      // Sliding Window: Keep last 5 entries
      if (this.terminalHistory.length > 5) {
        this.terminalHistory.shift()
      }

      // Xterm Logic: Clean slate for next input cycle
      if (this.term) {
        this.term.reset()
        this.term.write('\x1b[1;34m$ \x1b[0m')
        this.term.scrollToBottom()
      }

      // this.scrollToBottomTestcase()
    },
    resetTerminal() {
      // Clear Xterm
      if (this.term) {
        this.term.reset()
        this.term.writeln('\x1b[1;34m$ \x1b[0mNexus Terminal ready (reset)...')
        this.term.write('\x1b[1;34m$ \x1b[0m')
      }
      // Clear Hybrid History (v3.0)
      this.terminalHistory = []
      this.terminalInputBuffer = ''
    },
    clearConsole() {
      this.logs = []
    },
    onCodeChange(val) {
      this.code = val
      this.syncing = true
      if (this.syncTimeout) clearTimeout(this.syncTimeout)

      let saved = storage.get(buildProblemCodeKey(this.$route.params.problemID, this.$route.params.contestID)) || {}
      if (!saved.languages) {
        saved.languages = {}
        if (saved.language && saved.code) {
          saved.languages[saved.language] = saved.code
        }
      }
      saved.languages[this.language] = this.code
      saved.code = this.code
      saved.language = this.language
      saved.theme = this.theme

      storage.set(buildProblemCodeKey(this.$route.params.problemID, this.$route.params.contestID), saved)

      this.syncTimeout = setTimeout(() => {
        this.syncing = false
      }, 400)
    },
    handleGlobalKeydown(e) {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'Enter') {
          e.preventDefault()
          this.submitCode()
        } else if (e.key === "'") {
          e.preventDefault()
          this.runCode()
        }
      }
    },
    startResizing() {
      this.isResizing = true
      window.addEventListener('mousemove', this.doResize)
      window.addEventListener('mouseup', this.stopResizing)
      document.body.style.cursor = 'col-resize'
      document.body.style.userSelect = 'none'
    },
    doResize(e) {
      if (!this.isResizing) return
      const container = this.$el.querySelector('.nexus-problem-container')
      if (!container) return

      const containerRect = container.getBoundingClientRect()
      // Use requestAnimationFrame for smoother updates if needed, but Vue's reactivity
      // with nextTick in the watcher is usually fine.
      let newWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100

      // Clamp values between 25% and 75% for better UX
      if (newWidth < 25) newWidth = 25
      if (newWidth > 75) newWidth = 75

      this.leftPanelWidth = newWidth
    },
    stopResizing() {
      this.isResizing = false
      window.removeEventListener('mousemove', this.doResize)
      window.removeEventListener('mouseup', this.stopResizing)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    },
    scrambleLog(index, finalMessage) {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*'
      let iterations = 0
      const maxIterations = 10
      const interval = setInterval(() => {
        const scrambled = finalMessage.split('').map((char, i) => {
          if (i < 8) return char // Keep "Result: " prefix
          if (iterations >= maxIterations) return finalMessage[i]
          return chars[Math.floor(Math.random() * chars.length)]
        }).join('')

        this.$set(this.logs[index], 'message', scrambled)

        if (iterations >= maxIterations) {
          clearInterval(interval)
        }
        iterations++
      }, 60)
    }
  },
  watch: {
    'logs': {
      handler() {
        this.$nextTick(() => {
          if (this.$refs.terminalLogs) {
            this.$refs.terminalLogs.scrollTop = this.$refs.terminalLogs.scrollHeight
          }
        })
      },
      deep: true
    },
    '$route'(to) {
      this.$Loading.start()
      this.problemID = to.params.problemID
      this.contestID = to.params.contestID
      const problemCode = storage.get(buildProblemCodeKey(this.problemID, this.contestID))
      if (problemCode) {
        this.language = problemCode.language
        this.code = problemCode.code
        this.theme = problemCode.theme
      } else {
        this.code = '' // Reset to force fresh template load in init()
      }
      this.init()
    },
    activePanel(newVal) {
      this.handleTabClick(newVal)
    },
    runTrigger() {
      this.runCode()
    },
    submitTrigger() {
      this.submitCode()
    },
    runningCode(newVal) {
      this.updateProblemRunning(newVal)
    },
    submitting(newVal) {
      this.updateProblemSubmitting(newVal)
    },
    leftPanelWidth() {
      // Force Monaco to layout when width changes
      this.$nextTick(() => {
        if (this.$refs.monacoEditor && this.$refs.monacoEditor.editor) {
          this.$refs.monacoEditor.editor.layout()
        }
      })
    }
  },
  computed: {
    actualInitialFiles() {
      if (this.problem.problem_type === 'Project') {
        const storageKey = `vfs_snapshot_${this.problem.id}_${this.contestID || 'practice'}`
        const cached = storage.get(storageKey)
        if (cached) return cached
        return this.problem.template_files || {}
      }
      return null
    },
    ...mapState({
      now: state => state.contest.now,
      contest: state => state.contest.contest,
      runTrigger: state => state.problem.runTrigger,
      submitTrigger: state => state.problem.submitTrigger
    }),
    ...mapGetters(['problemSettings', 'workspaceSettingsVisible', 'website', 'modalStatus', 'user', 'isAuthenticated', 'isAdminRole', 'isSuperAdmin', 'profile', 'contestStatus', 'problemSubmitDisabled', 'contestRuleType', 'OIContestRealTimePermission']),
    leftPanelWidth: {
      get() {
        return this.problemSettings.panePercent
      },
      set(val) {
        this.updateProblemSettings({ panePercent: val })
      }
    },
    settingsModalVisible: {
      get() {
        return this.workspaceSettingsVisible
      },
      set(val) {
        this.toggleWorkspaceSettings(val)
      }
    },
    activeMenu() {
      return this.$route.name
    },
    isFinished() {
      return !!(this.userOverview && this.userOverview.finished_at);
    },
    isContestMode() {
      return !!this.contestID;
    },
    contestStarted() { return this.$store.state.contest.started },
    contestEnded() {
      return this.contestStatus === CONTEST_STATUS.ENDED
    },
    isContestUnderway() {
      return this.contestStatus === CONTEST_STATUS.UNDERWAY
    },
    submissionStatus() {
      return {
        text: JUDGE_STATUS[this.result.result] ? JUDGE_STATUS[this.result.result]['name'] : 'Pending',
        color: JUDGE_STATUS[this.result.result] ? JUDGE_STATUS[this.result.result]['color'] : 'info'
      }
    },
    statusText() {
      return this.submissionStatus.text
    },
    statusClass() {
      return this.submissionStatus.color
    },
    submissionRoute() {
      if (this.contestID) {
        return { name: 'contest-submission-list', query: { problemID: this.problemID } }
      } else {
        return { name: 'submission-list', query: { problemID: this.problemID } }
      }
    },
    isPracticeMode() {
      return this.contestID && localStorage.getItem(`practice_mode_${this.contestID}`) === 'true'
    },
    showEditorial() {
      return true
    },
    showDiscussion() {
      return true
    },
    activeTabTitle() {
      const titles = {
        description: 'Description',
        info: 'Information',
        editorial: 'Editorial',
        discussion: 'Discussion',
        submissions: 'Submissions',
        'my-submissions': 'Submissions'
      }
      return titles[this.activePanel] || 'Description'
    },
    hasNextProblem() {
      return !!this.problem.next_id
    },
    hasPreviousProblem() {
      return !!this.problem.prev_id
    },
    countdown() {
      if (!this.contest || !this.now) return '00:00:00'

      let targetTime = moment(this.contest.end_time)
      if (this.contestStatus === CONTEST_STATUS.NOT_START) {
        targetTime = moment(this.contest.start_time)
      }

      const duration = moment.duration(targetTime.diff(this.now))
      if (duration.asSeconds() <= 0) {
        return 'Ended'
      }

      const hours = Math.floor(duration.asHours())
      const mins = duration.minutes()
      const secs = duration.seconds()
      return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
  },
  beforeRouteLeave(to, from, next) {
    // Check if in active contest
    const contestID = from.params.contestID;
    if (contestID && this.contestStatus === CONTEST_STATUS.UNDERWAY && !this.isFinished) {
      const internalRoutes = ['contest-problem-details', 'contest-lobby', 'contest-rank'];
      if (!internalRoutes.includes(to.name)) {
        this.$Modal.confirm({
          title: 'Exit Contest Problem?',
          content: '<p><strong>Warning:</strong> Leaving now will <strong>auto-submit your contest and flag your attempt</strong> for admin review. You will not be able to re-enter.</p>',
          okText: 'Stay',
          cancelText: 'Leave Anyway',
          onOk: () => {
            // User clicked Stay - cancel navigation
            next(false);
          },
          onCancel: () => {
            // User clicked Leave Anyway - flag and submit
            if (this.userOverview && this.userOverview.id) {
              api.contestStop(this.userOverview.id, { flagged: true, flagged_reason: 'User left problem page during contest' }).then(res => {
                this.$warning('Contest submitted and flagged for review.');
              }).catch(err => {
                console.error('Flag and submit error:', err);
              });
            }
            next();
          }
        });
        return; // Important: prevent default navigation until modal is handled
      }
    }
    // Normal cleanup for non-contest navigation or when staying within contest pages
    clearInterval(this.refreshStatus);
    this.$store.commit(types.CHANGE_CONTEST_ITEM_VISIBLE, { menu: true });
    let saved = storage.get(buildProblemCodeKey(this.problem._id, from.params.contestID)) || {}
    if (!saved.languages) saved.languages = {}
    saved.languages[this.language] = this.code
    saved.code = this.code
    saved.language = this.language
    saved.theme = this.theme
    storage.set(buildProblemCodeKey(this.problem._id, from.params.contestID), saved);
    next();
  }
}
</script>


<style lang="less" scoped>
@import "~@/styles/theme.less";

.nexus-problem-container {
  position: relative;
  width: 100%;
  height: calc(100vh - 50px);
  margin-top: 50px;
  padding: 8px;
  gap: 8px;
  background: #09090b;
  display: flex;
  overflow: hidden;
  color: #e4e4e7;
  box-sizing: border-box;
}

/* Nexus Dock */
.nexus-dock {
  width: 52px;
  background: rgba(9, 9, 11, 0.8);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.06);
  border-radius: 18px;
  padding: 12px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;

  .dock-item {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
    color: rgba(255, 255, 255, 0.4);

    &:hover {
      background: rgba(255, 255, 255, 0.05);
      color: #fff;
    }

    &.active {
      background: rgba(99, 102, 241, 0.15);
      color: #818cf8;
      border: var(--nexus-border-width) solid rgba(99, 102, 241, 0.3);
    }
  }
}

.problem-title {
  font-size: 22px;
  font-weight: 700;
  color: #fafafa;
  margin: 0 0 20px 0;
}

.nexus-panel {
  // background: rgba(15, 23, 42, 0.4);
  background: transparent;
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
  transition: box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.nexus-resizer {
  width: 10px;
  margin: 0 -3px;
  /* Allow overlap for better hit area */
  height: 100%;
  cursor: col-resize;
  position: relative;
  transition: background 0.2s, width 0.2s;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  flex-shrink: 0;

  &::before {
    content: '';
    position: absolute;
    width: 2px;
    height: 100%;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(255, 255, 255, 0.05);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(to right, transparent, rgba(59, 130, 246, 0.1), transparent);
    opacity: 0;
    transition: opacity 0.3s;
    pointer-events: none;
  }

  &:hover,
  &.dragging {
    background: rgba(59, 130, 246, 0.03);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);

    &::before {
      width: 3px;
      background: #3b82f6;
      box-shadow: 0 0 15px #3b82f6, 0 0 30px rgba(59, 130, 246, 0.3);
    }

    &::after {
      opacity: 1;
    }

    .resizer-nub {
      height: 60px;
      background: white;
      box-shadow: 0 0 10px white;
      opacity: 1;
    }
  }

  .resizer-nub {
    width: 3px;
    height: 32px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 4px;
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    z-index: 2;
    opacity: 0.6;
  }
}

/* Left Panel: Discovery (50%) */
.problem-intel {
  flex: 0 0 auto;
  flex-shrink: 0;
  height: 100%;
  padding-right: 0px;

  .panel-header {
    height: 48px;
    padding: 0 20px;
    border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.06);
    display: flex;
    justify-content: space-between;
    align-items: center;

    .panel-title {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #71717a;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .difficulty-badge {
      font-size: 10px;
      padding: 2px 8px;
      border-radius: 6px;
      font-weight: 700;
      &.low { background: rgba(16, 185, 129, 0.1); color: #10b981; }
      &.mid { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }
      &.high { background: rgba(239, 68, 68, 0.1); color: #ef4444; }
    }

    .contest-mini-controls {
      display: flex;
      align-items: center;
      gap: 12px;
      padding-left: 12px;
      border-left: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);

      .icon-nav-btn {
        background: rgba(255, 255, 255, 0.05);
        border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
        color: #94a3b8;
        width: 32px;
        height: 32px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #fff;
          transform: translateX(-2px);
        }

        i {
          font-size: 16px;
        }
      }

      .contest-mini-timer {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        background: rgba(99, 102, 241, 0.1);
        border: var(--nexus-border-width) solid rgba(99, 102, 241, 0.2);
        border-radius: 8px;
        color: #818cf8;
        font-family: 'JetBrains Mono', monospace;
        font-weight: 700;
        font-size: 12px;

        &.warning {
          background: rgba(244, 63, 94, 0.1);
          border-color: rgba(244, 63, 94, 0.2);
          color: #f43f5e;
          animation: timer-pulse 2s infinite;
        }

        i {
          font-size: 14px;
        }
      }
    }
  }

  @keyframes timer-pulse {
    0% {
      opacity: 1;
    }

    50% {
      opacity: 0.7;
    }

    100% {
      opacity: 1;
    }
  }

  // Contest Mode Header
  .contest-mode-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 24px;
    background: linear-gradient(135deg, rgba(255, 107, 53, 0.1) 0%, rgba(247, 147, 30, 0.05) 100%);
    border-bottom: var(--nexus-border-width) solid rgba(255, 107, 53, 0.2);
    gap: 16px;
  }

  .contest-breadcrumb {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    flex: 1;
  }

  .back-to-contest-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    background: rgba(59, 130, 246, 0.1);
    border: var(--nexus-border-width) solid rgba(59, 130, 246, 0.3);
    border-radius: 8px;
    color: #3b82f6;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;

    &:hover {
      background: rgba(59, 130, 246, 0.2);
      border-color: rgba(59, 130, 246, 0.5);
      transform: translateX(-2px);
    }

    i {
      font-size: 16px;
    }
  }

  .breadcrumb-separator {
    color: rgba(255, 255, 255, 0.3);
    margin: 0 4px;
  }

  .breadcrumb-item {
    color: rgba(255, 255, 255, 0.6);
  }

  .breadcrumb-current {
    color: #6366f1;
    font-weight: 600;
  }

  .problem-timer {
    flex-shrink: 0;
  }

  .panel-content {
    flex: 1;
    overflow-y: auto;
    padding: 24px;

    .markdown-body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      font-size: 15px;
      line-height: 1.7;
      color: #cbd5e1;

      h1,
      h2,
      h3,
      h4,
      h5,
      h6 {
        font-family: 'Playfair Display', serif;
        color: #fff;
        margin-bottom: 0.5em;
      }
    }

    .content-section {
      margin-bottom: 32px;

      .section-heading {
        font-family: 'Playfair Display', serif;
        font-size: 18px;
        font-weight: 800;
        text-transform: capitalize;
        letter-spacing: -0.01em;
        color: #f8fafc;
        margin-bottom: 16px;
        display: flex;
        align-items: center;

        &::before {
          content: "";
          display: inline-block;
          width: 4px;
          height: 16px;
          background: linear-gradient(180deg, #3b82f6 0%, #2563eb 100%);
          border-radius: 2px;
          margin-right: 12px;
        }
      }
    }
  }
}

/* Right Panel: Hub (50%) */
.workspace-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  height: 100%;
}

.stage-header {
  height: 48px;
  padding: 0 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(255, 255, 255, 0.02);
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.06);

  .language-label, .stage-title {
    font-size: 11px;
    font-weight: 600;
    color: #a1a1aa;
    display: flex;
    align-items: center;
    gap: 8px;
  }
}

.editor-stage {
  flex: 7 1 0%;
  background: #0c0c0e;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .editor-wrapper {
    flex: 1;
    overflow: hidden;
  }

  .stage-actions {
    display: flex;
    align-items: center;
    gap: 8px;

    .action-btn {
      height: 28px;
      padding: 0 12px;
      border-radius: 8px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      border: none;
      transition: all 0.2s;

      &.run {
        background: rgba(255, 255, 255, 0.05);
        color: #e4e4e7;
        &:hover { background: rgba(255, 255, 255, 0.1); }
        &:disabled { opacity: 0.5; cursor: not-allowed; }
      }

      &.submit {
        background: #6366f1;
        color: #fff;
        &:hover { background: #4f46e5; box-shadow: 0 0 15px rgba(99, 102, 241, 0.4); }
        &:disabled { opacity: 0.5; cursor: not-allowed; box-shadow: none; }
      }
    }
  }
}

.result-stage {
  flex: 3 1 0%;
  min-height: 280px;
  background: #0c0c0e;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.terminal-tabs {
  display: flex;
  align-items: center;
  gap: 16px;

  .term-tab {
    background: transparent;
    border: none;
    color: #fff;
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    font-size: 14px;
    opacity: 0.6;
    transition: opacity 0.2s;
    cursor: pointer;
    
    &.active {
      opacity: 1;
      color: #818cf8;
    }
  }
}

.nexus-submissions-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  color: #94a3b8;

  p {
    margin-top: 16px;
    font-size: 14px;
  }
}

.terminal-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;

  .terminal-placeholder {
    color: #475569;
    text-align: center;
    margin-top: 20px;
  }

  .log-entry {
    margin-bottom: 8px;
    line-height: 1.6;

    &.output {
      color: #cbd5e1;
    }

    &.error {
      color: #ef4444;
    }

    &.sys-log {
      color: #3b82f6;
      opacity: 0.8;
    }

    .prompt {
      color: #3b82f6;
      margin-right: 10px;
      font-weight: bold;
    }
  }

  /* Performance Analytics Charts Layer (Moved to Left Panel) */
  .performance-analysis-section {
    display: none;
  }
}

@keyframes nexusSlideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.custom-input-section {
  margin-top: 8px;
  padding: 0 12px;

  label {
    font-size: 11px;
    font-weight: 800;
    text-transform: uppercase;
    color: #475569;
    margin-bottom: 8px;
    display: block;
  }

  textarea {
    width: 100%;
    height: 80px;
    background: rgba(0, 0, 0, 0.2);
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
    border-radius: 12px;
    color: #94a3b8;
    padding: 12px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    resize: none;
    transition: all 0.2s;

    &:focus {
      outline: none;
      border-color: rgba(59, 130, 246, 0.5);
      background: rgba(0, 0, 0, 0.3);
    }
  }
}

/* Global Buttons & UI Components */
.nexus-btn {
  border: none;
  font-weight: 700;
  padding: 10px 20px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;

  &.primary {
    background: var(--nexus-gradient);
    color: #fff;
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);

    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(59, 130, 246, 0.5);
    }

    &:active {
      transform: translateY(1px);
    }
  }

  &.secondary {
    background: rgba(59, 130, 246, 0.1);
    color: #3b82f6;
    border: var(--nexus-border-width) solid rgba(59, 130, 246, 0.2);

    &:hover {
      background: rgba(59, 130, 246, 0.2);
      border-color: rgba(59, 130, 246, 0.4);
    }
  }

  &.tertiary {
    background: rgba(255, 255, 255, 0.05);
    color: #94a3b8;

    &:hover {
      color: white;
      background: rgba(255, 255, 255, 0.08);
    }
  }
}

.icon-btn {
  background: transparent;
  border: none;
  color: #64748b;
  font-size: 18px;
  cursor: pointer;
  padding: 8px;
  border-radius: 10px;
  transition: all 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.05);
    color: #fff;
  }

  &.nexus-reset-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    color: #64748b;
    border: var(--nexus-border-width) solid transparent;

    &:hover {
      background: rgba(248, 113, 113, 0.1); // Light Flamish Red bg
      color: #f87171; // Flamish Red
      border-color: rgba(248, 113, 113, 0.2);
      filter: drop-shadow(0 0 8px rgba(248, 113, 113, 0.4));
      transform: rotate(-15deg) scale(1.1);
    }

    &:active {
      transform: rotate(-180deg) scale(0.9);
      transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    }
  }
}

.nexus-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 32px;
}

.info-card {
  background: rgba(255, 255, 255, 0.02);
  padding: 12px 16px;
  border-radius: 12px;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;

  &:hover {
    background: rgba(255, 255, 255, 0.05);
    border-color: rgba(255, 255, 255, 0.1);
    transform: translateY(-2px);
  }

  label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: #71717a;
    font-weight: 600;
    margin: 0;
  }

  .value {
    font-size: 14px;
    font-weight: 700;
    color: #fafafa;
  }
}

.diff-low { color: #10b981; }
.diff-mid { color: #f59e0b; }
.diff-high { color: #ef4444; }



.nexus-chip {
  padding: 6px 16px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 700;
  margin: 0 10px 10px 0;
  display: inline-block;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
  cursor: default;

  &:hover {
    transform: translateY(-2px);
    border-color: rgba(255, 255, 255, 0.3);
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  }

  &.nexus-tag-1 {
    background: rgba(59, 130, 246, 0.15);
    color: #60a5fa;
    border-color: rgba(59, 130, 246, 0.3);
  }

  &.nexus-tag-2 {
    background: rgba(248, 113, 113, 0.15);
    color: #fca5a5;
    border-color: rgba(248, 113, 113, 0.3);
  }

  &.nexus-tag-3 {
    background: rgba(251, 146, 60, 0.15);
    color: #fdba74;
    border-color: rgba(251, 146, 60, 0.3);
  }

  &.nexus-tag-4 {
    background: rgba(244, 114, 182, 0.15);
    color: #f9a8d4;
    border-color: rgba(244, 114, 182, 0.3);
  }

  &.nexus-tag-5 {
    background: rgba(167, 139, 250, 0.15);
    color: #c4b5fd;
    border-color: rgba(167, 139, 250, 0.3);
  }

  &.nexus-tag-6 {
    background: rgba(45, 212, 191, 0.15);
    color: #99f6e4;
    border-color: rgba(45, 212, 191, 0.3);
  }
}

.sample-pair {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;

  .sample-box {
    flex: 1;
    background: rgba(0, 0, 0, 0.2);
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
    border-radius: 16px;
    overflow: hidden;

    header {
      padding: 10px 16px;
      background: rgba(255, 255, 255, 0.02);
      border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.03);
      display: flex;
      justify-content: space-between;
      align-items: center;

      .box-label {
        font-size: 11px;
        font-weight: 800;
        color: #64748b;
        text-transform: uppercase;
      }

      .copy-btn {
        background: transparent;
        border: none;
        color: #475569;
        cursor: pointer;
        transition: color 0.2s;

        &:hover {
          color: #fff;
        }
      }
    }

    .code-block {
      padding: 16px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 13px;
      color: #cbd5e1;
      margin: 0;
      line-height: 1.5;
    }
  }
}

.diff-easy {
  color: #10b981;
}

.diff-medium {
  color: #f59e0b;
}

.diff-hard {
  color: #ef4444;
}

.nexus-scrollbar::-webkit-scrollbar {
  width: 5px;
}

.nexus-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
}

.fade-fast-enter-active,
.fade-fast-leave-active {
  transition: all 0.2s;
}

.fade-fast-enter,
.fade-fast-leave-to {
  opacity: 0;
  transform: translateY(4px);
}

.nexus-table {
  background: transparent !important;

  /deep/ .ivu-table {
    background: transparent !important;
    color: #cbd5e1;
  }

  /deep/ .ivu-table-header th {
    background: rgba(0, 0, 0, 0.2) !important;
    color: #64748b;
    border: none;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  /deep/ .ivu-table-row td {
    background: transparent !important;
    border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.03);
    padding: 12px 0;
  }

  /deep/ .ivu-table-row:hover td {
    background: rgba(255, 255, 255, 0.02) !important;
    cursor: pointer;
  }
}

.modal-editor-container {
  height: 500px;
  border-radius: 16px;
  overflow: hidden;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
}

.inner-tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;

  .inner-tab {
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
    background: transparent;
    padding: 8px 16px;
    border-radius: 10px;
    color: #94a3b8;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      background: rgba(255, 255, 255, 0.06);
      color: #fff;
    }

    &.active {
      background: #3b82f6;
      color: #fff;
      border-color: #3b82f6;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }
  }
}

/* Latest Submission Card - Nexus Theme */
.latest-submission-card {
  background: linear-gradient(135deg, rgba(74, 222, 128, 0.08) 0%, rgba(34, 197, 94, 0.04) 100%);
  backdrop-filter: blur(20px);
  border: var(--nexus-border-width) solid rgba(74, 222, 128, 0.2);
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(74, 222, 128, 0.1) inset;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  animation: cardSlideIn 0.5s ease-out;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 48px rgba(74, 222, 128, 0.2), 0 0 0 1px rgba(74, 222, 128, 0.2) inset;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .verdict-badge {
    padding: 8px 20px;
    border-radius: 12px;
    font-weight: 700;
    font-size: 16px;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
    animation: badgePulse 0.6s ease-out;

    &.verdict-accepted {
      background: linear-gradient(135deg, #f97316, #ea580c);
      color: #fff;
      box-shadow: 0 4px 20px rgba(249, 115, 22, 0.4);
    }

    &.verdict-wa {
      background: linear-gradient(135deg, #ef4444, #b91c1c);
      color: #fff;
      box-shadow: 0 4px 20px rgba(239, 68, 68, 0.4);
    }

    &.verdict-tle {
      background: linear-gradient(135deg, #fbbf24, #f59e0b);
      color: #fff;
      box-shadow: 0 4px 20px rgba(251, 191, 36, 0.4);
    }

    &.verdict-mle {
      background: linear-gradient(135deg, #fb923c, #ea580c);
      color: #fff;
      box-shadow: 0 4px 20px rgba(251, 146, 60, 0.4);
    }

    &.verdict-re,
    &.verdict-runtime {
      background: linear-gradient(135deg, #f97316, #d9480f);
      color: #fff;
      box-shadow: 0 4px 20px rgba(249, 115, 22, 0.4);
    }

    &.verdict-ce {
      background: linear-gradient(135deg, #78716c, #57534e);
      color: #fff;
      box-shadow: 0 4px 20px rgba(120, 113, 108, 0.4);
    }

    &.verdict-default {
      background: linear-gradient(135deg, #44403c, #292524);
      color: #fff;
      box-shadow: 0 4px 20px rgba(68, 64, 60, 0.4);
    }
  }

  .submission-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
  }

  .submission-time {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
    font-weight: 500;
  }

  .card-metrics {
    display: flex;
    gap: 24px;
    align-items: center;
  }

  .metric-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    background: rgba(0, 0, 0, 0.2);
    border-radius: 10px;
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
    font-size: 14px;
    color: rgba(255, 255, 255, 0.85);
    font-weight: 500;

    .metric-icon {
      color: #4ade80;
    }
  }

  .language-badge {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px;
    background: rgba(74, 222, 128, 0.1);
    border: var(--nexus-border-width) solid rgba(74, 222, 128, 0.3);
    border-radius: 10px;
    color: #4ade80;
    font-weight: 600;
    font-size: 13px;
  }
}

@keyframes cardSlideIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes badgePulse {

  0%,
  100% {
    transform: scale(1);
  }

  50% {
    transform: scale(1.05);
  }
}

/* Submissions Separator */
.submissions-separator {
  position: relative;
  text-align: center;
  margin: 32px 0 24px;

  span {
    display: inline-block;
    padding: 0 16px;
    background: #0a0a0a;
    color: rgba(255, 255, 255, 0.4);
    font-size: 12px;
    font-weight: 600;
    text-transform: lowercase;
    letter-spacing: 1px;
    position: relative;
    z-index: 1;
  }

  &::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    top: 50%;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
  }
}

/* Older Submissions List */
.older-submissions {
  display: flex;
  flex-direction: column;
  gap: 12px;

  .submission-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 18px;
    background: rgba(255, 255, 255, 0.02);
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    animation: rowFadeIn 0.4s ease-out forwards;

    &:hover {
      background: rgba(255, 255, 255, 0.05);
      border-color: rgba(74, 222, 128, 0.3);
      transform: translateX(4px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    }

    .row-verdict {
      flex-shrink: 0;
    }

    .row-details {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 16px;
      margin-left: 16px;
      font-size: 13px;
      color: rgba(255, 255, 255, 0.6);

      .row-time {
        font-weight: 500;
        color: rgba(255, 255, 255, 0.5);
        font-size: 12px;
      }

      .row-metrics {
        color: rgba(255, 255, 255, 0.7);
        font-weight: 500;
      }

      .row-language {
        margin-left: auto;
        padding: 4px 10px;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 6px;
        color: rgba(255, 255, 255, 0.6);
        font-size: 11px;
        font-weight: 600;
      }
    }
  }
}

/* LeetCode Style Submission Detail */
.submission-detail-view {
  height: 100%;
  display: flex;
  flex-direction: column;
  margin: -24px -24px 0 -24px;
  padding: 24px 24px 48px 24px;
  gap: 32px;
  overflow-y: auto;

  .verdict-banner {
    display: flex;
    align-items: center;
    gap: 20px;
    padding: 24px 24px 24px 16px;
    border-radius: 16px;
    margin-bottom: 20px;
    background: rgba(255, 255, 255, 0.03);
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
    position: relative;

    .back-btn-banner {
      background: transparent;
      border: none;
      color: var(--nexus-text-secondary);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      transition: all 0.2s;
      margin-right: -4px;
      margin-left: 4px;

      i {
        font-size: 24px;
      }

      &:hover {
        background: rgba(255, 255, 255, 0.05);
        color: var(--nexus-primary);
      }
    }

    &.verdict-ac {
      border-left: var(--nexus-border-width) solid #10b981;

      .verdict-icon {
        color: #10b981;
      }

      .verdict-title {
        color: #10b981;
      }
    }

    &.verdict-wa,
    &.verdict-re,
    &.verdict-tle,
    &.verdict-mle {
      border-left: var(--nexus-border-width) solid #ef4444;

      .verdict-icon {
        color: #ef4444;
      }

      .verdict-title {
        color: #ef4444;
      }
    }

    .verdict-icon {
      font-size: 48px;
      display: flex;
      align-items: center;
    }

    .verdict-title {
      font-size: 28px;
      font-weight: 700;
      margin: 0;
      letter-spacing: -0.5px;
    }

    .submission-timestamp {
      color: var(--nexus-text-secondary);
      font-size: 13px;
      margin-top: 4px;
    }
  }

  .metrics-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3px;
    margin-top: 10px;
    margin-bottom: 10px;
    // margin: 1px;
    // padding: 16px;
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    // background: rgba(255, 255, 255, 0.03);
    overflow: hidden;

    .metric-card {
      padding: 24px;
      // background: rgba(255, 255, 255, 0.03);
      border-radius: 12px;
      border: none;
      display: flex;
      flex-direction: column;
      gap: 16px;
      transition: all 0.3s;
      min-height: 240px;

      &:hover {
        background: rgba(255, 255, 255, 0.03);
        transform: translateY(-5px);
      }

      label {
        color: var(--nexus-text-secondary);
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 1.5px;
        font-weight: 600;
      }

      .metric-value {
        font-size: 32px;
        font-weight: 700;
        color: #fff;
        font-family: 'JetBrains Mono', monospace;
      }

      .metric-beats {
        font-size: 13px;
        color: var(--nexus-text-secondary);
        display: flex;
        align-items: center;
        gap: 6px;
        margin-top: auto;
        padding-top: 12px;
        border-top: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);

        span {
          color: var(--nexus-primary);
          font-weight: 700;
          font-size: 15px;
        }
      }

      .performance-chart-mini {
        width: 100%;
        height: 100px;
        margin: 8px 0;
        opacity: 0.9;
        transition: opacity 0.3s;

        /deep/ .performance-chart-container {
          background: transparent !important;
          border: none !important;
          padding: 0 !important;
          margin: 0 !important;
        }

        &:hover {
          opacity: 1;
        }
      }
    }
  }

  .code-preview-section {
    // background: #050505;
    border-radius: 16px;
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
    overflow: hidden;
    display: flex;
    flex-direction: column;

    .preview-header {
      padding: 14px 20px;
      // background: rgba(255, 255, 255, 0.03);
      // border-bottom: 1px;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .lang-tag {
        font-family: 'JetBrains Mono', monospace;
        background: rgba(16, 185, 129, 0.1);
        padding: 4px 12px;
        border-radius: 6px;
        font-size: 12px;
        color: #10b981;
        font-weight: 800;
      }

      .copy-tiny-btn {
        background: transparent;
        border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
        border-radius: 6px;
        padding: 4px 12px;
        color: var(--nexus-text-secondary);
        cursor: pointer;
        font-size: 12px;
        display: flex;
        align-items: center;
        gap: 6px;
        transition: color 0.2s;

        &:hover {
          color: #fff;
        }
      }
    }

    .code-wrapper {
      padding: 24px;
      max-height: 500px;
      overflow-y: auto;

      .nexus-code-block {
        margin: 0;
        font-family: 'JetBrains Mono', monospace;
        font-size: 13px;
        line-height: 1.7;
        color: #d1d5db;
        white-space: pre;
      }
    }
  }

  .submission-actions {
    display: flex;
    gap: 16px;
    margin-top: 12px;
    padding-bottom: 24px;

    .nexus-btn {
      flex: 1;
      height: 48px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      font-weight: 600;
      font-size: 15px;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

      &.primary {
        background: var(--nexus-primary);
        color: #000;
        border: none;
        box-shadow: 0 4px 15px rgba(34, 211, 238, 0.2);

        &:hover {
          transform: translateY(-2px);
          filter: brightness(1.1);
          box-shadow: 0 6px 20px rgba(34, 211, 238, 0.3);
        }
      }

      &.secondary {
        background: rgba(255, 255, 255, 0.03);
        color: #fff;
        border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);

        &:hover {
          background: rgba(255, 255, 255, 0.07);
          border-color: rgba(255, 255, 255, 0.2);
          transform: translateY(-2px);
        }
      }
    }
  }
}

@keyframes rowFadeIn {
  from {
    opacity: 0;
    transform: translateX(-10px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* Status Indicator Bar Styling */
.status-indicator-bar {
  padding: 12px 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  font-size: 14px;
  background: rgba(10, 10, 10, 0.8) !important;
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(12px);
  animation: slideDown 0.3s ease-out;
  z-index: 10;

  &.submitting,
  &.running {
    color: #fbbf24;
    border-bottom-color: rgba(251, 191, 36, 0.5);
    text-shadow: 0 0 10px rgba(251, 191, 36, 0.3);
  }

  &.accepted {
    color: #10b981;
    border-bottom-color: rgba(16, 185, 129, 0.5);
    text-shadow: 0 0 10px rgba(16, 185, 129, 0.3);
  }

  &.error {
    color: #ef4444;
    border-bottom-color: rgba(239, 68, 68, 0.5);
    text-shadow: 0 0 10px rgba(239, 68, 68, 0.3);
  }

  i {
    font-size: 18px;
  }
}

@keyframes slideDown {
  from {
    transform: translateY(-10px);
    opacity: 0;
  }

  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Restored Metrics Styling */
.nexus-metrics-section {
  margin-top: 32px;

  .chart-container {
    height: 300px;
    background: rgba(0, 0, 0, 0.2);
    border-radius: 20px;
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
    padding: 20px;
    display: flex;
    justify-content: center;
    align-items: center;
  }
}

/* USER REQUESTED: Flamish Styling for Description */
.markdown-body {
  ul {
    list-style-type: none;
    padding-left: 0;

    li {
      position: relative;
      padding-left: 28px;
      margin-bottom: 12px;
      color: #fca5a5;
      /* "Flamish" Red/Pinkish tint */
      font-size: 15px;
      font-family: 'Inter', sans-serif;
      /* Explicitly use Inter */

      &::before {
        content: '✦';
        position: absolute;
        left: 0;
        color: #f87171;
        /* Brighter Flamish */
        font-size: 18px;
      }

      strong,
      b {
        font-weight: 700;
        color: #fff;
        /* Removed Playfair from nested strong/b in lists to keep it for actual headers only */
      }
    }
  }

  p {
    font-family: 'Inter', sans-serif;
    color: #cbd5e1;
    line-height: 1.7;
    margin-bottom: 16px;
  }
}

/* Console & Terminal Expansion (v2.7) */
.terminal-sub-panel {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.terminal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  background: rgba(10, 10, 10, 0.4);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);

  .terminal-tabs {
    display: flex;
    gap: 12px;

    .term-tab {
      background: transparent;
      border: var(--nexus-border-width) solid transparent;
      color: #94a3b8;
      padding: 6px 14px;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.3px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      border-radius: 10px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;

      i {
        font-size: 16px;
        opacity: 0.7;
      }

      &:hover {
        color: #fff;
        background: rgba(255, 255, 255, 0.05);
        border-color: rgba(255, 255, 255, 0.08);
      }

      &.active {
        color: #fff;
        background: rgba(59, 130, 246, 0.12);
        border-color: rgba(59, 130, 246, 0.2);
        box-shadow: 0 0 20px rgba(59, 130, 246, 0.1);

        i {
          color: #60a5fa;
          opacity: 1;
        }

        &::after {
          content: '';
          position: absolute;
          bottom: -11px;
          left: 50%;
          transform: translateX(-50%);
          width: 40px;
          height: 2px;
          background: #3b82f6;
          box-shadow: 0 0 12px #3b82f6;
          border-radius: 2px;
        }
      }
    }
  }

  .terminal-actions {
    display: flex;
    gap: 10px;
  }
}

.terminal-content {
  flex: 1;
  position: relative;
  background: #0a0a0a;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.terminal-body {
  flex: 1;
  padding: 16px;
  overflow-y: auto !important;
  min-height: 0;
  font-family: 'JetBrains Mono', 'Consolas', monospace;
  font-size: 13px;
  line-height: 1.6;

  .terminal-placeholder {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #475569;
    text-align: center;
    gap: 16px;

    .placeholder-icon {
      font-size: 40px;
      opacity: 0.2;
    }

    p {
      // max-width: 250px;
      font-size: 14px;
      font-weight: 500;
    }
  }
}

.logs-container {
  padding-bottom: 40px;
}

.log-entry {
  margin-bottom: 4px;
  display: flex;

  .log-content {
    word-break: break-all;
    white-space: pre-wrap;
  }

  &.info {
    color: #94a3b8;
  }

  &.success {
    color: #10b981;
    font-weight: 700;

    &::before {
      content: '✓ ';
    }
  }

  &.error {
    color: #ef4444;

    &::before {
      content: '✕ ';
    }
  }

  &.warning {
    color: #fbbf24;
  }

  &.timestamp {
    color: #475569;
    font-size: 11px;
    margin-top: 8px;
    opacity: 0.8;
  }

  .output-block-wrapper {
    position: relative;
    width: 100%;
    margin: 12px 0;

    .copy-output-btn {
      position: absolute;
      top: 10px;
      right: 10px;
      background: rgba(255, 255, 255, 0.05);
      border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
      color: #94a3b8;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      gap: 4px;

      &:hover {
        background: rgba(255, 255, 255, 0.1);
        color: #fff;
        border-color: rgba(59, 130, 246, 0.5);
      }
    }

    .output-block {
      margin: 0 !important;
      padding: 16px;
      border-radius: 12px;
      background: rgba(0, 0, 0, 0.4);
      border: var(--nexus-border-width) solid rgba(59, 130, 246, 0.1);
      border-left: var(--nexus-border-width) solid #3b82f6;
      color: #e2e8f0;
      font-size: 14px;
      box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.3);
    }
  }
}

/* Terminal Styles v2.9.0 - Xterm.js */
.terminal-status-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  border-radius: 8px;
  margin-bottom: 12px;
  font-family: 'Inter', sans-serif;
  font-weight: 500;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);

  i {
    font-size: 20px;
  }

  .status-title {
    font-size: 15px;
    font-weight: 700;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }

  .status-metrics {
    margin-left: auto;
    font-size: 12px;
    opacity: 0.8;
    font-family: 'JetBrains Mono', monospace;
  }

  &.success {
    background: rgba(34, 197, 94, 0.1);
    color: #22c55e;
    border-color: rgba(34, 197, 94, 0.2);
  }

  &.warning {
    background: rgba(245, 158, 11, 0.1);
    color: #f59e0b;
    border-color: rgba(245, 158, 11, 0.2);
  }

  &.error {
    background: rgba(239, 68, 68, 0.1);
    color: #ef4444;
    border-color: rgba(239, 68, 68, 0.2);
  }
}

.nexus-terminal-view {
  display: flex;
  flex-direction: column;
  position: relative;
  height: 100%;
  background: #0a0a0a;
  padding-bottom: 12px;
  overflow-y: auto;
  scroll-behavior: smooth;

  /* Custom scrollbar for terminal view */
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 10px;
  }
}

.clear-terminal-icon-btn {
  background: rgba(255, 255, 255, 0.05);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
  color: #64748b;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex !important;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 20px;

  &:hover {
    color: #ef4444;
    border-color: rgba(239, 68, 68, 0.3);
    background: rgba(239, 68, 68, 0.1);
    box-shadow: 0 0 10px rgba(239, 68, 68, 0.2);
  }
}

/* Hybrid Terminal v3.0 Styles */
.terminal-history-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 12px;
}

.history-item-pair {
  display: flex;
  flex-direction: column;
  gap: 8px;
  animation: slideInUp 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.history-line {
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  display: flex;
  gap: 12px;
  line-height: 1.6;

  .prompt {
    font-weight: 800;
    flex-shrink: 0;
    margin-top: 2px;
  }

  &.input,
  &.status,
  &.output {
    white-space: pre-wrap;
    word-break: break-all;
  }

  &.input,
  &.status {
    color: #3b82f6;
    opacity: 0.9;
    padding-left: 4px;
  }

  &.status {
    color: #64748b;
    font-style: italic;
  }

  &.output {
    background: rgba(10, 10, 10, 0.6);
    backdrop-filter: blur(8px);
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.03);
    border-left: var(--nexus-border-width) solid #10b981;
    padding: 12px 16px;
    border-radius: 8px;
    color: #4ade80;
    white-space: pre-wrap;
    word-break: break-all;

    &.error {
      border-left-color: #ef4444;
      color: #f87171;
      background: rgba(239, 68, 68, 0.05);
    }

    .content {
      width: 100%;
    }
  }
}

/* Animations */
@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.title-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.auto-save-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-muted, #8b949e);
  margin-right: 15px;
  transition: all 0.3s ease;
}

.auto-save-indicator i {
  font-size: 14px;
}

.auto-save-indicator.syncing {
  color: #10b981;
}

.terminal-slide-enter-active,
.terminal-slide-leave-active {
  transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.terminal-slide-enter {
  opacity: 0;
  transform: translateX(20px);
}

.terminal-slide-leave-to {
  opacity: 0;
  transform: translateX(-20px);
  position: absolute;
  width: 100%;
}

.terminal-slide-move {
  transition: transform 0.5s;
}

#xterm-container {
  flex-shrink: 0;
  min-height: 48px; // Minimal height for the single prompt line
  width: 100%;
  position: relative;
  padding: 4px 12px;
  background: transparent;
  margin-bottom: 8px;
}

/* Xterm scrollbar styling */
.xterm-viewport::-webkit-scrollbar {
  width: 6px;
}

.xterm-viewport::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
}

/* Strict Mode Lockout */
.finished-lockout-overlay {
  position: fixed;
  inset: 0;
  background: rgba(2, 4, 8, 0.98);
  backdrop-filter: blur(20px);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.finished-lockout-content {
  text-align: center;
  max-width: 600px;
  animation: floatIn 0.8s cubic-bezier(0.16, 1, 0.3, 1);

  .lock-icon {
    width: 100px;
    height: 100px;
    background: rgba(255, 59, 63, 0.1);
    color: @nexus-primary;
    border-radius: 50%;
    margin: 0 auto 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: var(--nexus-border-width) solid rgba(255, 59, 63, 0.2);
    box-shadow: 0 0 40px rgba(255, 59, 63, 0.2);
    animation: pulse 2s infinite;
  }

  h1 {
    font-size: 36px;
    font-weight: 800;
    color: white;
    margin-bottom: 20px;
    letter-spacing: -1px;
  }

  p {
    color: rgba(255, 255, 255, 0.6);
    font-size: 18px;
    line-height: 1.6;
    margin-bottom: 40px;
  }

  .lockout-actions {
    display: flex;
    justify-content: center;
    margin-bottom: 40px;

    .nexus-btn {
      height: 54px;
      padding: 0 32px;
      font-size: 16px;
      border-radius: 12px;
    }
  }

  .practice-note {
    font-size: 14px;
    font-style: italic;
    color: @nexus-primary;
    opacity: 0.8;
  }
}

.practice-mode-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
  padding: 4px 12px;
  border-radius: 12px;
  border: var(--nexus-border-width) solid rgba(16, 185, 129, 0.2);
  font-size: 12px;
  font-weight: 600;

  i {
    font-size: 14px;
  }
}

.practice-mode-recovery-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: rgba(251, 191, 36, 0.05);
  border-bottom: var(--nexus-border-width) solid rgba(251, 191, 36, 0.2);
  padding: 8px 16px;
  font-size: 13px;
  color: #fbbf24;

  i {
    font-size: 16px;
  }

  span {
    flex: 1;
    text-align: left;
  }
}

.pulse-tiny {
  animation: pulse-tiny 2s infinite;
}

@keyframes pulse-tiny {
  0% {
    transform: scale(1);
    opacity: 1;
  }

  50% {
    transform: scale(0.98);
    opacity: 0.8;
  }

  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.nexus-skeleton {
  animation: nexus-skeleton-loading 1.4s ease infinite;
  background-image: linear-gradient(90deg, var(--bg-surface-secondary, #1e293b) 25%, var(--bg-surface-elevated, #334155) 37%, var(--bg-surface-secondary, #1e293b) 63%);
  background-size: 400% 100%;
  border-radius: 4px;
}

@keyframes nexus-skeleton-loading {
  0% {
    background-position: 100% 50%;
  }

  100% {
    background-position: 0 50%;
  }
}

.skeleton-title {
  height: 32px;
  width: 60%;
  margin-bottom: 24px;
}

.skeleton-text {
  height: 16px;
  margin-bottom: 12px;
  border-radius: 4px;
}

.skeleton-text.w-100 {
  width: 100%;
}

.skeleton-text.w-95 {
  width: 95%;
}

.skeleton-text.w-90 {
  width: 90%;
}

.skeleton-text.w-80 {
  width: 80%;
}

.skeleton-text.w-75 {
  width: 75%;
}

.skeleton-text.w-60 {
  width: 60%;
}

.skeleton-text.w-40 {
  width: 40%;
}

/* Mobile Warning Overlay */
.mobile-warning-overlay {
  display: none;
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: #0a0a0f;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.mobile-warning-content {
  text-align: center;
  max-width: 360px;
}

.mobile-warning-icon {
  color: #f97316;
  margin-bottom: 1.5rem;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {

  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-8px);
  }
}

.mobile-warning-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 0.75rem;
}

.mobile-warning-text {
  font-size: 0.95rem;
  color: #9ca3af;
  line-height: 1.6;
  margin-bottom: 2rem;
}

.mobile-warning-text strong {
  color: #f97316;
}

.mobile-warning-btn {
  display: inline-block;
  padding: 0.75rem 2rem;
  background: linear-gradient(135deg, #f97316, #ef4444);
  color: #fff;
  font-weight: 600;
  border-radius: 12px;
  text-decoration: none;
  transition: transform 0.2s, box-shadow 0.2s;
}

.mobile-warning-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 0 20px rgba(249, 115, 22, 0.4);
}

@media (max-width: 768px) {
  .mobile-warning-overlay {
    display: flex;
  }

  .nexus-problem-container,
  .finished-lockout-overlay {
    display: none !important;
  }
}

.fade-fast-enter-active,
.fade-fast-leave-active {
  transition: opacity 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.fade-fast-enter,
.fade-fast-leave-to {
  opacity: 0;
}
/* Terracotta Forge Design System Overrides */
.nexus-forge-header {
  border-bottom: 3px solid #1a1a1a !important;
  background: #0a0a0a !important;
  display: flex;
  align-items: center;
}

.problem-intel .panel-header.nexus-forge-header {
  height: 56px !important;
  padding: 0 16px !important;
}

.editor-stage .stage-header.nexus-forge-header {
  height: 52px !important;
  padding: 0 16px !important;
}

.result-stage .stage-header.nexus-forge-header {
  height: 48px !important;
  padding: 0 16px !important;
}

.panel-content {
  padding: 16px !important;
}

.content-section {
  margin-bottom: 20px !important;
}

.action-btn {
  height: 36px !important;
  padding: 0 20px !important;
  border: 3px solid !important;
  border-radius: 0 !important;
  font-family: 'Space Grotesk', sans-serif !important;
  font-weight: 700 !important;
  font-size: 14px !important;
  text-transform: uppercase !important;
  letter-spacing: 0.5px !important;
  transition: all 0.2s !important;
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
}

.nexus-forge-btn-primary {
  background: #c96442 !important;
  border-color: #c96442 !important;
  color: #0a0a0a !important;
  box-shadow: 4px 4px 0 rgba(201, 100, 66, 0.3) !important;
  
  &:hover {
    transform: translate(-2px, -2px) !important;
    box-shadow: 6px 6px 0 rgba(201, 100, 66, 0.4) !important;
  }
  
  &:active {
    transform: translate(0, 0) !important;
    box-shadow: 2px 2px 0 rgba(201, 100, 66, 0.2) !important;
  }
}

.nexus-forge-btn-secondary {
  background: transparent !important;
  border-color: rgba(255, 255, 255, 0.2) !important;
  color: #e4e4e7 !important;
  
  &:hover {
    border-color: #c96442 !important;
    color: #c96442 !important;
  }
}

.nexus-forge-btn-icon {
  width: 36px !important;
  height: 36px !important;
  padding: 0 !important;
  border: 2px solid rgba(255, 255, 255, 0.15) !important;
  background: transparent !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  border-radius: 0 !important;
}

.nexus-forge-header {
  border-bottom: 3px solid #1a1a1a !important;
  background: #0a0a0a !important;
  display: flex;
  align-items: center;
  height: 48px !important;
  padding: 0 16px !important;

  .panel-title, .stage-title {
    font-size: 11px !important;
    font-weight: 700 !important;
    text-transform: uppercase !important;
    letter-spacing: 1px !important;
    color: #71717a !important;
  }
}

.action-btn {
  height: 36px !important;
  padding: 0 20px !important;
  border: 3px solid !important;
  border-radius: 0 !important;
  font-family: 'Space Grotesk', sans-serif !important;
  font-weight: 700 !important;
  font-size: 14px !important;
  text-transform: uppercase !important;
  letter-spacing: 0.5px !important;
  transition: all 0.2s !important;
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
}

.nexus-forge-btn-primary {
  background: #c96442 !important;
  border-color: #c96442 !important;
  color: #0a0a0a !important;
  box-shadow: 4px 4px 0 rgba(201, 100, 66, 0.3) !important;
  
  &:hover {
    transform: translate(-2px, -2px) !important;
    box-shadow: 6px 6px 0 rgba(201, 100, 66, 0.4) !important;
  }
  
  &:active {
    transform: translate(0, 0) !important;
    box-shadow: 2px 2px 0 rgba(201, 100, 66, 0.2) !important;
  }
}

.nexus-forge-btn-secondary {
  background: #1a1a1a !important;
  border-color: #333 !important;
  color: #8b949e !important;
  
  &:hover {
    border-color: #c96442 !important;
    color: #c96442 !important;
  }
}

.sample-box {
  padding: 12px !important;
  header {
    height: 36px !important;
  }
}

.nexus-info-grid {
  gap: 12px !important;
  .info-card {
    padding: 12px !important;
  }
}

.submission-row {
  height: 56px !important;
  padding: 8px 12px !important;
}

.inner-tabs .inner-tab {
  height: 40px !important;
  padding: 8px 16px !important;
}

.terminal-tabs .term-tab {
  height: 32px !important;
  padding: 0 16px !important;
  border-radius: 0 !important;
  
  &.active {
    border-bottom: 3px solid #c96442 !important;
  }
}

.problem-title {
  font-size: 28px !important;
  font-weight: 900 !important;
  font-family: 'Space Grotesk', sans-serif !important;
  margin-bottom: 16px !important;
}

.section-heading {
  font-size: 18px !important;
  font-weight: 700 !important;
  font-family: 'Space Grotesk', sans-serif !important;
  margin-bottom: 12px !important;
}

</style>
