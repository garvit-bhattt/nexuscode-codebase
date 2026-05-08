<template>
  <div class="home-wrapper">
    <!-- Hero Section -->
    <section class="hero-section">
      <!-- Aurora Background -->
      <div class="aurora-container">
        <div class="aurora-blob blob-1"></div>
        <div class="aurora-blob blob-2"></div>
        <div class="aurora-blob blob-3"></div>
      </div>

      <!-- Floating Syntax Particles (CSS) -->
      <div class="particles-container">
        <span v-for="(p, i) in particles" :key="i" class="syntax-particle" :style="p.style">{{ p.char }}</span>
      </div>

      <!-- Hero Background Geometric Shapes -->
      <div class="hero-shapes">
        <svg class="h-shape tri-1" viewBox="0 0 100 100" width="100" height="100">
          <polygon points="50,15 100,100 0,100" fill="none" stroke="rgba(59, 130, 246, 0.2)" stroke-width="2" />
        </svg>
        <svg class="h-shape rect-1" viewBox="0 0 100 100" width="80" height="80">
          <rect x="10" y="10" width="80" height="80" fill="none" stroke="rgba(168, 85, 247, 0.2)" stroke-width="2" />
        </svg>
        <svg class="h-shape circ-1" viewBox="0 0 100 100" width="120" height="120">
          <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(45, 212, 191, 0.2)" stroke-width="2"
            stroke-dasharray="10 5" />
        </svg>
      </div>

      <div class="hero-content" ref="heroContent">
        <!-- Scroll Hint -->
        <div class="hint-wrapper">
          <span class="handwritten-text">Start Here</span>
          <svg class="hand-arrow" viewBox="0 0 50 50">
            <path d="M10,10 C20,30 40,30 40,40" stroke="currentColor" fill="none" stroke-width="2"
              marker-end="url(#arrowhead)" />
            <defs>
              <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="currentColor" />
              </marker>
            </defs>
          </svg>
        </div>

        <h1 class="nexus-hero-title" @click="triggerFall">
          <span v-for="(char, index) in titleChars" :key="index" ref="heroTitleChars" class="hero-char">{{ char
            }}</span>
        </h1>
        <div class="typewriter-container">
          <span class="code-symbol">> </span>
          <span class="text">{{ typewriterText }}</span>
          <span class="cursor">_</span>
        </div>
      </div>

      <!-- Scroll Indicator -->
      <div class="scroll-indicator" @click="scrollToContent">
        <div class="mouse">
          <div class="wheel"></div>
        </div>
        <div class="arrow"></div>
      </div>
    </section>

    <!-- IDE Graphic Showcase (Below Fold) -->
    <section class="showcase-section" ref="showcase">
      <div class="hero-graphic ref-graphic">
        <div class="browser-mockup">
          <div class="browser-header">
            <div class="window-controls">
              <span class="control red"></span>
              <span class="control yellow"></span>
              <span class="control green"></span>
            </div>
            <div class="browser-title">Nexus Terminal</div>
            <div class="header-actions">
              <span class="pill-btn">System</span>
              <span class="pill-btn">Logs</span>
              <span class="pill-btn">Network</span>
            </div>
          </div>

          <div class="ide-container">
            <!-- Code Editor Side -->
            <div class="editor-pane">
              <div class="line-numbers">
                <span v-for="n in (14 + displayedLogs.length)" :key="n">{{ n }}</span>
              </div>
              <div class="code-content">
                <div class="code-line"><span class="kwd">const</span> NexusNetwork = <span
                    class="kwd">require</span>(<span class="str">'@nexus/core'</span>);</div>
                <div class="code-line"><span class="kwd">await</span> NexusNetwork.<span
                    class="func">initialize</span>();</div>
                <div class="code-line"></div>
                <div class="code-line"><span class="comment">// Establishing Global Uplink...</span></div>

                <div v-for="(log, i) in displayedLogs" :key="i" class="code-line">
                  <span class="kwd">{{ log.prefix }}</span>: <span class="str">{{ log.message }}</span>
                  <span v-if="log.message.length > 5" class="tag">{{ log.suffix }}</span>
                </div>
                <div class="code-line"></div>
                <div class="code-line"><span class="kwd">if</span> (user.ready) {</div>
                <div class="code-line indent1"><span class="func">launchPlatform</span>({</div>
                <div class="code-line indent2">mode: <span class="str">'Competitive'</span>,</div>
                <div class="code-line indent2">latency: <span class="str">'24ms'</span>,</div>
                <div class="code-line indent2">region: <span class="str">'Global'</span></div>
                <div class="code-line indent1">});</div>
                <div class="code-line">}</div>
                <div class="code-line"><span class="comment">// Welcome to the future of coding.</span></div>
                <div class="code-line"><span class="cursor">_</span></div>
              </div>
            </div>

            <!-- 3D Preview Side -->
            <div class="preview-pane">
              <div class="preview-controls">
                <button class="run-btn">Run</button>
                <button class="clear-btn">Clear</button>
              </div>
              <div class="canvas-container" ref="canvasContainer"></div>
            </div>
          </div>
        </div>
      </div>
    </section>




    <!-- IDE Showcase Section (Moved Above Bento) -->
    <section class="ide-showcase-section">
      <div class="section-header-container" style="text-align: center; margin-bottom: 80px;">
        <h2 class="nexus-title">The Features</h2>
        <p class="cine-subtitle" style="color: #94A3B8; font-size: 20px;">Everything you need to build the future.</p>
      </div>

      <div class="ide-showcase-container">
        <!-- Left: Text Content -->
        <div class="showcase-text">
          <h2 class="showcase-title">Next-Gen Coding Environment</h2>
          <p class="showcase-subtitle">Write, run, & debug code in 7+ languages. No setup required.</p>

          <div class="mentor-steps-list" style="margin-top: 30px;">
            <div class="list-item">
              <div class="item-icon">1</div>
              <div class="item-content">
                <h3>Universal Support</h3>
                <p>Code, Test & Debug Instantly in C++, Python, Java, Node, and more.</p>
              </div>
            </div>
            <div class="list-item">
              <div class="item-icon">2</div>
              <div class="item-content">
                <h3>Frontend Ready</h3>
                <p>Build web applications with live HTML/React previews.</p>
              </div>
            </div>
            <div class="list-item">
              <div class="item-icon">3</div>
              <div class="item-content">
                <h3>AI Optimization</h3>
                <p>Optimize your code with integrated AI debugging tools.</p>
              </div>
            </div>
          </div>

          <button class="showcase-btn" style="margin-top: 30px;">Start Coding Now</button>
        </div>

        <!-- Right: Graphic -->
        <div class="showcase-graphic">
          <div class="mockup-window" style="height: 450px; width: 100%;" @mousemove="handleTilt"
            @mouseleave="resetTilt">
            <!-- Mac Window Header -->
            <div class="window-header">
              <div class="dots">
                <span class="dot red"></span>
                <span class="dot yellow"></span>
                <span class="dot green"></span>
              </div>
              <div class="window-title">9.3.4 Nexus Editor</div>
              <div class="run-cmd">Run code</div>
            </div>

            <!-- Window Body -->
            <div class="window-body">
              <!-- Sidebar -->
              <div class="window-sidebar">
                <div class="icon-box"></div>
                <div class="icon-box"></div>
                <div class="icon-box"></div>
              </div>

              <!-- Code Area -->
              <div class="window-code">
                <div class="code-line w-80 color-1"></div>
                <div class="code-line w-60 color-2"></div>
                <div class="code-line w-90 color-3"></div>
                <div class="code-line w-40 color-1"></div>
                <!-- Cursor Element -->
                <div class="collab-cursor">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M5.65376 12.3673H5.46026L5.31717 12.4976L0.500002 16.8829V0.500002L16.8829 16.8829L8.14137 16.8829L8.14137 16.8829L8.14137 16.8829L5.65376 12.3673Z"
                      fill="#E11D48" stroke="white" />
                  </svg>
                  <div class="cursor-label">Nexi</div>
                </div>

                <div class="code-line w-70 color-2"></div>
                <div class="code-line w-50 color-3"></div>
              </div>

              <!-- Output Pane -->
              <div class="window-output"></div>
            </div>

            <!-- Floating Button -->
            <div class="float-run-btn">Run code</div>

          </div>
        </div>
      </div>

      <!-- AI Mentor Content (Merged) -->
      <div class="mentor-container split-layout" style="margin-top: 200px;">
        <div class="mentor-graphic">
          <div class="chat-window" style="height: 450px; width: 100%;" @mousemove="handleTilt" @mouseleave="resetTilt">
            <div class="chat-header">
              <div class="dots">
                <span class="dot red"></span>
                <span class="dot yellow"></span>
                <span class="dot green"></span>
              </div>
              <span class="chat-title">Nexus AI Tutor</span>
            </div>
            <div class="chat-body">
              <div class="message user">
                <p>How do I optimize this DP solution?</p>
              </div>
              <div class="message ai">
                <div class="ai-avatar">AI</div>
                <div class="msg-content">
                  <p>Try space optimization. You only need the last row.</p>
                  <div class="code-snippet">
                    <span class="kwd">let</span> prev = <span class="func">new</span> Array(n).fill(0);
                  </div>
                </div>
              </div>
              <div class="message user">
                <p>Wait, that's O(n) space! Thanks 🚀</p>
              </div>
              <div class="message ai typing">
                <span>•</span><span>•</span><span>•</span>
              </div>
            </div>
          </div>
        </div>

        <div class="mentor-text">
          <h2 class="mentor-heading">Your Personal AI Tutor</h2>
          <p class="mentor-desc">Get step-by-step explanations, debugging help, and personalized learning guidance
            from our AI-powered assistant.</p>

          <div class="mentor-steps-list">
            <div class="list-item">
              <div class="item-icon">1</div>
              <div class="item-content">
                <h3>Ask questions</h3>
                <p>Stuck on logic? Just ask.</p>
              </div>
            </div>

            <div class="list-item">
              <div class="item-icon">2</div>
              <div class="item-content">
                <h3>Instant Solutions</h3>
                <p>Get optimized code approaches.</p>
              </div>
            </div>

            <div class="list-item">
              <div class="item-icon">3</div>
              <div class="item-content">
                <h3>Real-time Debug</h3>
                <p>Fix errors before submitting.</p>
              </div>
            </div>
          </div>
        </div>
      </div>




      <!-- Gamified Experience Section (Updated from Global Infra) -->
      <div class="mentor-container split-layout" style="margin-top: 200px;">
        <!-- Left: Text Content -->
        <div class="mentor-text">
          <h2 class="mentor-heading">Gamified Experience</h2>
          <p class="mentor-desc">Level up your coding skills in a high-stakes competitive environment.</p>

          <div class="mentor-steps-list">
            <div class="list-item">
              <div class="item-icon">1</div>
              <div class="item-content">
                <h3>1v1 Combat</h3>
                <p>Wager XP, steal streaks, and climb the Duelist ladder in real-time battles.</p>
              </div>
            </div>
            <div class="list-item">
              <div class="item-icon">2</div>
              <div class="item-content">
                <h3>Ranked Leagues</h3>
                <p>Climb the ELO system from Iron to Challenger with seasonal resets.</p>
              </div>
            </div>
            <div class="list-item">
              <div class="item-icon">3</div>
              <div class="item-content">
                <h3>Skill Trees</h3>
                <p>Unlock perks, avatars, and themes as you master new algorithms.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Right: Graphic (Gamified) -->
        <div class="mentor-graphic">
          <div class="mockup-window" style="background: #190526; border-color: #4C1D95; height: 450px; width: 100%;"
            @mousemove="handleTilt" @mouseleave="resetTilt">
            <div class="window-header" style="background: #390E5A;">
              <div class="dots">
                <span class="dot red"></span>
                <span class="dot yellow"></span>
                <span class="dot green"></span>
              </div>
              <div class="window-title">nexus_arena_lobby</div>
            </div>
            <div class="window-body"
              style="display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; overflow: hidden; background: radial-gradient(circle at center, #2E1065, #000);">

              <!-- Rank Badge -->
              <div class="rank-badge" style="text-align: center; margin-bottom: 20px;">
                <div class="rank-icon" style="font-size: 60px; filter: drop-shadow(0 0 20px #E879F9);">🏆</div>
                <h3 style="color: #E879F9; font-size: 24px; font-weight: 900; letter-spacing: 2px; margin-top: 10px;">
                  CHALLENGER</h3>
              </div>

              <!-- Stats Grid -->
              <div class="stats-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; width: 80%;">
                <div class="stat-box"
                  style="background: rgba(255,255,255,0.05); padding: 15px; border-radius: 8px; text-align: center;">
                  <div class="stat-lbl" style="color: #A78BFA; font-size: 10px; margin-bottom: 5px;">WINS</div>
                  <div class="stat-val" style="color: white; font-size: 18px; font-weight: bold;">128</div>
                </div>
                <div class="stat-box"
                  style="background: rgba(255,255,255,0.05); padding: 15px; border-radius: 8px; text-align: center;">
                  <div class="stat-lbl" style="color: #A78BFA; font-size: 10px; margin-bottom: 5px;">STREAK</div>
                  <div class="stat-val" style="color: #4ADE80; font-size: 18px; font-weight: bold;">12 🔥</div>
                </div>
              </div>

              <!-- VS Button -->
              <div class="vs-btn"
                style="margin-top: 30px; background: #E11D48; color: white; padding: 10px 40px; border-radius: 4px; font-weight: 900; letter-spacing: 1px; box-shadow: 0 0 20px rgba(225, 29, 72, 0.5);">
                FIND MATCH
              </div>

            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Bento Grid Section (Moved Below Zig-Zag) -->
    <section class="cinematic-section" ref="cinematicSection" style="margin-top: 200px;">
      <div class="sticky-wrapper">
        <div class="horizontal-track" ref="track">

          <!-- Intro / Title Card -->
          <div class="cinematic-card title-card">
            <h2 class="cine-title">Gamified Experience</h2>
            <div class="title-meta">
              <p class="cine-tagline">Code. Compete. Conquer.</p>
              <p class="cine-subtitle">Level up your skills.</p>
            </div>
          </div>

          <!-- Card 1: AI -->
          <div class="cinematic-card cine-ai">
            <div class="cine-content">
              <div class="cine-icon">🎮</div>
              <h3>Gamified Coding</h3>
              <h4>BETA ACCESS</h4>
              <p>Create rooms and enjoy beating your friends in coding games.
              </p>
            </div>
            <div class="cine-bg"></div>
          </div>

          <!-- Card 2: Combat -->
          <div class="cinematic-card cine-combat">
            <div class="cine-content">
              <div class="cine-icon">⚔️</div>
              <h3>1v1 Combat</h3>
              <h4>LIVE ARENA</h4>
              <p>Wager XP. Steal streaks. Climb the Duelist ladder in real-time algorithmic battles.</p>
            </div>
            <div class="cine-bg"></div>
          </div>

          <!-- Card 3: Security -->
          <div class="cinematic-card cine-shield">
            <div class="cine-content">
              <div class="cine-icon">🏆</div>
              <h3>Ranked Leagues</h3>
              <h4>GLOBAL LADDER</h4>
              <p>Climb the ELO system from Iron to Challenger. Seasonal resets, exclusive badges, and glory.</p>
            </div>
            <div class="cine-bg"></div>
          </div>


          <!-- Card 4: Clan Wars -->
          <div class="cinematic-card cine-clan">
            <div class="cine-content">
              <div class="cine-icon">🏰</div>
              <h3>Clan Wars</h3>
              <h4>FACTION BATTLES</h4>
              <p>Join a faction and dominate weekly leaderboards. Capture nodes and defend your territory with code.</p>
            </div>
            <div class="cine-bg"></div>
          </div>

          <!-- Card 5: Skill Trees -->
          <div class="cinematic-card cine-skill">
            <div class="cine-content">
              <div class="cine-icon">🌳</div>
              <h3>Skill Trees</h3>
              <h4>PROGRESSION</h4>
              <p>Unlock perks, avatars, and exclusive themes as you level up your algorithmic mastery.</p>
            </div>
            <div class="cine-bg"></div>
          </div>

          <!-- Card 6: Bounty Hunter -->
          <div class="cinematic-card cine-bounty">
            <div class="cine-content">
              <div class="cine-icon">💰</div>
              <h3>Bounty Hunter</h3>
              <h4>QUESTS</h4>
              <p>Solve high-priority bugs for massive XP rewards and rare collectibles.</p>
            </div>
            <div class="cine-bg"></div>
          </div>


        </div>

        <!-- Progress Bar -->
        <div class="cine-progress-container">
          <div class="cine-progress-bar" ref="progressBar"></div>
        </div>
      </div>
    </section>

    <!-- Legendary Nexus Alliance Section -->
    <section class="nexus-alliance-section">
      <div class="alliance-bg"></div>
      <div class="alliance-container">
        <h2 class="alliance-title">The Nexus Alliance</h2>
        <p class="alliance-subtitle">Empowering the next generation of software engineers through our global academic
          network.</p>

        <div class="alliance-cards-grid">
          <!-- Card 1 -->
          <div class="alliance-card">
            <div class="ac-icon">🎓</div>
            <h3>Curriculum Integration</h3>
            <p>Seamlessly integrate competitive programming into your CS coursework with auto-graded labs.</p>
          </div>
          <!-- Card 2 -->
          <div class="alliance-card highlight">
            <div class="ac-icon">🚀</div>
            <h3>Career Launchpad</h3>
            <p>Direct recruitment pipelines for top performers to leading tech giants.</p>
          </div>
          <!-- Card 3 -->
          <div class="alliance-card">
            <div class="ac-icon">📊</div>
            <h3>Institutional Analytics</h3>
            <p>Deep insights into student performance, growth metrics, and global standing.</p>
          </div>
        </div>

        <button class="alliance-btn">INITIALIZE PARTNERSHIP</button>
      </div>
    </section>

    <!-- FAQ Section -->
    <section class="faq-section" style="padding: 100px 20px; max-width: 1200px; margin: 0 auto;">
      <h2 class="nexus-title" style="text-align: center; margin-bottom: 60px;">System Protocols</h2>
      <div class="faq-grid">
        <div v-for="faq in faqs" :key="faq.id" class="faq-card" :class="{ active: activeFaq === faq.id }"
          @click="activeFaq = activeFaq === faq.id ? null : faq.id">
          <div class="faq-top">
            <span class="faq-id">0{{ faq.id }}</span>
            <div class="faq-q">{{ faq.question }}</div>
            <div class="faq-toggle">
              <span class="t-line"></span>
              <span class="t-line v"></span>
            </div>
          </div>
          <div class="faq-body" :style="{ maxHeight: activeFaq === faq.id ? '200px' : '0' }">
            <p>{{ faq.answer }}</p>
          </div>
        </div>
      </div>
    </section>
    <!-- The Void (Final CTA) -->
    <section class="void-section">
      <div class="void-container">
        <h2 class="void-title" data-text="READY_TO_BREACH?">READY_TO_BREACH?</h2>
        <p class="void-subtitle">The system awaits your command.</p>
        <button class="void-btn">
          <span class="btn-text">INITIALIZE_PROTOCOL</span>
          <div class="btn-glitch"></div>
        </button>
      </div>
    </section>

    <!-- Nexus Footer -->
    <footer class="nexus-footer">
      <!-- Ticker Removed -->

      <div class="footer-main">
        <div class="footer-grid">
          <!-- Col 1: Brand -->
          <div class="f-col brand-col">
            <div class="f-logo">Nexus<span class="n-highlight">Code</span>_</div>
            <p class="f-desc">Next-Gen competitive programming ecosystem for the elite developers of tomorrow.</p>
            <div class="sys-badge">
              <span class="sys-dot"></span> SYSTEM STABLE
            </div>
          </div>

          <!-- Col 2: Navigation -->
          <div class="f-col">
            <h4 class="f-head">~/NAVIGATION</h4>
            <ul class="f-links">
              <li><a href="#">/home</a></li>
              <li><a href="#">/problems</a></li>
              <li><a href="#">/contests</a></li>
              <li><a href="#">/rankings</a></li>
            </ul>
          </div>

          <!-- Col 3: Resources -->
          <div class="f-col">
            <h4 class="f-head">~/RESOURCES</h4>
            <ul class="f-links">
              <li><a href="#">./api_docs</a></li>
              <li><a href="#">./community_forum</a></li>
              <li><a href="#">./changelog</a></li>
              <li><a href="#">./status_check</a></li>
            </ul>
          </div>

          <!-- Col 4: Newsletter -->
          <div class="f-col newsletter-col">
            <h4 class="f-head">>> INIT_SEQUENCE</h4>
            <p class="f-sm">Subscribe to receive system patches and updates.</p>
            <div class="cmd-input-group">
              <span class="cmd-prompt">></span>
              <input type="text" placeholder="enter_email..." class="cmd-input">
              <button class="cmd-btn">EXECUTE</button>
            </div>
            <div class="social-grid">
              <a href="#" class="s-icon">GH</a>
              <a href="#" class="s-icon">LI</a>
              <a href="#" class="s-icon">TW</a>
              <a href="#" class="s-icon">DC</a>
            </div>
          </div>
        </div>
      </div>

      <div class="footer-btm">
        <div class="btm-l">© 2025 NEXUSCODE. ALL RIGHTS RESERVED.</div>
        <div class="btm-r">ID: V1.0.4-ALPHA</div>
      </div>
    </footer>

  </div>
