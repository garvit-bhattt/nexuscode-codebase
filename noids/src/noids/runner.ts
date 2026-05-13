import { NexusCodeClient } from '../nexuscode/client';
import { SolutionsStore } from '../solutions/store';
import { WrongCodeGenerator } from '../solutions/wrong-generator';
import { NoidIdentity, generateIndianNoidIdentity } from './names';
import { CommunityRunner } from '../community/runner';

export class NoidRunner {
  private client: NexusCodeClient;
  private solutions: SolutionsStore;
  private identity: NoidIdentity;
  private isLoggedIn: boolean = false;
  private lastSubTime: number = 0;
  private isWorking: boolean = false;
  private nextSubmissionAllowedAt: number = 0;
  private pendingStreak: number = 0;
  private nextAuthAttemptAt: number = 0;
  private authThrottleStreak: number = 0;
  
  // Behavioral targets
  private spawnedAt: number;
  private lifetimeMs: number;
  private targetSubmissions: number;
  private currentSubmissions: number = 0;
  private isRetired: boolean = false;
  private community: CommunityRunner;
  private config: any;

  private static authGateNextAt: number = 0;
  private static loginGateNextAt: number = 0;
  private static signupGateNextAt: number = 0;
  private static authGateQueue: Promise<void> = Promise.resolve();
  private static loginGateQueue: Promise<void> = Promise.resolve();
  private static signupGateQueue: Promise<void> = Promise.resolve();
  // Concurrency limiter for HTTP-heavy operations (submissions, polling)
  private static httpConcurrency: number = 0;
  private static readonly MAX_HTTP_CONCURRENCY = Number(process.env.NOID_MAX_HTTP_CONCURRENCY || 20);
  private static httpWaiters: Array<() => void> = [];
  private static invalidProblemIds: Set<string> = new Set();
  private static readonly HARD_BLOCKED_PROBLEM_IDS = new Set(['1', '9', '10', '11', '53', '54', '60']);
  private static problemDisplayToNumericMap: Record<string, string> = {};
  private static validNumericProblemIds: Set<string> = new Set();
  private static problemIdMapFetchedAt: number = 0;
  private static languageSubmissionCount: Record<string, number> = {
    Python3: 0,
    'C++': 0,
    Java: 0
  };
  private static warnedMissingJavaPool: boolean = false;

  private static readonly PENDING_RESULTS = new Set([6, 7]);
  private static readonly FINAL_RESULTS = new Set([-2, -1, 0, 1, 2, 3, 4, 5, 8]);

  // Quarantine: problem ID -> consecutive failure count
  private static problemFailureCount: Map<string, number> = new Map();
  private static quarantinedProblems: Set<string> = new Set();
  private static readonly QUARANTINE_THRESHOLD = Number(process.env.NOID_QUARANTINE_THRESHOLD || 5);

  // Telemetry accessors
  static getLanguageStats(): Record<string, number> {
    return { ...NoidRunner.languageSubmissionCount };
  }

  static getQuarantinedProblemCount(): number {
    return NoidRunner.quarantinedProblems.size;
  }

  static getInvalidProblemCount(): number {
    return NoidRunner.invalidProblemIds.size;
  }

  static getQuarantinedProblemIds(): string[] {
    return [...NoidRunner.quarantinedProblems];
  }

  static getInvalidProblemIds(): string[] {
    return [...NoidRunner.invalidProblemIds];
  }

