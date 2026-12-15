import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
);

export function getVersion() {
  let sha = process.env.GIT_SHA;

  if (!sha) {
    try {
      sha = execSync('git rev-parse HEAD', {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim();
    } catch {
      sha = 'unknown';
    }
  }

  return {
    version: pkg.version,
    sha,
  };
}
