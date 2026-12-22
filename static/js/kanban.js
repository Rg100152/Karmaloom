import { Api } from "./api.js";
import { toast } from "./toast.js";
import { getTasks, updateTaskLocal, removeTaskLocal } from "./store.js";
import { escapeHtml } from "./util.js";

let dragId = null;
let wired = false;

function cardHtml(t) {
  return `
    <div class="task-card entering" draggable="true" data-id="${t.id}">
      <div class="card-actions">
        <button class="icon-btn" data-action="delete" title="Delete" aria-label="Delete task">×</button>
      </div>
      <div class="title">${escapeHtml(t.title)}</div>
      <div class="meta">
        <span>${escapeHtml(t.assignee)}</span>
        <span class="badge priority-${t.priority}">${escapeHtml(t.priority)}</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${Number(t.progress) || 0}%"></div></div>
    </div>`;
}

export function renderKanban() {
  const tasks = getTasks();
  document.querySelectorAll(".column-body").forEach((c) => (c.innerHTML = ""));
  const counts = { Backlog: 0, "In Progress": 0, Review: 0, Done: 0 };
  tasks.forEach((t) => {
    const col = document.querySelector(`.column-body[data-dropzone="${CSS.escape(t.status)}"]`);
    if (!col) return;
    col.insertAdjacentHTML("beforeend", cardHtml(t));
    counts[t.status] = (counts[t.status] || 0) + 1;
  });
  Object.keys(counts).forEach((k) => {
    const el = document.querySelector(`[data-count="${CSS.escape(k)}"]`);
    if (el) el.textContent = counts[k];
  });
  if (!wired) {
    wireBoard();
    wired = true;
  }
}

function wireBoard() {
  const board = document.getElementById("kanbanBoard");
  if (!board) return;

  board.addEventListener("dragstart", (e) => {
    const card = e.target.closest(".task-card");
    if (!card) return;
    dragId = Number(card.dataset.id);
    card.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
  });

  board.addEventListener("dragend", (e) => {
    const card = e.target.closest(".task-card");
    if (card) card.classList.remove("dragging");
    dragId = null;
    document.querySelectorAll(".kanban-column").forEach((c) => c.classList.remove("drag-over"));
  });

  board.addEventListener("click", async (e) => {
    const btn = e.target.closest('[data-action="delete"]');
    if (!btn) return;
    const card = btn.closest(".task-card");
    if (!card) return;
    const id = Number(card.dataset.id);
    card.classList.add("removing");
    try {
      await Api.remove(id);
      removeTaskLocal(id);
      toast("Task deleted");
    } catch (err) {
      card.classList.remove("removing");
      toast(err.message, "error");
    }
  });

  document.querySelectorAll(".column-body").forEach((zone) => {
    zone.addEventListener("dragover", (e) => {
      e.preventDefault();
      zone.parentElement.classList.add("drag-over");
    });
    zone.addEventListener("dragleave", (e) => {
      // Only remove highlight when leaving the column, not when moving over children.
      if (!zone.parentElement.contains(e.relatedTarget)) {
        zone.parentElement.classList.remove("drag-over");
      }
    });
    zone.addEventListener("drop", async (e) => {
      e.preventDefault();
      zone.parentElement.classList.remove("drag-over");
      if (dragId == null) return;
      const newStatus = zone.dataset.dropzone;
      const task = getTasks().find((t) => t.id === dragId);
      if (!task || task.status === newStatus) return;
      const prev = task.status;
      updateTaskLocal({ ...task, status: newStatus });
      try {
        const updated = await Api.update(dragId, { status: newStatus });
        updateTaskLocal(updated);
        toast("Task moved");
      } catch (err) {
        updateTaskLocal({ ...task, status: prev });
        toast(err.message, "error");
      }
    });
  });
}
