import * as fs from 'fs';
import * as path from 'path';

export interface Solution {
  problem_id: string;
  language: string;
  code: string;
}

/**
 * SolutionsStore: reads solutions from data/solutions/<problem_id>.<lang>.txt
 * Supports both python3 and cpp
 */
export class SolutionsStore {
  private dataDir: string;

  constructor(dataDir?: string) {
    this.dataDir = dataDir || path.join(process.cwd(), 'data', 'solutions');
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
  }

  async getSolution(problemId: string, language: string): Promise<Solution | null> {
    const filePath = path.join(this.dataDir, `${problemId}.${language}.txt`);
    if (fs.existsSync(filePath)) {
      const code = fs.readFileSync(filePath, 'utf-8');
      return { problem_id: problemId, language, code };
    }
    return null;
  }

  async saveSolution(problemId: string, language: string, code: string): Promise<void> {
    const filePath = path.join(this.dataDir, `${problemId}.${language}.txt`);
    fs.writeFileSync(filePath, code, 'utf-8');
  }

  /**
   * List all problems that have solutions
   */
  async listProblems(): Promise<string[]> {
    const files = fs.readdirSync(this.dataDir);
    return [...new Set(files.map(f => f.split('.')[0]))];
  }

  /**
   * List all problem IDs that have solutions for a specific language
   */
  async listProblemsByLang(language: string): Promise<string[]> {
    const files = fs.readdirSync(this.dataDir);
    const ext = `.${language}.txt`;
    return files
      .filter(f => f.endsWith(ext))
      .map(f => f.replace(ext, ''));
  }
}
