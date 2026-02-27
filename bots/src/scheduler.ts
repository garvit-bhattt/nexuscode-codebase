import axios from 'axios';
import { BotRunner, BotAccount } from './bots/runner';
import { SolutionsStore } from './solutions/store';
import * as dotenv from 'dotenv';

dotenv.config();

const ADMIN_API_BASE = process.env.ADMIN_API_BASE || 'http://localhost:8080/api/admin/bot';

export class Scheduler {
  private runners: Map<string, BotRunner> = new Map();
  private solutions: SolutionsStore;
  private config: any = { creation_rate_per_sec: 0, submission_rate_per_sec: 0, is_active: false };
  private overrides: any[] = [];

  constructor(solutions: SolutionsStore) {
    this.solutions = solutions;
  }

  async start() {
    console.log('Scheduler started. Polling config...');
    
    // Poll config every 10 seconds
    setInterval(() => this.pollConfig(), 10000);
    await this.pollConfig();

    // Main execution loop
    this.runLoop();
  }

  private async pollConfig() {
    try {
      const headers = { 'X-Bot-Token': process.env.BOT_ENGINE_TOKEN || 'nexuscode-bot-secret-123' };
      const configRes = await axios.get(`${ADMIN_API_BASE}/config/`, { headers });
      console.log(`[Scheduler] Raw Config Response:`, JSON.stringify(configRes.data));
      this.config = configRes.data.data;

      const overrideRes = await axios.get(`${ADMIN_API_BASE}/overrides/`, { headers });
      console.log(`[Scheduler] Raw Overrides Response:`, JSON.stringify(overrideRes.data));
      this.overrides = overrideRes.data.data;

      console.log(`[Scheduler] Polled config: Active=${this.config.is_active}, Rate=${this.config.creation_rate_per_sec}/s`);
    } catch (err: any) {
      console.error('[Scheduler] Error polling config:', err.message || err);
    }
  }

  private async runLoop() {
    while (true) {
      if (this.config.is_active) {
        // Handle creation rate
        if (this.config.creation_rate_per_sec > 0) {
          const delay = 1000 / this.config.creation_rate_per_sec;
          await this.createAndRunBot();
          await this.sleep(delay);
        } else {
          await this.sleep(1000);
        }
      } else {
        await this.sleep(5000); // Wait 5s if system is inactive
      }
    }
  }

  private async createAndRunBot() {
    // Generate a random bot account
    const id = Math.random().toString(36).substring(7);
    const account: BotAccount = {
      username: `bot_${id}`,
      email: `bot_${id}@nexuscode.bot`,
      password: `pass_${id}`
    };

    const runner = new BotRunner(account, this.solutions);
    this.runners.set(account.username, runner);
    
    // Bots run in background
    runner.runBehavior();
  }

  private sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
