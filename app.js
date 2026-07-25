/* ===== STORAGE ===== */
const STORAGE_KEY = 'bughive_bugs';
const ACTIVITY_KEY = 'bughive_activity';

function loadBugs() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}

function saveBugs(bugs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bugs));
}

function loadActivity() {
  try { return JSON.parse(localStorage.getItem(ACTIVITY_KEY)) || []; }
  catch { return []; }
}

function saveActivity(activity) {
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activity.slice(0, 30)));
}

function logActivity(text, color) {
  const activity = loadActivity();
  activity.unshift({ text, color, time: Date.now() });
  saveActivity(activity);
}

/* ===== ID GENERATOR ===== */
function nextId() {
  const bugs = loadBugs();
  const max = bugs.reduce((m, b) => Math.max(m, parseInt(b.id.replace('BUG-', '')) || 0), 0);
  return `BUG-${String(max + 1).padStart(4, '0')}`;
}

/* ===== SEED DATA ===== */
function seedIfEmpty() {
  if (loadBugs().length > 0) return;

  const seeds = [
    {
      id: 'BUG-0001', title: 'Login button unresponsive on Safari 17',
      description: 'The login button does not respond to click events on Safari 17.0 on macOS Sonoma. Tested on Chrome and Firefox — works fine.',
      priority: 'critical', severity: 'blocker', status: 'open', environment: 'production',
      browser: 'Safari 17 / macOS Sonoma', assignee: 'Rahul Dev',
      steps: '1. Open the app on Safari 17\n2. Enter valid credentials\n3. Click "Login" button\n4. Nothing happens',
      expected: 'User should be logged in and redirected to dashboard.',
      actual: 'Button click registers no action. No network request is fired.',
      tags: ['login', 'safari', 'blocker'], createdAt: Date.now() - 86400000 * 2
    },
    {
      id: 'BUG-0002', title: 'Dashboard chart renders blank on first load',
      description: 'The revenue chart on the dashboard appears completely blank when the page first loads. Refreshing the page fixes the issue.',
      priority: 'high', severity: 'major', status: 'in-progress', environment: 'staging',
      browser: 'Chrome 121 / Windows 11', assignee: 'Priya Frontend',
      steps: '1. Clear browser cache\n2. Log in to the application\n3. Navigate to Dashboard\n4. Observe the revenue chart section',
      expected: 'Chart should render with current month data.',
      actual: 'Chart area is blank. No error in console.',
      tags: ['dashboard', 'chart', 'regression'], createdAt: Date.now() - 86400000 * 3
    },
    {
      id: 'BUG-0003', title: 'Export to CSV truncates long field values',
      description: 'When exporting records to CSV, any field value longer than 255 characters is truncated without warning.',
      priority: 'medium', severity: 'minor', status: 'open', environment: 'qa',
      browser: 'Firefox 122 / Ubuntu 22.04', assignee: '',
      steps: '1. Create a record with a description longer than 255 characters\n2. Go to Reports > Export\n3. Choose CSV format\n4. Download and open the file',
      expected: 'All field values should be exported completely.',
      actual: 'Description field is cut off at 255 characters.',
      tags: ['export', 'csv', 'data-loss'], createdAt: Date.now() - 86400000 * 5
    },
    {
      id: 'BUG-0004', title: 'Password reset email not received by Gmail users',
      description: 'Users with Gmail addresses report never receiving password reset emails. Other providers (Outlook, Yahoo) work correctly.',
      priority: 'critical', severity: 'critical', status: 'resolved', environment: 'production',
      browser: 'N/A', assignee: 'Backend Team',
      steps: '1. Use a Gmail address to register\n2. Click "Forgot Password"\n3. Enter Gmail address\n4. Wait for email',
      expected: 'Password reset email arrives within 2 minutes.',
      actual: 'Email never arrives. Not in spam either.',
      tags: ['email', 'gmail', 'auth'], createdAt: Date.now() - 86400000 * 7
    },
    {
      id: 'BUG-0005', title: 'Date picker selects wrong day in February on leap years',
      description: 'When the year is a leap year, the date picker shows incorrect dates in February, skipping Feb 29 and showing March 1 instead.',
      priority: 'medium', severity: 'major', status: 'open', environment: 'qa',
      browser: 'All browsers', assignee: 'Dev Team',
      steps: '1. Set system date to February 2024\n2. Open any date picker in the app\n3. Navigate to February 2024\n4. Try to select February 29',
      expected: 'Feb 29 should be available and selectable in leap year.',
      actual: 'Feb 29 is missing; the calendar jumps from Feb 28 to Mar 1.',
      tags: ['date-picker', 'leap-year', 'ui'], createdAt: Date.now() - 86400000
    },
    {
      id: 'BUG-0006', title: 'Session expires without warning during file upload',
      description: 'If a user session expires while a large file upload is in progress, the upload fails with a generic error and the user loses progress.',
      priority: 'high', severity: 'major', status: 'closed', environment: 'production',
      browser: 'All browsers', assignee: 'Rahul Dev',
      steps: '1. Log in and start uploading a file > 50MB\n2. Wait for session to expire (30 min)\n3. Observe upload result',
      expected: 'App should warn user about session expiry and prompt re-login without losing upload.',
      actual: 'Upload silently fails with "Unknown error". File not saved.',
      tags: ['session', 'upload', 'ux'], createdAt: Date.now() - 86400000 * 10
    }
  ];

  saveBugs(seeds);

  seeds.forEach(b => {
    const colorMap = { critical: '#e8435a', high: '#fb923c', medium: '#f5a623', low: '#3ecf8e' };
    logActivity(`<strong>${b.id}</strong> reported — ${b.title}`, colorMap[b.priority] || '#4f8ef7');
  });
}