</template>

<script>
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import { gsap } from 'gsap'
import SimplexNoise from 'simplex-noise'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export default {
  name: 'home',
  components: {},
  data() {
    return {
      scene: null,
      camera: null,
      renderer: null,
      controls: null,
      sphere: null,
      animationId: null,
      noise: new SimplexNoise(),
      titleChars: 'NEXUSCODE'.split(''),
      // Typewriter Data
      typewriterText: '',
      fullText: '> Compete. Code. Conquer.',
      // Particles Data
      particles: [],
      // FAQ Data
      activeFaq: null,
      rawLogs: [
        { prefix: 'System', message: 'Initializing Global Nexus Network...', suffix: 'CONNECTED' },
        { prefix: 'Net', message: 'Optimizing Latency: TOKYO [2ms], NYC [4ms], BLR [3ms]', suffix: 'OK' },
        { prefix: 'Kernel', message: 'Loading Codebase Engine v2.0...', suffix: 'READY' },
        { prefix: 'Auth', message: 'Verifying User Identity Protocols...', suffix: 'SECURE' },
        { prefix: 'Feature', message: 'Enabling Real-time Collaboration Module...', suffix: 'ACTIVE' },
        { prefix: 'AI', message: 'Sentient Analysis Neural Net: ONLINE.', suffix: 'LISTENING' },
        { prefix: 'Cloud', message: 'Scaling Infrastructure to 50,000 Nodes...', suffix: 'DONE' },
        { prefix: 'Deploy', message: 'Fetching 200+ New Problem Sets...', suffix: 'SYNCED' },
        { prefix: 'Security', message: 'Anti-Cheat Heuristics: MAXIMUM', suffix: 'ARMED' },
        { prefix: 'System', message: 'Global Accessibility Check: WORLDWIDE', suffix: 'PASS' },
        { prefix: 'User', message: 'Compiling Success Stories databases...', suffix: 'LOADED' },
        { prefix: 'Benchmark', message: 'Performance Superiority: 40% vs Legacy Platforms', suffix: 'VALIDATED' },
        { prefix: 'Data', message: 'Encrypting Submissions with AES-256...', suffix: 'LOCKED' },
        { prefix: 'Event', message: 'Upcoming Contest: "CodeSprint 2025"', suffix: 'REGISTERED' },
        { prefix: 'System', message: 'Welcome to the Future of Competitive Programming.', suffix: 'NEXUS' }
      ],
      displayedLogs: [],
      faqs: [
        { id: 1, question: "What is NexusCode and who can use it?", answer: "NexusCode is a coding practice and competition platform for programmers of all levels. Beginners, students, and professionals can solve problems, participate in contests, and track their growth." },
        { id: 2, question: "Can I try NexusCode before opting for a premium plan?", answer: "Yes! Most features are free. Premium plans unlock advanced analytics, AI-based recommendations, and early contest access." },
        { id: 3, question: "What programming languages and problems are supported?", answer: "NexusCode supports C, C++, Java, Python, and JavaScript. Problems range from basic algorithms and data structures to competitive programming, system design, and interview-style challenges." },
        { id: 4, question: "How does NexusCode evaluate code and track progress?", answer: "Submissions run in secure Docker containers and are tested against multiple public and hidden test cases. Users can view their submission history, verdicts, execution time, and memory usage." },
        { id: 5, question: "Can I participate in contests and interact with the community?", answer: "Yes! NexusCode hosts weekly and monthly contests and provides discussion forums to ask questions, share solutions, and connect with other programmers." },
        { id: 6, question: "How is my data and code secured?", answer: "All user data and code submissions are encrypted, and every code execution occurs in an isolated environment to ensure complete security." },
        { id: 7, question: "Can I customize my profile and track my performance?", answer: "Yes, you can personalize your profile, track solved problems, earn badges, and view your leaderboard rankings." },
        { id: 8, question: "Can I manage my account and subscription easily?", answer: "You can reset your password, delete your account, and upgrade or change your plan anytime. Refunds for premium subscriptions are also available under policy guidelines." }
      ]
    }
  },
  mounted() {
    this.typeTerminalLogs() // Start log typing IMMEDIATELY
    this.startTypewriter()
    try {
      this.initThree()
    } catch (e) {
      console.error("ThreeJS Init Failed:", e)
    }
    this.titleChars = 'NEXUSCODE'.split('')
    this.initParticles()
    gsap.registerPlugin(ScrollTrigger)
    this.initHeroAnimation()
    this.initMagneticButtons()
    this.init3DTilt()
    // Delay ScrollTrigger to ensure DOM is ready
    setTimeout(() => {
      this.initScrollTrigger()
      ScrollTrigger.refresh()
    }, 1200)

    window.addEventListener('resize', this.onWindowResize, false)
  },
  beforeDestroy() {
    this.stopAnimation()
    window.removeEventListener('resize', this.onWindowResize, false)
  },
  methods: {
    scrollToContent() {
      // Scroll to the showcase section
      this.$refs.showcase.scrollIntoView({ behavior: 'smooth' })
    },
    startTypewriter() {
      let i = 0
      const speed = 100
      const type = () => {
        if (i < this.fullText.length) {
          this.typewriterText += this.fullText.charAt(i)
          i++
          setTimeout(type, speed)
        }
      }
      setTimeout(type, 1000) // Start after 1s
    },

    initParticles() {
      const symbols = ['{}', '</>', '&&', '!=', '++', '#', '=>', ';']
      for (let i = 0; i < 15; i++) {
        const size = Math.random() * 20 + 10
        this.particles.push({
          char: symbols[Math.floor(Math.random() * symbols.length)],
          style: {
            left: Math.random() * 100 + 'vw',
            top: Math.random() * 100 + 'vh',
            fontSize: size + 'px',
            animationDuration: (Math.random() * 10 + 10) + 's',
            animationDelay: (Math.random() * 5) + 's',
            opacity: Math.random() * 0.3 + 0.1
          }
        })
      }
    },
    // 1. Entrance Animation (Scatter -> Center)
    initHeroAnimation() {
      // Set Initial Random Positions (Simulate they fell)
      this.$refs.heroTitleChars.forEach(char => {
        const direction = Math.floor(Math.random() * 4) // 0-3
        let startX = 0
        let startY = 0
        const dist = 500 // Distance off screen

        // Randomly pick a side
        switch (direction) {
          case 0: startY = -dist; break; // Top
          case 1: startX = dist; break;  // Right
          case 2: startY = dist; break;  // Bottom
          case 3: startX = -dist; break; // Left
        }

        gsap.set(char, {
          x: startX,
          y: startY,
          opacity: 0,
          rotation: Math.random() * 360 - 180
        })
      })

      // Animate In (Assemble)
      gsap.to(this.$refs.heroTitleChars, {
        x: 0,
        y: 0,
        rotation: 0,
        opacity: 1,
        duration: 1.5,
        stagger: {
          amount: 0.8,
          from: "random"
        },
        ease: 'power3.out',
        delay: 0.5
      })

      // Floating Shapes Animation
      gsap.to('.h-shape', {
        y: "random(-20, 20)",
        x: "random(-20, 20)",
        rotation: "random(-10, 10)",
        duration: "random(3, 5)",
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.5
      })
    },

    // 2. Click Interaction (Center -> Scatter -> Reassemble)
    triggerFall() {
      // Scatter Out
      gsap.to(this.$refs.heroTitleChars, {
        y: () => Math.random() * 300 + 100, // Fall down
        x: () => (Math.random() - 0.5) * 500, // Scatter Left/Right
        rotation: () => Math.random() * 720 - 360,
        opacity: 0,
        duration: 1.2,
        stagger: 0.05,
        ease: 'power2.in',
        onComplete: () => {
          // Reset and Come Back
          this.initHeroAnimation()
        }
      })
    },
    handleTilt(e) {
      const card = e.currentTarget
      // Optional: Parallax content if available, else skip
      const content = card.querySelector('.window-body') || card.querySelector('.chat-body')

      // Get dimensions
      const rect = card.getBoundingClientRect()
      const x = e.clientX - rect.left // Mouse X inside card
      const y = e.clientY - rect.top  // Mouse Y inside card

      // Calculate rotation (center is 0,0)
      const xPct = (x / rect.width) - 0.5
      const yPct = (y / rect.height) - 0.5

      const rX = yPct * -10 // Reduced rotation for subtlety
      const rY = xPct * 10

      gsap.to(card, {
        rotationX: rX,
        rotationY: rY,
        duration: 0.5,
        ease: 'power2.out',
        transformPerspective: 1000,
        transformOrigin: "center center"
      })

      if (content) {
        gsap.to(content, {
          x: xPct * 15, // Subtle parallax
          y: yPct * 15,
          duration: 0.5,
          ease: 'power2.out'
        })
      }
    },
    resetTilt(e) {
      const card = e.currentTarget
      const content = card.querySelector('.window-body') || card.querySelector('.chat-body')

      gsap.to(card, {
        rotationX: 0,
        rotationY: 0,
        duration: 0.8,
        ease: 'elastic.out(1, 0.5)' // Fun bouncy reset
      })

      if (content) {
        gsap.to(content, {
          x: 0,
          y: 0,
          duration: 0.8,
          ease: 'elastic.out(1, 0.5)'
        })
      }
    },
    goProblems() {
      this.$router.push({ name: 'problem-list' })
    },
    initScrollTrigger() {
      // 1. Headers (Global)
      gsap.utils.toArray('.section-title, .nexus-title, .void-title, .mentor-heading, .cine-title, .alliance-title').forEach(header => {
        gsap.from(header, {
          scrollTrigger: {
            trigger: header,
            start: 'top 95%',
            toggleActions: 'play none none reverse'
          },
          y: 50,
          opacity: 0,
          duration: 1,
          ease: 'power3.out'
        })
      })

      // 2. Feature Steps (Gamified Experience)
      gsap.utils.toArray('.list-item').forEach((item, i) => {
        gsap.from(item, {
          scrollTrigger: {
            trigger: item,
            start: 'top 95%'
          },
          x: -50,
          opacity: 0,
          duration: 0.6,
          delay: i * 0.1,
          ease: 'power2.out'
        })
      })

      // 3. Cinematic Cards (Bento Grid)
      gsap.utils.toArray('.cinematic-card').forEach((card, i) => {
        gsap.from(card, {
          scrollTrigger: {
            trigger: card,
            start: 'top 95%'
          },
          y: 100,
          opacity: 0,
          duration: 0.8,
          rotation: 5,
          transformOrigin: "0% 100%",
          delay: i * 0.1,
          ease: 'power3.out'
        })
      })

      // 4. Alliance Cards
      gsap.utils.toArray('.alliance-card').forEach((card, i) => {
        gsap.from(card, {
          scrollTrigger: {
            trigger: card,
            start: 'top 95%'
          },
          scale: 0.8,
          opacity: 0,
          duration: 0.6,
          delay: i * 0.1,
          ease: 'back.out(1.2)'
        })
      })

      // 5. FAQ Cards
      gsap.utils.toArray('.faq-card').forEach((card, i) => {
        gsap.from(card, {
          scrollTrigger: {
            trigger: card,
            start: 'top 100%' // Trigger when top of card hits bottom of viewport
          },
          y: 30,
          opacity: 0,
          duration: 0.5,
          delay: i * 0.1,
          ease: 'power2.out'
        })
      })

      // 6. The Void
      gsap.from('.void-container', {
        scrollTrigger: {
          trigger: '.void-section',
          start: 'top 85%'
        },
        scale: 0.9,
        opacity: 0,
        duration: 1,
        ease: 'expo.out'
      })
    },

    initMagneticButtons() {
      const buttons = document.querySelectorAll('.primary-cta, .void-btn, .alliance-btn, .ref-btn')
      buttons.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
          const rect = btn.getBoundingClientRect()
          const x = e.clientX - rect.left - rect.width / 2
          const y = e.clientY - rect.top - rect.height / 2
          gsap.to(btn, {
            x: x * 0.3, // Strength of attraction
            y: y * 0.3,
            duration: 0.3,
            ease: 'power2.out'
          })
        })
        btn.addEventListener('mouseleave', () => {
          gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.8,
            ease: 'elastic.out(1, 0.5)' // Snap back
          })
        })
      })
    },

    init3DTilt() {
      // Targets: Cinematic Cards, Feature Steps, Alliance Cards, FAQ Cards
      const cards = document.querySelectorAll('.cinematic-card, .list-item, .alliance-card, .faq-card')

      cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect()
          const x = e.clientX - rect.left
          const y = e.clientY - rect.top

          // Calculate Rotation
          const xPct = x / rect.width
          const yPct = y / rect.height
          const xRot = (yPct - 0.5) * 20 // -10 to 10 deg
          const yRot = (xPct - 0.5) * -20

          gsap.to(card, {
            rotationX: xRot,
            rotationY: yRot,
            transformPerspective: 1000,
            duration: 0.4,
            ease: 'power2.out'
          })
        })

        card.addEventListener('mouseleave', () => {
          gsap.to(card, {
            rotationX: 0,
            rotationY: 0,
            duration: 0.8,
            ease: 'elastic.out(1, 0.5)'
          })
        })
      })
    },

    initThree() {
      const container = this.$refs.canvasContainer
      if (!container) return

      const width = container.clientWidth
      const height = container.clientHeight

      // Scene
      this.scene = new THREE.Scene()
      // Fog for depth fading
      this.scene.fog = new THREE.FogExp2(0x030712, 0.05)

      // Camera
      this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100)
      this.camera.position.z = 8

      // Renderer
      this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
      this.renderer.setSize(width, height)
      this.renderer.setPixelRatio(window.devicePixelRatio)
      container.appendChild(this.renderer.domElement)

      // --- Group to hold globe ---
      this.sphere = new THREE.Group()
      this.scene.add(this.sphere)

      // 1. Wireframe Globe
      const geometry = new THREE.IcosahedronGeometry(2.8, 2)
      const material = new THREE.MeshBasicMaterial({
        color: 0x8B5CF6, // Nexus Purple
        wireframe: true,
        transparent: true,
        opacity: 0.3
      })
      const globeMesh = new THREE.Mesh(geometry, material)
      this.sphere.add(globeMesh)

      // 2. Inner Textured Globe (City Lights Map)
      const textureLoader = new THREE.TextureLoader()
      const earthMap = textureLoader.load(require('../../../../assets/earth-lights.jpg'))

      const innerGeo = new THREE.IcosahedronGeometry(2.7, 4) // Higher detail for map
      const innerMat = new THREE.MeshBasicMaterial({
        map: earthMap,
        color: 0x4ADE80, // Tint Green
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending // Glowing effect
      })
      this.innerSphere = new THREE.Mesh(innerGeo, innerMat)
      this.sphere.add(this.innerSphere)

      // 3. Activity "Pings" (Small Dots)
      this.sphereParticles = [] // Use distinct property, not data.particles
      const particleGeo = new THREE.SphereGeometry(0.05, 8, 8)
      const particleMat = new THREE.MeshBasicMaterial({ color: 0x4ADE80 }) // Nexus Green

      for (let i = 0; i < 20; i++) {
        const p = new THREE.Mesh(particleGeo, particleMat)

        // Random pos on sphere surface
        const phi = Math.acos(-1 + (2 * i) / 20)
        const theta = Math.sqrt(20 * Math.PI) * phi

        p.position.setFromSphericalCoords(2.8, phi, theta)

        // Store user data for animation
        p.userData = {
          basePos: p.position.clone(),
          speed: Math.random() * 0.02 + 0.01,
          offset: Math.random() * Math.PI * 2
        }

        this.sphere.add(p)
        this.sphereParticles.push(p)
      }

      // Spotlight for main highlight
      const spotLight = new THREE.SpotLight(0xffffff, 1)
      spotLight.position.set(0, 10, 10)
      spotLight.angle = Math.PI / 4
      spotLight.penumbra = 0.5
      this.scene.add(spotLight)

      // Controls
      this.controls = new OrbitControls(this.camera, this.renderer.domElement)
      this.controls.enableDamping = true
      this.controls.dampingFactor = 0.05
      this.controls.enableZoom = false // Keep it contained
      this.controls.autoRotate = true
      this.controls.autoRotateSpeed = 0.5 // Slow drift

      this.animate()

      // GSAP ScrollTrigger Implementation
      // Register Plugin (safe check)
      if (typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger)
      } else {
        // Fallback or dynamic import if needed, assuming global or checking imports
        // Since we import it at top, this is just initializing
      }

      this.$nextTick(() => {
        // Cinematic Scroll Logic REMOVED per user request
        // The section is now a static Bento Grid.
      })
    },
    // 3. Typewriter for Logs
    typeTerminalLogs() {
      let logIndex = 0

      const nextLog = () => {
        // Infinite Loop: Get log using modulo
        const currentLog = this.rawLogs[logIndex % this.rawLogs.length]

        // Push new log entry
        this.displayedLogs.push({ prefix: currentLog.prefix, message: '', suffix: '' })
        const currentDisplayIndex = this.displayedLogs.length - 1

        const targetMessage = currentLog.message
        let charIndex = 0

        const typeChar = () => {
          if (charIndex < targetMessage.length) {
            this.displayedLogs[currentDisplayIndex].message += targetMessage.charAt(charIndex)
            charIndex++
            setTimeout(typeChar, 20) // Faster typing speed
          } else {
            // Finished typing line, show suffix
            this.displayedLogs[currentDisplayIndex].suffix = currentLog.suffix
            logIndex++

            // Auto-scroll to bottom of editor pane
            this.$nextTick(() => {
              const editorPane = this.$el.querySelector('.editor-pane')
              if (editorPane) {
                editorPane.scrollTop = editorPane.scrollHeight
              }
            })

            setTimeout(nextLog, 400) // Pause before next line
          }
        }

        typeChar()
      }

      // Start after a delay
      setTimeout(nextLog, 1500)
    },

    // Removed handleScroll as GSAP handles it natively
    animate() {
      this.animationId = requestAnimationFrame(() => this.animate())

      if (this.controls) {
        this.controls.update()
      }

      if (this.sphere) {
        // Explicit Rotation (Revolve)
        this.sphere.rotation.y += 0.003

        // Animate Pings
        if (this.sphereParticles) {
          const time = Date.now() * 0.001
          this.sphereParticles.forEach(p => {
            // Pulse scale
            const scale = 1 + Math.sin(time * 5 + p.userData.offset) * 0.5
            p.scale.setScalar(scale)
          })
        }
      }

      this.renderer.render(this.scene, this.camera)
    },
    stopAnimation() {
      if (this.animationId) {
        cancelAnimationFrame(this.animationId)
      }
    },
    onWindowResize() {
      const container = this.$refs.canvasContainer
      if (!container || !this.camera || !this.renderer) return

      const width = container.clientWidth
      const height = container.clientHeight

      this.camera.aspect = width / height
      this.camera.updateProjectionMatrix()
      this.renderer.setSize(width, height)
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../../../styles/theme.less';

.home-wrapper {
  background-color: @nexus-bg;
  /* Deep Dark Background */
  color: @nexus-text-primary;
  min-height: 100vh;
  width: 100vw;
  .nexus-pro-stage {
  min-height: 100vh;
  padding: 20px 40px 80px;
  background: transparent;
  color: var(--nexus-text-primary);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  position: relative;
  z-index: 2;
}
  margin-left: calc(-50vw + 50%);
  margin-top: 0;
  overflow-x: hidden;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  padding-bottom: 0px;
  /* Removed 60px padding */
}

.gradient-text {
  background: @nexus-gradient;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* Hero Section */
.hero-section {
  text-align: center;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 64px;
  padding-bottom: 40px;
  position: relative;
  /* For absolute positioning of particles/aurora */
  overflow: hidden;

  /* Aurora Background - Minimal/Hidden for Stealth */
  .aurora-container {
    display: none;
  }

  /* New Animations */
  @keyframes drift {
    0% {
      transform: translate(0, 0) scale(1);
    }

    50% {
      transform: translate(50px, 30px) scale(1.1);
    }

    100% {
      transform: translate(-30px, 50px) scale(0.9);
    }
  }

  @keyframes pulse-spin {
    0% {
      transform: translate(-50%, -50%) rotate(0deg) scale(1);
    }

    50% {
      transform: translate(-50%, -50%) rotate(180deg) scale(1.2);
    }

    100% {
      transform: translate(-50%, -50%) rotate(360deg) scale(1);
    }
  }

  /* Particles */
  .particles-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 1;
    /* Above bg, below content */
  }

  .syntax-particle {
    position: absolute;
    /* Darker, more visible color */
    color: @nexus-text-muted;
    font-family: 'Fira Code', monospace;
    font-weight: bold;
    user-select: none;
    animation: floatUp linear infinite;
    /* Ensure no blur filter is applied */
    filter: none;
  }

  /* Hero Background Geometric Shapes */
  .hero-shapes {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 0;
  }

  .h-shape {
    position: absolute;
    opacity: 0.3;
  }

  .tri-1 {
    top: 20%;
    left: 15%;
  }

  .rect-1 {
    bottom: 30%;
    right: 20%;
  }

  .circ-1 {
    top: 15%;
    right: 10%;
  }

  /* Hero Content */
  .hero-content {
    z-index: 10;
    /* Above aurora */
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  /* Handwritten Hint */
  .hint-wrapper {
    position: absolute;
    top: -40px;
    left: 2%;
    /* Moved Further Left */
    transform: rotate(-15deg);
    display: flex;
    flex-direction: column;
    align-items: center;
    opacity: 0.8;
    pointer-events: none;
    animation: floatHint 3s ease-in-out infinite alternate;

    .handwritten-text {
      font-family: 'Indie Flower', cursive;
      font-size: 24px;
      /* Smaller Font */
      color: @nexus-text-secondary;
      white-space: nowrap;
    }

    .hand-arrow {
      width: 30px;
      /* Smaller Arrow */
      height: 30px;
      color: @nexus-text-secondary;
      margin-top: -5px;
      margin-left: 20px;
      transform: scaleX(-1);
    }
  }

  .nexus-hero-title {
    font-family: 'Playfair Display', serif;
    font-size: 196px;
    font-weight: 900;
    color: @nexus-text-primary;
    letter-spacing: 2px;
    margin-bottom: 20px;
    text-shadow: 0 0 10px rgba(0, 242, 255, 0.4);
    /* Sharpened Shadow */
    cursor: pointer;
    user-select: none;
    line-height: 1;
    display: block;
    position: relative;
    z-index: 20;
    /* Ensure above blurry blobs */
    transform: translateZ(0);
    /* Force GPU */

    .hero-char {
      display: inline-block;
      position: relative;
      transition: color 0.3s;
      backface-visibility: hidden;
      /* Crisp rendering */
      -webkit-font-smoothing: antialiased;

      &:hover {
        color: @nexus-green;
        text-shadow: 0 0 15px @nexus-green;
        /* Sharpened Hover Glow */
      }
    }
  }

  /* Typewriter */
  .typewriter-container {
    font-family: 'Fira Code', 'Roboto Mono', monospace;
    font-size: 24px;
    color: @nexus-green;
    /* Neon Green */
    min-height: 30px;

    .cursor {
      animation: blink 1s step-end infinite;
    }
  }

  /* Scroll Indicator */
  .scroll-indicator {
    position: absolute;
    bottom: 40px;
    left: 50%;
    transform: translateX(-50%);
    cursor: pointer;
    z-index: 10;
    opacity: 0.7;
    transition: opacity 0.3s;

    &:hover {
      opacity: 1;
    }

    .mouse {
      width: 30px;
      height: 50px;
      border: var(--nexus-border-width) solid @nexus-text-primary;
      border-radius: 15px;
      position: relative;
      margin-bottom: 5px;

      .wheel {
        width: 4px;
        height: 8px;
        background: @nexus-text-primary;
        border-radius: 2px;
        position: absolute;
        top: 8px;
        left: 50%;
        transform: translateX(-50%);
        animation: scrollWheel 1.5s infinite;
      }
    }

    .arrow {
      width: 10px;
      height: 10px;
      border-right: var(--nexus-border-width) solid @nexus-text-primary;
      border-bottom: var(--nexus-border-width) solid @nexus-text-primary;
      transform: rotate(45deg);
      margin: 0 auto;
      animation: arrowBounce 1.5s infinite;
    }
  }
}

/* Animations */
@keyframes floatUp {
  0% {
    transform: translateY(100vh) rotate(0deg);
    opacity: 0;
  }

  20% {
    opacity: 0.8;
  }

  /* Increased opacity */
  80% {
    opacity: 0.8;
  }

  100% {
    transform: translateY(-100px) rotate(360deg);
    opacity: 0;
  }
}

@keyframes floatHint {
  0% {
    transform: rotate(-15deg) translateY(0);
  }

  100% {
    transform: rotate(-15deg) translateY(-10px);
  }
}

@keyframes blink {

  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0;
  }
}

@keyframes scrollWheel {
  0% {
    top: 8px;
    opacity: 1;
  }

  100% {
    top: 25px;
    opacity: 0;
  }
}

@keyframes arrowBounce {

  0%,
  20%,
  50%,
  80%,
  100% {
    transform: translateY(0) rotate(45deg);
  }

  40% {
    transform: translateY(-5px) rotate(45deg);
  }

  60% {
    transform: translateY(-3px) rotate(45deg);
  }
}

/* Showcase Section (3D) */
.showcase-section {
  min-height: 100vh;
  /* Full Height */
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  position: relative;
  z-index: 5;
  perspective: 1000px;
  /* For 3D depth */
}

/* Orbit Container & Cards */
.orbit-container {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 100%;
  height: 100%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  /* Let clicks pass through to potential interactables */
  z-index: 20;
  /* Above the graphic */
}

.orbit-card {
  position: absolute;
  background: rgba(13, 17, 23, 0.6);
  /* Semi-transparent dark */
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
  padding: 15px 25px;
  border-radius: 50px;
  /* Pill shape */
  display: flex;
  align-items: center;
  gap: 10px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  animation: floatOrbit 6s ease-in-out infinite;

  .orbit-icon {
    font-size: 24px;
  }

  .orbit-text {
    font-family: 'Inter', sans-serif;
    font-weight: 600;
    color: @nexus-text-primary;
    font-size: 16px;
    white-space: nowrap;
  }
}

/* Positioning the Cards */
.card-1 {
  top: 20%;
  left: 20%;
  animation-delay: 0s;
}

.card-2 {
  top: 25%;
  right: 20%;
  animation-delay: 1.5s;
}

.card-3 {
  bottom: 25%;
  left: 15%;
  animation-delay: 3s;
}

.card-4 {
  bottom: 20%;
  right: 15%;
  animation-delay: 4.5s;
}

@keyframes floatOrbit {

  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-20px);
  }
}

