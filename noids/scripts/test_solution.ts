import { SolutionsStore } from '../src/solutions/store';

async function test() {
  const store = new SolutionsStore();
  const problemId = '602'; // example numeric ID after sync
  const solution = await store.getSolution(problemId, 'python3');
  console.log('Solution for', problemId, ':', solution?.code?.slice(0, 200) ?? 'Not found');
}

test().catch(err => console.error('Error:', err));
