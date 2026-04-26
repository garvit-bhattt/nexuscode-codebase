const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

async function main() {
    let results = [];
    
    try {
        // Run pre-test commands if defined in package.json scripts.pretest or similar
        // For now, let's just look for user defined 'test.js' or '__tests__' provided by judge_suite
        const testFilePath = path.join(__dirname, 'test.js');
        if (!fs.existsSync(testFilePath)) {
            console.error('test.js not found in judge_suite');
            process.exit(1);
        }

        // We assume test.js exports an async function or array of async functions
        // OR test.js simply runs and writes to test_results.json itself.
        // Let's standardise: Admin's test.js should be a standalone script that outputs results.
        // We will just require it if it's a module, or execute it.
        // Actually, if project_executor just spawns `node test.js` it might be simpler:
        execSync('node test.js', { stdio: 'inherit', cwd: __dirname });

        // If test.js created test_results.json, we are good.
        if (!fs.existsSync(path.join(__dirname, 'test_results.json'))) {
            // Fallback: If test didn't crash, assume 1 test case AC
            // This is basic OI rule fallback
            results = [{
                result: 0, // ACCEPTED
                cpu_time: process.uptime() * 1000,
                memory: process.memoryUsage().heapUsed,
                output: "Tests passed."
            }];
            fs.writeFileSync(path.join(__dirname, 'test_results.json'), JSON.stringify(results));
        }

    } catch (err) {
        // Test script threw or exited with non-zero
        console.error('Error executing tests:', err.message);
        results = [{
            result: -1, // WRONG_ANSWER or RUNTIME_ERROR mapped by backend 
            cpu_time: process.uptime() * 1000,
            memory: process.memoryUsage().heapUsed,
            output: err.message
        }];
        fs.writeFileSync(path.join(__dirname, 'test_results.json'), JSON.stringify(results));
    }
}

main();
