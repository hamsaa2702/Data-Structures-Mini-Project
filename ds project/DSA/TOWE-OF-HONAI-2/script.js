/* Tower of Hanoi – Algorithm Visualizer
 * NOTE: this file never calls scrollIntoView(), focus() or changes location.hash,
 * so the page never jumps. The move table is scrolled by setting scrollTop on
 * its OWN box only, which cannot move the page. */

const DISK_H = 26;          // height slot of one disk (px)
const BASE = 10;            // height of the base plate (px)
const X = { A: "16.667%", B: "50%", C: "83.333%" };           // rod centres
const NAMES = { A: "Source (A)", B: "Auxiliary (B)", C: "Destination (C)" };
const COLORS = ["#22d3ee", "#38bdf8", "#60a5fa", "#818cf8", "#a78bfa", "#c084fc", "#e879f9", "#f472b6"];
const $ = (id) => document.getElementById(id);

let n = 3;              // number of disks
let moves = [];         // full solution, generated before playing
let idx = 0;            // how many moves have been applied
let stacks;             // { A:[], B:[], C:[] } – disk sizes, bottom -> top
let diskEls = {};       // disk size -> DOM element
let mode = "idle";      // "idle" | "playing" | "paused"
let busy = false;       // true while one move is animating
let looping = false;    // true while the auto-play loop is alive
let gen = 0;            // bumped on reset so stale animations stop

/* ---------- Recursive algorithm (same as the C function) ---------- */
function tower(k, source, auxiliary, destination) {
  if (k === 1) {
    moves.push({ disk: 1, from: source, to: destination });
    return;
  }
  tower(k - 1, source, destination, auxiliary);
  moves.push({ disk: k, from: source, to: destination });
  tower(k - 1, auxiliary, source, destination);
}

/* ---------- Setup / reset ---------- */
function setup(count) {
  gen++; busy = false; looping = false; mode = "idle"; idx = 0;
  n = count;
  moves = [];
  tower(n, "A", "B", "C");
  stacks = { A: [], B: [], C: [] };
  for (let d = n; d >= 1; d--) stacks.A.push(d);      // largest at the bottom

  const board = $("board");
  Object.values(diskEls).forEach((el) => el.remove());
  diskEls = {};
  for (let d = 1; d <= n; d++) {
    const el = document.createElement("div");
    el.className = "disk";
    el.textContent = d;
    el.style.width = 12 + (d - 1) * 2.3 + "%";       // size decides width
    el.style.background = COLORS[d - 1];
    board.appendChild(el);
    diskEls[d] = el;
  }
  document.querySelectorAll(".rod").forEach((r) => (r.style.height = n * DISK_H + 30 + "px"));
  placeAll();
  clearHighlight();
  buildTable();
  buildTree();
  update();
}

// Put every disk at its resting place without animation
function placeAll() {
  for (const r of "ABC") {
    stacks[r].forEach((d, i) => {
      const el = diskEls[d];
      el.style.transition = "none";
      el.style.left = X[r];
      el.style.bottom = BASE + i * DISK_H + "px";
    });
  }
}

/* ---------- Sound effects (Web Audio API: generated in code, no files) ---------- */
let soundOn = true, audioCtx = null;
function tone(freq, delay, len, type, vol, endFreq) {
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const t = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + len);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + len);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(t); osc.stop(t + len);
  } catch (e) { /* sound is optional – ignore errors */ }
}
const sfx = {
  lift:  () => tone(300, 0, 0.15, "sine", 0.15, 600),
  slide: () => tone(450, 0, 0.12, "triangle", 0.06, 380),
  drop:  () => { tone(140, 0, 0.18, "square", 0.1, 70); tone(90, 0, 0.2, "sine", 0.2, 50); },
  reset: () => tone(400, 0, 0.15, "sine", 0.1, 200),
  solved: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.15, 0.3, "triangle", 0.15)),
};

/* ---------- Animation ---------- */
const dur = () => Math.round(1100 / Number($("speed").value));   // ms per phase
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

function highlight(from, to) {
  clearHighlight();
  document.querySelector(`.rod[data-rod="${from}"]`).classList.add("src");
  document.querySelector(`.rod[data-rod="${to}"]`).classList.add("dst");
  $("label-" + from).classList.add("src");
  $("label-" + to).classList.add("dst");
}
function clearHighlight() {
  document.querySelectorAll(".src, .dst").forEach((e) => e.classList.remove("src", "dst"));
}

// Moves one disk: lift -> slide -> lower. Returns false if a reset happened meanwhile.
async function moveDisk(from, to, disk) {
  const top = stacks[from][stacks[from].length - 1];
  const destTop = stacks[to][stacks[to].length - 1];
  if (top !== disk || (destTop !== undefined && destTop < disk)) return false;   // rule check

  const g = gen;
  busy = true; updateButtons();
  highlight(from, to);
  const el = diskEls[disk];
  const lift = BASE + n * DISK_H + 34;                    // above the tallest rod
  const land = BASE + stacks[to].length * DISK_H;

  const phase = async (prop, value) => {
    const d = dur();
    el.style.transition = `left ${d}ms ease-in-out, bottom ${d}ms ease-in-out`;
    el.style[prop] = value;
    await sleep(d + 20);
    return g === gen;
  };
  sfx.lift();
  if (!(await phase("bottom", lift + "px"))) return false;      // 1. lift
  sfx.slide();
  if (!(await phase("left", X[to]))) return false;              // 2. slide
  if (!(await phase("bottom", land + "px"))) return false;      // 3. lower
  sfx.drop();

  stacks[to].push(stacks[from].pop());                          // update stacks
  busy = false;
  return true;
}