/* IDE Graphic */
.hero-graphic {
  /* margin-top: 60px; REMOVED to fix centering */
  display: flex;
  justify-content: center;
  padding: 0 40px;
  position: relative;
  /* Ensure z-index works */
  z-index: 10;
  /* Ensure visibility */
  width: 100%;
  /* Ensure it takes width */


  .browser-mockup {
    background: #0D1117;
    border: var(--nexus-border-width) solid #1F2937;
    border-radius: 12px;
    width: 100%;
    max-width: 1100px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
    overflow: hidden;

    .browser-header {
      background: #020408;
      padding: 16px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: var(--nexus-border-width) solid #1F2937;

      .window-controls {
        display: flex;
        gap: 8px;

        .control {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          opacity: 0.6;
        }

        .red {
          background: #FF5F56;
        }

        .yellow {
          background: #FFBD2E;
        }

        .green {
          background: #27C93F;
        }
      }

      .browser-title {
        color: #D1D5DB;
        font-size: 16px;
        font-weight: 500;
      }

      .header-actions {
        display: flex;
        gap: 8px;

        .pill-btn {
          background: #1F2937;
          color: #D1D5DB;
          padding: 6px 16px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;

          &:hover {
            background: #374151;
          }

          &:last-child {
            background: #3730A3;
            color: white;
          }
        }
      }
    }

    .ide-container {
      display: flex;
      height: 500px;
      /* Fixed height to force overflow */

      .editor-pane {
        flex: 1;
        background: #0D1117;
        padding: 24px;
        display: flex;
        gap: 16px;
        font-family: 'Fira Code', 'Roboto Mono', monospace;
        font-size: 14px;
        line-height: 1.6;
        border-right: var(--nexus-border-width) solid #1F2937;
        overflow-y: auto;
        /* Enable scrolling */
        scrollbar-width: thin;
        scrollbar-color: #4B5563 transparent;

        .line-numbers {
          color: #4B5563;
          display: flex;
          flex-direction: column;
          text-align: right;
          min-width: 20px;
          user-select: none;

          span {
            display: block;
            height: 24px;
            line-height: 24px;
          }
        }

        .code-content {
          color: #8B949E;

          .code-line {
            white-space: pre;
            display: block;
            height: 24px;
            line-height: 24px;
          }

          .kwd {
            color: #79c0ff;
          }

          .tag {
            color: #7ee787;
          }

          .str {
            color: #A5D6FF;
          }

          .kwd:contains("const") {
            color: #ff7b72;
          }

          /* Nexus Terminal Syntax Highlighting */
          .kwd {
            color: #60A5FA;
            font-weight: 600;
          }

          /* Blue for keywords like 'const', 'await', 'Log' */
          .func {
            color: #C084FC;
          }

          /* Purple for functions */
          .str {
            color: #67E8F9;
          }

          /* Cyan for strings */
          .comment {
            color: #64748B;
            font-style: italic;
          }

          .tag {
            color: #4ADE80;
            font-weight: bold;
          }

          /* Green checkmarks */

          .indent1 {
            padding-left: 20px;
          }

          .indent2 {
            padding-left: 40px;
          }

          .indent3 {
            margin-left: 36px;
          }

          .indent4 {
            margin-left: 48px;
          }
        }
      }

      .preview-pane {
        flex: 1;
        background: #020408;
        padding: 0;
        /* Full canvas */
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;

        .preview-controls {
          position: absolute;
          top: 24px;
          left: 24px;
          display: flex;
          gap: 12px;
          z-index: 10;

          .run-btn {
            background: #238636;
            color: white;
            border: none;
            padding: 8px 20px;
            border-radius: 99px;
            font-weight: 600;
            cursor: pointer;

            &:hover {
              background: #2ea043;
            }
          }

          .clear-btn {
            background: #1F2937;
            color: #D1D5DB;
            border: none;
            padding: 8px 20px;
            border-radius: 99px;
            font-weight: 600;
            cursor: pointer;

            &:hover {
              background: #374151;
            }
          }
        }

        .canvas-container {
          width: 100%;
          height: 100%;
          display: block;
        }
      }
    }
  }
}

