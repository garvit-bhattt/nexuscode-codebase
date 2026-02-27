import { Scheduler } from './scheduler';
import { SolutionsStore } from './solutions/store';
import * as path from 'path';

async function main() {
  console.log('--- NexusCode Bot Engine Initializing ---');
  
  const solutionsPath = path.join(__dirname, '..', 'data', 'solutions');
  const store = new SolutionsStore(solutionsPath);
  
  // Seed some initial solutions if directory is empty
  // (In a real scenario, we'd have a script to populate this)
  const problems = await store.listProblems();
  if (problems.length === 0) {
    console.log('Seeding initial solutions...');
    // Demo solution for problem 1
    await store.saveSolution('1', 'python3', 'def solve():\n    print("Hello Human")\n\nsolve()');
  }

  const scheduler = new Scheduler(store);
  await scheduler.start();
}

main().catch(err => {
  console.error('Fatal error in Bot Engine:', err);
  process.exit(1);
});
