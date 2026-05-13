import { NexusCodeClient } from '../nexuscode/client';
import { PROBLEM_COMMENTS, GENERAL_COMMENTS, REPLY_COMMENTS, GENERAL_TITLES, PROBLEM_TITLES_PREFIXES } from './comments';

export class CommunityRunner {
  private client: NexusCodeClient;
  private config: any;

  constructor(client: NexusCodeClient, config: any, private limitTracker?: { canPost: () => boolean; notePosted: () => void }) {
    this.client = client;
    this.config = config;
  }

  async runCommunityBehavior(problemId?: string) {
    if (!this.config.community_noid_active) return;
    if (this.limitTracker && !this.limitTracker.canPost()) {
      console.log(`[Community] Daily comment limit reached. Skipping.`);
      return;
    }

    try {
      // 70% chance to comment on a problem, 30% chance for a general comment
      const isProblemSpecific = Math.random() < 0.7;

      if (isProblemSpecific && problemId) {
        await this.postProblemComment(problemId);
      } else {
        await this.postGeneralComment();
      }
      this.limitTracker?.notePosted();
    } catch (err: any) {
      console.error(`[Community] Error posting comment:`, err?.message || err);
    }
  }

  private async postProblemComment(problemId: string) {
    // 50% chance to start a new thread, 50% chance to reply to an existing one
    const isNewThread = Math.random() < 0.5;

    if (isNewThread) {
      const comment = PROBLEM_COMMENTS[Math.floor(Math.random() * PROBLEM_COMMENTS.length)];
      const prefix = PROBLEM_TITLES_PREFIXES[Math.floor(Math.random() * PROBLEM_TITLES_PREFIXES.length)];
      const title = `${prefix} Problem ${problemId}`;
      console.log(`[Community] Creating new thread: ${title}`);
      await this.client.createThread(title, comment, problemId);
    } else {
      // Fetch existing threads for this problem
      const threads = await this.client.getThreads(0, 10, problemId);
      if (threads?.data?.results?.length > 0) {
        const thread = threads.data.results[Math.floor(Math.random() * threads.data.results.length)];
        const reply = REPLY_COMMENTS[Math.floor(Math.random() * REPLY_COMMENTS.length)];
        console.log(`[Community] Replying to thread ${thread.id} for problem ${problemId}`);
        await this.client.createReply(thread.id, reply);
      } else {
        // Fallback to new thread if no threads exist
        const comment = PROBLEM_COMMENTS[Math.floor(Math.random() * PROBLEM_COMMENTS.length)];
        const prefix = PROBLEM_TITLES_PREFIXES[Math.floor(Math.random() * PROBLEM_TITLES_PREFIXES.length)];
        const title = `${prefix} Problem ${problemId}`;
        await this.client.createThread(title, comment, problemId);
      }
    }
  }

  private async postGeneralComment() {
    const isNewThread = Math.random() < 0.3; // Less likely to start general threads

    if (isNewThread) {
      const comment = GENERAL_COMMENTS[Math.floor(Math.random() * GENERAL_COMMENTS.length)];
      const title = GENERAL_TITLES[Math.floor(Math.random() * GENERAL_TITLES.length)];
      console.log(`[Community] Creating new general thread: ${title}`);
      await this.client.createThread(title, comment);
    } else {
      const threads = await this.client.getThreads(0, 10);
      if (threads?.data?.results?.length > 0) {
        const thread = threads.data.results[Math.floor(Math.random() * threads.data.results.length)];
        const reply = REPLY_COMMENTS[Math.floor(Math.random() * REPLY_COMMENTS.length)];
        console.log(`[Community] Replying to general thread ${thread.id}`);
        await this.client.createReply(thread.id, reply);
      }
    }
  }
}