footer.landing-footer {
  margin-top: 80px;
  text-align: center;
  color: #6B7280;
  padding: 40px;
  border-top: var(--nexus-border-width) solid #1F2937;
}


/* Cinematic Scroll Section */
/* Static Grid Section */
.cinematic-section {
  padding: 80px 0;
  background: @nexus-bg;
  display: flex;
  justify-content: center;
  overflow: hidden;
  /* Prevent ANY scroll/overflow issues */
}

.sticky-wrapper {
  width: 100%;
  display: flex;
  justify-content: center;
}

.horizontal-track {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, auto);
  /* Dynamic Rows */
  gap: 24px;
  /* Tighter gap for Bento feel */
  width: 100%;
  max-width: 1200px;
  padding: 0 20px;
  margin-top: 40px;
}

/* Individual Cards */
.cinematic-card {
  /* Static Card Style */
  width: 100%;
  height: 100%;
  min-height: 280px;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 30px;
  border-radius: 20px;
  background: #0D1117;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);

  /* NO Animations / Effects */
  transform: none !important;
  transition: none !important;
  box-shadow: none !important;

  /* Title Card Spans Full Width (Horizontal Banner) */
  &.title-card {
    grid-column: span 3;
    grid-row: auto;
    background: transparent;
    border: none;
    height: auto;
    min-height: auto;
    /* Allow it to be shorter */
    padding: 20px 0;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    text-align: left;
    box-shadow: none;

    .title-meta {
      text-align: right;
    }


    /* No Hover Effect */
    &:hover {
      transform: none;
      border-color: transparent;
    }
  }
}

