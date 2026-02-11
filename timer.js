const { ipcRenderer } = require('electron');

let timer = null;
let timeRemaining = 25 * 60;
let totalTime = 25 * 60;
let isRunning = false;
let currentTask = null;
let tasks = [];
let taskPanelOpen = false;
let activeFilter = 'all';
let miniMode = false;
let settingsPanelOpen = false;

// ─── Settings ────────────────────────────────────────────────

const DEFAULT_SETTINGS = {
  defaultDuration: 25,
  autoStartNext: true,
  alwaysOnTop: true,
  launchOnStartup: false,
  opacity: 100,
  windowSize: 'medium',
  fontSize: 'medium'
};

const WINDOW_SIZES = {
  small:  { width: 320, collapsed: 200, expanded: 480 },
  medium: { width: 400, collapsed: 220, expanded: 520 },
  large:  { width: 480, collapsed: 250, expanded: 580 }
};

let settings = { ...DEFAULT_SETTINGS };

function loadSettings() {
  const saved = localStorage.getItem('focusTimerSettings');
  if (saved) {
    settings = { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
  }

  // Apply to UI controls
  const durSelect = document.getElementById('settingDuration');
  if (durSelect) durSelect.value = String(settings.defaultDuration);

  const autoStart = document.getElementById('settingAutoStart');
  if (autoStart) autoStart.checked = settings.autoStartNext;

  const aot = document.getElementById('settingAlwaysOnTop');
  if (aot) aot.checked = settings.alwaysOnTop;

  const startup = document.getElementById('settingLaunchStartup');
  if (startup) startup.checked = settings.launchOnStartup;

  const opacitySlider = document.getElementById('settingOpacity');
  if (opacitySlider) {
    opacitySlider.value = String(settings.opacity);
    document.getElementById('opacityValue').textContent = settings.opacity + '%';
  }

  const winSize = document.getElementById('settingWindowSize');
  if (winSize) winSize.value = settings.windowSize;

  const fontSize = document.getElementById('settingFontSize');
  if (fontSize) fontSize.value = settings.fontSize;

  // Apply appearance settings
  applyOpacity(settings.opacity);
  applyFontSize(settings.fontSize);
  applyWindowSize(settings.windowSize);

  // Sync always-on-top with main process
  ipcRenderer.send('set-always-on-top', settings.alwaysOnTop);
}

function saveSettings() {
  localStorage.setItem('focusTimerSettings', JSON.stringify(settings));
}

function updateSetting(key, value) {
  settings[key] = value;
  saveSettings();

  if (key === 'alwaysOnTop') {
    ipcRenderer.send('set-always-on-top', value);
  }

  if (key === 'launchOnStartup') {
    ipcRenderer.send('set-launch-on-startup', value);
  }

  // Update the default duration shown in the add-task form
  if (key === 'defaultDuration') {
    const durInput = document.getElementById('newTaskDuration');
    if (durInput) durInput.value = String(value);
  }

  if (key === 'opacity') {
    applyOpacity(value);
  }

  if (key === 'windowSize') {
    applyWindowSize(value);
  }

  if (key === 'fontSize') {
    applyFontSize(value);
  }
}

function getDefaultDuration() {
  return settings.defaultDuration || 25;
}

function applyOpacity(value) {
  ipcRenderer.send('set-opacity', value / 100);
}

function applyFontSize(size) {
  document.body.classList.remove('font-small', 'font-medium', 'font-large');
  document.body.classList.add('font-' + (size || 'medium'));
}

function applyWindowSize(size) {
  const dims = WINDOW_SIZES[size] || WINDOW_SIZES.medium;
  ipcRenderer.send('set-window-size', dims, taskPanelOpen || settingsPanelOpen);
}

const CATEGORIES = {
  work: '💼',
  personal: '🏠',
  learning: '📚',
  exercise: '💪'
};

// ─── Persistence ────────────────────────────────────────────

function loadState() {
  const saved = localStorage.getItem('focusTimerState');
  if (saved) {
    const state = JSON.parse(saved);
    currentTask = state.currentTask || null;
    tasks = state.tasks || [];

    if (currentTask) {
      const taskNameEl = document.getElementById('taskName');
      taskNameEl.textContent = currentTask.name;
      taskNameEl.className = 'task-name';
      taskNameEl.onclick = quickAddTask;
      timeRemaining = currentTask.duration * 60;
      totalTime = currentTask.duration * 60;
      updateDisplay();
    }
  }
  renderTaskList();
  updateQueueIndicator();
}

function saveState() {
  localStorage.setItem('focusTimerState', JSON.stringify({
    currentTask,
    tasks
  }));
}

function updateDisplay() {
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const progress = (timeRemaining / totalTime) * 100;

  document.getElementById('timeDisplay').textContent = timeStr;
  document.getElementById('progressFill').style.width = `${progress}%`;

  // Also update mini view
  document.getElementById('miniTime').textContent = timeStr;
  document.getElementById('miniProgressFill').style.width = `${progress}%`;
  updateMiniInfo();
}

function updateMiniInfo() {
  // Task name
  const miniName = document.getElementById('miniTaskName');
  miniName.textContent = currentTask ? currentTask.name : 'No task';

  // Next task
  const miniNext = document.getElementById('miniNext');
  if (currentTask && tasks.length > 0) {
    const idx = tasks.findIndex(t => t.id === currentTask.id);
    if (idx !== -1 && idx < tasks.length - 1) {
      const next = tasks[idx + 1];
      miniNext.textContent = `Next: ${next.name} · ${next.duration}m`;
    } else {
      miniNext.textContent = '';
    }
  } else {
    miniNext.textContent = '';
  }
}

// ─── Mini Mode ───────────────────────────────────────────────

function minimizeToMini() {
  miniMode = true;
  document.body.classList.add('mini-mode');

  // Close task panel if open
  if (taskPanelOpen) {
    taskPanelOpen = false;
    document.getElementById('taskPanel').classList.remove('visible');
    document.getElementById('tasksBtn').textContent = 'Tasks';
  }

  // Close settings panel if open
  if (settingsPanelOpen) {
    settingsPanelOpen = false;
    document.getElementById('settingsPanel').classList.remove('visible');
  }

  updateMiniInfo();
  ipcRenderer.send('enter-mini-mode');
}

function expandFromMini() {
  miniMode = false;
  document.body.classList.remove('mini-mode');
  const dims = WINDOW_SIZES[settings.windowSize] || WINDOW_SIZES.medium;
  ipcRenderer.send('exit-mini-mode', taskPanelOpen || settingsPanelOpen, dims);
}

// ─── Queue Indicator ────────────────────────────────────────

function updateQueueIndicator() {
  const el = document.getElementById('queueIndicator');

  if (!currentTask || tasks.length === 0) {
    el.classList.remove('visible');
    return;
  }

  const index = tasks.findIndex(t => t.id === currentTask.id);

  if (index === -1) {
    // Current task isn't in the queue (e.g. quick-add without adding to list)
    el.classList.remove('visible');
    return;
  }

  el.textContent = `Task ${index + 1} of ${tasks.length}`;
  el.classList.add('visible');
}

function toggleTimer() {
  const btn = document.getElementById('startBtn');
  
  if (isRunning) {
    // Pause
    clearInterval(timer);
    isRunning = false;
    btn.textContent = 'Start';
  } else {
    // Start
    isRunning = true;
    btn.textContent = 'Pause';
    
    timer = setInterval(() => {
      if (timeRemaining > 0) {
        timeRemaining--;
        updateDisplay();
      } else {
        // Timer finished
        clearInterval(timer);
        isRunning = false;
        btn.textContent = 'Start';
        
        // Play notification sound (optional)
        playCompletionSound();
        
        // Show completion
        showCompletion();
      }
    }, 1000);
  }
}

function resetTimer() {
  clearInterval(timer);
  isRunning = false;
  document.getElementById('startBtn').textContent = 'Start';
  
  if (currentTask) {
    timeRemaining = currentTask.duration * 60;
    totalTime = currentTask.duration * 60;
  } else {
    const dur = getDefaultDuration();
    timeRemaining = dur * 60;
    totalTime = dur * 60;
  }
  
  updateDisplay();
}

// ─── Quick Add Task (single click) ──────────────────────────

function quickAddTask() {
  const taskNameEl = document.getElementById('taskName');
  const isPlaceholder = taskNameEl.classList.contains('placeholder');
  const currentName = isPlaceholder ? '' : taskNameEl.textContent.trim();

  const input = document.createElement('input');
  input.type = 'text';
  input.value = currentName;
  input.className = 'edit-mode';
  input.placeholder = 'Type a task name...';
  input.id = 'taskName';

  taskNameEl.replaceWith(input);
  input.focus();
  input.select();

  let saved = false;

  function finishEdit(value) {
    if (saved) return;
    saved = true;

    const name = value.trim();
    const div = document.createElement('div');
    div.id = 'taskName';

    if (name) {
      div.className = 'task-name';
      div.textContent = name;
      div.onclick = quickAddTask;

      const dur = getDefaultDuration();
      currentTask = {
        name,
        duration: dur
      };

      timeRemaining = dur * 60;
      totalTime = dur * 60;
      updateDisplay();
      updateQueueIndicator();
      saveState();
    } else {
      div.className = 'task-name placeholder';
      div.textContent = '+ Add a task';
      div.onclick = quickAddTask;
      currentTask = null;
      updateQueueIndicator();
      saveState();
    }

    input.replaceWith(div);
  }

  function cancelEdit() {
    if (saved) return;
    saved = true;

    const div = document.createElement('div');
    div.id = 'taskName';

    if (currentName) {
      div.className = 'task-name';
      div.textContent = currentName;
    } else {
      div.className = 'task-name placeholder';
      div.textContent = '+ Add a task';
    }
    div.onclick = quickAddTask;
    input.replaceWith(div);
  }

  input.addEventListener('blur', () => finishEdit(input.value));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      finishEdit(input.value);
    } else if (e.key === 'Escape') {
      cancelEdit();
    }
  });
}

