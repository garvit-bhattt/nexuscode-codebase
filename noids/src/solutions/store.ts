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
  private mapping: Record<string, { slug: string; title: string }> = {};

  constructor(dataDir?: string) {
    this.dataDir = dataDir || path.join(process.cwd(), 'data', 'solutions');
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
    this.loadMapping();
  }

  private loadMapping() {
    const mappingPath = path.join(this.dataDir, 'mapping.json');
    if (fs.existsSync(mappingPath)) {
      try {
        this.mapping = JSON.parse(fs.readFileSync(mappingPath, 'utf-8'));
      } catch (e) {
        console.error('Failed to load solutions mapping.json', e);
      }
    }
  }

  async getSolution(problemId: string, language: string): Promise<Solution | null> {
    // Try to find slug in mapping first
    const slug = this.mapping[problemId]?.slug;
    
    // Check for slug file first, then fallback to problemId file
    const pathsToTry = [
      slug ? path.join(this.dataDir, `${slug}.${language}.txt`) : null,
      path.join(this.dataDir, `${problemId}.${language}.txt`)
    ].filter(Boolean) as string[];

    for (const filePath of pathsToTry) {
      if (fs.existsSync(filePath)) {
        const code = fs.readFileSync(filePath, 'utf-8');
        return { problem_id: problemId, language, code };
      }
    }
    return null;
  }

  async saveSolution(problemId: string, language: string, code: string): Promise<void> {
    const slug = this.mapping[problemId]?.slug || problemId;
    const filePath = path.join(this.dataDir, `${slug}.${language}.txt`);
    fs.writeFileSync(filePath, code, 'utf-8');
  }

  /**
   * List all problems that have solutions (returns IDs)
   */
  async listProblems(): Promise<string[]> {
    // Return the keys from mapping if they exist as files
    const result: string[] = [];
    for (const [id, info] of Object.entries(this.mapping)) {
      if (fs.existsSync(path.join(this.dataDir, `${info.slug}.python3.txt`)) || 
          fs.existsSync(path.join(this.dataDir, `${info.slug}.cpp.txt`))) {
        result.push(id);
      }
    }
    
    // Also include files that might be named by problemId directly
    const files = fs.readdirSync(this.dataDir);
    const directIds = files.map(f => f.split('.')[0]).filter(id => id !== 'mapping');
    return [...new Set([...result, ...directIds])];
  }

  async listProblemsByLang(language: string): Promise<string[]> {
    const ext = `.${language}.txt`;
    const result: string[] = [];
    
    // Check mapping
    for (const [id, info] of Object.entries(this.mapping)) {
      if (fs.existsSync(path.join(this.dataDir, `${info.slug}${ext}`))) {
        result.push(id);
      }
    }
    
    // Check direct files
    const files = fs.readdirSync(this.dataDir);
    const directIds = files
      .filter(f => f.endsWith(ext))
      .map(f => f.replace(ext, ''))
      .filter(id => id !== 'mapping');
      
    return [...new Set([...result, ...directIds])];
  }
}