  /**
   * Pre-validate all solution file IDs against the backend problem map.
   * Marks any unmapped IDs as invalid so they're never attempted.
   * Should be called once at startup after backend is reachable.
   */
  static async syncSolutionIds(solutions: SolutionsStore): Promise<void> {
    const client = new NexusCodeClient();
    try {
      const mapRes = await client.getProblemIdMap().catch(() => null as any);
      const byId = mapRes?.data?.by_id;
      const byDisplay = mapRes?.data?.by_display_id;

      if (!mapRes || mapRes.error || !byDisplay || typeof byDisplay !== 'object') {
        console.log('[SyncSolutions] Could not fetch problem-id-map from backend. Skipping sync.');
        return;
      }

      NoidRunner.problemDisplayToNumericMap = byDisplay as Record<string, string>;
      if (byId && typeof byId === 'object') {
        NoidRunner.validNumericProblemIds = new Set(Object.keys(byId));
      }
      NoidRunner.problemIdMapFetchedAt = Date.now();

      const validBackendIds = new Set([...Object.keys(byId || {}), ...Object.keys(byDisplay)]);
      const allLangs: Array<'python3' | 'cpp' | 'java'> = ['python3', 'cpp', 'java'];
      const allSolutionIds = new Set<string>();

      for (const lang of allLangs) {
        const ids = await solutions.listProblemsByLang(lang);
        ids.forEach(id => allSolutionIds.add(id));
      }

      let invalidCount = 0;
      for (const solutionId of allSolutionIds) {
        if (NoidRunner.HARD_BLOCKED_PROBLEM_IDS.has(solutionId)) {
          continue; // already blocked
        }
        if (!validBackendIds.has(solutionId)) {
          NoidRunner.invalidProblemIds.add(solutionId);
          invalidCount++;
        }
      }

      const total = allSolutionIds.size;
      const valid = total - invalidCount - [...allSolutionIds].filter(id => NoidRunner.HARD_BLOCKED_PROBLEM_IDS.has(id)).length;
      console.log(`[SyncSolutions] Scanned ${total} solution IDs. Valid: ${valid}, Invalid: ${invalidCount}, Hard-blocked: ${NoidRunner.HARD_BLOCKED_PROBLEM_IDS.size}`);
    } catch (err: any) {
      console.error('[SyncSolutions] Error during sync:', err?.message || err);
    }
  }

  private isThrottleError(text: string): boolean {
    return /too many requests|throtlle-error|throttle/i.test(text);
  }

  private isLikelyBadCredentials(text: string): boolean {
    return /invalid credentials|invalid username|invalid password|wrong password|user not found|not found|does not exist/i.test(text);
  }

  constructor(identity: NoidIdentity, solutions: SolutionsStore, config?: any, limitTracker?: { canPost: () => boolean; notePosted: () => void }) {
    this.identity = identity;
    this.solutions = solutions;
    this.client = new NexusCodeClient();
    this.config = config || {};
    this.community = new CommunityRunner(this.client, this.config, limitTracker);
    this.spawnedAt = Date.now();
    this.lastSubTime = Date.now();

    const minLife = config?.wake_up_window_min_hours ? config.wake_up_window_min_hours * 3600000 : 30 * 60 * 1000;
    const maxLife = config?.wake_up_window_max_hours ? config.wake_up_window_max_hours * 3600000 : 5 * 3600000;
    this.lifetimeMs = minLife + Math.floor(Math.random() * Math.max(0, maxLife - minLife));

    const minSubs = config?.submission_min_amount || 1;
    const maxSubs = config?.submission_max_amount || 20;
    this.targetSubmissions = minSubs + Math.floor(Math.random() * (Math.max(0, maxSubs - minSubs) + 1));
    
    console.log(`[Noid ${this.identity.displayName}] Initialized: Lifetime=${Math.round(this.lifetimeMs/60000)}min, Goal=${this.targetSubmissions} subs`);
  }

  public shouldRetire(): boolean {
    if (this.isRetired) return true;
    
    const now = Date.now();
    const timeUp = (now - this.spawnedAt) >= this.lifetimeMs;
    const goalReached = this.currentSubmissions >= this.targetSubmissions;
    
    if (timeUp || goalReached) {
        this.isRetired = true;
        const reason = timeUp ? "Time's up" : "Goal reached";
        console.log(`[Noid ${this.identity.displayName}] Retiring: ${reason} (${this.currentSubmissions}/${this.targetSubmissions} subs)`);
        // Trigger async logout but don't wait for it
        void this.client.logout();
        return true;
    }
    return false;
  }

  setInitialAuthDelay(delayMs: number) {
    this.nextAuthAttemptAt = Date.now() + Math.max(0, delayMs);
  }

  /**
   * Stagger the first submission so not all noids try to submit simultaneously on startup.
   * @param offsetMs How far into the future to push the first submission window.
   */
  setInitialSubmissionDelay(offsetMs: number) {
    this.nextSubmissionAllowedAt = Date.now() + offsetMs;
  }