/* Title Card Typography */
.cine-title {
  font-family: 'Playfair Display', serif;
  font-size: 64px;
  /* Slightly Reduced for Vertical Space */
  line-height: 1;
  letter-spacing: -2px;
  color: @nexus-text-primary;
  margin-bottom: 24px;
  text-shadow: 0 0 30px rgba(255, 255, 255, 0.2);
}

.cine-tagline {
  font-family: 'Space Mono', monospace;
  font-size: 14px;
  color: @nexus-green;
  letter-spacing: 4px;
  text-transform: uppercase;
  margin-bottom: 15px;
  opacity: 0.8;
}

.cine-subtitle {
  font-family: 'Inter', sans-serif;
  font-size: 18px;
  color: @nexus-text-secondary;
  font-weight: 300;
  letter-spacing: 1px;
}

/* Content Cards */
.cine-content {
  position: relative;
  z-index: 2;
}

.cine-icon {
  font-size: 48px;
  /* Smaller icon */
  margin-bottom: 20px;
  filter: drop-shadow(0 0 20px rgba(255, 255, 255, 0.1));
}

.cinematic-card h3 {
  font-family: 'Playfair Display', serif;
  font-size: 32px;
  /* Smaller title */
  color: white;
  margin-bottom: 5px;
  letter-spacing: -0.5px;
}

.cinematic-card h4 {
  font-family: 'Space Mono', monospace;
  font-size: 12px;
  color: @nexus-green;
  letter-spacing: 2px;
  text-transform: uppercase;
  margin-bottom: 15px;
  opacity: 0.8;
}

.cinematic-card p {
  font-size: 14px;
  color: @nexus-text-secondary;
  line-height: 1.6;
}

/* Progress bar hidden */
.cine-progress-container {
  display: none;
}

@media (max-width: 768px) {
  .horizontal-track {
    grid-template-columns: 1fr;
  }
}


/* Backgrounds / Gradients */
.cine-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  opacity: 0.1;
  transition: opacity 0.5s;
}

.cine-ai {
  grid-column: span 2;
  background: radial-gradient(circle at top right, rgba(236, 72, 153, 0.15), transparent 70%);
  border-color: rgba(236, 72, 153, 0.2);
}

.cine-combat {
  grid-column: span 1;
  background: radial-gradient(circle at bottom left, rgba(248, 113, 113, 0.15), transparent 70%);
  border-color: rgba(248, 113, 113, 0.2);
}

.cine-shield {
  grid-column: span 1;
  background: radial-gradient(circle at center, rgba(96, 165, 250, 0.15), transparent 70%);
  border-color: rgba(96, 165, 250, 0.2);
}

.cine-clan {
  grid-column: span 2;
  background: radial-gradient(circle at center, rgba(249, 115, 22, 0.15), transparent 70%);
  border-color: rgba(249, 115, 22, 0.2);
}