// ─── Task Panel (inline) ────────────────────────────────────

function toggleTaskPanel() {
  taskPanelOpen = !taskPanelOpen;
  const panel = document.getElementById('taskPanel');
  const btn = document.getElementById('tasksBtn');

  // Close settings panel if opening tasks
  if (taskPanelOpen && settingsPanelOpen) {
    settingsPanelOpen = false;
    document.getElementById('settingsPanel').classList.remove('visible');
  }

  if (taskPanelOpen) {
    panel.classList.add('visible');
    btn.textContent = 'Hide';
  } else {
    panel.classList.remove('visible');
    btn.textContent = 'Tasks';
  }

  const dims = WINDOW_SIZES[settings.windowSize] || WINDOW_SIZES.medium;
  ipcRenderer.send('resize-window', taskPanelOpen || settingsPanelOpen, dims);
}

function toggleSettingsPanel() {
  settingsPanelOpen = !settingsPanelOpen;
  const panel = document.getElementById('settingsPanel');

  // Close task panel if opening settings
  if (settingsPanelOpen && taskPanelOpen) {
    taskPanelOpen = false;
    document.getElementById('taskPanel').classList.remove('visible');
    document.getElementById('tasksBtn').textContent = 'Tasks';
  }

  if (settingsPanelOpen) {
    panel.classList.add('visible');
    // Highlight the active theme chip
    const currentTheme = localStorage.getItem('focusTimerTheme') || 'yellow';
    document.querySelectorAll('.theme-chip').forEach(el => {
      el.classList.toggle('active', el.dataset.theme === currentTheme);
    });
    // Sync all settings UI
    document.getElementById('settingDuration').value = String(settings.defaultDuration);
    document.getElementById('settingAutoStart').checked = settings.autoStartNext;
    document.getElementById('settingAlwaysOnTop').checked = settings.alwaysOnTop;
    document.getElementById('settingLaunchStartup').checked = settings.launchOnStartup;
    document.getElementById('settingOpacity').value = String(settings.opacity);
    document.getElementById('opacityValue').textContent = settings.opacity + '%';
    document.getElementById('settingWindowSize').value = settings.windowSize;
    document.getElementById('settingFontSize').value = settings.fontSize;
  } else {
    panel.classList.remove('visible');
  }

  const dims = WINDOW_SIZES[settings.windowSize] || WINDOW_SIZES.medium;
  ipcRenderer.send('resize-window', taskPanelOpen || settingsPanelOpen, dims);
}

