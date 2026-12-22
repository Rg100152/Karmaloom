import { Api } from "./api.js";
import { toast } from "./toast.js";
import { getTasks, setTasks, subscribe, addTaskLocal, updateTaskLocal } from "./store.js";
import { renderKanban } from "./kanban.js";
import { renderGantt } from "./gantt.js";

function renderAll() {
  renderKanban();
  renderGantt();
}

async function init() {
  try {
    const tasks = await Api.list();
    setTasks(tasks);
  } catch (e) {
    toast(e.message, "error");
  }
  renderAll();
}

subscribe(renderAll);

// View switcher
document.querySelectorAll(".view-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const v = btn.dataset.view;
    document.querySelectorAll(".view-btn").forEach((b) => {
      b.classList.toggle("active", b === btn);
      b.setAttribute("aria-selected", b === btn);
    });
    document.querySelectorAll(".view").forEach((el) => {
      el.classList.toggle("active", el.id === `view${capitalize(v)}`);
    });
  });
});

function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// Modal
const backdrop = document.getElementById("modalBackdrop");
const modal = document.getElementById("modalAdd");
const form = document.getElementById("formAdd");
document.getElementById("btnAdd").addEventListener("click", () => {
  modal.hidden = false; backdrop.hidden = false;
});
document.getElementById("btnCancel").addEventListener("click", closeModal);
// Delegated fallback in case the button is re-rendered
document.addEventListener("click", (e) => {
  if (e.target && e.target.id === "btnCancel") closeModal();
  if (e.target && e.target.id === "btnCloseModal") closeModal();
});
backdrop.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });
function closeModal() { modal.hidden = true; backdrop.hidden = true; form.reset(); const rv = form.querySelector(".range-val"); if (rv) rv.textContent = "0%"; }

// progress label
form.querySelector('input[name="progress"]').addEventListener("input", (e) => {
  form.querySelector(".range-val").textContent = `${e.target.value}%`;
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(form);
  const payload = {
    title: fd.get("title"),
    assignee: fd.get("assignee"),
    priority: fd.get("priority"),
    status: fd.get("status"),
    start_date: fd.get("start_date"),
    end_date: fd.get("end_date"),
    progress: Number(fd.get("progress")),
  };
  try {
    const task = await Api.create(payload);
    addTaskLocal(task);
    toast("Task created");
    closeModal();
  } catch (err) {
    toast(err.message, "error");
  }
});

init();