.cine-skill {
  grid-column: span 2;
  background: radial-gradient(circle at top left, rgba(6, 182, 212, 0.15), transparent 70%);
  border-color: rgba(6, 182, 212, 0.2);
}

.cine-bounty {
  grid-column: span 1;
  background: radial-gradient(circle at bottom right, rgba(234, 179, 8, 0.15), transparent 70%);
  border-color: rgba(234, 179, 8, 0.2);
}


/* Progress Bar */
.cine-progress-container {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  z-index: 20;
}

.cine-progress-bar {
  height: 100%;
  width: 0%;
  background: @nexus-green;
  box-shadow: 0 0 10px @nexus-green;
  will-change: width;
}

/* Mobile */
@media (max-width: 900px) {
  .cinematic-section {
    height: auto;
  }

  .sticky-wrapper {
    position: relative;
    height: auto;
    display: block;
  }

  .horizontal-track {
    display: flex;
    flex-direction: column;
    height: auto;
    padding: 40px 20px;
    gap: 40px;
    transform: none !important;
    /* Disable JS */
  }

  .cinematic-card {
    min-width: 100%;
    margin-right: 0;
    margin-bottom: 40px;
    height: auto;
    min-height: 50vh;
    padding: 40px;
    opacity: 1;
    /* Reset Active State */
    transform: none;
    filter: none;

    &.title-card {
      flex-direction: column;
      align-items: center;
      /* Center align on mobile */
      text-align: center;

      .title-meta {
        text-align: center;
        margin-top: 10px;
      }
    }
  }

  .cine-title {
    font-size: 64px;
  }

  .cinematic-card h3 {
    font-size: 48px;
  }

  .cine-progress-container {
    display: none;
  }

  .hero-section .nexus-title {
    font-size: 48px;
  }

  .ide-container {
    flex-direction: column;
  }

  .editor-pane {
    border-right: none;
    border-bottom: var(--nexus-border-width) solid #1F2937;
  }

  .preview-pane {
    min-height: 400px;
  }
}

/* IDE Showcase Section */
.ide-showcase-section {
  position: relative;
  width: 100%;
  min-height: 100vh;
  background: #020408;
  /* Dark, almost black to match image */
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 5vw;
  z-index: 20;
  /* Above cinematic scroll */
}

.ide-showcase-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 1400px;
  gap: 80px;
}

/* Text Side */
.showcase-text {
  flex: 0 0 45%;
}

.showcase-title {
  font-family: 'Playfair Display', serif;
  font-size: 48px;
  /* Increased from 38px */
  font-weight: 700;
  line-height: 1.1;
  margin-bottom: 24px;
  letter-spacing: -1px;
  color: white;
  text-shadow: 0 0 30px rgba(255, 255, 255, 0.2);
}

.showcase-subtitle {
  font-family: 'Inter', sans-serif;
  font-size: 18px;
  color: #94A3B8;
  margin-bottom: 40px;
  line-height: 1.6;
  max-width: 450px;
}

// Glass Sheet Component
.pro-glass-sheet {
  height: 100%; // Fill the container height
  background: var(--pro-bg-card);
  backdrop-filter: blur(var(--nexus-blur));
  border: var(--nexus-border-width) solid var(--pro-border);
  border-radius: 24px;
  padding: 40px;
  box-shadow: var(--nexus-shadow);
  transition: transform 0.3s ease, box-shadow 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    border-color: var(--nexus-primary);
    box-shadow: 0 40px 80px rgba(0, 0, 0, 0.5);
  }
}
.showcase-btn {
  background: #4ADE80;
  color: black;
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  font-size: 18px;
  padding: 16px 32px;
  border-radius: 50px;
  border: none;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(74, 222, 128, 0.2);
  }
}

/* Graphic Side */
.showcase-graphic {
  flex: 0 0 50%;
  position: relative;
}

.mockup-window {
  transform-style: preserve-3d;
  perspective: 1000px;
  background: #1E1E2E;
  /* Dark Purple Theme */
  border-radius: 12px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
  overflow: hidden;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  position: relative;
  font-family: 'Space Mono', monospace;
  height: 400px;
  display: flex;
  flex-direction: column;
}

/* Window Header */
.window-header {
  height: 48px;
  background: #252535;
  display: flex;
  align-items: center;
  padding: 0 20px;
  position: relative;
}

.dots {
  display: flex;
  gap: 8px;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;

  &.red {
    background: #FF5F56;
  }

  &.yellow {
    background: #FFBD2E;
  }

  &.green {
    background: #27C93F;
  }
}

.window-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  color: #A6ACCD;
  font-size: 13px;
}

.run-cmd {
  margin-left: auto;
  color: #A6ACCD;
  font-size: 12px;
  opacity: 0.6;
}

/* Window Body */
/* Window Body */
.window-body {
  flex: 1;
  overflow: hidden;
  display: flex;
  position: relative;
}

.window-sidebar {
  width: 60px;
  border-right: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 20px;
  gap: 20px;
}

.icon-box {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.1);
}

.window-code {
  flex: 1;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  position: relative;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: thin;
  /* Firefox */
  scrollbar-color: #4B5563 transparent;
}

.code-line {
  height: 12px;
  border-radius: 6px;
  opacity: 0.8;

  &.color-1 {
    background: #A78BFA;
  }

  /* Purple */
  &.color-2 {
    background: #4ADE80;
  }

  /* Green */
  &.color-3 {
    background: #60A5FA;
  }

  /* Blue */

  &.w-40 {
    width: 40%;
  }

  &.w-50 {
    width: 50%;
  }

  &.w-60 {
    width: 60%;
  }

  &.w-70 {
    width: 70%;
  }

  &.w-80 {
    width: 80%;
  }

  &.w-90 {
    width: 90%;
  }
}

.window-output {
  width: 120px;
  background: linear-gradient(180deg, #F472B6 0%, #7C3AED 100%);
  opacity: 0.8;
}

/* Cursor Element */
.collab-cursor {
  position: absolute;
  top: 45%;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 8px;
  z-index: 10;
  animation: floatCursor 4s ease-in-out infinite;
  filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.3));
}

.cursor-label.pro-status-pill, .pro-timer-pill, .pro-timeline-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 18px;
  border-radius: 40px;
  font-size: 13px;
  font-weight: 600;
  backdrop-filter: blur(var(--nexus-blur));
  background: var(--pro-bg-card);
  border: var(--nexus-border-width) solid var(--pro-border);
}
.cursor-label {
  background: #E11D48;
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  font-family: 'Inter', sans-serif;
}

@keyframes floatCursor {

  0%,
  100% {
    transform: translate(0, 0);
  }

  50% {
    transform: translate(10px, 15px);
  }
}

/* Floating Run Button in Panel */
.float-run-btn {
  position: absolute;
  right: 20px;
  top: 70px;
  /* Below sidebar top */
  background: rgba(255, 255, 255, 0.05);
  color: #4ADE80;
  border: var(--nexus-border-width) solid #4ADE80;
  padding: 6px 16px;
  border-radius: 16px;
  font-size: 12px;
  z-index: 5;
}

/* Mobile Responsive IDE */
@media (max-width: 900px) {
  .ide-showcase-container {
    flex-direction: column;
    padding: 20px;
    gap: 40px;
  }

  .showcase-text {
    flex: 0 0 auto;
    text-align: center;
  }

  .showcase-title {
    font-size: 36px;
  }

  .showcase-subtitle {
    margin: 0 auto 30px;
  }

  .showcase-graphic {
    width: 100%;
  }

  .window-body {
    height: 280px;
  }
}

/* AI Mentor Section */
.ai-mentor-section {
  width: 100%;
  background: #0B0E14;
  /* Slightly different dark */
  padding: 120px 5vw;
  color: white;
}

.mentor-container {
  max-width: 1200px;
  margin: 0 auto;
}

.mentor-header {
  text-align: center;
  max-width: 800px;
  margin: 0 auto 80px;
}

.tag-pill {
  display: inline-block;
  color: @nexus-green;
  font-family: 'Space Mono', monospace;
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 2px;
  padding: 8px 16px;
  border: var(--nexus-border-width) solid rgba(74, 222, 128, 0.2);
  border-radius: 20px;
  margin-bottom: 24px;
  background: rgba(74, 222, 128, 0.05);
}

.mentor-heading {
  font-family: 'Playfair Display', serif;
  font-size: 48px;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 24px;
  color: white;
  text-shadow: 0 0 30px rgba(255, 255, 255, 0.2);
}

.mentor-header h2 {
  font-family: 'Playfair Display', serif;
  font-size: 48px;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 24px;
  color: white;
  text-shadow: 0 0 30px rgba(255, 255, 255, 0.2);
}

.mentor-header p {
  font-family: 'Inter', sans-serif;
  font-size: 18px;
  color: #94A3B8;
  line-height: 1.6;
}

/* Grid */
.mentor-steps-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 40px;
}

.step-card {
  background: #151921;
  padding: 40px;
  border-radius: 24px;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  transition: transform 0.3s, box-shadow 0.3s;

  &:hover {
    transform: translateY(-10px);
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
    border-color: rgba(74, 222, 128, 0.2);
  }
}

.step-num {
  font-family: 'Inter', sans-serif;
  font-size: 64px;
  font-weight: 800;
  margin-bottom: 24px;
  background: linear-gradient(135deg, @nexus-green 0%, #3B82F6 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  opacity: 0.8;
}

.step-card h3 {
  font-family: 'Inter', sans-serif;
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 16px;
  color: white;
}

.step-card p {
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  color: #94A3B8;
  line-height: 1.5;
}

/* Mobile */
@media (max-width: 900px) {
  .mentor-steps-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .mentor-header h2 {
    font-size: 32px;
  }
}



.nexus-title {
  font-family: 'Playfair Display', serif;
  font-size: 64px;
  font-weight: 700;
  margin-bottom: 10px;
  color: white;
  text-shadow: 0 0 30px rgba(255, 255, 255, 0.2);
}



/* The Void (Final CTA) */
.void-section {
  padding: 120px 20px;
  text-align: center;
  position: relative;
  overflow: hidden;
  /* background: #000;  Keep transparent for global nebula or force black? User reverted global. */
  /* User REVERTED global, so we need a background here. Let's go Stark Black */
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.void-title {
  font-family: 'Space Mono', monospace;
  font-size: 80px;
  font-weight: 700;
  color: white;
  letter-spacing: -4px;
  position: relative;
  display: inline-block;
  margin-bottom: 20px;
}

/* Glitch Effect */
.void-title::before,
.void-title::after {
  content: attr(data-text);
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: #000;
}

.void-title::before {
  left: 2px;
  text-shadow: -1px 0 #ff00c1;
  clip: rect(44px, 450px, 56px, 0);
  animation: glitch-anim 5s infinite linear alternate-reverse;
}

.void-title::after {
  left: -2px;
  text-shadow: -1px 0 #00fff9;
  clip: rect(44px, 450px, 56px, 0);
  animation: glitch-anim2 5s infinite linear alternate-reverse;
}

@keyframes glitch-anim {
  0% {
    clip: rect(30px, 9999px, 10px, 0);
  }

  20% {
    clip: rect(50px, 9999px, 80px, 0);
  }

  40% {
    clip: rect(10px, 9999px, 90px, 0);
  }

  60% {
    clip: rect(80px, 9999px, 20px, 0);
  }

  80% {
    clip: rect(20px, 9999px, 60px, 0);
  }

  100% {
    clip: rect(60px, 9999px, 40px, 0);
  }
}

@keyframes glitch-anim2 {
  0% {
    clip: rect(10px, 9999px, 80px, 0);
  }

  20% {
    clip: rect(80px, 9999px, 10px, 0);
  }

  40% {
    clip: rect(30px, 9999px, 50px, 0);
  }

  60% {
    clip: rect(90px, 9999px, 20px, 0);
  }

  80% {
    clip: rect(20px, 9999px, 60px, 0);
  }

  100% {
    clip: rect(50px, 9999px, 30px, 0);
  }
}

.void-subtitle {
  font-family: 'Inter', sans-serif;
  color: #52525B;
  font-size: 18px;
  margin-bottom: 50px;
  letter-spacing: 2px;
  text-transform: uppercase;
}

.void-btn {
  background: white;
  color: black;
  border: none;
  padding: 20px 60px;
  font-family: 'Space Mono', monospace;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 2px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: all 0.2s;
}

.void-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 0 30px rgba(255, 255, 255, 0.5);
}

.void-btn:active {
  transform: scale(0.95);
}


/* Nexus Alliance Section (Legendary Design) */
.nexus-alliance-section {
  position: relative;
  padding: 150px 20px;
  background: #020408;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  z-index: 2;
  /* Content Layer */
}

.alliance-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background:
    radial-gradient(circle at 10% 90%, rgba(59, 130, 246, 0.15) 0%, transparent 60%),
    radial-gradient(circle at 90% 10%, rgba(168, 85, 247, 0.15) 0%, transparent 60%);
  pointer-events: none;
  z-index: 1;
}

