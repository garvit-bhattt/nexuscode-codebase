import { NexusCodeClient } from '../nexuscode/client';
import { SolutionsStore } from '../solutions/store';
import { WrongCodeGenerator } from '../solutions/wrong-generator';
import * as _ from 'lodash';

export interface BotAccount {
  username: string;
  email: string;
  password: string;
}

export class BotRunner {
  private client: NexusCodeClient;
  private solutions: SolutionsStore;
  private account: BotAccount;
  private isLoggedIn: boolean = false;

  constructor(account: BotAccount, solutions: SolutionsStore) {
    this.account = account;
    this.solutions = solutions;
    this.client = new NexusCodeClient();
  }

  async runBehavior() {
    try {
      if (!this.isLoggedIn) {
        await this.loginOrSignup();
      }

      // 1. Pick a random problem that we have a solution for
      const solvedProblems = await this.solutions.listProblems();
      if (solvedProblems.length === 0) {
        console.log(`[Bot ${this.account.username}] No solutions available in store.`);
        return;
      }

      const problemId = solvedProblems[Math.floor(Math.random() * solvedProblems.length)];
      const solutionObj = await this.solutions.getSolution(problemId, 'python3'); // Default to python3 for now
      
      if (!solutionObj) return;

      console.log(`[Bot ${this.account.username}] Working on problem ${problemId}`);

      // 2. Perform 2-3 wrong attempts
      const numWrongAttempts = Math.floor(Math.random() * 2) + 2; // 2 or 3
      for (let i = 0; i < numWrongAttempts; i++) {
        const wrongCode = WrongCodeGenerator.generateFailure(solutionObj.code, solutionObj.language);
        console.log(`[Bot ${this.account.username}] Submitting WRONG attempt ${i + 1}/${numWrongAttempts}`);
        await this.client.submit(problemId, solutionObj.language, wrongCode);
        
        // Wait between attempts (human-like delay)
        await this.sleep(Math.random() * 5000 + 3000); // 3-8 seconds
      }

      // 3. Final correct attempt
      console.log(`[Bot ${this.account.username}] Submitting CORRECT attempt`);
      await this.client.submit(problemId, solutionObj.language, solutionObj.code);

      console.log(`[Bot ${this.account.username}] Successfully completed problem ${problemId}`);

    } catch (err: any) {
      console.error(`[Bot ${this.account.username}] Error in behavior:`, err);
      this.isLoggedIn = false; // Reset session on error
    }
  }

  private async loginOrSignup() {
    try {
      console.log(`[Bot ${this.account.username}] Attempting login...`);
      await this.client.login(this.account.username, this.account.password);
      this.isLoggedIn = true;
    } catch (err) {
      console.log(`[Bot ${this.account.username}] Login failed, attempting signup...`);
      try {
        await this.client.signup(this.account.username, this.account.email, this.account.password);
        console.log(`[Bot ${this.account.username}] Signup successful.`);
        // Try login again
        await this.client.login(this.account.username, this.account.password);
        this.isLoggedIn = true;
      } catch (signupErr) {
        throw signupErr;
      }
    }
  }

  private sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
