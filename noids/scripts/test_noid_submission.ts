import { NoidRunner } from '../src/noids/runner';
import { SolutionsStore } from '../src/solutions/store';
import { generateIndianNoidIdentity } from '../src/noids/names';

async function test() {
  const store = new SolutionsStore();
  const identity = generateIndianNoidIdentity();
  // Force skill level to Expert to ensure solution pool is not filtered
  identity.skillLevel = 'Expert';
  const runner = new NoidRunner(identity, store);
  try {
    // Directly run behavior once (skip login for speed, but will attempt login)
    await runner.runBehavior();
    console.log('Noid runBehavior completed');
  } catch (err) {
    console.error('Error during Noid runBehavior:', err);
  }
}

test().catch(err => console.error('Fatal error:', err));