async function stepForward() {
  if (idx >= moves.length) return;
  const m = moves[idx];
  if (await moveDisk(m.from, m.to, m.disk)) {
    idx++;
    update();
    if (idx === moves.length) setTimeout(sfx.solved, 250);   // puzzle solved
  }
}
async function stepBack() {
  if (idx <= 0) return;
  const m = moves[idx - 1];
  if (await moveDisk(m.to, m.from, m.disk)) {
    idx--;
    if (idx === 0) clearHighlight();
    update();
  }
}

// Auto-play loop. Only one can exist; Pause lets the current move finish first.
async function run() {
  if (looping) return;
  looping = true;
  const g = gen;
  while (mode === "playing" && idx < moves.length && g === gen) await stepForward();
  if (g !== gen) return;
  looping = false;
  if (idx >= moves.length && mode === "playing") mode = "idle";
  update();
}

/* ---------- UI updates ---------- */
function explain(m) {
  if (m.disk === 1) return "The smallest disk can always move freely, so it is shifted to clear the way for a larger disk.";
  if (m.disk === n) return `The ${n - 1} smaller disk(s) are parked on the auxiliary rod, so the largest disk can go straight to its place.`;
  return `Disk ${m.disk} moves as part of a smaller sub-problem: the stack above it was parked first and will be re-stacked afterwards.`;
}

function update() {
  const total = moves.length;
  const pct = Math.round((idx / total) * 100);
  $("totalTop").textContent = total;
  $("stDisks").textContent = n;
  $("stCur").textContent = idx;
  $("stTotal").textContent = total;
  $("stLeft").textContent = total - idx;
  $("stPct").textContent = pct;
  $("barFill").style.width = pct + "%";
  $("infoMove").textContent = `Move ${idx} of ${total}`;

  if (idx === 0) {
    $("infoText").textContent = "Press Start, or use Next Move to go one step at a time.";
    $("infoExplain").textContent = "";
    $("infoDisk").textContent = $("infoFrom").textContent = $("infoTo").textContent = "–";
  } else {
    const m = moves[idx - 1];
    $("infoText").textContent = `Move Disk ${m.disk} from ${NAMES[m.from]} to ${NAMES[m.to]}.`;
    $("infoExplain").textContent = "Explanation: " + explain(m);
    $("infoDisk").textContent = "Disk " + m.disk;
    $("infoFrom").textContent = NAMES[m.from];
    $("infoTo").textContent = NAMES[m.to];
  }
  $("solved").classList.toggle("show", idx === total);
  updateTable();
  updateButtons();
}

function updateButtons() {
  const total = moves.length;
  const finished = idx >= total;
  if (finished && mode === "paused") mode = "idle";   // nothing left to resume
  $("btnStart").textContent = finished ? "Replay Solution" : "Start";
  $("btnStart").disabled = mode === "playing" || busy;
  $("btnPause").disabled = mode !== "playing";
  $("btnResume").disabled = mode !== "paused" || finished;
  $("btnNext").disabled = busy || mode === "playing" || finished;
  $("btnPrev").disabled = busy || mode === "playing" || idx === 0;
}

/* ---------- Move table ---------- */
function buildTable() {
  $("moveRows").innerHTML = moves
    .map((m, i) => `<tr><td>${i + 1}</td><td>Disk ${m.disk}</td><td>${m.from}</td><td>${m.to}</td></tr>`)
    .join("");
}
function updateTable() {
  const rows = $("moveRows").rows;
  for (let i = 0; i < rows.length; i++) {
    rows[i].className = i < idx - 1 ? "done" : i === idx - 1 ? "current" : i === idx ? "next" : "";
  }
  // Scroll only inside the table box (never the page)
  const row = rows[Math.max(idx - 1, 0)];
  const wrap = $("tableWrap");
  if (row) wrap.scrollTop = row.offsetTop - wrap.clientHeight / 2 + row.offsetHeight / 2;
}

/* ---------- Recursive call tree (first 3 levels shown) ---------- */
function treeNode(k, s, a, d, depth) {
  let html = `<li>tower(${k}, ${s}, ${a}, ${d})`;
  if (k === 1) return html + ` <span class="mv">→ Move disk 1: ${s} → ${d}</span></li>`;
  if (depth >= 3) return html + ` <span class="more">… (calls continue)</span></li>`;
  return html + "<ul>" + treeNode(k - 1, s, d, a, depth + 1) +
    `<li class="mv">Move disk ${k}: ${s} → ${d}</li>` + treeNode(k - 1, a, s, d, depth + 1) + "</ul></li>";
}
function buildTree() {
  $("tree").innerHTML = "<ul>" + treeNode(n, "A", "B", "C", 1) + "</ul>";
}

/* ---------- Buttons ---------- */
$("btnInit").onclick = () => setup(Number($("diskCount").value));
$("btnReset").onclick = () => { setup(n); sfx.reset(); };
$("btnSound").onclick = () => {
  soundOn = !soundOn;
  $("btnSound").textContent = soundOn ? "Sound: On" : "Sound: Off";
  $("btnSound").setAttribute("aria-pressed", soundOn);
  sfx.reset();                                  // short beep confirms "on"
};
$("btnStart").onclick = () => {
  if (busy) return;
  if (idx >= moves.length) setup(n);          // replay from the beginning
  mode = "playing"; updateButtons(); run();
};
$("btnPause").onclick = () => { if (mode === "playing") { mode = "paused"; updateButtons(); } };
$("btnResume").onclick = () => { if (mode === "paused") { mode = "playing"; updateButtons(); run(); } };
$("btnNext").onclick = () => { if (!busy && mode !== "playing") stepForward(); };
$("btnPrev").onclick = () => { if (!busy && mode !== "playing") stepBack(); };

setup(3);