  /** Acquire a slot in the HTTP concurrency limiter. */
  private static async acquireHttpSlot(): Promise<void> {
    while (NoidRunner.httpConcurrency >= NoidRunner.MAX_HTTP_CONCURRENCY) {
      await new Promise<void>(resolve => NoidRunner.httpWaiters.push(resolve));
    }
    NoidRunner.httpConcurrency++;
  }

  /** Release a slot in the HTTP concurrency limiter. */
  private static releaseHttpSlot(): void {
    NoidRunner.httpConcurrency--;
    if (NoidRunner.httpWaiters.length > 0) {
      const next = NoidRunner.httpWaiters.shift()!;
      next();
    }
  }
  private async reserveGate(kind: 'auth' | 'login' | 'signup', gapMs: number, jitterMs: number) {
    let release!: () => void;
    const queued = new Promise<void>((resolve) => {
      release = resolve;
    });

    // Use separate queues per gate type so auth/login/signup don't serialize against each other
    const prevQueue =
      kind === 'auth'
        ? NoidRunner.authGateQueue
        : kind === 'login'
          ? NoidRunner.loginGateQueue
          : NoidRunner.signupGateQueue;

    const nextQueue = prevQueue.then(() => queued);
    if (kind === 'auth') {
      NoidRunner.authGateQueue = nextQueue;
    } else if (kind === 'login') {
      NoidRunner.loginGateQueue = nextQueue;
    } else {
      NoidRunner.signupGateQueue = nextQueue;
    }

    await prevQueue;

    try {
      const now = Date.now();
      const currentGate =
        kind === 'auth'
          ? NoidRunner.authGateNextAt
          : kind === 'login'
            ? NoidRunner.loginGateNextAt
            : NoidRunner.signupGateNextAt;

      const earliest = Math.max(now, currentGate);
      if (earliest > now) {
        await this.sleep(earliest - now);
      }

      const nextAt = Date.now() + gapMs + Math.floor(Math.random() * jitterMs);
      if (kind === 'auth') {
        NoidRunner.authGateNextAt = nextAt;
      } else if (kind === 'login') {
        NoidRunner.loginGateNextAt = nextAt;
      } else {
        NoidRunner.signupGateNextAt = nextAt;
      }
    } finally {
      release();
    }
  }

  private async waitForAuthWindow() {
    const now = Date.now();
    if (this.nextAuthAttemptAt > now) {
      await this.sleep(this.nextAuthAttemptAt - now);
    }

    const gateGapMs = Number(process.env.NOID_AUTH_MIN_GAP_MS || 2200);
    const gateJitterMs = Number(process.env.NOID_AUTH_JITTER_MS || 800);

    await this.reserveGate('auth', gateGapMs, gateJitterMs);
  }

  private async waitForEndpointWindow(kind: 'login' | 'signup') {
    const isLogin = kind === 'login';

    const gapMs = isLogin
      ? Number(process.env.NOID_LOGIN_MIN_GAP_MS || 12000)
      : Number(process.env.NOID_SIGNUP_MIN_GAP_MS || 3500);
    const jitterMs = isLogin
      ? Number(process.env.NOID_LOGIN_JITTER_MS || 1000)
      : Number(process.env.NOID_SIGNUP_JITTER_MS || 1000);

    await this.reserveGate(isLogin ? 'login' : 'signup', gapMs, jitterMs);
  }

  private noteAuthSuccess() {
    this.authThrottleStreak = 0;
    this.nextAuthAttemptAt = 0;
  }

  private noteAuthThrottle() {
    this.authThrottleStreak = Math.min(this.authThrottleStreak + 1, 8);
    const baseMs = Number(process.env.NOID_AUTH_BACKOFF_BASE_MS || 9000);
    const jitterMs = Number(process.env.NOID_AUTH_BACKOFF_JITTER_MS || 4000);
    const cooldown = baseMs * Math.pow(2, this.authThrottleStreak - 1) + Math.floor(Math.random() * jitterMs);
    this.nextAuthAttemptAt = Date.now() + Math.min(cooldown, 120000);
  }

  private async pacedLogin(username: string, password: string) {
    await this.waitForAuthWindow();
    await this.waitForEndpointWindow('login');
    return this.client.login(username, password);
  }

