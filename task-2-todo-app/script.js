'use strict';

const STORAGE_KEY = 'elevate.tasks';

const $ = (selector) => document.querySelector(selector);
const form = $('#task-form');
const input = $('#task-input');
const priority = $('#priority');
const list = $('#task-list');
const template = $('#task-template');
const errorBox = $('#error');
const toast = $('#toast');
const trail = $('#trail');
const climber = $('#climber');

// ---------- State: the single source of truth ----------
let tasks = loadTasks();
let filter = 'all';
let editingId = null;
let lastRemoved = [];
let toastTimer;

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(saved)) return [];
    return saved.filter((t) => t && typeof t.id === 'string' && typeof t.text === 'string');
  } catch {
    return []; // storage blocked or data damaged: start fresh
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // The app still works; tasks just won't survive a reload
  }
}

// Every change goes through here, so the screen always matches the state
function update() {
  saveTasks();
  render();
}

// ---------- Actions ----------
function addTask(text, level) {
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  tasks.unshift({ id, text, priority: level, done: false });
  if (filter === 'done') filter = 'all'; // keep the new task visible
  update();
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  task.done = !task.done;
  update();
}

// Remove matching tasks, remembering their positions for Undo
function removeTasks(shouldRemove, label) {
  lastRemoved = tasks
    .map((task, index) => ({ task, index }))
    .filter(({ task }) => shouldRemove(task));
  if (!lastRemoved.length) return;
  tasks = tasks.filter((task) => !shouldRemove(task));
  update();
  showToast(label);
}

function undoRemove() {
  lastRemoved.forEach(({ task, index }) => tasks.splice(index, 0, task));
  lastRemoved = [];
  toast.hidden = true;
  update();
}

function showToast(label) {
  $('#toast-text').textContent = label;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 5000);
}

// ---------- Rendering ----------
function createItem(task) {
  const item = template.content.firstElementChild.cloneNode(true);
  item.dataset.id = task.id;
  item.dataset.priority = task.priority;
  item.classList.toggle('completed', task.done);

  const checkbox = item.querySelector('.toggle');
  checkbox.checked = task.done;
  checkbox.setAttribute('aria-label', `Complete: ${task.text}`);
  item.querySelector('.edit').setAttribute('aria-label', `Edit: ${task.text}`);
  item.querySelector('.delete').setAttribute('aria-label', `Delete: ${task.text}`);
  item.querySelector('.badge').textContent = task.priority;

  const text = item.querySelector('.text');
  if (task.id === editingId) {
    const field = document.createElement('input');
    field.className = 'edit-field';
    field.value = task.text;
    field.maxLength = 120;
    field.setAttribute('aria-label', 'Edit task');
    text.replaceWith(field);
  } else {
    text.textContent = task.text; // textContent keeps typed HTML harmless
  }
  return item;
}

function render() {
  // Remember keyboard focus, because the list is rebuilt below
  const focused = document.activeElement;
  const focusId = focused.closest?.('.task')?.dataset.id;
  const focusClass = focused.classList[focused.classList.length - 1];

  const visible = tasks.filter((t) => filter === 'all' || (filter === 'done') === t.done);
  list.replaceChildren(...visible.map(createItem));

  if (focusId && focusClass) {
    list.querySelector(`[data-id="${CSS.escape(focusId)}"] .${focusClass}`)?.focus();
  }

  const emptyMessages = {
    all: 'No tasks yet. Add your first step above.',
    active: 'Nothing left to do here.',
    done: 'No completed tasks yet.',
  };
  $('#empty').textContent = visible.length ? '' : emptyMessages[filter];

  document.querySelectorAll('[data-filter]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  });

  renderProgress();
}

function renderProgress() {
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  const ratio = total ? done / total : 0;
  const percent = Math.floor(ratio * 100);

  $('#percent').textContent = `${percent}%`;
  $('#count').textContent = `${total - done} left · ${done} done`;
  $('#progress').value = percent;
  $('#clear-done').disabled = done === 0;

  const point = trail.getPointAtLength(trail.getTotalLength() * ratio);
  climber.style.transform = `translate(${point.x - 30}px, ${point.y - 208}px)`;
  document.body.classList.toggle('at-summit', total > 0 && done === total);

  let message = 'Add a task to start your climb.';
  if (total && done === 0) message = 'Base camp. Finish one task to start climbing.';
  else if (ratio > 0 && ratio < 0.5) message = 'Good start. Keep moving.';
  else if (ratio >= 0.5 && ratio < 1) message = 'Past halfway. The summit is in sight.';
  else if (total && ratio === 1) message = 'Summit reached! Everything is done.';
  $('#message').textContent = message;
}

function finishEdit(field, keep) {
  if (editingId === null) return;
  const task = tasks.find((t) => t.id === editingId);
  const text = field.value.trim();
  if (task && keep && text) task.text = text;
  editingId = null;
  update();
}

function startEdit(id) {
  editingId = id;
  render();
  const field = list.querySelector('.edit-field');
  field?.focus();
  field?.select();
}

// ---------- Events ----------
// "submit" fires for both the Add button and the Enter key
form.addEventListener('submit', (event) => {
  event.preventDefault(); // no page reload
  const text = input.value.trim();
  if (!text) {
    errorBox.textContent = 'Type a task first.';
    input.focus();
    return;
  }
  addTask(text, priority.value);
  input.value = '';
  input.focus();
});

input.addEventListener('input', () => { errorBox.textContent = ''; });

// Event delegation: one listener serves every task, including new ones
list.addEventListener('click', (event) => {
  const item = event.target.closest('.task');
  if (!item) return;
  const { id } = item.dataset;
  if (event.target.matches('.delete')) {
    removeTasks((t) => t.id === id, 'Task deleted');
    if (!list.contains(document.activeElement)) input.focus();
  } else if (event.target.matches('.edit')) {
    startEdit(id);
  }
});

list.addEventListener('change', (event) => {
  if (event.target.matches('.toggle')) toggleTask(event.target.closest('.task').dataset.id);
});

list.addEventListener('dblclick', (event) => {
  if (event.target.matches('.text')) startEdit(event.target.closest('.task').dataset.id);
});

list.addEventListener('keydown', (event) => {
  if (!event.target.matches('.edit-field')) return;
  if (event.key === 'Enter') finishEdit(event.target, true);
  if (event.key === 'Escape') finishEdit(event.target, false);
});

list.addEventListener('focusout', (event) => {
  const field = event.target;
  // Wait a tick so the browser finishes moving focus before the list is rebuilt
  if (field.matches('.edit-field')) setTimeout(() => { if (field.isConnected) finishEdit(field, true); });
});

document.querySelector('.filters').addEventListener('click', (event) => {
  if (!event.target.dataset.filter) return;
  filter = event.target.dataset.filter;
  render();
});

$('#clear-done').addEventListener('click', () => removeTasks((t) => t.done, 'Completed tasks cleared'));
$('#undo').addEventListener('click', undoRemove);

// Keep two open tabs in step
window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY) return;
  tasks = loadTasks();
  lastRemoved = [];
  toast.hidden = true;
  render();
});

$('#today').textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
render();
