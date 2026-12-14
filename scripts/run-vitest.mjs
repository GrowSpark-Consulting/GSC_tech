#!/usr/bin/env node
// Launches Vitest from a path whose Windows drive letter is upper case.
//
// Why: with Vitest 5.1.2 on Windows, a terminal opened at `c:\...` (lower-case
// drive, the default in VS Code-based editors) makes npm load Vitest from
// `file:///c:/.../node_modules/vitest/...`. Vite always resolves the project
// root as `C:/...`, and Vitest externalizes the root-relative id
// `/node_modules/vitest/dist/index.js` by joining it onto that root, which gives
// `file:///C:/.../vitest/dist/index.js`. Node keys modules by URL, so test
// files get a second, uninitialised copy of the runner and every suite fails
// before running with "Cannot read properties of undefined (reading 'config')".
// The module cache (node_modules/.vitest-cache) remembers whichever URL the run
// that built it used, which is why the failure appeared in persistent clusters.
//
// Loading Vitest through an upper-case drive path makes both URLs agree. On
// other platforms the path is used unchanged.
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const pkgDir = dirname(require.resolve('vitest/package.json'));
const entry = join(pkgDir, 'vitest.mjs').replace(/^[a-z]:/, (d) => d.toUpperCase());

await import(pathToFileURL(entry).href);
