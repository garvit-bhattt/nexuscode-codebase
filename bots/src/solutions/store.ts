import * as fs from 'fs';
import * as path from 'path';

export interface Solution {
  problem_id: string;
  language: string;
  code: string;
}

/**
 * SolutionsStore manages a local database of known-good solutions
 * that bots can use to eventually "pass" a problem.
 */
export class SolutionsStore {
  private dataDir: string;

  constructor(dataDir?: string) {
    this.dataDir = dataDir || path.join(process.cwd(), 'data', 'solutions');
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
  }

  /**
   * Get a solution for a problem
   */
  async getSolution(problemId: string, language: string): Promise<Solution | null> {
    const filePath = path.join(this.dataDir, `${problemId}.${language}.txt`);
    if (fs.existsSync(filePath)) {
      const code = fs.readFileSync(filePath, 'utf-8');
      return { problem_id: problemId, language, code };
    }
    return null;
  }

  /**
   * Save a solution (can be used to seed the bot)
   */
  async saveSolution(problemId: string, language: string, code: string): Promise<void> {
    const filePath = path.join(this.dataDir, `${problemId}.${language}.txt`);
    fs.writeFileSync(filePath, code, 'utf-8');
  }

  /**
   * List all problems with solutions
   */
  async listProblems(): Promise<string[]> {
    const files = fs.readdirSync(this.dataDir);
    return [...new Set(files.map(f => f.split('.')[0]))];
  }
}
