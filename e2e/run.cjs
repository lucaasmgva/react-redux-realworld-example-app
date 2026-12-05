const { spawn } = require('node:child_process');
const { join } = require('node:path');

const projectRoot = join(__dirname, '..');
const composeFile = join(__dirname, 'docker-compose.yml');
const apiUrl = 'http://127.0.0.1:8000/api';
const reactScripts = join(projectRoot, 'node_modules', 'react-scripts', 'bin', 'react-scripts.js');
const playwright = join(projectRoot, 'node_modules', '@playwright', 'test', 'cli.js');

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: projectRoot,
      env: { ...process.env, ...options.env },
      stdio: 'inherit',
    });

    child.on('error', reject);
    child.on('exit', code => {
      if (code === 0 || options.allowFailure) {
        resolve(code);
        return;
      }

      reject(new Error(`${command} ${args.join(' ')} exited with code ${code}`));
    });
  });
}

function compose(args, options) {
  return run('docker', ['compose', '--progress', 'quiet', '--file', composeFile, ...args], options);
}

async function waitForApi() {
  const deadline = Date.now() + 180_000;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${apiUrl}/tags`);
      if (response.ok) {
        return;
      }
    } catch (error) {
      // The container may still be starting.
    }

    await new Promise(resolve => setTimeout(resolve, 1_000));
  }

  throw new Error(`The RealWorld API did not become ready at ${apiUrl}`);
}

async function seedAuthor() {
  const response = await fetch(`${apiUrl}/users`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      user: {
        username: 'sarahchen',
        email: 'sarahchen@example.com',
        password: 'password123',
      },
    }),
  });

  if (response.status !== 201) {
    throw new Error(`Could not seed sarahchen: ${response.status} ${await response.text()}`);
  }
}

async function main() {
  await compose(['down', '--volumes', '--remove-orphans'], { allowFailure: true });

  try {
    await compose(['up', '--build', '--detach']);
    await waitForApi();
    await seedAuthor();
    await run(process.execPath, [reactScripts, 'build'], {
      env: { REACT_APP_API_URL: apiUrl },
    });
    await run(process.execPath, [playwright, 'test', ...process.argv.slice(2)]);
  } finally {
    await compose(['down', '--volumes', '--remove-orphans'], { allowFailure: true });
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});