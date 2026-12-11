// scripts/label.mjs
// Sends training prompts to the running /api/chat (teacher = gpt-oss-120b) and saves each full conversation.
// Needs the dev server started with AGENT_LOG=1 (the route then writes data/agent-log.jsonl).
import { readFileSync, appendFileSync, existsSync, mkdirSync } from 'node:fs';

const URL = process.env.LABEL_URL || 'http://localhost:3000/api/chat';
const MAX = Number(process.env.LABEL_MAX ?? 5);              // prompts per run
const DELAY_MS = Number(process.env.LABEL_DELAY_MS ?? 22000); // pause between prompts
const DRY = process.env.LABEL_DRY === '1';                    // 1 = send nothing, just show the plan
const ONLY = process.env.LABEL_ONLY                           // e.g. "5,124,241" = line numbers in the prompts file
    ? process.env.LABEL_ONLY.split(',').map((s) => Number(s.trim()) - 1)
    : null;
const PROMPTS = 'data/prompts-train.txt';
const LOG = 'data/agent-log.jsonl';
const OUT = 'data/labeled.jsonl';
const TEACHER = 'openai/gpt-oss-120b';
const MAX_ATTEMPTS = 2; // a prompt that failed this many times is skipped

// Texts the route returns when a tool breaks or is blocked (read from route.js)
const BAD_TOOL = /Search failed|Could not (search|retrieve weather|fetch news|fetch Wikipedia|compute)|Invalid expression|Invalid tool arguments|Tool \S+ failed|Location not available|^Blocked:/;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readLines = (f) => (existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter((l) => l.trim()) : []);
const prompts = readLines(PROMPTS).map((s) => s.trim());

// A different time of day for each prompt, same result on every run (7919 and 1440 share no factors)
function localTimeFor(i) {
    const mins = (i * 7919) % 1440, secs = (i * 31) % 60;
    const h24 = Math.floor(mins / 60), p = (n) => String(n).padStart(2, '0');
    return `${h24 % 12 || 12}:${p(mins % 60)}:${p(secs)} ${h24 < 12 ? 'AM' : 'PM'}`;
}

// What is already saved: which prompts succeeded, how many times each failed
const state = new Map();
for (const l of readLines(OUT)) {
    const r = JSON.parse(l);
    const s = state.get(r.i) ?? { ok: false, fails: 0 };
    if (r.ok) s.ok = true; else s.fails++;
    state.set(r.i, s);
}
const wanted = ONLY ?? prompts.map((_, i) => i);
const todo = wanted.filter((i) => i >= 0 && i < prompts.length && !state.get(i)?.ok && (state.get(i)?.fails ?? 0) < MAX_ATTEMPTS);

if (!ONLY) todo.sort((a, b) => ((a * 7919) % 503) - ((b * 7919) % 503)); // fixed mixed order (503 is prime, so this is a permutation)
console.log(`prompts loaded: ${prompts.length} | already done: ${[...state.values()].filter((s) => s.ok).length} | left to do: ${todo.length} | this run: up to ${MAX}`);
if (DRY) {
    for (const i of todo.slice(0, MAX)) console.log(`  line ${i + 1} | ${localTimeFor(i)} | ${prompts[i]}`);
    process.exit(0);
}

// Why a run counts as bad (null = good)
function problem(records, prompt, streamError, gotDone) {
    if (streamError) return `stream error: ${streamError}`;
    if (!gotDone) return 'stream ended without done';
    if (!records.length) return 'no log records (is the server running with AGENT_LOG=1?)';
    if (records[0].step !== 1) return 'first record is not step 1';
    const u = records[0].messages.at(-1);
    if (u?.role !== 'user' || u.content !== prompt) return 'first record does not match the prompt';
    const other = records.find((r) => r.model !== TEACHER);
    if (other) return `answered by ${other.model}`;
    const last = records.at(-1);
    if (last.output.tool_calls.length) return 'last step still asked for tools';
    if (!last.output.content?.trim()) return 'empty final answer';
    const bad = last.messages.find((m) => m.role === 'tool' && BAD_TOOL.test(m.content));
    if (bad) return `tool problem: ${String(bad.content).slice(0, 80)}`;
    return null;
}

async function runOne(i) {
    const prompt = prompts[i];
    const before = readLines(LOG).length;
    let streamError = null, gotDone = false;
    try {
        const res = await fetch(URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }, // no x-agent-trace header: the route logs only without it
            body: JSON.stringify({
                messages: [{ role: 'user', content: prompt }],
                userLocation: { lat: 22.4693, lon: 91.7947 }, // same as eval.mjs
                localTime: localTimeFor(i),
                timezone: 'Asia/Dhaka',
            }),
            signal: AbortSignal.timeout(90000),
        });
        if (!res.ok) return { ok: false, reason: `HTTP ${res.status}`, records: [], est: 0 };
        let buf = '';
        const dec = new TextDecoder();
        for await (const chunk of res.body) {
            buf += dec.decode(chunk, { stream: true });
            const parts = buf.split('\n'); buf = parts.pop();
            for (const line of parts) {
                if (!line.trim()) continue;
                let m; try { m = JSON.parse(line); } catch { continue; }
                if (m.type === 'error') streamError = m.message;
                if (m.type === 'done') gotDone = true;
            }
        }
    } catch (e) {
        return { ok: false, reason: `fetch: ${e.cause?.code || e.message}`, records: [], est: 0 };
    }
    const records = readLines(LOG).slice(before).map((l) => JSON.parse(l));
    const est = records.reduce((s, r) => s + Math.ceil((JSON.stringify(r.messages).length + JSON.stringify(r.tools || []).length) / 4), 0);
    const reason = problem(records, prompt, streamError, gotDone);
    return { ok: !reason, reason, records, est };
}

mkdirSync('data', { recursive: true });
let ran = 0, tokens = 0, failsInRow = 0;
for (const i of todo) {
    if (ran >= MAX) break;
    if (ran) await sleep(DELAY_MS);
    const r = await runOne(i);
    ran++; tokens += r.est;
    appendFileSync(OUT, JSON.stringify({ i, prompt: prompts[i], localTime: localTimeFor(i), ok: r.ok, reason: r.reason ?? null, est_input_tokens: r.est, records: r.records }) + '\n');
    const tools = r.records.flatMap((x) => x.output.tool_calls.map((t) => t.function.name)).join(',') || 'none';
    console.log(`${r.ok ? 'OK  ' : 'FAIL'} line ${i + 1} | steps ${r.records.length} | tools: ${tools} | ~${r.est} tok${r.ok ? '' : ' | ' + r.reason}`);
    failsInRow = r.ok ? 0 : failsInRow + 1;
    if (failsInRow >= 2) { console.log('Stopping: 2 failures in a row. Check the reasons above before running again.'); break; }
}
console.log(`Run finished: ${ran} prompts, about ${tokens} input tokens (my estimate: characters / 4, not Groq's own count).`);
