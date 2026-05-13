import { SolutionsStore } from './solutions/store';
import { NoidRunner } from './noids/runner';
import { generateIndianNoidIdentity, NoidIdentity } from './noids/names';
import axios from 'axios';
import * as dotenv from 'dotenv';

dotenv.config();

const ADMIN_API_BASE = process.env.ADMIN_API_BASE || 'http://localhost:8000/api/admin/noid';

export class Scheduler {
  private solutions: SolutionsStore;
  private noids: Map<string, NoidRunner> = new Map();
  private pollInterval: number = 30000; // 30 seconds
  private config: any = { is_active: false, creation_rate_per_hour: 0, submission_rate_per_hour: 0 };
  private lastCreationTime: number = Date.now() - 3600000;
  private dailyCommentCount: number = 0;
  private lastCommentResetDay: string = new Date().toISOString().slice(0, 10);
  private loggerInterval: any;

  constructor() {
    this.solutions = new SolutionsStore();
  }

  async start() {
    console.log('Scheduler started. Waiting for backend...');
    await this.waitForBackend();
    console.log('Backend is reachable. Polling config...');
    await this.pollConfig();

    // Pre-validate solution files against backend problem bank
    console.log('[Scheduler] Syncing solution IDs against backend...');
    await NoidRunner.syncSolutionIds(this.solutions);

    const loadExistingNoids = process.env.NOID_LOAD_EXISTING === 'true';
    if (loadExistingNoids) {
      await this.loadExistingNoids();
    } else {
      console.log('[Scheduler] NOID_LOAD_EXISTING is disabled; skipping DB user preload to avoid auth churn.');
    }
    
    // Set up polling loop
    setInterval(() => this.pollConfig(), this.pollInterval);

    // Periodic reload of noids to catch anyone created by other instances or manually
    if (loadExistingNoids) {
      setInterval(() => this.loadExistingNoids(), 300000); // Every 5 minutes
    }

    // Start behavior loops
    this.runCreationLoop();
    this.runSubmissionLoop();
    
    // Watchdog logger
    this.loggerInterval = setInterval(() => {
      console.log(`[Watchdog] Active Noids: ${this.noids.size}. Config: Active=${this.config.is_active}, Daily Limit=${this.config.daily_creation_limit}`);
    }, 60000); // Every minute

    // Ratio telemetry logger - every 10 minutes
    const telemetryIntervalMs = Number(process.env.NOID_TELEMETRY_INTERVAL_MS || 600000);
    setInterval(() => {
      const stats = NoidRunner.getLanguageStats();
      const total = stats.Python3 + stats['C++'] + stats.Java;
      if (total > 0) {
        const pyPct = ((stats.Python3 / total) * 100).toFixed(1);
        const cppPct = ((stats['C++'] / total) * 100).toFixed(1);
        const javaPct = ((stats.Java / total) * 100).toFixed(1);
        const quarantined = NoidRunner.getQuarantinedProblemCount();
        const invalidCount = NoidRunner.getInvalidProblemCount();
        console.log(`[Telemetry] Python: ${pyPct}% | C++: ${cppPct}% | Java: ${javaPct}% (${total} total submissions) | Quarantined: ${quarantined} | Invalid: ${invalidCount}`);
      } else {
        console.log('[Telemetry] No submissions recorded yet.');
      }
    }, telemetryIntervalMs);
  }

