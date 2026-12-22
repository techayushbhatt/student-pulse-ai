import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Terminal,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Clock,
  Code2,
} from 'lucide-react';

const CODING_PROBLEMS = [
  {
    id: 'two-sum',
    title: '1. Two Sum (Indices)',
    difficulty: 'Easy',
    topic: 'Hash Map / Arrays',
    description:
      'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`. Assume each input has exactly one solution.',
    fnName: 'twoSum',
    starterCode: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) {
      return [seen.get(need), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`,
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1], label: 'nums=[2,7,11,15], target=9' },
      { args: [[3, 2, 4], 6], expected: [1, 2], label: 'nums=[3,2,4], target=6' },
      { args: [[3, 3], 6], expected: [0, 1], label: 'nums=[3,3], target=6' },
    ],
  },
  {
    id: 'valid-parentheses',
    title: '2. Valid Parentheses',
    difficulty: 'Easy',
    topic: 'Stack',
    description:
      'Given a string `s` containing only `(`, `)`, `{`, `}`, `[` and `]`, determine if the input string has valid balanced brackets.',
    fnName: 'isValid',
    starterCode: `function isValid(s) {
  const stack = [];
  const pairs = { ')': '(', '}': '{', ']': '[' };
  for (const ch of s) {
    if (ch === '(' || ch === '{' || ch === '[') {
      stack.push(ch);
    } else if (stack.pop() !== pairs[ch]) {
      return false;
    }
  }
  return stack.length === 0;
}`,
    tests: [
      { args: ['()[]{}'], expected: true, label: 's="()[]{}"' },
      { args: ['([{}])'], expected: true, label: 's="([{}])"' },
      { args: ['(]'], expected: false, label: 's="(]"' },
      { args: ['([)]'], expected: false, label: 's="([)]"' },
    ],
  },
  {
    id: 'palindrome-check',
    title: '3. Alphanumeric Palindrome',
    difficulty: 'Easy',
    topic: 'Two Pointers / Strings',
    description:
      'Return `true` if `s` is a palindrome after converting uppercase letters to lowercase and removing all non-alphanumeric characters.',
    fnName: 'isPalindrome',
    starterCode: `function isPalindrome(s) {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  let l = 0, r = clean.length - 1;
  while (l < r) {
    if (clean[l] !== clean[r]) return false;
    l++;
    r--;
  }
  return true;
}`,
    tests: [
      { args: ['A man, a plan, a canal: Panama'], expected: true, label: '"A man, a plan, a canal: Panama"' },
      { args: ['race a car'], expected: false, label: '"race a car"' },
      { args: [' '], expected: true, label: '" "' },
    ],
  },
  {
    id: 'max-subarray',
    title: '4. Maximum Subarray Sum (Kadane)',
    difficulty: 'Intermediate',
    topic: 'Dynamic Programming / Greedy',
    description:
      'Given an integer array `nums`, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.',
    fnName: 'maxSubArray',
    starterCode: `function maxSubArray(nums) {
  let curr = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    curr = Math.max(nums[i], curr + nums[i]);
    best = Math.max(best, curr);
  }
  return best;
}`,
    tests: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6, label: '[-2,1,-3,4,-1,2,1,-5,4]' },
      { args: [[1]], expected: 1, label: '[1]' },
      { args: [[5, 4, -1, 7, 8]], expected: 23, label: '[5,4,-1,7,8]' },
    ],
  },
  {
    id: 'merge-sorted',
    title: '5. Merge Two Sorted Arrays',
    difficulty: 'Intermediate',
    topic: 'Two Pointers / Arrays',
    description:
      'Given two sorted integer arrays `a` and `b`, return a single sorted array containing all elements from both arrays.',
    fnName: 'mergeSorted',
    starterCode: `function mergeSorted(a, b) {
  const out = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) out.push(a[i++]);
    else out.push(b[j++]);
  }
  while (i < a.length) out.push(a[i++]);
  while (j < b.length) out.push(b[j++]);
  return out;
}`,
    tests: [
      { args: [[1, 3, 5], [2, 4, 6]], expected: [1, 2, 3, 4, 5, 6], label: '[1,3,5] & [2,4,6]' },
      { args: [[], [1, 2]], expected: [1, 2], label: '[] & [1,2]' },
      { args: [[-3, 0, 4], [-1, 2]], expected: [-3, -1, 0, 2, 4], label: '[-3,0,4] & [-1,2]' },
    ],
  },
];

export function CodingPractice() {
  const [selectedId, setSelectedId] = useState(CODING_PROBLEMS[0].id);
  const [codeMap, setCodeMap] = useState(() =>
    Object.fromEntries(CODING_PROBLEMS.map((p) => [p.id, p.starterCode]))
  );
  const [results, setResults] = useState(null);
  const [logs, setLogs] = useState([]);
  const [runtimeError, setRuntimeError] = useState('');

  const problem = CODING_PROBLEMS.find((p) => p.id === selectedId) || CODING_PROBLEMS[0];
  const currentCode = codeMap[problem.id] ?? problem.starterCode;

  const handleSelectProblem = (id) => {
    setSelectedId(id);
    setResults(null);
    setLogs([]);
    setRuntimeError('');
  };

  const handleReset = () => {
    setCodeMap((prev) => ({ ...prev, [problem.id]: problem.starterCode }));
    setResults(null);
    setLogs([]);
    setRuntimeError('');
  };

  const handleRunTests = () => {
    setRuntimeError('');
    const capturedLogs = [];
    const mockConsole = {
      log: (...items) =>
        capturedLogs.push(items.map((x) => (typeof x === 'object' ? JSON.stringify(x) : String(x))).join(' ')),
    };

    try {
      const factory = new Function(
        'console',
        `"use strict";\n${currentCode}\nif (typeof ${problem.fnName} !== 'function') { throw new Error('Expected function ${problem.fnName} to be defined'); }\nreturn ${problem.fnName};`
      );
      const userFn = factory(mockConsole);

      const caseResults = problem.tests.map((tc, idx) => {
        const clonedArgs = JSON.parse(JSON.stringify(tc.args));
        const t0 = performance.now();
        let actual;
        let err = null;
        try {
          actual = userFn(...clonedArgs);
        } catch (e) {
          err = e.message;
        }
        const elapsedMs = Number((performance.now() - t0).toFixed(2));
        const passed = !err && JSON.stringify(actual) === JSON.stringify(tc.expected);
        return {
          index: idx + 1,
          label: tc.label,
          expected: JSON.stringify(tc.expected),
          actual: err ? `Error: ${err}` : JSON.stringify(actual),
          passed,
          elapsedMs,
        };
      });

      setLogs(capturedLogs);
      setResults(caseResults);
    } catch (err) {
      setLogs(capturedLogs);
      setResults(null);
      setRuntimeError(err.message || 'Syntax or runtime error in code.');
    }
  };

  const passedCount = results ? results.filter((r) => r.passed).length : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center">
            <Terminal className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">JavaScript & DSA Coding Sandbox</h1>
            <p className="text-xs text-slate-500">
              Write, test, and verify algorithmic solutions locally in an isolated in-browser sandbox.
            </p>
          </div>
        </div>
        <Link
          to="/assessments"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Skill Assessments
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 px-1">
              Curated DSA Problems ({CODING_PROBLEMS.length})
            </h2>
            {CODING_PROBLEMS.map((p) => (
              <button
                key={p.id}
                onClick={() => handleSelectProblem(p.id)}
                className={`w-full text-left p-3 rounded-xl border transition ${
                  p.id === problem.id
                    ? 'border-blue-600 bg-blue-50/70'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-slate-900">{p.title}</span>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                      p.difficulty === 'Easy'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {p.difficulty}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">{p.topic}</p>
              </button>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Code2 className="w-4 h-4 text-blue-600" />
              Problem Statement
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">{problem.description}</p>
            <div className="pt-2 border-t border-slate-100 text-xs text-slate-500">
              Expected signature: <code className="text-blue-700 font-semibold">{problem.fnName}(...)</code>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-sm">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-950">
              <span className="text-xs font-mono text-slate-300">solution.js — {problem.fnName}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
                <button
                  onClick={handleRunTests}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                >
                  <Play className="w-3.5 h-3.5" />
                  Run Test Cases
                </button>
              </div>
            </div>
            <textarea
              value={currentCode}
              onChange={(e) => setCodeMap((prev) => ({ ...prev, [problem.id]: e.target.value }))}
              rows={15}
              spellCheck={false}
              className="w-full bg-slate-900 text-emerald-100 font-mono text-sm p-4 focus:outline-none resize-y"
            />
          </div>

          {runtimeError && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-700 font-mono">
              {runtimeError}
            </div>
          )}

          {results && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">Test Case Output</h3>
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${
                    passedCount === results.length
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {passedCount} / {results.length} Passed
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {results.map((r) => (
                  <div
                    key={r.index}
                    className={`rounded-xl border p-3.5 text-xs space-y-1 ${
                      r.passed ? 'border-emerald-200 bg-emerald-50/40' : 'border-red-200 bg-red-50/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                        {r.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-600" />
                        )}
                        Case {r.index}
                      </span>
                      <span className="text-slate-500 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {r.elapsedMs} ms
                      </span>
                    </div>
                    <p className="text-slate-600 font-mono truncate">Input: {r.label}</p>
                    <p className="text-slate-700 font-mono">Expected: {r.expected}</p>
                    <p className={`font-mono ${r.passed ? 'text-emerald-700' : 'text-red-700'}`}>
                      Output: {r.actual}
                    </p>
                  </div>
                ))}
              </div>

              {logs.length > 0 && (
                <div className="bg-slate-950 text-slate-200 rounded-xl p-3 font-mono text-xs space-y-1">
                  <div className="text-slate-400">Console Output:</div>
                  {logs.map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export default CodingPractice;