  private async pacedSignup(username: string, email: string, password: string, realName: string) {
    await this.waitForAuthWindow();
    await this.waitForEndpointWindow('signup');
    return this.client.signup(username, email, password, realName);
  }

  private async resolveProblemId(localProblemId: string): Promise<string> {
    const ttlMs = Number(process.env.NOID_PROBLEM_MAP_TTL_MS || 300000);
    const now = Date.now();
    if (!NoidRunner.problemIdMapFetchedAt || (now - NoidRunner.problemIdMapFetchedAt) > ttlMs) {
      const mapRes = await this.client.getProblemIdMap().catch(() => null as any);
      const byId = mapRes?.data?.by_id;
      const byDisplay = mapRes?.data?.by_display_id;
      if (mapRes && !mapRes.error && byDisplay && typeof byDisplay === 'object') {
        NoidRunner.problemDisplayToNumericMap = byDisplay as Record<string, string>;
        if (byId && typeof byId === 'object') {
          NoidRunner.validNumericProblemIds = new Set(Object.keys(byId));
        }
        NoidRunner.problemIdMapFetchedAt = now;
      }
    }
    const mapped = NoidRunner.problemDisplayToNumericMap[localProblemId];
    if (mapped) {
      return mapped;
    }

    if (/^\d+$/.test(localProblemId) && NoidRunner.validNumericProblemIds.has(localProblemId)) {
      return localProblemId;
    }

    throw new Error(`No valid mapped problem id for ${localProblemId}`);

  }

  async maybeRunBehavior() {
    if (this.isWorking) return;
    
    const now = Date.now();
    if (now < this.nextSubmissionAllowedAt) {
      return;
    }

    const interval = this.lifetimeMs / this.targetSubmissions;
    
    if (now - this.lastSubTime >= interval) {
        this.lastSubTime = now;
        void this.runBehavior();
    }
  }

