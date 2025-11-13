import { TestResult } from "./index";

let currentSuite = '';
const results: TestResult[] = [];

export function describe(name: string, fn: () => void) {
  currentSuite = name;
  fn();
}

export function it(description: string, fn: () => void) {
  const fullDescription = `${currentSuite}: ${description}`;
  try {
    fn();
    results.push({ description: fullDescription, passed: true });
  } catch (e: any) {
    results.push({ description: fullDescription, passed: false, error: e.stack || e.message });
  }
}

export function getResults(): TestResult[] {
    const finalResults = [...results];
    // Clear results for next run
    results.length = 0;
    currentSuite = '';
    return finalResults;
}


// A very simple assertion library
export const expect = (actual: any) => ({
  toBe: (expected: any) => {
    if (actual !== expected) {
      throw new Error(`Expected ${JSON.stringify(actual)} to be ${JSON.stringify(expected)}`);
    }
  },
  toEqual: (expected: any) => {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(`Expected ${JSON.stringify(actual)} to equal ${JSON.stringify(expected)}`);
    }
  },
  toThrow: (errorMessage?: string) => {
    let thrown = false;
    let thrownError: any = null;
    try {
      actual();
    } catch (e) {
      thrown = true;
      thrownError = e;
    }
    if (!thrown) {
      throw new Error('Expected function to throw an error, but it did not.');
    }
    if (errorMessage && thrownError && !thrownError.message.includes(errorMessage)) {
      throw new Error(`Expected error message "${thrownError.message}" to include "${errorMessage}"`);
    }
  },
  stringContaining: (substring: string) => {
    const cleanActual = (actual || '').replace(/\s+/g, ' ').trim();
    const cleanSubstring = (substring || '').replace(/\s+/g, ' ').trim();
    if (typeof actual !== 'string' || !cleanActual.includes(cleanSubstring)) {
      throw new Error(`Expected string to contain "${substring}".\nReceived:\n${actual}`);
    }
  },
   stringNotContaining: (substring: string) => {
    if (typeof actual !== 'string' || actual.includes(substring)) {
      throw new Error(`Expected string to not contain "${substring}".`);
    }
  },
  toBeInstanceOf: (expected: any) => {
    if (!(actual instanceof expected)) {
      throw new Error(`Expected instance of ${expected.name} but got ${actual.constructor.name}`);
    }
  },
  toBeDefined: () => {
    if (actual === undefined || actual === null) {
      throw new Error(`Expected value to be defined, but it was ${actual}`);
    }
  }
});