/* ===== STATE ===== */
let pendingDeleteId = null;
let currentView = 'dashboard';

/* ===== NAVIGATION ===== */
function showView(view) {
  document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
  document.getElementById(`view-${view}`).classList.remove('hidden');

  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.toggle('active', n.dataset.view === view);
  });

  const titles = { dashboard: 'Dashboard', bugs: 'All Bugs', add: 'Report Bug', detail: 'Bug Detail' };
  document.getElementById('pageTitle').textContent = titles[view] || view;

  const searchWrap  = document.getElementById('searchWrap');
  const reportBtn   = document.getElementById('reportBtnTop');

  if (view === 'bugs') {
    searchWrap.style.display = 'flex';
    reportBtn.style.display  = 'inline-flex';
    renderBugsTable();
  } else {
    searchWrap.style.display = 'none';
    reportBtn.style.display  = 'none';
  }

  if (view === 'dashboard') renderDashboard();
  if (view === 'add') prepareAddForm();

  currentView = view;
}

/* ===== DASHBOARD ===== */
function renderDashboard() {
  const bugs = loadBugs();

  const counts = { total: bugs.length, open: 0, 'in-progress': 0, resolved: 0, closed: 0, critical: 0 };
  bugs.forEach(b => {
    if (counts[b.status] !== undefined) counts[b.status]++;
    if (b.priority === 'critical') counts.critical++;
  });

  document.getElementById('statTotal').textContent    = counts.total;
  document.getElementById('statOpen').textContent     = counts.open;
  document.getElementById('statProgress').textContent = counts['in-progress'];
  document.getElementById('statResolved').textContent = counts.resolved;
  document.getElementById('statCritical').textContent = counts.critical;

  renderStatusChart(bugs);
  renderPriorityChart(bugs);
  renderActivity();
}

function renderStatusChart(bugs) {
  const items = [
    { label: 'Open',        key: 'open',        color: '#e8435a' },
    { label: 'In Progress', key: 'in-progress',  color: '#f5a623' },
    { label: 'Resolved',    key: 'resolved',     color: '#3ecf8e' },
    { label: 'Closed',      key: 'closed',       color: '#8b95b0' }
  ];
  const counts = {};
  bugs.forEach(b => { counts[b.status] = (counts[b.status] || 0) + 1; });
  const max = Math.max(...items.map(i => counts[i.key] || 0), 1);

  document.getElementById('statusChart').innerHTML = items.map(i => {
    const n = counts[i.key] || 0;
    const pct = Math.round((n / max) * 100);
    return `<div class="bar-row">
      <span class="bar-label">${i.label}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${i.color}"></div></div>
      <span class="bar-count">${n}</span>
    </div>`;
  }).join('');
}

