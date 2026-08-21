/**
 * MAHENDRA INSTITUTE OF TECHNOLOGY - TO-DO LIST MODULE
 * Shared logic for the personal task list, used by:
 *   - profile.html  (compact "My Tasks" widget, top 5 items)
 *   - tasks.html    (full task manager with filters)
 *
 * Storage: Supabase table `todos` (see supabase/migrations/20260804_create_todos.sql)
 * Loaded as a plain script (matches the pattern already used in login.html /
 * globalLogout.js), expects the Supabase CDN script tag to be included
 * before this file:
 *   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
 */

(function () {
  const SUPABASE_URL = 'https://xlmggqsddnbfyqmamvvf.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhsbWduc3FkZG5iZnlnbWFtdnZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzkzNTM0MDksImV4cCI6MjA1NDkyOTQwOX0.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhsbWduc3FkZG5iZnlnbWFtdnZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzkzNTM0MDksImV4cCI6MjA1NDkyOTQwOX0';

  if (!window.supabase) {
    console.error('MITTodo: Supabase CDN script must be included before js/todo.js');
    return;
  }

  const todoClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  // Stable per-identity key. Falls back gracefully for pages opened without login.
  function getUserKey() {
    return (
      sessionStorage.getItem('currentUserId') ||
      sessionStorage.getItem('currentUserRole') ||
      'guest'
    );
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function fetchTodos() {
    const { data, error } = await todoClient
      .from('todos')
      .select('*')
      .eq('user_key', getUserKey())
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  async function addTodo(task) {
    const trimmed = task.trim();
    if (!trimmed) return null;

    const { data, error } = await todoClient
      .from('todos')
      .insert([{ user_key: getUserKey(), task: trimmed }])
      .select();

    if (error) throw error;
    return data ? data[0] : null;
  }

  async function toggleTodo(id, isCompleted) {
    const { error } = await todoClient
      .from('todos')
      .update({ is_completed: isCompleted })
      .eq('id', id)
      .eq('user_key', getUserKey());

    if (error) throw error;
  }

  async function editTodo(id, task) {
    const trimmed = task.trim();
    if (!trimmed) return;

    const { error } = await todoClient
      .from('todos')
      .update({ task: trimmed })
      .eq('id', id)
      .eq('user_key', getUserKey());

    if (error) throw error;
  }

  async function deleteTodo(id) {
    const { error } = await todoClient
      .from('todos')
      .delete()
      .eq('id', id)
      .eq('user_key', getUserKey());

    if (error) throw error;
  }

  // ---------------------------------------------------------------------
  // Rendering: Compact widget (profile.html)
  // ---------------------------------------------------------------------
  function initWidget(containerId, options) {
    const opts = Object.assign({ limit: 5, viewAllHref: 'tasks.html' }, options || {});
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
      <h5 class="fw-bold mb-3" style="color: #0b132b;"><i class="fa-solid fa-list-check text-info me-2"></i> My Tasks</h5>
      <form id="todoWidgetForm" class="d-flex gap-2 mb-3">
        <input type="text" id="todoWidgetInput" class="form-control form-control-sm" placeholder="Add a quick task..." maxlength="200" required>
        <button type="submit" class="btn btn-sm text-white" style="background-color: #0b132b;"><i class="fa-solid fa-plus"></i></button>
      </form>
      <div id="todoWidgetList" class="d-flex flex-column gap-2"></div>
      <div id="todoWidgetEmpty" class="text-muted small text-center py-2 d-none">No tasks yet. Add one above!</div>
      <div id="todoWidgetError" class="text-danger small text-center py-2 d-none"></div>
      <a href="${opts.viewAllHref}" class="d-block text-center small fw-bold mt-3 text-decoration-none" style="color: var(--accent-light, #00A8FF);">
        View Full Task List <i class="fa-solid fa-arrow-right ms-1"></i>
      </a>
    `;

    const listEl = container.querySelector('#todoWidgetList');
    const emptyEl = container.querySelector('#todoWidgetEmpty');
    const errorEl = container.querySelector('#todoWidgetError');
    const formEl = container.querySelector('#todoWidgetForm');
    const inputEl = container.querySelector('#todoWidgetInput');

    function renderList(todos) {
      const visible = todos.slice(0, opts.limit);
      emptyEl.classList.toggle('d-none', visible.length > 0);
      listEl.innerHTML = visible
        .map(
          (t) => `
        <div class="d-flex align-items-center gap-2 p-2 bg-light rounded-3">
          <input type="checkbox" class="form-check-input todo-widget-toggle" data-id="${t.id}" ${t.is_completed ? 'checked' : ''}>
          <span class="small flex-grow-1 text-truncate ${t.is_completed ? 'text-muted text-decoration-line-through' : 'text-dark'}">${escapeHtml(t.task)}</span>
        </div>
      `
        )
        .join('');
    }

    async function reload() {
      try {
        errorEl.classList.add('d-none');
        const todos = await fetchTodos();
        renderList(todos);
      } catch (err) {
        console.error('MITTodo widget error:', err);
        errorEl.textContent = 'Could not load tasks right now.';
        errorEl.classList.remove('d-none');
      }
    }

    formEl.addEventListener('submit', async (e) => {
      e.preventDefault();
      const value = inputEl.value;
      if (!value.trim()) return;
      inputEl.disabled = true;
      try {
        await addTodo(value);
        inputEl.value = '';
        await reload();
      } catch (err) {
        console.error('MITTodo widget add error:', err);
        errorEl.textContent = 'Could not add task right now.';
        errorEl.classList.remove('d-none');
      } finally {
        inputEl.disabled = false;
        inputEl.focus();
      }
    });

    listEl.addEventListener('change', async (e) => {
      const checkbox = e.target.closest('.todo-widget-toggle');
      if (!checkbox) return;
      try {
        await toggleTodo(checkbox.dataset.id, checkbox.checked);
        await reload();
      } catch (err) {
        console.error('MITTodo widget toggle error:', err);
        checkbox.checked = !checkbox.checked;
      }
    });

    reload();
  }

  // ---------------------------------------------------------------------
  // Rendering: Full page (tasks.html)
  // ---------------------------------------------------------------------
  function initFullPage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let currentFilter = 'all';

    container.innerHTML = `
      <form id="todoForm" class="d-flex gap-2 mb-4">
        <input type="text" id="todoInput" class="form-control" placeholder="What do you need to do?" maxlength="200" required>
        <button type="submit" class="btn text-white fw-bold px-4" style="background-color: #0b132b;">
          <i class="fa-solid fa-plus me-1"></i> Add Task
        </button>
      </form>

      <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <div class="btn-group" role="group" aria-label="Filter tasks">
          <button type="button" class="btn btn-sm btn-outline-secondary todo-filter active" data-filter="all">All</button>
          <button type="button" class="btn btn-sm btn-outline-secondary todo-filter" data-filter="active">Active</button>
          <button type="button" class="btn btn-sm btn-outline-secondary todo-filter" data-filter="completed">Completed</button>
        </div>
        <span id="todoStats" class="small text-muted"></span>
      </div>

      <div id="todoList" class="d-flex flex-column gap-2"></div>
      <div id="todoEmpty" class="text-center text-muted py-5 d-none">
        <i class="fa-regular fa-circle-check fs-1 mb-3 d-block"></i>
        No tasks here yet.
      </div>
      <div id="todoErrorBanner" class="alert alert-danger d-none mt-3" role="alert"></div>
    `;

    const listEl = container.querySelector('#todoList');
    const emptyEl = container.querySelector('#todoEmpty');
    const statsEl = container.querySelector('#todoStats');
    const errorEl = container.querySelector('#todoErrorBanner');
    const formEl = container.querySelector('#todoForm');
    const inputEl = container.querySelector('#todoInput');
    const filterButtons = container.querySelectorAll('.todo-filter');

    let cachedTodos = [];

    function applyFilter(todos) {
      if (currentFilter === 'active') return todos.filter((t) => !t.is_completed);
      if (currentFilter === 'completed') return todos.filter((t) => t.is_completed);
      return todos;
    }

    function renderList() {
      const filtered = applyFilter(cachedTodos);
      emptyEl.classList.toggle('d-none', filtered.length > 0);

      const activeCount = cachedTodos.filter((t) => !t.is_completed).length;
      statsEl.textContent = cachedTodos.length
        ? `${activeCount} active / ${cachedTodos.length} total`
        : '';

      listEl.innerHTML = filtered
        .map(
          (t) => `
        <div class="d-flex align-items-center gap-3 p-3 bg-white border rounded-3 shadow-sm todo-item" data-id="${t.id}">
          <input type="checkbox" class="form-check-input todo-toggle" data-id="${t.id}" ${t.is_completed ? 'checked' : ''}>
          <span class="flex-grow-1 todo-text ${t.is_completed ? 'text-muted text-decoration-line-through' : 'text-dark'}" data-id="${t.id}">${escapeHtml(t.task)}</span>
          <button type="button" class="btn btn-sm btn-outline-secondary todo-edit" data-id="${t.id}" title="Edit task"><i class="fa-solid fa-pen"></i></button>
          <button type="button" class="btn btn-sm btn-outline-danger todo-delete" data-id="${t.id}" title="Delete task"><i class="fa-solid fa-trash"></i></button>
        </div>
      `
        )
        .join('');
    }

    async function reload() {
      try {
        errorEl.classList.add('d-none');
        cachedTodos = await fetchTodos();
        renderList();
      } catch (err) {
        console.error('MITTodo page error:', err);
        errorEl.textContent =
          'Could not load your tasks. Make sure the "todos" table has been created in Supabase (see supabase/migrations).';
        errorEl.classList.remove('d-none');
      }
    }

    formEl.addEventListener('submit', async (e) => {
      e.preventDefault();
      const value = inputEl.value;
      if (!value.trim()) return;
      inputEl.disabled = true;
      try {
        await addTodo(value);
        inputEl.value = '';
        await reload();
      } catch (err) {
        console.error('MITTodo page add error:', err);
        errorEl.textContent = 'Could not add task. Please try again.';
        errorEl.classList.remove('d-none');
      } finally {
        inputEl.disabled = false;
        inputEl.focus();
      }
    });

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderList();
      });
    });

    listEl.addEventListener('change', async (e) => {
      const checkbox = e.target.closest('.todo-toggle');
      if (!checkbox) return;
      try {
        await toggleTodo(checkbox.dataset.id, checkbox.checked);
        await reload();
      } catch (err) {
        console.error('MITTodo page toggle error:', err);
        checkbox.checked = !checkbox.checked;
      }
    });

    listEl.addEventListener('click', async (e) => {
      const deleteBtn = e.target.closest('.todo-delete');
      const editBtn = e.target.closest('.todo-edit');

      if (deleteBtn) {
        const id = deleteBtn.dataset.id;
        if (!confirm('Delete this task?')) return;
        try {
          await deleteTodo(id);
          await reload();
        } catch (err) {
          console.error('MITTodo page delete error:', err);
          errorEl.textContent = 'Could not delete task. Please try again.';
          errorEl.classList.remove('d-none');
        }
        return;
      }

      if (editBtn) {
        const id = editBtn.dataset.id;
        const current = cachedTodos.find((t) => String(t.id) === String(id));
        if (!current) return;
        const updated = prompt('Edit task:', current.task);
        if (updated === null) return;
        try {
          await editTodo(id, updated);
          await reload();
        } catch (err) {
          console.error('MITTodo page edit error:', err);
          errorEl.textContent = 'Could not update task. Please try again.';
          errorEl.classList.remove('d-none');
        }
      }
    });

    reload();
  }

  window.MITTodo = {
    getUserKey,
    fetchTodos,
    addTodo,
    toggleTodo,
    editTodo,
    deleteTodo,
    initWidget,
    initFullPage,
  };
})();