  async runBehavior() {
    this.isWorking = true;
    this.lastSubTime = Date.now(); // Reset stopwatch on actual execution
    let activeProblemId: string | null = null;
    let httpSlotAcquired = false;
    try {
      // Check if we are already authenticated via stateless headers
      if (!this.isLoggedIn) {
        console.log(`[Noid ${this.identity.displayName}] Checking stateless auth status...`);
        const initialProfile = await this.client.getProfile().catch(() => null as any);
        if (initialProfile && initialProfile.data) {
          console.log(`[Noid ${this.identity.displayName}] Stateless auth active ✓ (Auto-Logged In)`);
          this.isLoggedIn = true;
          this.noteAuthSuccess();
        } else {
          await this.loginOrSignup();
        }
      }

      const now = Date.now();
      if (this.nextSubmissionAllowedAt > now) {
        const wait = Math.round((this.nextSubmissionAllowedAt - now) / 1000);
        if (wait > 5) {
          console.log(`[Noid ${this.identity.displayName}] Staggered: waiting ${wait}s...`);
        }
        await this.sleep(this.nextSubmissionAllowedAt - now);
      }

      console.log(`[Noid ${this.identity.displayName}] Entering submission window.`);
      await NoidRunner.acquireHttpSlot();
      httpSlotAcquired = true;

      console.log(`[Noid ${this.identity.displayName}] Fetching profile...`);
      const profile = await this.client.getProfile().catch(() => null as any);
      if (!profile || !profile.data) {
        console.log(`[Noid ${this.identity.displayName}] Profile fetch failed or not logged in, re-authenticating.`);
        this.isLoggedIn = false;
        NoidRunner.releaseHttpSlot();
        httpSlotAcquired = false;
        await this.loginOrSignup();
        await NoidRunner.acquireHttpSlot();
        httpSlotAcquired = true;
      }

      console.log(`[Noid ${this.identity.displayName}] Scanning solution pools...`);
      const allPools = await this.getLanguageProblemPools();
      const selectedLanguage = this.pickBalancedLanguage(allPools);
      if (!selectedLanguage) {
        console.log(`[Noid ${this.identity.displayName}] No supported language pools found (need python3/cpp/java solutions).`);
        this.nextSubmissionAllowedAt = Date.now() + 20000;
        return;
      }

      const language = selectedLanguage;
      const langKey = this.toStoreLanguageKey(language);
      const allSolvedProblems = [...allPools[language]];
      if (allSolvedProblems.length > 0) {
        const hardBlockedInPool = allSolvedProblems.filter((problemId) =>
          NoidRunner.HARD_BLOCKED_PROBLEM_IDS.has(problemId)
        );
        if (hardBlockedInPool.length > 0) {
          console.log(
            `[Noid ${this.identity.displayName}] Hard-blocked solution IDs present in pool (${hardBlockedInPool.length}): ${hardBlockedInPool.join(',')}`
          );
        }
      }
      let solvedProblems = [...allSolvedProblems].filter(
        (problemId) =>
          !NoidRunner.invalidProblemIds.has(problemId) &&
          !NoidRunner.HARD_BLOCKED_PROBLEM_IDS.has(problemId) &&
          !NoidRunner.quarantinedProblems.has(problemId)
      );

      if (allSolvedProblems.length > solvedProblems.length) {
        const filteredCount = allSolvedProblems.length - solvedProblems.length;
        console.log(
          `[Noid ${this.identity.displayName}] Filtered ${filteredCount} IDs (invalid + hard-block + quarantine) before selection.`
        );
      }
      
      // Skill-based filtering
      // Beginner: LC 1-100, Intermediate: LC 1-250, Expert: All
      if (this.identity.skillLevel === 'Beginner') {
          solvedProblems = solvedProblems.filter(p => {
            const num = parseInt(p, 10);
            return !isNaN(num) && num <= 100;
          });
        } else if (this.identity.skillLevel === 'Intermediate') {
          solvedProblems = solvedProblems.filter(p => {
            const num = parseInt(p, 10);
            return !isNaN(num) && num <= 250;
          });
      }

      // If IDs are internal DB IDs (often >250), strict LC-range filtering can empty the pool.
      // Fallback to full pool to keep submissions flowing.
      if (solvedProblems.length === 0 && allSolvedProblems.length > 0) {
        solvedProblems = allSolvedProblems;
      }

      if (solvedProblems.length === 0) {
        console.log(`[Noid ${this.identity.displayName}] No suitable solutions found for skill=${this.identity.skillLevel}`);
        this.isWorking = false;
        return;
      }

      const validSolvedProblems: string[] = [];
      for (const problemId of solvedProblems) {
        try {
          await this.resolveProblemId(problemId);
          validSolvedProblems.push(problemId);
        } catch {
          NoidRunner.invalidProblemIds.add(problemId);
        }
      }

      if (validSolvedProblems.length === 0) {
        console.log(`[Noid ${this.identity.displayName}] No valid mapped problems available for skill=${this.identity.skillLevel}`);
        this.nextSubmissionAllowedAt = Date.now() + 60000;
        this.isWorking = false;
        return;
      }

      const problemId = validSolvedProblems[Math.floor(Math.random() * validSolvedProblems.length)];

      activeProblemId = problemId;
      const submitProblemId = await this.resolveProblemId(problemId);
      const solutionObj = await this.solutions.getSolution(problemId, langKey);
      if (!solutionObj) {
          this.isWorking = false;
          return;
      }

      const targetOutcome = this.pickTargetOutcome();
      console.log(`[Noid ${this.identity.displayName}] (#${this.identity.skillLevel}) Working on #${submitProblemId} in ${language} (${targetOutcome})`);

      let codeToSubmit = solutionObj.code;
      if (targetOutcome === 'wrong_answer') {
        codeToSubmit = WrongCodeGenerator.generateWA(solutionObj.code, langKey);
      } else if (targetOutcome === 'compile_error') {
        codeToSubmit = WrongCodeGenerator.generateCE(solutionObj.code, langKey);
      } else if (targetOutcome === 'runtime_error') {
        codeToSubmit = WrongCodeGenerator.generateRE(solutionObj.code, langKey);
      }

      const submitRes = await this.client.submit(submitProblemId, language, codeToSubmit);
      if (submitRes?.error) {
        throw new Error(`Submission rejected: ${JSON.stringify(submitRes)}`);
      }

      NoidRunner.languageSubmissionCount[language] = (NoidRunner.languageSubmissionCount[language] || 0) + 1;
      this.currentSubmissions++;
      const submissionId = this.extractSubmissionId(submitRes);

      if (!submissionId) {
        console.log(`[Noid ${this.identity.displayName}] Submitted #${submitProblemId} in ${language}, but no submission_id returned.`);
      } else {
        const finalResult = await this.waitForSubmissionFinalization(submissionId, language);
        // Quality guardrail: track consecutive failures per problem
        if (targetOutcome === 'accepted' && finalResult !== null) {
          if (finalResult === 0) {
            // AC — reset failure counter
            NoidRunner.problemFailureCount.delete(problemId);
          } else if (NoidRunner.FINAL_RESULTS.has(finalResult) && finalResult !== 0) {
            // Non-AC final result for an expected-AC submission
            const count = (NoidRunner.problemFailureCount.get(problemId) || 0) + 1;
            NoidRunner.problemFailureCount.set(problemId, count);
            if (count >= NoidRunner.QUARANTINE_THRESHOLD) {
              NoidRunner.quarantinedProblems.add(problemId);
              console.log(`[Quarantine] Problem #${problemId} quarantined after ${count} consecutive non-AC results for expected-AC submissions.`);
            }
          }
        }

        // Community interaction: maybe comment after a submission
        // Production setting: 0.4 (40% chance)
        if (this.config.community_noid_active && Math.random() < 0.4) {
          console.log(`[Noid ${this.identity.displayName}] Considering a community comment...`);
          await this.community.runCommunityBehavior(activeProblemId || undefined);
        }
      }

    } catch (err: any) {
      console.error(`[Noid ${this.identity.displayName}] Error:`, err?.data || err?.message || err);
      const errorText = JSON.stringify(err || '').toLowerCase();
      if (errorText.includes('problem not exist') || errorText.includes('no valid mapped problem id')) {
        if (activeProblemId) {
          NoidRunner.invalidProblemIds.add(activeProblemId);
        }
      }
      const authLikelyInvalid =
        /not authenticated|login required|login first|permission denied|permission-denied|invalid credentials|session/i.test(errorText);
      if (authLikelyInvalid) {
        this.isLoggedIn = false;
      }
      await this.sleep(4000 + Math.random() * 4000);
    } finally {
      if (httpSlotAcquired) NoidRunner.releaseHttpSlot();
      this.isWorking = false;
    }
  }