function renderPriorityChart(bugs) {
  const items = [
    { label: 'Critical', key: 'critical', color: '#e8435a' },
    { label: 'High',     key: 'high',     color: '#fb923c' },
    { label: 'Medium',   key: 'medium',   color: '#f5a623' },
    { label: 'Low',      key: 'low',      color: '#3ecf8e' }
  ];
  const counts = {};
  bugs.forEach(b => { counts[b.priority] = (counts[b.priority] || 0) + 1; });
  const max = Math.max(...items.map(i => counts[i.key] || 0), 1);

  document.getElementById('priorityChart').innerHTML = items.map(i => {
    const n = counts[i.key] || 0;
    const pct = Math.round((n / max) * 100);
    return `<div class="bar-row">
      <span class="bar-label">${i.label}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${i.color}"></div></div>
      <span class="bar-count">${n}</span>
    </div>`;
  }).join('');
}

function renderActivity() {
  const activity = loadActivity();
  const el = document.getElementById('recentActivity');

  if (!activity.length) {
    el.innerHTML = '<p style="color:var(--text-muted);font-size:.8125rem;padding:8px 0">No activity yet.</p>';
    return;
  }

  el.innerHTML = activity.slice(0, 10).map(a => `
    <div class="activity-item">
      <div class="activity-dot" style="background:${a.color || '#4f8ef7'}"></div>
      <div class="activity-text">${a.text}</div>
      <span class="activity-time">${timeAgo(a.time)}</span>
    </div>
  `).join('');
}