function selectThemeInline(theme) {
  // Update chip highlights
  document.querySelectorAll('.theme-chip').forEach(el => {
    el.classList.toggle('active', el.dataset.theme === theme);
  });

  // Apply and persist
  applyTheme(theme);
  localStorage.setItem('focusTimerTheme', theme);
}

function addTask() {
  const nameInput = document.getElementById('newTaskName');
  const durationInput = document.getElementById('newTaskDuration');
  const categoryInput = document.getElementById('newTaskCategory');

  const name = nameInput.value.trim();
  const duration = parseInt(durationInput.value) || getDefaultDuration();
  const category = categoryInput.value || 'work';

  if (!name) {
    nameInput.focus();
    return;
  }

  tasks.push({
    id: Date.now().toString(),
    name,
    duration,
    category
  });

  updateQueueIndicator();
  saveState();
  renderTaskList();

  nameInput.value = '';
  durationInput.value = '25';
  nameInput.focus();
}

function filterByCategory(cat) {
  activeFilter = cat;

  // Update filter button UI
  document.querySelectorAll('.cat-filter').forEach(btn => {
    btn.classList.toggle('active', btn.textContent.toLowerCase().includes(cat === 'all' ? 'all' : cat));
  });

  renderTaskList();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);

  if (currentTask && currentTask.id === id) {
    currentTask = null;
    const el = document.getElementById('taskName');
    el.textContent = '+ Add a task';
    el.className = 'task-name placeholder';
    el.onclick = quickAddTask;
    resetTimer();
  }

  updateQueueIndicator();
  saveState();
  renderTaskList();
}

function selectTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  clearInterval(timer);
  isRunning = false;
  document.getElementById('startBtn').textContent = 'Start';

  currentTask = { ...task };
  timeRemaining = task.duration * 60;
  totalTime = task.duration * 60;

  const el = document.getElementById('taskName');
  el.textContent = task.name;
  el.className = 'task-name';
  el.onclick = quickAddTask;

  updateDisplay();
  updateQueueIndicator();
  saveState();
  renderTaskList();
}

function useQuickTask(name, duration) {
  clearInterval(timer);
  isRunning = false;
  document.getElementById('startBtn').textContent = 'Start';

  currentTask = {
    id: 'quick-' + Date.now().toString(),
    name,
    duration
  };

  timeRemaining = duration * 60;
  totalTime = duration * 60;

  const el = document.getElementById('taskName');
  el.textContent = name;
  el.className = 'task-name';
  el.onclick = quickAddTask;

  updateDisplay();
  updateQueueIndicator();
  saveState();
  renderTaskList();
}

let editingId = null;
let draggedIndex = null;

function renderTaskList() {
  const listEl = document.getElementById('taskList');

  if (tasks.length === 0) {
    listEl.innerHTML = '<div class="empty-tasks">No tasks yet</div>';
    return;
  }

  const filtered = activeFilter === 'all'
    ? tasks
    : tasks.filter(t => t.category === activeFilter);

  if (filtered.length === 0) {
    listEl.innerHTML = '<div class="empty-tasks">No tasks in this category</div>';
    return;
  }

  listEl.innerHTML = filtered.map((task) => {
    const isActive = currentTask && currentTask.id === task.id;
    const realIndex = tasks.indexOf(task);
    const cat = task.category || 'work';
    const catEmoji = CATEGORIES[cat] || '';
    const catLabel = cat.charAt(0).toUpperCase() + cat.slice(1);

    if (editingId === task.id) {
      return `
        <div class="task-edit-row" onclick="event.stopPropagation()">
          <input type="text" class="edit-name" id="editName-${task.id}" value="${escapeAttr(task.name)}" />
          <input type="number" class="edit-dur" id="editDur-${task.id}" value="${task.duration}" min="1" />
          <select class="cat-select" id="editCat-${task.id}">
            <option value="work" ${cat === 'work' ? 'selected' : ''}>💼</option>
            <option value="personal" ${cat === 'personal' ? 'selected' : ''}>🏠</option>
            <option value="learning" ${cat === 'learning' ? 'selected' : ''}>📚</option>
            <option value="exercise" ${cat === 'exercise' ? 'selected' : ''}>💪</option>
          </select>
          <button class="save-edit-btn" onclick="saveEditTask('${task.id}')">Save</button>
        </div>
      `;
    }

    return `
      <div class="task-item ${isActive ? 'active' : ''}"
           draggable="true"
           data-index="${realIndex}"
           ondragstart="onDragStart(event, ${realIndex})"
           ondragover="onDragOver(event, ${realIndex})"
           ondragleave="onDragLeave(event)"
           ondrop="onDrop(event, ${realIndex})"
           ondragend="onDragEnd(event)"
           onclick="selectTask('${task.id}')">
        <span class="drag-handle" title="Drag to reorder">⠿</span>
        <span class="cat-badge ${cat}">${catEmoji}</span>
        <span class="task-item-name">${escapeHtml(task.name)}</span>
        <span class="task-item-dur">${task.duration}m</span>
        <span class="task-item-actions">
          <button class="task-item-btn" onclick="event.stopPropagation(); startEditTask('${task.id}')" title="Edit">✏️</button>
          <button class="task-item-btn del" onclick="event.stopPropagation(); deleteTask('${task.id}')" title="Delete">×</button>
        </span>
      </div>
    `;
  }).join('');

  // Focus edit input if editing
  if (editingId) {
    const nameInput = document.getElementById(`editName-${editingId}`);
    if (nameInput) {
      nameInput.focus();
      nameInput.select();
      nameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') saveEditTask(editingId);
        if (e.key === 'Escape') { editingId = null; renderTaskList(); }
      });
      const durInput = document.getElementById(`editDur-${editingId}`);
      if (durInput) {
        durInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') saveEditTask(editingId);
          if (e.key === 'Escape') { editingId = null; renderTaskList(); }
        });
      }
    }
  }
}

