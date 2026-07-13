const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const dateInput = document.getElementById('dateInput');
const priorityInput = document.getElementById('priorityInput');
const categoryInput = document.getElementById('categoryInput');
const submitBtn = document.getElementById('submitBtn');
const searchInput = document.getElementById('searchInput');
const filterInput = document.getElementById('filterInput');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const taskList = document.getElementById('taskList');
const totalTasks = document.getElementById('totalTasks');
const activeTasks = document.getElementById('activeTasks');
const doneTasks = document.getElementById('doneTasks');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let editingId = null;

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function formatDateTime(value) {
  if (!value) return 'No date set';
  const date = new Date(value);
  return date.toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getFilteredTasks() {
  const query = searchInput.value.trim().toLowerCase();
  const filter = filterInput.value;

  return tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(query) || task.category.toLowerCase().includes(query);
    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && !task.completed) ||
      (filter === 'completed' && task.completed);

    return matchesSearch && matchesFilter;
  });
}

function renderSummary() {
  totalTasks.textContent = tasks.length;
  activeTasks.textContent = tasks.filter(task => !task.completed).length;
  doneTasks.textContent = tasks.filter(task => task.completed).length;
}

function renderTasks() {
  renderSummary();
  const filteredTasks = getFilteredTasks();

  if (filteredTasks.length === 0) {
    taskList.innerHTML = '<li class="empty-state">No tasks found. Add your first task!</li>';
    return;
  }

  taskList.innerHTML = filteredTasks.map(task => `
    <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
      <input class="check" type="checkbox" ${task.completed ? 'checked' : ''} aria-label="Mark completed" />
      <div>
        <p class="task-title">${escapeHtml(task.title)}</p>
        <div class="meta">
          <span class="badge ${task.priority.toLowerCase()}">${task.priority}</span>
          <span class="badge">${escapeHtml(task.category || 'General')}</span>
          <span class="badge">${formatDateTime(task.dateTime)}</span>
        </div>
      </div>
      <div class="item-actions">
        <button class="icon-btn edit-btn" type="button">Edit</button>
        <button class="icon-btn delete-btn" type="button">Delete</button>
      </div>
    </li>
  `).join('');
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

taskForm.addEventListener('submit', event => {
  event.preventDefault();

  const title = taskInput.value.trim();
  if (!title) return;

  if (editingId) {
    tasks = tasks.map(task => task.id === editingId ? {
      ...task,
      title,
      dateTime: dateInput.value,
      priority: priorityInput.value,
      category: categoryInput.value.trim() || 'General'
    } : task);
    editingId = null;
    submitBtn.textContent = 'Add Task';
  } else {
    tasks.unshift({
      id: Date.now().toString(),
      title,
      dateTime: dateInput.value,
      priority: priorityInput.value,
      category: categoryInput.value.trim() || 'General',
      completed: false
    });
  }

  taskForm.reset();
  priorityInput.value = 'Medium';
  saveTasks();
  renderTasks();
});

taskList.addEventListener('click', event => {
  const item = event.target.closest('.task-item');
  if (!item) return;

  const id = item.dataset.id;

  if (event.target.classList.contains('check')) {
    tasks = tasks.map(task => task.id === id ? { ...task, completed: event.target.checked } : task);
    saveTasks();
    renderTasks();
  }

  if (event.target.classList.contains('delete-btn')) {
    tasks = tasks.filter(task => task.id !== id);
    if (editingId === id) {
      editingId = null;
      taskForm.reset();
      submitBtn.textContent = 'Add Task';
    }
    saveTasks();
    renderTasks();
  }

  if (event.target.classList.contains('edit-btn')) {
    const task = tasks.find(task => task.id === id);
    if (!task) return;

    taskInput.value = task.title;
    dateInput.value = task.dateTime;
    priorityInput.value = task.priority;
    categoryInput.value = task.category;
    editingId = id;
    submitBtn.textContent = 'Update Task';
    taskInput.focus();
  }
});

searchInput.addEventListener('input', renderTasks);
filterInput.addEventListener('change', renderTasks);

clearCompletedBtn.addEventListener('click', () => {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
});

renderTasks();
