import { getTasks } from "./store.js";
import { escapeHtml } from "./util.js";

function toDate(s) { return new Date(s + "T00:00:00"); }

export function renderGantt() {
  const tasks = getTasks();
  const body = document.getElementById("ganttBody");
  if (!tasks.length) {
    body.innerHTML = '<div class="gantt-empty">No tasks yet.</div>';
    return;
  }
  const starts = tasks.map((t) => toDate(t.start_date));
  const ends = tasks.map((t) => toDate(t.end_date));
  const min = new Date(Math.min(...starts));
  const max = new Date(Math.max(...ends));
  const total = max - min || 1;

  // ticks
  const ticks = buildTicks(min, max);

  let html = `<div class="gantt-scale"><div></div><div class="ticks">${ticks}</div></div>`;
  tasks.forEach((t) => {
    const s = toDate(t.start_date);
    const e = toDate(t.end_date);
    const left = ((s - min) / total) * 100;
    const w = Math.max(2, ((e - s + 86400000) / total) * 100);
    html += `
      <div class="gantt-row">
        <div class="gantt-label" title="${escapeHtml(t.title)}">${escapeHtml(t.title)}</div>
        <div class="gantt-track">
          <div class="gantt-bar status-${escapeHtml(t.status).replace(/\s+/g, '-') }" style="left:${left}%; width:${w}%;">
            <div class="fill" style="width:${t.progress}%"></div>
            <span class="label">${t.progress}%</span>
          </div>
        </div>
      </div>`;
  });
  body.innerHTML = html;
}

function buildTicks(min, max) {
  const total = max - min;
  const days = Math.max(1, Math.round(total / (1000*60*60*24)));
  const count = Math.min(6, days + 1);
  let out = "";
  for (let i = 0; i < count; i++) {
    const d = new Date(min.getTime() + (total * i) / (count - 1 || 1));
    const pct = (i / (count - 1 || 1)) * 100;
    out += `<span class="tick" style="left:${pct}%">${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>`;
  }
  return out;
}
