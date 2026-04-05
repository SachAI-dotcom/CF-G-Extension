import fs from 'fs';

// ─── Helpers ───────────────────────────────────────────

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randString(minLen, maxLen, charset) {
  const length = randInt(minLen, maxLen);
  let chars = '';
  if (charset === 'lowercase')      chars = 'abcdefghijklmnopqrstuvwxyz';
  else if (charset === 'uppercase') chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  else if (charset === 'alphanumeric') chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  else if (charset === 'binary')    chars = '01';
  else chars = charset; // custom charset e.g "abc" or "01"
  return Array.from({ length }, () => chars[randInt(0, chars.length - 1)]).join('');
}

// ─── Type Handlers ─────────────────────────────────────

function handleNum(el) {
  return `${randInt(el.min, el.max)}\n`;
}

function handlePair(el) {
  // two numbers on same line e.g "3 7"
  return `${randInt(el.min, el.max)} ${randInt(el.min, el.max)}\n`;
}

function handleArray(el) {
  const n = randInt(el.minLen, el.maxLen);
  const arr = Array.from({ length: n }, () => randInt(el.minVal, el.maxVal));
  return `${n}\n${arr.join(' ')}\n`;
}

function handleString(el) {
  return `${randString(el.minLen, el.maxLen, el.charset)}\n`;
}

function handleMatrix(el) {
  // rows and cols can be fixed or random
  const rows = el.rows ?? randInt(el.minRows, el.maxRows);
  const cols = el.cols ?? randInt(el.minCols, el.maxCols);
  let content = `${rows} ${cols}\n`;
  for (let i = 0; i < rows; i++) {
    const row = Array.from({ length: cols }, () => randInt(el.minVal, el.maxVal));
    content += row.join(' ') + '\n';
  }
  return content;
}

function handleGraph(el) {
  const n = randInt(el.minNodes, el.maxNodes);
  
  // generate random edges (ensuring connected — using a spanning tree first)
  const edges = [];
  
  // spanning tree to ensure connectivity
  for (let i = 2; i <= n; i++) {
    const u = i;
    const v = randInt(1, i - 1);
    edges.push([u, v]);
  }

  // add some extra random edges
  const extraEdges = randInt(0, n - 1);
  for (let i = 0; i < extraEdges; i++) {
    const u = randInt(1, n);
    const v = randInt(1, n);
    if (u !== v) edges.push([u, v]);
  }

  const m = edges.length;
  let content = `${n} ${m}\n`;

  edges.forEach(([u, v]) => {
    if (el.weighted) {
      const w = randInt(el.minWeight ?? 1, el.maxWeight ?? 100);
      content += `${u} ${v} ${w}\n`;
    } else {
      content += `${u} ${v}\n`;
    }
  });

  return content;
}

// ─── Main ──────────────────────────────────────────────

const testcaseFile = fs.readFileSync('data.json', 'utf-8');
const testcaseData = JSON.parse(testcaseFile);

export function createTestcase(testcaseData) {
  let content = "";

  testcaseData.testcases.forEach(element => {
    switch (element.type) {
      case "num":    content += handleNum(el);    break;
      case "pair":   content += handlePair(el);   break;
      case "array":  content += handleArray(el);  break;
      case "string": content += handleString(el); break;
      case "matrix": content += handleMatrix(el); break;
      case "graph":  content += handleGraph(el);  break;
      default: console.log(`Unknown type: ${element.type}`);
    }
  });

  return content;
}

const result = createTestcase(testcaseData);
fs.writeFileSync('output.txt', result);
console.log("Testcase written:\n", result);