  private async loginOrSignup() {
    // Register username with client for X-Noid-Username header support
    this.client.setNoidUser(this.identity.username);
    // Auth pacing is handled inside pacedLogin/pacedSignup, no need to double-gate here

    // First try login
    try {
      console.log(`[Noid ${this.identity.displayName}] Logging in as ${this.identity.username}...`);
      const res = await this.pacedLogin(this.identity.username, this.identity.password);
      if (res?.error === null) {
        this.isLoggedIn = true;
        this.noteAuthSuccess();
        console.log(`[Noid ${this.identity.displayName}] Logged in ✓`);
        return;
      }

      const loginResultText = String(JSON.stringify(res || '') || '').toLowerCase();
      if (this.isThrottleError(loginResultText)) {
        this.noteAuthThrottle();
        await this.waitForAuthWindow();
        const retryRes = await this.pacedLogin(this.identity.username, this.identity.password);
        if (retryRes?.error === null) {
          this.isLoggedIn = true;
          this.noteAuthSuccess();
          console.log(`[Noid ${this.identity.displayName}] Logged in ✓`);
          return;
        }
        throw new Error(`Login throttled: ${JSON.stringify(retryRes)}`);
      }

      if (!this.isLikelyBadCredentials(loginResultText)) {
        throw new Error(`Login failed (non-credential): ${JSON.stringify(res)}`);
      }
    } catch (err: any) {
      const errorText = String(err?.message || JSON.stringify(err || '') || '').toLowerCase();
      if (this.isThrottleError(errorText)) {
        this.noteAuthThrottle();
        await this.waitForAuthWindow();
        try {
          const retryRes = await this.pacedLogin(this.identity.username, this.identity.password);
          if (retryRes?.error === null) {
            this.isLoggedIn = true;
            this.noteAuthSuccess();
            console.log(`[Noid ${this.identity.displayName}] Logged in ✓`);
            return;
          }
          throw new Error(`Login retry failed: ${JSON.stringify(retryRes)}`);
        } catch (retryErr: any) {
          throw retryErr;
        }
      }

      if (!this.isLikelyBadCredentials(errorText)) {
        throw err;
      }
    }

    // Register new account
    console.log(`[Noid ${this.identity.displayName}] Registering new account: ${this.identity.username} (${this.identity.realName})`);
    let signupRes: any;
    try {
      signupRes = await this.pacedSignup(
        this.identity.username,
        this.identity.email,
        this.identity.password,
        this.identity.realName
      );
      if (signupRes?.error) {
        throw new Error(`Signup failed: ${JSON.stringify(signupRes)}`);
      }
    } catch (signupErr: any) {
      const errorText = String(signupErr?.message || JSON.stringify(signupErr || '') || signupErr || '').toLowerCase();
      const alreadyExists = /already exists/i.test(errorText);
      if (!alreadyExists) {
        throw signupErr;
      }

      // If username exists (common with stale/reloaded identities), rotate identity once.
      const newIdentity = generateIndianNoidIdentity();
      this.identity.username = newIdentity.username;
      this.identity.password = newIdentity.password;
      this.identity.email = newIdentity.email;
      this.identity.displayName = newIdentity.displayName;
      this.identity.realName = newIdentity.realName;
      this.identity.bio = newIdentity.bio;
      this.identity.skillLevel = newIdentity.skillLevel;

      console.log(`[Noid ${this.identity.displayName}] Username collision, retrying signup with ${this.identity.username}`);
      signupRes = await this.pacedSignup(
        this.identity.username,
        this.identity.email,
        this.identity.password,
        this.identity.realName
      );
      if (signupRes?.error) {
        throw new Error(`Signup retry failed: ${JSON.stringify(signupRes)}`);
      }
    }
    console.log(`[Noid ${this.identity.displayName}] Account created ✓`);

    // Login after signup
    let loginRes: any;
    try {
      loginRes = await this.pacedLogin(this.identity.username, this.identity.password);
      if (loginRes?.error) {
        throw new Error(`Login after signup failed: ${JSON.stringify(loginRes)}`);
      }
    } catch (loginErr: any) {
      const errorText = JSON.stringify(loginErr || '').toLowerCase();
      if (!(errorText.includes('too many requests') || errorText.includes('throtlle-error'))) {
        throw loginErr;
      }
      this.noteAuthThrottle();
      await this.waitForAuthWindow();
      loginRes = await this.pacedLogin(this.identity.username, this.identity.password);
      if (loginRes?.error) {
        throw new Error(`Login after signup retry failed: ${JSON.stringify(loginRes)}`);
      }
    }
    this.isLoggedIn = true;
    this.noteAuthSuccess();
    console.log(`[Noid ${this.identity.displayName}] Logged in ✓`);
  }