// ─── Edit Task ──────────────────────────────────────────────

function startEditTask(id) {
  editingId = id;
  renderTaskList();
}

function saveEditTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const nameInput = document.getElementById(`editName-${id}`);
  const durInput = document.getElementById(`editDur-${id}`);
  const catInput = document.getElementById(`editCat-${id}`);

  const name = nameInput ? nameInput.value.trim() : task.name;
  const duration = durInput ? (parseInt(durInput.value) || 25) : task.duration;
  const category = catInput ? catInput.value : (task.category || 'work');

  if (name) {
    task.name = name;
    task.duration = duration;
    task.category = category;

    // If this is the active task, update the timer display too
    if (currentTask && currentTask.id === id) {
      currentTask.name = name;
      currentTask.duration = duration;
      currentTask.category = category;
      document.getElementById('taskName').textContent = name;
      timeRemaining = duration * 60;
      totalTime = duration * 60;
      updateDisplay();
    }
  }

  editingId = null;
  updateQueueIndicator();
  saveState();
  renderTaskList();
}

// ─── Drag & Drop Reorder ────────────────────────────────────

function onDragStart(e, index) {
  draggedIndex = index;
  e.currentTarget.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
}

function onDragOver(e, index) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  if (draggedIndex !== index) {
    e.currentTarget.classList.add('drag-over');
  }
}

function onDragLeave(e) {
  e.currentTarget.classList.remove('drag-over');
}

