export function buildHelloNexusStarterFiles() {
  const indexJs = [
    "import http from 'node:http';",
    '',
    'const port = Number(process.env.PORT || 3000);',
    '',
    'const server = http.createServer((req, res) => {',
    "  if (req.method === 'GET' && req.url === '/') {",
    "    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });",
    "    res.end('TODO: return Hello Nexus');",
    '    return;',
    '  }',
    '',
    "  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });",
    "  res.end('Not Found');",
    '});',
    '',
    'server.listen(port, () => {',
    '  console.log(`Server listening on ${port}`);',
    '});',
    ''
  ].join('\n');

  return {
    'index.js': indexJs,
    'package.json': JSON.stringify(
      {
        name: 'hello-nexus-server',
        version: '1.0.0',
        type: 'module',
        scripts: {
          start: 'node index.js'
        },
        dependencies: {}
      },
      null,
      2
    )
  };
}

export function buildHelloNexusJudgeSuite() {
  const testJs = [
    "import { spawn } from 'node:child_process';",
    "import fs from 'node:fs';",
    "import http from 'node:http';",
    '',
    'const port = 3000;',
    '',
    'const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));',
    '',
    'function requestRoot() {',
    '  return new Promise((resolve, reject) => {',
    '    const req = http.get(`http://127.0.0.1:${port}/`, (res) => {',
    "      let body = '';",
    "      res.setEncoding('utf8');",
    "      res.on('data', (chunk) => {",
    '        body += chunk;',
    '      });',
    "      res.on('end', () => {",
    '        resolve({ statusCode: res.statusCode, body });',
    '      });',
    '    });',
    "    req.on('error', reject);",
    '    req.setTimeout(500, () => {',
    "      req.destroy(new Error('Request to localhost:3000 timed out'));",
    '    });',
    '  });',
    '}',
    '',
    'async function run() {',
    "  const child = spawn(process.execPath, ['index.js'], {",
    "    stdio: ['ignore', 'pipe', 'pipe']",
    '  });',
    '',
    "  let logs = '';",
    "  child.stdout.on('data', (chunk) => {",
    '    logs += chunk.toString();',
    '  });',
    "  child.stderr.on('data', (chunk) => {",
    '    logs += chunk.toString();',
    '  });',
    '',
    '  try {',
    '    let lastError = null;',
    '    for (let attempt = 0; attempt < 20; attempt += 1) {',
    '      try {',
    '        const result = await requestRoot();',
    '        if (result.statusCode !== 200) {',
    '          throw new Error(`Expected status 200, received ${result.statusCode}`);',
    '        }',
    "        if (result.body.trim() !== 'Hello Nexus') {",
    '          throw new Error(`Expected "Hello Nexus", received "${result.body.trim()}"`);',
    '        }',
    "        fs.writeFileSync('test_results.json', JSON.stringify([{ result: 0, cpu_time: 1, memory: 1, output: 'Root endpoint returned Hello Nexus.' }], null, 2));",
    '        return;',
    '      } catch (error) {',
    '        lastError = error;',
    '        await wait(250);',
    '      }',
    '    }',
    '',
    "    throw lastError || new Error('Server did not respond on port 3000');",
    '  } catch (error) {',
    "    const output = `${error.message}${logs ? `\\n\\nLogs:\\n${logs}` : ''}`;",
    "    fs.writeFileSync('test_results.json', JSON.stringify([{ result: -1, cpu_time: 1, memory: 1, output }], null, 2));",
    '  } finally {',
    "    child.kill('SIGTERM');",
    '  }',
    '}',
    '',
    'run();',
    ''
  ].join('\n');

  return {
    'test.js': testJs
  };
}
