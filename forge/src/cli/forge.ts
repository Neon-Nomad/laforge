// In a real Node.js app, these would be top-level imports
// import fs from 'fs/promises';
// import path from 'path';
// import { pathToFileURL } from 'url';

import { modelRegistry } from '../compiler/registry';
import { loadConfig } from '../compiler/projectConfig';
import { generateZodSchemas } from '../compiler/zodGenerator';
import { generateSqlTemplates } from '../compiler/sqlGenerator';
import { generateDomainServices } from '../compiler/domainGenerator';
import { generateMigrations } from '../compiler/migrationGenerator';
import { generateFastifyAdapter } from '../compiler/fastifyAdapter';
import { generateRlsPolicies } from '../compiler/astToRls';
import { GenerationResult } from '../compiler/types';

// Mock FS for this environment
const mockFs = new Map<string, string>();
const fs = {
  mkdir: async (dir: string, opts: { recursive: boolean }) => {
    // no-op in this mock
    console.log(`Simulating mkdir -p ${dir}`);
  },
  writeFile: async (filePath: string, content: string) => {
    console.log(`Writing ${content.length} bytes to ${filePath}`);
    mockFs.set(filePath, content);
  }
};
const path = {
  join: (...args: string[]) => args.join('/'),
  resolve: (...args: string[]) => args.join('/'),
};


async function build() {
  console.log('🔥 Starting Forge compiler...');
  const startTime = Date.now();

  // 1. Load Config
  const config = await loadConfig();
  console.log('✅ Loaded forge.config.ts');

  // 2. Load Domain Files
  // This simulates dynamically importing user-defined domain files
  for (const domainFile of config.domain) {
    console.log(`   -> Loading domain from ${domainFile}`);
    // A simple cache-busting mechanism for re-runs in this environment
    await import(`../../../${domainFile.replace('./', '')}?v=${Date.now()}`);
  }
  const allModels = modelRegistry.getAllModels();
  if (allModels.length === 0) {
      console.error("❌ No models found. Did you forget to define any using the model() function?");
      return;
  }
  console.log(`✅ Found ${allModels.length} models: ${allModels.map(m => m.name).join(', ')}`);

  // 3. Run Compiler Passes
  const results: GenerationResult[] = [];
  results.push(generateZodSchemas(allModels));
  results.push(generateSqlTemplates(allModels, config));
  results.push(generateDomainServices(allModels, config));
  results.push(generateFastifyAdapter(allModels));
  results.push(...generateMigrations(allModels));

  // RLS policies are a special case, as they are a single file
  const rlsSql = generateRlsPolicies(allModels, config);
  results.push({ filePath: 'rls.sql', content: rlsSql });

  console.log('✅ Compiler passes completed.');

  // 4. Write Output Files
  const outDir = config.outDir;
  await fs.mkdir(outDir, { recursive: true });
  await fs.mkdir(path.join(outDir, 'migrations'), { recursive: true });

  for (const result of results) {
    const filePath = path.join(outDir, result.filePath);
    await fs.writeFile(filePath, result.content);
  }
  console.log(`✅ Wrote ${results.length} files to ${outDir}/`);

  // 5. Output Summary
  const duration = (Date.now() - startTime) / 1000;
  console.log(`\n✨ Forge build finished in ${duration.toFixed(2)}s ✨`);
}

async function main() {
  // In a real CLI, you'd parse process.argv. Here we simulate.
  // FIX: Explicitly type `command` as a string to prevent TypeScript from inferring
  // a too-narrow literal type ('build'), which caused a compile error in the switch statement.
  const command: string = 'build'; // Default command for the UI runner

  switch (command) {
    case 'build':
      await build();
      console.log('🚀 Your backend is ready to be served!');
      break;
    case 'watch':
      await build();
      console.log('\n👀 Watching for changes in domain files... (simulation)');
      // In a real app, you'd start a file watcher here (e.g., chokidar)
      // and call build() on file changes.
      break;
    default:
      console.error(`Unknown command: ${command}. Available commands: build, watch`);
  }
}

// Execute the CLI
main().catch(error => {
  console.error('❌ Forge build failed:');
  console.error(error);
  // process.exit(1);
});