let tasks = [];
const listeners = new Set();

export function getTasks() { return tasks; }
export function setTasks(next) {
  tasks = next;
  listeners.forEach((fn) => fn(tasks));
}
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export function updateTaskLocal(updated) {
  tasks = tasks.map((t) => (t.id === updated.id ? updated : t));
  listeners.forEach((fn) => fn(tasks));
}
export function removeTaskLocal(id) {
  tasks = tasks.filter((t) => t.id !== id);
  listeners.forEach((fn) => fn(tasks));
}
export function addTaskLocal(task) {
  tasks = [task, ...tasks];
  listeners.forEach((fn) => fn(tasks));
}