  private sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private toStoreLanguageKey(language: 'Python3' | 'C++' | 'Java'): 'python3' | 'cpp' | 'java' {
    if (language === 'Python3') return 'python3';
    if (language === 'C++') return 'cpp';
    return 'java';
  }

  private async getLanguageProblemPools(): Promise<Record<'Python3' | 'C++' | 'Java', string[]>> {
    const [pythonProblems, cppProblems, javaProblems] = await Promise.all([
      this.solutions.listProblemsByLang('python3'),
      this.solutions.listProblemsByLang('cpp'),
      this.solutions.listProblemsByLang('java')
    ]);

    if (javaProblems.length === 0 && !NoidRunner.warnedMissingJavaPool) {
      NoidRunner.warnedMissingJavaPool = true;
      console.log('[Scheduler] Java balancing requested but no java solution files are present. Falling back to available language pools.');
    }

    return {
      Python3: pythonProblems,
      'C++': cppProblems,
      Java: javaProblems
    };
  }

  private pickBalancedLanguage(pools: Record<'Python3' | 'C++' | 'Java', string[]>): 'Python3' | 'C++' | 'Java' | null {
    const hasPython = pools.Python3.length > 0;
    const hasCpp = pools['C++'].length > 0;
    const hasJava = pools.Java.length > 0;

    if (!hasPython && !hasCpp && !hasJava) {
      return null;
    }

    if (hasPython && hasCpp) {
      const rawPythonRatio = Number(process.env.NOID_PYTHON_RATIO ?? 0.65);
      const rawCppRatio = Number(process.env.NOID_CPP_RATIO ?? 0.35);
      const ratioTotal = rawPythonRatio + rawCppRatio;

      const targetPythonRatio = Number.isFinite(ratioTotal) && ratioTotal > 0
        ? (rawPythonRatio / ratioTotal)
        : 0.65;

      const pyCount = NoidRunner.languageSubmissionCount.Python3 || 0;
      const cppCount = NoidRunner.languageSubmissionCount['C++'] || 0;
      const total = pyCount + cppCount;

      if (total >= 20) {
        const currentPythonRatio = pyCount / total;
        const tolerance = 0.02;
        if (currentPythonRatio < targetPythonRatio - tolerance) {
          return 'Python3';
        }
        if (currentPythonRatio > targetPythonRatio + tolerance) {
          return 'C++';
        }
      }

      return Math.random() < targetPythonRatio ? 'Python3' : 'C++';
    }

    if (hasPython) {
      return 'Python3';
    }
    if (hasCpp) {
      return 'C++';
    }
    return 'Java';
  }

