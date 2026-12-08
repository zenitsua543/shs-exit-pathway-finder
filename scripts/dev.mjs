import { spawn } from 'node:child_process';
import path from 'node:path';

const rawArgs = process.argv.slice(2);
const mappedArgs = [];
let hasPort = false;
let hasHostname = false;

for (let i = 0; i < rawArgs.length; i += 1) {
  const arg = rawArgs[i];
  if (arg === '--host') {
    hasHostname = true;
    mappedArgs.push('-H');
    if (i + 1 < rawArgs.length && !rawArgs[i + 1].startsWith('-')) {
      mappedArgs.push(rawArgs[i + 1]);
      i += 1;
    } else {
      mappedArgs.push('0.0.0.0');
    }
    continue;
  }
  if (arg.startsWith('--host=')) {
    hasHostname = true;
    mappedArgs.push('-H', arg.slice('--host='.length) || '0.0.0.0');
    continue;
  }
  if (arg === '-H' || arg === '--hostname' || arg.startsWith('--hostname=')) {
    hasHostname = true;
  }
  if (arg === '-p' || arg === '--port' || arg.startsWith('--port=')) {
    hasPort = true;
  }
  mappedArgs.push(arg);
}

if (!hasPort) {
  mappedArgs.push('-p', '3000');
}
if (!hasHostname) {
  mappedArgs.push('-H', '0.0.0.0');
}

const nextBin = path.resolve(
  process.cwd(),
  'node_modules',
  'next',
  'dist',
  'bin',
  'next',
);

const child = spawn(process.execPath, [nextBin, 'dev', ...mappedArgs], {
  stdio: 'inherit',
  env: process.env,
});

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    child.kill(sig);
  });
}

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
