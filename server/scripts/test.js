// Vitest fails on Windows when the working directory has a lowercase drive
// letter (c:\ instead of C:\), which VS Code terminals often use. Running it
// from the path's true casing avoids that. Other systems are unaffected.
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = realpathSync.native(fileURLToPath(new URL('..', import.meta.url)));
const vitest = join(root, 'node_modules', 'vitest', 'vitest.mjs');

const result = spawnSync(
  process.execPath,
  [vitest, 'run', ...process.argv.slice(2)],
  { cwd: root, stdio: 'inherit' },
);

process.exit(result.status ?? 1);
