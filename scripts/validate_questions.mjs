// 驗證 data/questions.js 的題庫內容。用法：node scripts/validate_questions.mjs
// 檢查項目：
// - 五個題庫各 365 題、格式正確
// - Monday：窮舉所有配對，確認每題恰好一個解，且與答案相同
// - Tuesday：時鐘與字母位移答案重算
// - Wednesday：數列答案符合可辨識的規律（等差、二階等差、等比、費氏、交錯差…）
// - Thursday：倒背答案正確；Friday：加總正確
// - 重複：同一題庫內不可出現相同的小題。第 1～31 題在 2026-12 修正前就已出過，
//   其中的重複保留原樣，不算錯誤。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLISHED_BEFORE_FIX = 31;
const raw = fs.readFileSync(path.join(ROOT, "data", "questions.js"), "utf8");
const DATA = JSON.parse(raw.replace(/^\s*window\.BRAIN_QUIZ_DATA\s*=\s*/, "").replace(/;\s*$/, ""));

const errors = [];
const warnings = [];
const fail = (deck, n, msg) => errors.push(`${deck} #${n}: ${msg}`);

for (const deck of ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]) {
  if (!Array.isArray(DATA[deck]) || DATA[deck].length !== 365) {
    errors.push(`${deck}: 題數不是 365（${DATA[deck]?.length}）`);
  }
}

// ---------- Monday ----------
function permutations(n) {
  if (n === 1) return [[0]];
  const out = [];
  for (const p of permutations(n - 1)) {
    for (let i = 0; i <= p.length; i += 1) {
      const q = p.slice();
      q.splice(i, 0, n - 1);
      out.push(q);
    }
  }
  return out;
}

DATA.Monday.forEach((item, i) => {
  const n = i + 1;
  const text = item.question;
  const people = text.match(/位朋友（(.+?)）/)?.[1].split("、");
  const head = text.match(/每個人的(.+?)都不相同，分別是：(.+?)；每個人的(.+?)也都不相同，分別是：(.+?)。/);
  if (!people || !head) return fail("Monday", n, "無法解析題目");
  const cats = [head[1], head[3]];
  const vals = [head[2].split("、"), head[4].split("、")];
  if (vals.some((v) => v.length !== people.length)) return fail("Monday", n, "人數與選項數不符");
  const clues = [];
  for (const line of text.split("\n").filter((l) => /^\d+\. /.test(l))) {
    const s = line.replace(/^\d+\. /, "");
    let m = s.match(/^(.+?)的(.+?)(不是|是)(.+)。$/);
    if (m && people.includes(m[1]) && cats.includes(m[2])) {
      const k = cats.indexOf(m[2]);
      clues.push({ kind: "person", p: people.indexOf(m[1]), k, v: vals[k].indexOf(m[4]), neg: m[3] === "不是" });
      continue;
    }
    m = s.match(/^(.+?)是(.+?)的人，(.+?)(不是|是)(.+)。$/);
    if (m && cats.includes(m[1]) && cats.includes(m[3])) {
      const k1 = cats.indexOf(m[1]);
      const k2 = cats.indexOf(m[3]);
      clues.push({ kind: "link", k1, v1: vals[k1].indexOf(m[2]), k2, v2: vals[k2].indexOf(m[5]), neg: m[4] === "不是" });
      continue;
    }
    return fail("Monday", n, `無法解析線索：${s}`);
  }
  if (clues.some((c) => c.v < 0 || c.v1 < 0 || c.v2 < 0)) return fail("Monday", n, "線索用到不存在的選項");
  const perms = permutations(people.length);
  const solutions = [];
  for (const a of perms) {
    for (const b of perms) {
      const assign = [a, b];
      const ok = clues.every((c) => {
        const eq =
          c.kind === "person" ? assign[c.k][c.p] === c.v : assign[c.k2][assign[c.k1].indexOf(c.v1)] === c.v2;
        return c.neg ? !eq : eq;
      });
      if (ok) solutions.push(assign);
    }
  }
  if (solutions.length !== 1) return fail("Monday", n, `解的數量是 ${solutions.length}，不是唯一解`);
  const expected = people
    .map((p, j) => `${p}：${cats[0]}＝${vals[0][solutions[0][0][j]]}，${cats[1]}＝${vals[1][solutions[0][1][j]]}`)
    .join("\n");
  if (item.answer.replace(/^唯一答案：\n/, "").trim() !== expected) fail("Monday", n, "答案與唯一解不符");
});

// ---------- Tuesday ----------
const CN = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5 };
DATA.Tuesday.forEach((item, i) => {
  const n = i + 1;
  const c = item.question.match(/現在是 (\d\d):(\d\d)。如果時針(順|逆)時針轉 (\d+) 度，分針(順|逆)時針轉 (\d+) 度/);
  const w = item.question.match(/將單字 ([A-Z]+) 每個字母往(後|前)移(.)位/);
  if (!c || !w) return fail("Tuesday", n, "無法解析題目");
  const hd = Number(c[4]) * (c[3] === "順" ? 1 : -1);
  const md = Number(c[6]) * (c[5] === "順" ? 1 : -1);
  if (hd % 30 || md % 6) return fail("Tuesday", n, "角度不是整格");
  let h = (((Number(c[1]) % 12) + hd / 30) % 12 + 12) % 12;
  if (h === 0) h = 12;
  const m = (((Number(c[2]) + md / 6) % 60) + 60) % 60;
  const clock = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  const k = CN[w[3]] * (w[2] === "後" ? 1 : -1);
  const word = [...w[1]].map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + k + 260) % 26) + 65)).join("");
  if (item.answer !== `1. ${clock}\n2. ${word}`) fail("Tuesday", n, `答案應為 1. ${clock} / 2. ${word}`);
});