.alliance-container {
  position: relative;
  z-index: 2;
  max-width: 1200px;
  width: 100%;
}

.alliance-title {
  font-family: 'Playfair Display', serif;
  font-size: 72px;
  font-weight: 700;
  color: white;
  margin-bottom: 20px;
  letter-spacing: -2px;
  text-shadow: 0 0 50px rgba(59, 130, 246, 0.5);
}

.alliance-subtitle {
  font-family: 'Inter', sans-serif;
  font-size: 20px;
  color: #94A3B8;
  margin-bottom: 80px;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

.alliance-cards-grid {
  display: flex;
  gap: 30px;
  justify-content: center;
  flex-wrap: wrap;
}

.alliance-card {
  flex: 1;
  min-width: 300px;
  background: rgba(255, 255, 255, 0.03);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  padding: 40px;
  border-radius: 20px;
  transition: transform 0.4s ease, border-color 0.4s ease;
  backdrop-filter: blur(10px);
}

.alliance-card:hover {
  transform: translateY(-10px);
  border-color: rgba(59, 130, 246, 0.5);
  background: rgba(255, 255, 255, 0.05);
}

.alliance-card.highlight {
  border-color: rgba(255, 255, 255, 0.1);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.02));
  transform: scale(1.05);
}

.alliance-card.highlight:hover {
  transform: scale(1.05) translateY(-10px);
}

.ac-icon {
  font-size: 48px;
  margin-bottom: 24px;
}

.alliance-card h3 {
  font-family: 'Playfair Display', serif;
  font-size: 24px;
  color: white;
  margin-bottom: 16px;
}

.alliance-card p {
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  color: #94A3B8;
  line-height: 1.6;
}

.alliance-btn {
  margin-top: 80px;
  background: transparent;
  color: white;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.2);
  padding: 20px 40px;
  font-family: 'Space Mono', monospace;
  font-size: 14px;
  letter-spacing: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.alliance-btn:hover {
  background: white;
  color: black;
  box-shadow: 0 0 40px rgba(255, 255, 255, 0.3);
}



/* AI Mentor Section */
.ai-mentor-section {
  width: 100%;
  background: #0B0E14;
  /* Slightly different dark */
  padding: 120px 5vw;
  color: white;
  display: flex;
  justify-content: center;
}

.mentor-container.split-layout {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 1200px;
  gap: 80px;
}