function onDrop(e, index) {
  e.preventDefault();
  e.currentTarget.classList.remove('drag-over');

  if (draggedIndex === null || draggedIndex === index) return;

  const [moved] = tasks.splice(draggedIndex, 1);
  tasks.splice(index, 0, moved);

  draggedIndex = null;
  updateQueueIndicator();
  saveState();
  renderTaskList();
}

function onDragEnd(e) {
  draggedIndex = null;
  e.currentTarget.classList.remove('dragging');
  document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
}

// ─── Helpers ────────────────────────────────────────────────

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function escapeAttr(text) {
  return text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function playCompletionSound() {
  // Simple beep using Web Audio API
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.frequency.value = 800;
  oscillator.type = 'sine';
  
  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.5);
}

function showCompletion() {
  const container = document.querySelector('.container');

  // Flash green
  container.style.background = 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)';

  setTimeout(() => {
    container.style.background = '';
  }, 1000);

  // Try to advance to the next task in the queue
  setTimeout(() => {
    advanceQueue();
  }, 2000);
}

function advanceQueue() {
  if (!currentTask || tasks.length === 0) {
    resetTimer();
    return;
  }

  const currentIndex = tasks.findIndex(t => t.id === currentTask.id);

  if (currentIndex === -1 || currentIndex >= tasks.length - 1) {
    // No next task — we're done
    currentTask = null;
    const el = document.getElementById('taskName');
    el.textContent = '✅ All done!';
    el.className = 'task-name';
    el.onclick = quickAddTask;

    timeRemaining = 0;
    totalTime = 1;
    updateDisplay();
    updateQueueIndicator();
    saveState();
    renderTaskList();

    // Reset placeholder after a few seconds
    setTimeout(() => {
      if (document.getElementById('taskName').textContent === '✅ All done!') {
        const el = document.getElementById('taskName');
        el.textContent = '+ Add a task';
        el.className = 'task-name placeholder';
        el.onclick = quickAddTask;
        resetTimer();
      }
    }, 3000);
    return;
  }

  // Advance to next task
  const nextTask = tasks[currentIndex + 1];
  currentTask = { ...nextTask };
  timeRemaining = nextTask.duration * 60;
  totalTime = nextTask.duration * 60;

  const el = document.getElementById('taskName');
  el.textContent = nextTask.name;
  el.className = 'task-name';
  el.onclick = quickAddTask;

  updateDisplay();
  updateQueueIndicator();
  saveState();
  renderTaskList();

  // Auto-start the next task (if setting enabled)
  if (settings.autoStartNext) {
    toggleTimer();
  }
}

// ─── Theme ──────────────────────────────────────────────────

function applyTheme(theme) {
  if (theme && theme !== 'yellow') {
    document.documentElement.setAttribute('data-theme', theme);
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
}

function loadTheme() {
  const theme = localStorage.getItem('focusTimerTheme') || 'yellow';
  applyTheme(theme);
  return theme;
}

// Listen for theme changes from main process (settings window - legacy)
ipcRenderer.on('apply-theme', (event, theme) => {
  applyTheme(theme);
  localStorage.setItem('focusTimerTheme', theme);
});

// Listen for settings toggle from context menu
ipcRenderer.on('toggle-settings', () => {
  // If in mini mode, expand first
  if (miniMode) {
    expandFromMini();
  }
  toggleSettingsPanel();
});

// Initialize on load
loadTheme();
loadSettings();
loadState();
updateDisplay();

// Handle keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
    e.preventDefault();
    toggleTimer();
  }
});

// Enter key in add-task form
document.getElementById('newTaskName').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});
document.getElementById('newTaskDuration').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});

// Double-click to toggle settings
document.querySelector('.container').addEventListener('dblclick', (e) => {
  // Don't trigger on inputs, buttons, or task panel elements
  if (e.target.closest('input, button, select, .task-panel, .settings-panel, .mini-view')) return;
  toggleSettingsPanel();
});

// Right-click context menu
document.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  ipcRenderer.send('show-context-menu');
});