  private pickTargetOutcome(): 'accepted' | 'wrong_answer' | 'compile_error' | 'runtime_error' {
    // New Noids: first 2 submissions are forced failures to mimic human learning/debugging
    if (this.currentSubmissions < 2) {
      const failRoll = Math.random();
      if (failRoll < 0.4) return 'wrong_answer';
      if (failRoll < 0.7) return 'compile_error';
      return 'runtime_error';
    }

    const acRatio = Number(process.env.NOID_AC_RATIO ?? 0.45);
    const waRatio = Number(process.env.NOID_WA_RATIO ?? 0.35);
    const ceRatio = Number(process.env.NOID_CE_RATIO ?? 0.12);
    const reRatio = Number(process.env.NOID_RE_RATIO ?? 0.08);

    // established Noids have higher AC chance (boosted by 20%)
    const boost = 0.20;
    const total = acRatio + waRatio + ceRatio + reRatio;
    
    if (!Number.isFinite(total) || total <= 0) {
      return 'accepted';
    }

    const normalizedAc = (acRatio / total) + boost;
    const normalizedWa = (waRatio / total) * (1 - boost);
    const normalizedCe = (ceRatio / total) * (1 - boost);

    const randomValue = Math.random();
    if (randomValue < normalizedAc) {
      return 'accepted';
    }
    if (randomValue < normalizedAc + normalizedWa) {
      return 'wrong_answer';
    }
    if (randomValue < normalizedAc + normalizedWa + normalizedCe) {
      return 'compile_error';
    }
    return 'runtime_error';
  }

  private extractSubmissionId(submitRes: any): string | null {
    const id = submitRes?.data?.submission_id || submitRes?.submission_id || submitRes?.data?.id || submitRes?.id;
    if (!id) {
      return null;
    }
    return String(id);
  }

  private async waitForSubmissionFinalization(submissionId: string, language: string): Promise<number | null> {
    const timeoutMs = Number(process.env.NOID_PENDING_TIMEOUT_MS || 45000);
    const pollMs = Number(process.env.NOID_PENDING_POLL_MS || 5000);
    const pendingBackoffBaseMs = Number(process.env.NOID_PENDING_BACKOFF_MS || 12000);

    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      await this.sleep(pollMs);
      const statusRes = await this.client.getSubmissionStatus(submissionId).catch(() => null as any);
      if (!statusRes || statusRes.error) {
        continue;
      }

      const result = statusRes?.data?.result;
      if (NoidRunner.FINAL_RESULTS.has(result)) {
        this.pendingStreak = 0;
        return result;
      }
      if (!NoidRunner.PENDING_RESULTS.has(result)) {
        return result;
      }
    }

    this.pendingStreak = Math.min(this.pendingStreak + 1, 6);
    const adaptiveBackoff = pendingBackoffBaseMs * this.pendingStreak;
    this.nextSubmissionAllowedAt = Date.now() + adaptiveBackoff;
    console.log(`[Noid ${this.identity.displayName}] Submission ${submissionId} in ${language} stayed pending too long; backing off for ${Math.round(adaptiveBackoff / 1000)}s.`);
    return null;
  }
}
