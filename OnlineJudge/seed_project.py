import os
import django

# Setup Django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
django.setup()

from problem.models import Problem, ProblemType, ProblemDifficulty
from account.models import User


HELLO_NEXUS_INDEX_JS = """
import http from 'node:http';

const port = Number(process.env.PORT || 3000);

const server = http.createServer((req, res) => {
    if (req.method === 'GET' && req.url === '/') {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('TODO: return Hello Nexus');
        return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
});

server.listen(port, () => {
    console.log(`Server listening on ${port}`);
});
"""


HELLO_NEXUS_PACKAGE_JSON = """
{
    "name": "hello-nexus-server",
    "version": "1.0.0",
    "type": "module",
    "scripts": {
        "start": "node index.js"
    },
    "dependencies": {}
}
"""


HELLO_NEXUS_TEST_JS = """
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';

const port = 3000;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function requestRoot() {
    return new Promise((resolve, reject) => {
        const req = http.get(`http://127.0.0.1:${port}/`, (res) => {
            let body = '';
            res.setEncoding('utf8');
            res.on('data', (chunk) => {
                body += chunk;
            });
            res.on('end', () => {
                resolve({ statusCode: res.statusCode, body });
            });
        });
        req.on('error', reject);
        req.setTimeout(500, () => {
            req.destroy(new Error('Request to localhost:3000 timed out'));
        });
    });
}

async function run() {
    const child = spawn(process.execPath, ['index.js'], {
        stdio: ['ignore', 'pipe', 'pipe']
    });

    let logs = '';
    child.stdout.on('data', (chunk) => {
        logs += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
        logs += chunk.toString();
    });

    try {
        let lastError = null;
        for (let attempt = 0; attempt < 20; attempt += 1) {
            try {
                const result = await requestRoot();
                if (result.statusCode !== 200) {
                    throw new Error(`Expected status 200, received ${result.statusCode}`);
                }
                if (result.body.trim() !== 'Hello Nexus') {
                    throw new Error(`Expected \"Hello Nexus\", received \"${result.body.trim()}\"`);
                }
                fs.writeFileSync('test_results.json', JSON.stringify([{ result: 0, cpu_time: 1, memory: 1, output: 'Root endpoint returned Hello Nexus.' }], null, 2));
                return;
            } catch (error) {
                lastError = error;
                await wait(250);
            }
        }

        throw lastError || new Error('Server did not respond on port 3000');
    } catch (error) {
        const output = `${error.message}${logs ? `\n\nLogs:\n${logs}` : ''}`;
        fs.writeFileSync('test_results.json', JSON.stringify([{ result: -1, cpu_time: 1, memory: 1, output }], null, 2));
    } finally {
        child.kill('SIGTERM');
    }
}

run();
"""

def seed_project_problem():
    admin = User.objects.filter(admin_type="Super Admin").first()
    if not admin:
        print("No admin user found.")
        return

    template_files = {
                "index.js": HELLO_NEXUS_INDEX_JS.strip() + "\n",
                "package.json": HELLO_NEXUS_PACKAGE_JSON.strip() + "\n"
    }

    judge_suite = {
                "test.js": HELLO_NEXUS_TEST_JS.strip() + "\n"
    }

    problem, created = Problem.objects.get_or_create(
        _id="PJ1001",
        defaults={
                        "title": "Hello Nexus Server",
                        "description": "Build a Node.js HTTP server that listens on port 3000 and responds with 'Hello Nexus' for GET /.",
            "problem_type": ProblemType.project,
            "template": {},
            "template_files": template_files,
            "judge_suite": judge_suite,
            "base_environment": "Node.js 20",
            "created_by": admin,
            "time_limit": 5000,
            "memory_limit": 256,
            "difficulty": ProblemDifficulty.Low,
            "rule_type": "ACM",
            "is_public": True,
            "samples": [],
            "test_case_id": "none",
            "test_case_score": [],
            "languages": ["JavaScript"]
        }
    )

    if created:
        print(f"Project Problem '{problem.title}' created successfully!")
    else:
        # Update existing
        problem.template_files = template_files
        problem.judge_suite = judge_suite
        problem.title = "Hello Nexus Server"
        problem.description = "Build a Node.js HTTP server that listens on port 3000 and responds with 'Hello Nexus' for GET /."
        problem.problem_type = ProblemType.project
        problem.base_environment = "Node.js 20"
        problem.time_limit = 5000
        problem.languages = ["JavaScript"]
        problem.save()
        print(f"Project Problem '{problem.title}' updated.")

if __name__ == "__main__":
    seed_project_problem()