/* ===== BUGS TABLE ===== */
function renderBugsTable() {
  let bugs = loadBugs();

  const status   = document.getElementById('filterStatus').value;
  const priority = document.getElementById('filterPriority').value;
  const severity = document.getElementById('filterSeverity').value;
  const env      = document.getElementById('filterEnv').value;
  const search   = document.getElementById('searchInput').value.toLowerCase();

  if (status)   bugs = bugs.filter(b => b.status   === status);
  if (priority) bugs = bugs.filter(b => b.priority === priority);
  if (severity) bugs = bugs.filter(b => b.severity === severity);
  if (env)      bugs = bugs.filter(b => b.environment === env);
  if (search)   bugs = bugs.filter(b =>
    b.id.toLowerCase().includes(search) ||
    b.title.toLowerCase().includes(search) ||
    (b.assignee || '').toLowerCase().includes(search) ||
    (b.tags || []).some(t => t.toLowerCase().includes(search))
  );

  bugs = [...bugs].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  const tbody = document.getElementById('bugsTableBody');
  const empty = document.getElementById('emptyState');

  if (!bugs.length) {
    tbody.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  tbody.innerHTML = bugs.map(b => `
    <tr>
      <td class="bug-id">${b.id}</td>
      <td class="bug-title-cell" onclick="showDetail('${b.id}')">
        <span class="bug-title-text" title="${escHtml(b.title)}">${escHtml(b.title)}</span>
      </td>
      <td>${statusBadge(b.status)}</td>
      <td>${priorityBadge(b.priority)}</td>
      <td>${severityBadge(b.severity)}</td>
      <td>${b.assignee ? escHtml(b.assignee) : '<span style="color:var(--text-muted)">—</span>'}</td>
      <td style="white-space:nowrap">${shortDate(b.createdAt)}</td>
      <td>
        <div style="display:flex;gap:6px">
          <button class="action-btn edit" onclick="editBug('${b.id}')">Edit</button>
          <button class="action-btn delete" onclick="askDelete('${b.id}')">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function clearFilters() {
  ['filterStatus','filterPriority','filterSeverity','filterEnv'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('searchInput').value = '';
  renderBugsTable();
}

/* ===== DETAIL VIEW ===== */
function showDetail(id) {
  const bug = loadBugs().find(b => b.id === id);
  if (!bug) return;

  const card = document.getElementById('detailCard');
  card.innerHTML = `
    <div class="detail-header">
      <div>
        <div class="detail-id">${bug.id}</div>
        <div class="detail-title">${escHtml(bug.title)}</div>
      </div>
      <div class="detail-badges">
        ${statusBadge(bug.status)}
        ${priorityBadge(bug.priority)}
        ${severityBadge(bug.severity)}
      </div>
    </div>

    <div class="detail-meta">
      <div class="detail-meta-item"><label>Environment</label><span>${bug.environment || '—'}</span></div>
      <div class="detail-meta-item"><label>Browser / Platform</label><span>${escHtml(bug.browser || '—')}</span></div>
      <div class="detail-meta-item"><label>Assigned To</label><span>${escHtml(bug.assignee || 'Unassigned')}</span></div>
      <div class="detail-meta-item"><label>Reported</label><span>${fullDate(bug.createdAt)}</span></div>
    </div>

    ${section('Description', bug.description)}
    ${section('Steps to Reproduce', bug.steps)}
    ${twoSection('Expected Result', bug.expected, 'Actual Result', bug.actual)}

    ${bug.tags && bug.tags.length ? `
      <div class="detail-section">
        <div class="detail-section-title">Tags</div>
        <div class="tags-wrap">${bug.tags.map(t => `<span class="tag">${escHtml(t)}</span>`).join('')}</div>
      </div>` : ''}

    <div class="detail-actions">
      <button class="btn btn-primary" onclick="editBug('${bug.id}')">Edit Bug</button>
      <button class="btn btn-ghost" onclick="changeStatus('${bug.id}')">Change Status</button>
      <button class="btn btn-danger" style="margin-left:auto" onclick="askDelete('${bug.id}')">Delete</button>
    </div>
  `;

  showView('detail');
  document.getElementById('pageTitle').textContent = bug.id;
}

function section(title, content) {
  if (!content) return '';
  return `<div class="detail-section">
    <div class="detail-section-title">${title}</div>
    <p>${escHtml(content)}</p>
  </div>`;
}

function twoSection(t1, c1, t2, c2) {
  if (!c1 && !c2) return '';
  return `<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:22px">
    ${c1 ? `<div class="detail-section" style="margin-bottom:0">
      <div class="detail-section-title">${t1}</div><p>${escHtml(c1)}</p></div>` : ''}
    ${c2 ? `<div class="detail-section" style="margin-bottom:0">
      <div class="detail-section-title">${t2}</div><p>${escHtml(c2)}</p></div>` : ''}
  </div>`;
}

function changeStatus(id) {
  const bugs = loadBugs();
  const bug = bugs.find(b => b.id === id);
  if (!bug) return;

  const cycle = ['open', 'in-progress', 'resolved', 'closed'];
  const next = cycle[(cycle.indexOf(bug.status) + 1) % cycle.length];
  bug.status = next;
  saveBugs(bugs);
  logActivity(`<strong>${bug.id}</strong> status changed to <em>${next}</em>`, '#4f8ef7');
  showToast(`Status updated to "${next}"`, 'info');
  showDetail(id);
}

/* ===== ADD / EDIT FORM ===== */
function prepareAddForm() {
  const form = document.getElementById('bugForm');
  form.reset();
  document.getElementById('editId').value = '';
  document.getElementById('formTitle').textContent = 'Report a New Bug';
  document.getElementById('submitBtn').textContent = 'Submit Bug Report';
}

function editBug(id) {
  const bug = loadBugs().find(b => b.id === id);
  if (!bug) return;

  showView('add');
  document.getElementById('editId').value      = bug.id;
  document.getElementById('bugTitle').value    = bug.title;
  document.getElementById('bugDescription').value = bug.description || '';
  document.getElementById('bugPriority').value = bug.priority;
  document.getElementById('bugSeverity').value = bug.severity;
  document.getElementById('bugStatus').value   = bug.status;
  document.getElementById('bugEnvironment').value = bug.environment || 'qa';
  document.getElementById('bugBrowser').value  = bug.browser || '';
  document.getElementById('bugAssignee').value = bug.assignee || '';
  document.getElementById('bugSteps').value    = bug.steps || '';
  document.getElementById('bugExpected').value = bug.expected || '';
  document.getElementById('bugActual').value   = bug.actual || '';
  document.getElementById('bugTags').value     = (bug.tags || []).join(', ');

  document.getElementById('formTitle').textContent  = `Edit ${bug.id}`;
  document.getElementById('submitBtn').textContent  = 'Save Changes';
}

document.getElementById('bugForm').addEventListener('submit', function (e) {
  e.preventDefault();

  const editId = document.getElementById('editId').value;
  const bugs   = loadBugs();

  const tags = document.getElementById('bugTags').value
    .split(',').map(t => t.trim()).filter(Boolean);

  if (editId) {
    const idx = bugs.findIndex(b => b.id === editId);
    if (idx === -1) return;
    bugs[idx] = { ...bugs[idx], ...collectForm(), tags };
    saveBugs(bugs);
    logActivity(`<strong>${editId}</strong> was updated`, '#a78bfa');
    showToast('Bug updated successfully', 'success');
    showView('bugs');
  } else {
    const bug = { id: nextId(), ...collectForm(), tags, createdAt: Date.now() };
    bugs.push(bug);
    saveBugs(bugs);
    const colorMap = { critical: '#e8435a', high: '#fb923c', medium: '#f5a623', low: '#3ecf8e' };
    logActivity(`<strong>${bug.id}</strong> reported — ${bug.title}`, colorMap[bug.priority] || '#4f8ef7');
    showToast(`Bug ${bug.id} reported!`, 'success');
    showView('bugs');
  }
});

function collectForm() {
  return {
    title:       document.getElementById('bugTitle').value.trim(),
    description: document.getElementById('bugDescription').value.trim(),
    priority:    document.getElementById('bugPriority').value,
    severity:    document.getElementById('bugSeverity').value,
    status:      document.getElementById('bugStatus').value,
    environment: document.getElementById('bugEnvironment').value,
    browser:     document.getElementById('bugBrowser').value.trim(),
    assignee:    document.getElementById('bugAssignee').value.trim(),
    steps:       document.getElementById('bugSteps').value.trim(),
    expected:    document.getElementById('bugExpected').value.trim(),
    actual:      document.getElementById('bugActual').value.trim(),
  };
}

function cancelForm() {
  showView(currentView === 'add' ? 'bugs' : currentView);
}

/* ===== DELETE ===== */
function askDelete(id) {
  pendingDeleteId = id;
  document.getElementById('modalOverlay').classList.remove('hidden');
}

function closeModal() {
  pendingDeleteId = null;
  document.getElementById('modalOverlay').classList.add('hidden');
}

document.getElementById('confirmDelete').addEventListener('click', function () {
  if (!pendingDeleteId) return;
  let bugs = loadBugs();
  const bug = bugs.find(b => b.id === pendingDeleteId);
  bugs = bugs.filter(b => b.id !== pendingDeleteId);
  saveBugs(bugs);
  if (bug) logActivity(`<strong>${bug.id}</strong> was deleted`, '#e8435a');
  closeModal();
  showToast('Bug deleted', 'error');
  if (currentView === 'detail') showView('bugs');
  else renderBugsTable();
});

document.getElementById('modalOverlay').addEventListener('click', function (e) {
  if (e.target === this) closeModal();
});

/* ===== SIDEBAR TOGGLE ===== */
document.getElementById('sidebarToggle').addEventListener('click', function () {
  document.getElementById('sidebar').classList.toggle('collapsed');
  document.getElementById('main').classList.toggle('collapsed');
});

/* ===== NAV ===== */
document.querySelectorAll('.nav-item[data-view]').forEach(btn => {
  btn.addEventListener('click', () => showView(btn.dataset.view));
});

/* ===== SEARCH ===== */
document.getElementById('searchInput').addEventListener('input', renderBugsTable);

/* ===== FILTER EVENTS ===== */
['filterStatus','filterPriority','filterSeverity','filterEnv'].forEach(id => {
  document.getElementById(id).addEventListener('change', renderBugsTable);
});

/* ===== BADGE HELPERS ===== */
function statusBadge(s) {
  const labels = { open: 'Open', 'in-progress': 'In Progress', resolved: 'Resolved', closed: 'Closed' };
  return `<span class="badge badge-${s}">${labels[s] || s}</span>`;
}

function priorityBadge(p) {
  const icons = { critical: '&#128308;', high: '&#128992;', medium: '&#128993;', low: '&#128994;' };
  return `<span class="badge badge-${p}">${icons[p] || ''} ${p}</span>`;
}

function severityBadge(s) {
  return `<span class="badge badge-${s}">${s}</span>`;
}

/* ===== TOAST ===== */
let toastTimer = null;
function showToast(msg, type = 'info') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}

/* ===== UTILS ===== */
function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function timeAgo(ts) {
  const diff = Date.now() - ts;
  if (diff < 60000)   return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000)return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

function shortDate(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function fullDate(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

/* ===== INIT ===== */
seedIfEmpty();
showView('dashboard');