.mentor-heading {
  font-family: 'Inter', sans-serif;
  font-size: 38px;
  font-weight: 900;
  line-height: 1.1;
  margin-bottom: 24px;
  letter-spacing: -1px;
  background: linear-gradient(to right, #60A5FA, #A78BFA);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* Left: Graphic (Chat Window) */
.mentor-graphic {
  flex: 0 0 50%;
}

.chat-window {
  transform-style: preserve-3d;
  perspective: 1000px;
  background: #1E1E2E;
  border-radius: 20px;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6);
  overflow: hidden;
  font-family: 'Inter', sans-serif;
  min-height: 400px;
  display: flex;
  flex-direction: column;
}

.chat-header {
  padding: 16px 24px;
  background: #27272A;
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  display: flex;
  align-items: center;
  gap: 16px;
}

.chat-title {
  color: #E4E4E7;
  font-size: 14px;
  font-weight: 500;
}

.chat-body {
  padding: 24px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.message {
  display: flex;
  gap: 12px;
  max-width: 85%;
  font-size: 14px;
  line-height: 1.5;

  &.user {
    align-self: flex-end;
    background: #3B82F6;
    color: white;
    padding: 12px 16px;
    border-radius: 12px 12px 0 12px;
  }

  &.ai {
    align-self: flex-start;
  }
}

.ai-avatar {
  width: 32px;
  height: 32px;
  background: @nexus-green;
  color: black;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 12px;
  flex-shrink: 0;
}

.msg-content {
  background: #27272A;
  padding: 16px;
  border-radius: 0 12px 12px 12px;
  color: #D4D4D8;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.code-snippet {
  background: #000;
  padding: 8px 12px;
  border-radius: 6px;
  font-family: 'Space Mono', monospace;
  font-size: 12px;
  border-left: var(--nexus-border-width) solid @nexus-green;
}

/* Typing Animation */
.typing span {
  display: inline-block;
  animation: typing 1.4s infinite ease-in-out both;
  margin: 0 2px;
  font-size: 20px;
  line-height: 10px;
  color: #71717A;
}

.typing span:nth-child(1) {
  animation-delay: -0.32s;
}

.typing span:nth-child(2) {
  animation-delay: -0.16s;
}

@keyframes typing {

  0%,
  80%,
  100% {
    transform: scale(0);
  }

  40% {
    transform: scale(1);
  }
}


/* Right: Text Content */
.mentor-text {
  flex: 0 0 45%;
}

.mentor-desc {
  margin-bottom: 40px;
  font-size: 18px;
  color: #A1A1AA;
}

/* Vertical Steps List */
.mentor-steps-list {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.list-item {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.item-icon {
  width: 40px;
  height: 40px;
  background: rgba(74, 222, 128, 0.1);
  color: @nexus-green;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Space Mono', monospace;
  font-weight: 700;
  font-size: 16px;
  flex-shrink: 0;
  border: var(--nexus-border-width) solid rgba(74, 222, 128, 0.2);
}

.item-content h3 {
  font-family: 'Inter', sans-serif;
  font-size: 18px;
  font-weight: 600;
  color: white;
  margin-bottom: 4px;
}

.item-content p {
  font-size: 15px;
  color: #71717A;
}

/* Mobile */
@media (max-width: 900px) {
  .mentor-container.split-layout {
    flex-direction: column-reverse;
    /* Text first on mobile? Or graphic? Standard is Vertical */
    gap: 40px;
  }

  .mentor-graphic,
  .mentor-text {
    flex: 0 0 auto;
    width: 100%;
  }

  .mentor-text {
    text-align: center;
  }

  .mentor-steps-list {
    text-align: left;
  }
}

/* Online Compiler Section (New) */
.compiler-container.split-layout {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 1200px;
  gap: 80px;
}

.compiler-text {
  flex: 0 0 45%;
}

.compiler-graphic {
  flex: 0 0 50%;
}

.compiler-features {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-top: 30px;
}

.feature-item {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.check-icon {
  width: 24px;
  height: 24px;
  background: rgba(74, 222, 128, 0.1);
  color: @nexus-green;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  flex-shrink: 0;
  border: var(--nexus-border-width) solid rgba(74, 222, 128, 0.2);
}

.feature-item p {
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  color: #94A3B8;
  line-height: 1.5;
  margin: 0;
}

/* Simplified Mockup for Compiler */
.compiler-mockup {
  height: auto;
  /* Let content dictate or set equal to others */
  min-height: 400px;
  /* Match standard window height */
}

/* Reusing .window-sidebar from standard styles */

.full-body {
  height: 380px;
  /* Standard height */
  position: relative;
  background: #18181B;
  /* Darker inner */
  display: flex;
  align-items: stretch;
}

/* Terminal Theme */
.terminal-theme {
  display: flex;
  /* Override sidebar flex */
  flex-direction: column;
  justify-content: space-between;
  padding: 0;
  position: relative;
  overflow: hidden;
}

.terminal-content {
  padding: 30px;
  font-family: 'Space Mono', monospace;
  font-size: 14px;
  /* color: #A6ACCD; */
  color: #D4D4D8;
  display: flex;
  flex-direction: column;
  gap: 12px;
  z-index: 2;
}

.term-line {
  display: flex;
  gap: 10px;
}

.prompt {
  color: @nexus-green;
  font-weight: 700;
}

.cmd {
  color: white;
}

.success {
  color: #4ADE80;
}

.output {
  color: #94A3B8;
  padding-left: 20px;
}

.cursor {
  display: inline-block;
  width: 10px;
  height: 20px;
  background: #A6ACCD;
  animation: blink 1s step-end infinite;
}

@keyframes blink {

  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0;
  }
}

/* Language Badges */
.lang-badges {
  display: flex;
  justify-content: center;
  gap: 20px;
  padding: 20px;
  background: rgba(0, 0, 0, 0.2);
  border-top: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  margin-top: auto;
}

.badge {
  padding: 8px 16px;
  border-radius: 20px;
  font-family: 'Space Mono', monospace;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  transition: transform 0.3s;
  cursor: default;
}

.badge:hover {
  transform: translateY(-5px);
}

.badge.cpp {
  border-color: #00599C;
  color: #60A5FA;
}

.badge.py {
  border-color: #306998;
  color: #FFD43B;
}

.badge.js {
  border-color: #F7DF1E;
  color: #F7DF1E;
}

.badge.java {
  border-color: #f89820;
  color: #f89820;
}

.code-content-full {
  flex: 1;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  opacity: 0.5;
  /* Dimmed background code */
  position: relative;
}

.play-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(2px);
  z-index: 5;
}

.play-icon {
  width: 80px;
  /* Larger */
  height: 80px;
  background: @nexus-green;
  color: black;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  box-shadow: 0 0 30px rgba(74, 222, 128, 0.4);
  transition: transform 0.3s;
  cursor: pointer;
}

.compiler-mockup:hover .play-icon {
  transform: scale(1.1);
}

@media (max-width: 900px) {
  .compiler-container.split-layout {
    flex-direction: column;
    gap: 40px;
  }

  .compiler-text,
  .compiler-graphic {
    flex: 0 0 auto;
    width: 100%;
  }
}

/* Education Section */
.education-container.split-layout {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 1200px;
  gap: 80px;
}

.education-graphic {
  flex: 0 0 50%;
}

.education-text {
  flex: 0 0 45%;
}

/* Dashboard Mockup Styles */
.dashboard-mockup {
  height: auto;
  min-height: 400px;
}

.dashboard-theme {
  height: 380px;
  background: #18181B;
  display: flex;
}

.dash-sidebar {
  width: 160px;
  background: rgba(255, 255, 255, 0.03);
  border-right: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  padding: 24px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sidebar-item {
  color: #94A3B8;
  font-size: 13px;
  font-family: 'Inter', sans-serif;
  padding: 8px 12px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.sidebar-item.active {
  background: rgba(59, 130, 246, 0.1);
  color: #60A5FA;
}

.icon {
  font-size: 16px;
}

.dash-content {
  flex: 1;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.dash-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dash-header h4 {
  color: white;
  margin: 0;
  font-family: 'Inter', sans-serif;
  font-weight: 600;
}

.badge.active {
  background: rgba(74, 222, 128, 0.1);
  color: #4ADE80;
  border: var(--nexus-border-width) solid rgba(74, 222, 128, 0.2);
  padding: 4px 12px;
  font-size: 11px;
}

.progress-card {
  background: #27272A;
  /* Card bg */
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.student-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #3F3F46;
  color: #D4D4D8;
  font-size: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}

.bar-container {
  flex: 1;
  height: 6px;
  background: #3F3F46;
  border-radius: 3px;
  overflow: hidden;
}

.bar {
  height: 100%;
  background: linear-gradient(90deg, #60A5FA, #3B82F6);
  border-radius: 3px;
}

.grade {
  color: white;
  font-family: 'Space Mono', monospace;
  font-size: 12px;
  width: 32px;
  text-align: right;
}

.stats-row {
  display: flex;
  gap: 16px;
}

.stat-box {
  flex: 1;
  background: #27272A;
  padding: 16px;
  border-radius: 12px;
}

.stat-box h5 {
  color: #94A3B8;
  margin: 0 0 8px 0;
  font-size: 12px;
}

.stat-val {
  color: white;
  font-size: 20px;
  font-weight: 700;
  font-family: 'Space Mono', monospace;
}

@media (max-width: 900px) {
  .education-container.split-layout {
    flex-direction: column-reverse;
    gap: 40px;
  }

  .education-text,
  .education-graphic {
    flex: 0 0 auto;
    width: 100%;
    margin-top: 0 !important;
    /* Reset specific spacing */
  }

  .dash-sidebar {
    display: none;
    /* Simplify on mobile */
  }
}

/* Enhanced Education Styling */
.edu-title {
  font-size: 38px !important;
  /* Bigger as requested */
  line-height: 1.1;
  background: linear-gradient(to right, #60A5FA, #A78BFA);
  /* Blue-Purple Gradient */
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 30px;
}

/* Student Table */
.student-table {
  background: #27272A;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  position: relative;
  z-index: 1;
}

.table-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  align-items: center;
  padding: 8px 0;
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
}

.table-row:last-child {
  border-bottom: none;
}

.table-row.head {
  font-size: 12px;
  color: #94A3B8;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-family: 'Space Mono', monospace;
  padding-bottom: 12px;
}

.st-name {
  display: flex;
  align-items: center;
  gap: 10px;
  color: white;
  font-size: 14px;
  font-weight: 500;
}

.avatar.small {
  width: 28px;
  height: 28px;
  font-size: 10px;
}

.st-val {
  color: #D4D4D8;
  font-family: 'Space Mono', monospace;
  font-size: 13px;
}

.st-grade {
  color: #4ADE80;
  font-weight: 700;
  font-family: 'Space Mono', monospace;
  text-align: right;
}

/* Floating Widgets */
.dash-content {
  position: relative;
  /* For absolute widgets */
  /* Ensure padding for overlapping */
}

.floating-widget {
  position: absolute;
  background: rgba(30, 30, 46, 0.95);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
  padding: 16px;
  z-index: 10;
  backdrop-filter: blur(8px);
  width: 200px;
}

.widget-head {
  font-family: 'Space Mono', monospace;
  font-size: 11px;
  color: #94A3B8;
  text-transform: uppercase;
  margin-bottom: 10px;
}

/* Analytics Widget Position */
.analytics-widget {
  bottom: 20px;
  right: 20px;
}

.mini-chart {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  height: 60px;
}

.chart-bar {
  flex: 1;
  background: #3B82F6;
  border-radius: 2px 2px 0 0;
  opacity: 0.8;
}

/* Assignment Widget Position */
.assignment-widget {
  bottom: 140px;
  /* Above analytics */
  right: -40px;
  /* Floating slightly out */
  border-left: var(--nexus-border-width) solid #F59E0B;
}

.assign-title {
  color: white;
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 4px;
}

.assign-meta {
  color: #F59E0B;
  /* Amber */
  font-size: 11px;
}

@media (max-width: 900px) {

  .widget-head,
  .floating-widget {
    position: relative;
    bottom: auto;
    right: auto;
    width: 100%;
    margin-top: 20px;
  }
}

/* Interactive Dashboard Views */
.tab-view {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%;
  position: relative;
}

.full-list {
  overflow-y: auto;
  max-height: 280px;
  /* Scrollbar styling */
  scrollbar-width: thin;
  scrollbar-color: #3F3F46 #27272A;
}

.full-list::-webkit-scrollbar {
  width: 6px;
}

.full-list::-webkit-scrollbar-thumb {
  background: #3F3F46;
  border-radius: 3px;
}

.assign-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.static-assign {
  position: relative;
  /* Not floating */
  width: 100%;
  background: #27272A;
  box-shadow: none;
  border-left: var(--nexus-border-width) solid #60A5FA;
}

.big-chart {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  height: 200px;
  padding: 20px 0;
  border-bottom: var(--nexus-border-width) solid #3F3F46;
}

.big-chart .chart-bar {
  flex: 1;
  border-radius: 4px 4px 0 0;
  background: linear-gradient(to top, #3B82F6, #60A5FA);
}

/* FAQ SECTION STYLES */
.faq-wrap {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.faq-head {
  text-align: center;
  font-family: 'Space Mono', monospace;
  font-size: 24px;
  color: #94A3B8;
  margin-bottom: 60px;
  letter-spacing: 2px;
  text-transform: uppercase;
}

.faq-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.faq-card {
  background: rgba(39, 39, 42, 0.4);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(5px);
}

.faq-card:hover {
  background: rgba(39, 39, 42, 0.8);
  border-color: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}

.faq-card.active {
  border-color: @nexus-green;
  background: rgba(24, 24, 27, 0.9);
  box-shadow: 0 0 20px rgba(74, 222, 128, 0.1);
}

.faq-top {
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  position: relative;
}

.faq-id {
  font-family: 'Space Mono', monospace;
  font-size: 14px;
  color: #52525B;
  font-weight: 700;
}

.faq-card.active .faq-id {
  color: @nexus-green;
}

.faq-q {
  flex: 1;
  color: #E4E4E7;
  font-size: 16px;
  font-family: 'Inter', sans-serif;
  font-weight: 500;
  line-height: 1.4;
}

.faq-toggle {
  width: 20px;
  height: 20px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.t-line {
  position: absolute;
  width: 100%;
  height: 2px;
  background: #71717A;
  transition: transform 0.3s;
}

.t-line.v {
  transform: rotate(90deg);
}

.faq-card.active .t-line.v {
  transform: rotate(0deg);
}

.faq-card.active .t-line {
  background: @nexus-green;
}

.faq-body {
  overflow: hidden;
  transition: max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.faq-body p {
  padding: 0 24px 24px 58px;
  color: #A1A1AA;
  font-size: 14px;
  line-height: 1.6;
  margin: 0;
}

@media (max-width: 900px) {
  .faq-grid {
    grid-template-columns: 1fr;
  }
}

/* NEXUS FOOTER STYLES */
.nexus-footer {
  // margin-top: 30px;
  /* Space ABOVE the line */
  padding-top: 30px;
  /* Space BELOW the line */
  background: #000;
  border-top: var(--nexus-border-width) solid @nexus-green;
  box-shadow: 0 -4px 20px rgba(74, 222, 128, 0.2);
  color: #A1A1AA;
  position: relative;
  overflow: hidden;
}

/* Ticker Removed */

@keyframes tick-scroll {
  0% {
    transform: translateX(0);
  }

  100% {
    transform: translateX(-50%);
  }
}

/* Main Grid */
.footer-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0px 20px 40px 20px;
  /* Reduced top padding from 80px to 0, bottom to 40px */
}

.footer-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1.5fr;
  gap: 40px;
}

/* Brand Col */
.f-logo {
  font-family: 'Righteous', cursive;
  font-size: 28px;
  color: #fff;
  margin-bottom: 20px;
}

.n-highlight {
  color: @nexus-green;
}

.f-desc {
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 24px;
  max-width: 300px;
}

.sys-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: rgba(74, 222, 128, 0.1);
  border: var(--nexus-border-width) solid rgba(74, 222, 128, 0.2);
  border-radius: 99px;
  font-family: 'Space Mono', monospace;
  font-size: 11px;
  color: @nexus-green;
}

.sys-dot {
  width: 6px;
  height: 6px;
  background: @nexus-green;
  border-radius: 50%;
  box-shadow: 0 0 8px @nexus-green;
}

/* Nav Cols */
.f-head {
  font-family: 'Space Mono', monospace;
  font-size: 14px;
  color: #fff;
  margin-bottom: 24px;
  letter-spacing: 1px;
}

.f-links {
  list-style: none;
  padding: 0;
  margin: 0;
}

.f-links li {
  margin-bottom: 12px;
}

.f-links a {
  color: #A1A1AA;
  text-decoration: none;
  font-family: 'Consolas', monospace;
  /* Terminal vibe */
  font-size: 13px;
  transition: all 0.2s;
}

.f-links a:hover {
  text-decoration: none;
  color: @nexus-green;
  padding-left: 5px;
}

/* Newsletter Col */
.f-sm {
  font-size: 13px;
  margin-bottom: 16px;
}

.cmd-input-group {
  display: flex;
  background: #000;
  border: var(--nexus-border-width) solid #3F3F46;
  border-radius: 4px;
  padding: 8px 12px;
  align-items: center;
  margin-bottom: 24px;
}

.cmd-prompt {
  color: @nexus-green;
  margin-right: 8px;
  font-weight: bold;
}

.cmd-input {
  background: transparent;
  border: none;
  color: #fff;
  font-family: 'Space Mono', monospace;
  font-size: 13px;
  width: 100%;
  outline: none;
}

.cmd-btn {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: #fff;
  font-size: 10px;
  padding: 4px 8px;
  border-radius: 2px;
  cursor: pointer;
}

.cmd-btn:hover {
  background: @nexus-green;
  color: #000;
}

/* Socials */
.social-grid {
  display: flex;
  gap: 12px;
}

.s-icon {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: var(--nexus-border-width) solid #3F3F46;
  border-radius: 4px;
  color: #fff;
  text-decoration: none;
  font-family: 'Space Mono', monospace;
  font-size: 12px;
  transition: all 0.2s;
}

.s-icon:hover {
  border-color: @nexus-green;
  box-shadow: 0 0 10px rgba(74, 222, 128, 0.2);
  color: @nexus-green;
}

/* Bottom Bar */
.footer-btm {
  border-top: var(--nexus-border-width) solid #27272A;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  max-width: 1200px;
  margin: 0 auto;
  font-family: 'Space Mono', monospace;
  font-size: 11px;
  color: #52525B;
}

@media (max-width: 900px) {
  .footer-grid {
    grid-template-columns: 1fr;
    gap: 40px;
  }
}
</style>