// ---------- Wednesday ----------
function sequenceCandidates(v) {
  const n = v.length;
  const d = v.slice(1).map((x, j) => x - v[j]);
  const d2 = d.slice(1).map((x, j) => x - d[j]);
  const d3 = d2.slice(1).map((x, j) => x - d2[j]);
  const same = (a) => a.every((x) => x === a[0]);
  const c = new Set();
  if (same(d)) c.add(v[n - 1] + d[0]);
  if (same(d2)) c.add(v[n - 1] + d[n - 2] + d2[0]);
  if (same(d3)) c.add(v[n - 1] + d[n - 2] + d2[n - 3] + d3[0]);
  if (v[0] && v.slice(1).every((x, j) => x * v[0] === v[j] * v[1])) c.add((v[n - 1] * v[1]) / v[0]);
  if (v.slice(2).every((x, j) => x === v[j] + v[j + 1])) c.add(v[n - 1] + v[n - 2]);
  if (d[0] && d.slice(1).every((x, j) => x * d[0] === d[j] * d[1])) c.add(v[n - 1] + (d[n - 2] * d[1]) / d[0]);
  if (n >= 4 && d[0] !== d[1] && d.every((x, j) => x === d[j % 2])) c.add(v[n - 1] + d[(n - 1) % 2]);
  return c;
}

DATA.Wednesday.forEach((item, i) => {
  const n = i + 1;
  const q = item.question.match(/^第\d+組\n\n數列找規律\n(.+), ___（找下一個數字）\n\n類比\n.+：.+ ＝ .+：____$/);
  const a = item.answer.match(/^數列答案：(-?\d+)\n類比答案：.+$/);
  if (!q || !a) return fail("Wednesday", n, "格式不符");
  const cands = sequenceCandidates(q[1].split(",").map(Number));
  if (!cands.size) warnings.push(`Wednesday #${n}: 數列規律無法自動辨識，請人工確認（${q[1]} → ${a[1]}）`);
  else if (!cands.has(Number(a[1]))) fail("Wednesday", n, `數列答案 ${a[1]} 不符合規律（可能是 ${[...cands].join("/")}）`);
  else if (cands.size > 1) warnings.push(`Wednesday #${n}: 數列可能有多種答案 ${[...cands].join("/")}`);
});

// ---------- Thursday ----------
DATA.Thursday.forEach((item, i) => {
  const asked = [...item.question.matchAll(/請倒背：([\d–]+)/g)].map((m) => m[1]);
  const answers = [...item.answer.matchAll(/^\d\. ([\d–]+)$/gm)].map((m) => m[1]);
  if (!asked.length || asked.length !== answers.length) return fail("Thursday", i + 1, "格式不符");
  asked.forEach((s, j) => {
    if (s.split("–").reverse().join("–") !== answers[j]) fail("Thursday", i + 1, `第 ${j + 1} 小題倒背答案錯誤`);
  });
});

// ---------- Friday ----------
DATA.Friday.forEach((item, i) => {
  const m = item.question.match(/^心算\n(\d+(?:\+\d+)+)$/);
  if (!m) return fail("Friday", i + 1, "格式不符");
  const sum = m[1].split("+").reduce((s, x) => s + Number(x), 0);
  if (item.answer.trim() !== String(sum)) fail("Friday", i + 1, `答案應為 ${sum}`);
});

// ---------- 重複 ----------
const PARTS = {
  Monday: (x) => [x.question.replace(/^第\d+題：/, "")],
  Tuesday: (x) => [x.question.match(/現在是.*?度，分針.*?度/)?.[0], x.question.match(/將單字.*?位/)?.[0]],
  Wednesday: (x) => [x.question.match(/數列找規律\n(.*)/)?.[1], x.question.match(/類比\n(.*)/)?.[1]],
  Thursday: (x) => [...x.question.matchAll(/請倒背：([\d–]+)/g)].map((m) => m[1]),
  Friday: (x) => [x.question.split("\n")[1].split("+").map(Number).sort((a, b) => a - b).join("+")],
};
for (const [deck, parts] of Object.entries(PARTS)) {
  const firstSeen = new Map();
  DATA[deck].forEach((item, i) => {
    for (const part of parts(item)) {
      if (!part) continue;
      if (firstSeen.has(part) && i + 1 > PUBLISHED_BEFORE_FIX) {
        fail(deck, i + 1, `與第 ${firstSeen.get(part)} 題重複：${part}`);
      }
      if (!firstSeen.has(part)) firstSeen.set(part, i + 1);
    }
  });
}

warnings.forEach((w) => console.log("注意", w));
errors.forEach((e) => console.log("錯誤", e));
console.log(errors.length ? `共 ${errors.length} 個錯誤` : "全部通過");
process.exit(errors.length ? 1 : 0);
