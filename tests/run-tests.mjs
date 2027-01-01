import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, '.tmp-test-build');

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const filesToCompile = [
  'tests/gameAudit.test.ts',
  'src/config/gameConfig.ts',
  'src/types/game.ts',
  'src/lib/audio/musicTracks.ts',
  'src/lib/audio/soundEngine.ts',
  'src/lib/engine/gameEngine.ts',
  'src/lib/engine/spawner.ts',
  'src/lib/puzzles/puzzleBank.ts',
  'src/lib/puzzles/puzzleManager.ts',
  'src/lib/puzzles/puzzleSchema.ts',
  'src/lib/storage/localProgress.ts',
];

const compilerOptions = {
  target: ts.ScriptTarget.ES2020,
  module: ts.ModuleKind.CommonJS,
  moduleResolution: ts.ModuleResolutionKind.Node10,
  esModuleInterop: true,
  strict: true,
  skipLibCheck: true,
  baseUrl: ROOT,
  paths: { '@/*': ['src/*'] },
  outDir: OUT_DIR,
};

// Rewrite @/ aliases to relative paths inside emitted JS
const host = ts.createCompilerHost(compilerOptions);
const origReadFile = host.readFile.bind(host);
host.readFile = (fileName) => {
  const raw = origReadFile(fileName);
  if (!raw) return raw;
  const relToSrc = path.relative(path.dirname(fileName), path.join(ROOT, 'src')).replace(/\\/g, '/');
  const prefix = relToSrc.startsWith('.') ? relToSrc : `./${relToSrc}`;
  return raw.replace(/from ['"]@\/([^'"]+)['"]/g, `from '${prefix}/$1'`);
};

const program = ts.createProgram(
  filesToCompile.map((f) => path.join(ROOT, f)),
  compilerOptions,
  host
);
const emitRes = program.emit();
const diagnostics = ts.getPreEmitDiagnostics(program).concat(emitRes.diagnostics);

if (diagnostics.length > 0) {
  for (const d of diagnostics) {
    console.error(ts.flattenDiagnosticMessageText(d.messageText, '\n'));
  }
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  process.exit(1);
}

try {
  execFileSync(
    process.execPath,
    ['--test', path.join(OUT_DIR, 'tests', 'gameAudit.test.js')],
    { stdio: 'inherit' }
  );
} finally {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
}