  private async waitForBackend() {
    const maxRetries = Number(process.env.NOID_BACKEND_MAX_RETRIES || 30);
    const retryIntervalMs = Number(process.env.NOID_BACKEND_RETRY_INTERVAL_MS || 5000);
    const healthUrl = `${ADMIN_API_BASE}/config/`;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        await axios.get(healthUrl, {
          headers: { 'X-Noid-Token': process.env.NOID_TOKEN || 'nexuscode-noid-secret-123' },
          timeout: 5000
        });
        console.log(`[Startup] Backend reachable on attempt ${attempt}.`);
        return;
      } catch (err: any) {
        const errMsg = err?.code || err?.message || '';
        console.log(`[Startup] Backend not ready (attempt ${attempt}/${maxRetries}): ${errMsg}. Retrying in ${retryIntervalMs / 1000}s...`);
        await new Promise(resolve => setTimeout(resolve, retryIntervalMs));
      }
    }

    console.error(`[Startup] Backend did not become reachable after ${maxRetries} attempts. Proceeding anyway...`);
  }

  private async loadExistingNoids() {
    const PAGE_SIZE = 250;
    const activePercent = Number(process.env.NOID_ACTIVE_PERCENT || 50);
    const clampedPercent = Math.max(0, Math.min(100, activePercent));
    const headers = { 'X-Noid-Token': process.env.NOID_TOKEN || 'nexuscode-noid-secret-123' };
    const skillLevels: Array<'Beginner' | 'Intermediate' | 'Expert'> = ['Beginner', 'Intermediate', 'Expert'];

    try {
      // Step 1: Fetch all noid users via pagination
      let allUsers: any[] = [];
      let offset = 0;
      let totalInDb = 0;

      while (true) {
        const resp = await axios.get(`${ADMIN_API_BASE}/list/?limit=${PAGE_SIZE}&offset=${offset}`, { headers });
        const data = resp?.data?.data;
        if (!data || !data.results || data.results.length === 0) break;

        allUsers = allUsers.concat(data.results);
        totalInDb = data.total || allUsers.length;
        offset += PAGE_SIZE;

        if (allUsers.length >= totalInDb) break;
      }

      if (allUsers.length === 0) {
        console.log('[Scheduler] No existing noids found in DB.');
        return;
      }

      // Step 2: Determine how many to activate
      const targetActive = Math.round(allUsers.length * (clampedPercent / 100));
      console.log(`[Scheduler] Fetched ${allUsers.length}/${totalInDb} noids from DB. Activating ${clampedPercent}% = ${targetActive} noids.`);

      // Step 3: Shuffle deterministically based on the day so the active set rotates daily
      const daySeed = new Date().toISOString().slice(0, 10); // '2026-03-01'
      const shuffled = allUsers
        .map(u => ({ user: u, sort: this.hashCode(`${u.username}:${daySeed}`) }))
        .sort((a, b) => a.sort - b.sort)
        .map(x => x.user);

      const selectedUsers = shuffled.slice(0, targetActive);

      // Step 4: Load selected users as NoidRunners
      let loadedCount = 0;
      const totalToLoad = selectedUsers.length;
      for (let i = 0; i < totalToLoad; i++) {
        const user = selectedUsers[i];
        if (!this.noids.has(user.username)) {
          const password = user.username;
          const identity: NoidIdentity = {
            username: user.username,
            password: password,
            email: user.email,
            realName: user.real_name,
            displayName: user.real_name,
            bio: 'Active Noid bot account',
            skillLevel: skillLevels[Math.abs(this.hashCode(user.username)) % skillLevels.length]
          };

          const runner = new NoidRunner(identity, this.solutions, this.config);
          runner.setInitialAuthDelay(0);
          // Stagger initial submissions evenly across first 30 minutes to prevent burst
          const staggerWindowMs = Number(process.env.NOID_STAGGER_WINDOW_MS || 1800000);
          const staggerOffsetMs = Math.floor((i / totalToLoad) * staggerWindowMs);
          runner.setInitialSubmissionDelay(staggerOffsetMs);

          this.noids.set(user.username, runner);
          if (this.config.is_active) {
            void runner.runBehavior();
          }
          loadedCount++;
        }
      }

      if (loadedCount > 0) {
        console.log(`[Scheduler] Loaded ${loadedCount} new noids into memory. Total active: ${this.noids.size}.`);
      }
    } catch (err) {
      console.error('[Scheduler] Error loading existing noids:', err);
    }
  }

  private hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0; // Convert to 32-bit integer
    }
    return hash;
  }

  private async pollConfig() {
    try {
      const resp = await axios.get(`${ADMIN_API_BASE}/config/`, {
        headers: {
          'X-Noid-Token': process.env.NOID_TOKEN || 'nexuscode-noid-secret-123'
        }
      });
      if (resp.data && resp.data.data) {
        this.config = resp.data.data;
        console.log(`[Scheduler] Polled config: Active=${this.config.is_active}, CommunityActive=${this.config.community_noid_active}, DailyLimit=${this.config.daily_creation_limit}, DailyCommentLimit=${this.config.daily_comment_limit}, ConcurrentMax=${this.config.max_concurrent_noids}`);
        this.checkAndResetDailyMetrics();
      }
    } catch (err) {
      console.error('[Scheduler] Error polling config:', err);
    }
  }

  private async runCreationLoop() {
    while (true) {
      if (this.config.daily_creation_limit > 0) {
        const dailyLimit = Number(this.config.daily_creation_limit);
        if (!Number.isFinite(dailyLimit) || dailyLimit <= 0) {
          await new Promise(resolve => setTimeout(resolve, 10000));
          continue;
        }

        if (this.noids.size >= (this.config.max_concurrent_noids || 50)) {
           await new Promise(resolve => setTimeout(resolve, 10000));
           continue;
        }

        // Space out over 2 hours instead of 24 for the first 100 noids to build up faster
        const timeWindow = this.noids.size < 100 ? (2 * 3600 * 1000) : (24 * 3600 * 1000);
        const interval = timeWindow / dailyLimit;
        const nextAllowedCreationAt = this.lastCreationTime + interval;
        const now = Date.now();

        if (now < nextAllowedCreationAt) {
          const remaining = nextAllowedCreationAt - now;
          await new Promise(resolve => setTimeout(resolve, Math.min(5000, remaining)));
          continue;
        }

        const waitTime = Math.max(1000, interval);
        
        const identity = generateIndianNoidIdentity();
        const runner = new NoidRunner(identity, this.solutions, this.config, {
          canPost: () => this.canPostComment(),
          notePosted: () => this.noteCommentPosted()
        });
        runner.setInitialAuthDelay(0);
        
        this.noids.set(identity.username, runner);
        void runner.runBehavior();
        this.lastCreationTime = Date.now();
        console.log(`[Scheduler] Spawning Noid: ${identity.displayName}. Next in ${Math.round(waitTime/1000)}s. Active: ${this.noids.size}`);

        await new Promise(resolve => setTimeout(resolve, Math.min(10000, waitTime)));
      } else {
        await new Promise(resolve => setTimeout(resolve, 10000));
      }
    }
  }

  private async runSubmissionLoop() {
    while (true) {
      if (this.config.is_active) {
        // Distribute ticks across noids
        for (const [username, runner] of this.noids.entries()) {
            if (runner.shouldRetire()) {
              this.noids.delete(username);
              console.log(`[Scheduler] Noid ${username} retired. Active: ${this.noids.size}`);
              continue;
            }
            // Runner handles its own cooldown strictly from admin-configured per-noid rate
            runner.maybeRunBehavior();
        }
      }
      await new Promise(resolve => setTimeout(resolve, 1000)); // Tick every 1s
    }
  }

  private checkAndResetDailyMetrics() {
    const today = new Date().toISOString().slice(0, 10);
    if (this.lastCommentResetDay !== today) {
      console.log(`[Scheduler] New day detected (${today}). Resetting daily comment count from ${this.dailyCommentCount} to 0.`);
      this.dailyCommentCount = 0;
      this.lastCommentResetDay = today;
    }
  }

  public canPostComment(): boolean {
    if (!this.config.community_noid_active) return false;
    if (this.dailyCommentCount >= (this.config.daily_comment_limit || 10)) return false;
    return true;
  }

  public noteCommentPosted() {
    this.dailyCommentCount++;
  }
}
