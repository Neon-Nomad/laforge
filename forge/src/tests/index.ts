import { runDslTests } from './dsl.test';
import { runCompilerTests } from './compiler.test';

export interface TestResult {
  description: string;
  passed: boolean;
  error?: string;
}

export function runAllTests(): TestResult[] {
  console.log('--- Running Forge Test Suite ---');
  const dslResults = runDslTests();
  const compilerResults = runCompilerTests();
  const allResults = [...dslResults, ...compilerResults];
  console.log('--- Test Suite Finished ---');
  
  const passed = allResults.filter(r => r.passed).length;
  const failed = allResults.length - passed;
  console.log(`Summary: ${passed} passed, ${failed} failed.`);

  return allResults;
}
