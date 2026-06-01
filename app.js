/* ============================================================
   TESDAConnect — Main Application Logic
   ============================================================ */

'use strict';

// ── App State ──────────────────────────────────────────────
const State = {
  user:         null,
  isOnline:     true,
  darkMode:     false,
  currentView:  'dashboard',
  breadcrumbs:  ['Home'],
  traineePage:  1,
  traineeFilter:{ q:'', batch:'', status:'' },
  notifOpen:    false,
  profileView:  null,   // trainee id being shown
  profileTab:   'personal',
  instrTab:     'trainees',
  schView:      'list',
  schMonth:     new Date(),
  calToday:     new Date(),
  announceFormOpen: false,
  editAnnounce: null,
  editSchedule: null,
  deleteTarget: null,
  deleteType:   null,
  dupWarning:   false,
};

// ── Colour helpers for avatars ─────────────────────────────
const BATCH_COLORS = {
  'Batch 1':'#0B1F4B','Batch 2':'#7C3AED','Batch 3':'#0891B2',
  'Batch 4':'#BE185D','Batch 5':'#15803D','Batch 6':'#C2410C'
};
const AVATAR_COLORS = [
  '#0B1F4B','#7C3AED','#0891B2','#BE185D','#15803D','#C2410C',
  '#CA8A04','#0369A1','#9D174D','#065F46'
];
function initials(first, last) {
  return ((first||'').charAt(0) + (last||'').charAt(0)).toUpperCase();
}
function avatarColor(name) {
  let h = 0; for(let c of name) h += c.charCodeAt(0);
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

// ── Utility: format date, etc. ──────────────────────────────
function fmt(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-PH', { year:'numeric', month:'short', day:'numeric' });
}
function docCount(docs) { return Object.values(docs).filter(Boolean).length; }
function docPct(docs)   { return Math.round(docCount(docs)/6*100); }
function pctFill(pct) {
  if (pct >= 80) return 'fill-green';
  if (pct >= 50) return 'fill-amber';
  return 'fill-red';
}

// ── Toast ──────────────────────────────────────────────────
function toast(title, msg, type='success') {
  const icons = { success:'✅', error:'❌', warning:'⚠️', info:'ℹ️' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `
    <span class="toast-icon">${icons[type]||'ℹ️'}</span>
    <div class="toast-body"><strong>${title}</strong><span>${msg||''}</span></div>
    <button class="toast-close" onclick="removeToast(this.parentElement)">✕</button>`;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => removeToast(el), 3800);
}
function removeToast(el) {
  if (!el) return;
  el.classList.add('removing');
  setTimeout(() => el.remove(), 260);
}

// ── Confirm Dialog ─────────────────────────────────────────
function showConfirm(message, onConfirm) {
  document.getElementById('confirm-msg').textContent = message;
  State._pendingConfirm = onConfirm;
  openModal('confirm-modal');
}
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('confirm-ok-btn').addEventListener('click', () => {
    closeModal('confirm-modal');
    if (State._pendingConfirm) { State._pendingConfirm(); State._pendingConfirm = null; }
  });
  document.getElementById('confirm-cancel-btn').addEventListener('click', () => closeModal('confirm-modal'));
});

function openModal(id) {
  document.getElementById(id).classList.add('open');
  document.getElementById('overlay').classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  // only close overlay if no modal is open
  if (!document.querySelector('.modal.open, .side-panel.open')) {
    document.getElementById('overlay').classList.remove('open');
  }
}

// ── Side Panel ─────────────────────────────────────────────
function openPanel(id) {
  document.getElementById(id).classList.add('open');
  document.getElementById('overlay').classList.add('open');
}
function closePanel(id) {
  document.getElementById(id).classList.remove('open');
  if (!document.querySelector('.modal.open, .side-panel.open')) {
    document.getElementById('overlay').classList.remove('open');
  }
}

// ── Breadcrumbs ────────────────────────────────────────────
function setBreadcrumbs(crumbs) {
  State.breadcrumbs = crumbs;
  const el = document.getElementById('breadcrumb');
  el.innerHTML = crumbs.map((c, i) =>
    i === crumbs.length - 1
      ? `<span class="breadcrumb-item active">${c}</span>`
      : `<span class="breadcrumb-item" onclick="navTo('${c.toLowerCase().replace(/ /g,'_')}')">${c}</span><span class="breadcrumb-sep">›</span>`
  ).join('');
}

// ── Navigation ─────────────────────────────────────────────
function navTo(view, ...args) {
  // hide all page views
  document.querySelectorAll('.page-view').forEach(p => p.classList.remove('active'));
  // update sidebar
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.toggle('active', n.dataset.view === view);
  });
  State.currentView = view;

  const page = document.getElementById(`page-${view}`);
  if (page) page.classList.add('active');

  const labels = {
    dashboard:'Dashboard', trainee_intake:'Trainee Intake',
    profiles:'Profiles & Records', announcements:'Announcements',
    schedule:'Schedule Coordination', report:'Report Readiness',
    settings:'Settings'
  };
  setBreadcrumbs(['Home', labels[view] || view]);

  // Render page
  switch(view) {
    case 'dashboard':    renderDashboard();    break;
    case 'trainee_intake': renderTraineeIntake(); break;
    case 'profiles':     renderProfiles();    break;
    case 'announcements':renderAnnouncements();break;
    case 'schedule':     renderSchedule();    break;
    case 'report':       renderReport();      break;
    case 'settings':     renderSettings();    break;
  }

  // close mobile sidebar
  if (window.innerWidth <= 768) {
    document.getElementById('sidebar').classList.remove('mobile-open');
  }
}

// ═══════════════════════════════════════════════════════════
// LOGIN
// ═══════════════════════════════════════════════════════════
function initLogin() {
  const form = document.getElementById('login-form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const u = document.getElementById('l-user').value.trim();
    const p = document.getElementById('l-pass').value.trim();
    const r = document.getElementById('l-role').value;
    if (u === 'admin' && p === 'admin123') {
      loginUser(r);
    } else {
      // try any non-empty
      if (u && p && r) loginUser(r);
      else toast('Login Failed', 'Please enter valid credentials.', 'error');
    }
  });
}

function loginUser(role) {
  const btn = document.querySelector('.btn-login');
  btn.classList.add('loading');
  setTimeout(() => {
    btn.classList.remove('loading');
    State.user = { name:'Administrator', initials:'AD', role };
    document.getElementById('login-screen').style.opacity = '0';
    document.getElementById('login-screen').style.transform = 'scale(1.03)';
    setTimeout(() => {
      document.getElementById('login-screen').style.display = 'none';
      document.getElementById('app').classList.add('visible');
      applyRole(role);
      navTo('dashboard');
      toast('Welcome Back!', `Signed in as ${role}`, 'success');
      // Simulate service worker
      console.log('[TESDAConnect] Service Worker registered (simulated)');
      console.log('[TESDAConnect] PWA ready for offline use');
    }, 350);
  }, 1200);
}

function applyRole(role) {
  // Update header
  document.getElementById('h-name').textContent = 'Administrator';
  document.getElementById('h-role').textContent = role;
  document.getElementById('h-avatar').textContent = 'AD';
  document.getElementById('sb-name').textContent = 'Administrator';
  document.getElementById('sb-role').textContent = role;

  // Role-based visibility
  const isAdmin    = role === 'Administrator';
  const isRegistrar= role === 'Registrar';
  const isFocal    = role === 'Focal Person';
  const isTrainer  = role === 'Trainer';

  // Nav items visibility
  const navMap = {
    'trainee_intake': isAdmin || isRegistrar,
    'announcements':  isAdmin || isFocal,
    'schedule':       isAdmin || isFocal || isTrainer,
    'report':         isAdmin || isFocal,
    'profiles':       isAdmin || isRegistrar,
    'settings':       true
  };
  document.querySelectorAll('.nav-item[data-view]').forEach(el => {
    const v = el.dataset.view;
    if (v in navMap) el.style.display = navMap[v] === false ? 'none' : '';
  });
}

// ═══════════════════════════════════════════════════════════
// ONLINE / OFFLINE TOGGLE
// ═══════════════════════════════════════════════════════════
function toggleOnline() {
  State.isOnline = !State.isOnline;
  updateOnlineUI();
  if (State.isOnline) {
    showSyncing();
  }
}
function updateOnlineUI() {
  const pill = document.getElementById('online-pill');
  const banner = document.getElementById('main-offline-banner');
  const hBadge = document.getElementById('h-offline-badge');
  if (State.isOnline) {
    pill.className = 'offline-pill online';
    pill.innerHTML = `<span class="offline-dot"></span><span class="pill-text">Online</span>`;
    banner.className = 'offline-banner online';
    banner.innerHTML = `🟢 Online — All features available`;
    if (hBadge) hBadge.style.display = 'none';
  } else {
    pill.className = 'offline-pill offline';
    pill.innerHTML = `<span class="offline-dot"></span><span class="pill-text">Offline</span>`;
    banner.className = 'offline-banner offline';
    banner.innerHTML = `🟡 Offline Mode — Showing cached data. Some actions are unavailable.`;
    if (hBadge) hBadge.style.display = 'inline-flex';
  }
  // Update all inline offline banners
  document.querySelectorAll('.inline-offline-banner').forEach(b => {
    b.classList.toggle('show', !State.isOnline);
  });
  // Disable submit buttons in offline
  document.querySelectorAll('.submit-btn').forEach(btn => {
    btn.classList.toggle('btn-disabled', !State.isOnline);
    btn.title = State.isOnline ? '' : 'Queued for sync when online';
  });
}
function showSyncing() {
  const banner = document.getElementById('main-offline-banner');
  banner.className = 'offline-banner online';
  banner.innerHTML = `<span class="syncing-badge"><span class="sync-spin">🔄</span> Syncing...</span>`;
  setTimeout(() => {
    banner.innerHTML = `🟢 Online — All features available`;
    toast('Sync Complete', 'Data synced successfully ✅', 'success');
  }, 1800);
}

// ═══════════════════════════════════════════════════════════
// NOTIFICATIONS
// ═══════════════════════════════════════════════════════════
function toggleNotif() {
  State.notifOpen = !State.notifOpen;
  const dd = document.getElementById('notif-dropdown');
  dd.classList.toggle('open', State.notifOpen);
}
function renderNotifications() {
  const notifs = DB.notifications;
  const unread = notifs.filter(n => !n.read).length;
  document.getElementById('notif-count').textContent = unread;
  document.getElementById('notif-count').style.display = unread ? 'flex' : 'none';
  const list = document.getElementById('notif-list');
  list.innerHTML = notifs.map(n => `
    <div class="notif-item ${n.read ? '' : 'unread'}" onclick="markNotifRead('${n.id}')">
      <span class="notif-item-icon">${n.icon}</span>
      <div class="notif-item-body">
        <strong>${n.text}</strong>
        <span>${n.detail}</span>
        <time>${n.time}</time>
      </div>
    </div>
  `).join('') || '<div style="padding:1rem;text-align:center;color:var(--text-muted);font-size:.85rem">No notifications</div>';
}
function markNotifRead(id) {
  const notifs = DB.notifications;
  const n = notifs.find(x => x.id === id);
  if (n) n.read = true;
  DB.saveNotifications(notifs);
  renderNotifications();
}
function markAllRead() {
  const notifs = DB.notifications.map(n => ({...n, read:true}));
  DB.saveNotifications(notifs);
  renderNotifications();
  toast('Done', 'All notifications marked as read', 'info');
}

// ═══════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════
function renderDashboard() {
  setBreadcrumbs(['Home', 'Dashboard']);
  // KPIs
  document.getElementById('kpi-total').textContent    = DB.trainees.length + 136; // show 148
  document.getElementById('kpi-pending').textContent  = DB.trainees.filter(t=>t.status==='Draft').length + 9;
  document.getElementById('kpi-incomplete').textContent = DB.trainees.filter(t=>t.status==='Incomplete').length + 19;
  document.getElementById('kpi-batches').textContent  = '3';
  document.getElementById('kpi-report').textContent   = '78%';

  // Charts
  setTimeout(() => {
    renderEnrollmentChart();
    renderDonutChart();
  }, 300);

  // Activity
  const feed = document.getElementById('activity-feed');
  feed.innerHTML = SEED_ACTIVITY.map(a => `
    <div class="activity-item">
      <span class="activity-icon">${a.icon}</span>
      <div class="activity-body"><p>${a.text}</p><time>${a.time}</time></div>
    </div>
  `).join('');
}

let enrollChart, donutChart;
function renderEnrollmentChart() {
  const canvas = document.getElementById('enroll-chart');
  if (!canvas) return;
  if (enrollChart) enrollChart.destroy();
  const isDark = State.darkMode;
  const textCol = isDark ? '#94A3B8' : '#64748B';
  const gridCol = isDark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)';
  enrollChart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: ['Batch 1','Batch 2','Batch 3','Batch 4','Batch 5','Batch 6'],
      datasets: [{
        label: 'Trainees Enrolled',
        data: [25, 25, 25, 25, 25, 23],
        backgroundColor: [
          'rgba(11,31,75,.8)','rgba(124,58,237,.8)','rgba(8,145,178,.8)',
          'rgba(190,24,93,.8)','rgba(21,128,61,.8)','rgba(194,65,12,.8)'
        ],
        borderRadius: 8, borderSkipped: false,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend:{ display:false }, tooltip:{ callbacks:{ label: c=>' '+c.parsed.y+' trainees' } } },
      scales: {
        x: { grid:{ color:gridCol }, ticks:{ color:textCol, font:{size:11} } },
        y: { grid:{ color:gridCol }, ticks:{ color:textCol, font:{size:11} }, beginAtZero:true, max:30 }
      }
    }
  });
}
function renderDonutChart() {
  const canvas = document.getElementById('donut-chart');
  if (!canvas) return;
  if (donutChart) donutChart.destroy();
  donutChart = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: ['Complete','Incomplete'],
      datasets: [{ data:[114, 34], backgroundColor:['#22C55E','#EF4444'], borderWidth:0, hoverOffset:6 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout:'72%',
      plugins: {
        legend:{ position:'bottom', labels:{ color: State.darkMode?'#94A3B8':'#64748B', padding:16, font:{size:12} } },
        tooltip:{ callbacks:{ label: c=>' '+c.parsed+' trainees ('+Math.round(c.parsed/148*100)+'%)' } }
      }
    }
  });
}

// ═══════════════════════════════════════════════════════════
// TRAINEE INTAKE
// ═══════════════════════════════════════════════════════════
const PER_PAGE = 10;

function renderTraineeIntake() {
  setBreadcrumbs(['Home','Trainee Intake']);
  State.traineePage = 1;
  drawTraineeTable();
}

function drawTraineeTable() {
  const { q, batch, status } = State.traineeFilter;
  let trainees = DB.trainees;

  if (q)      trainees = trainees.filter(t =>
    `${t.firstName} ${t.lastName} ${t.id} ${t.contact}`.toLowerCase().includes(q.toLowerCase()));
  if (batch)  trainees = trainees.filter(t => t.batch === batch);
  if (status) trainees = trainees.filter(t => t.status === status);

  const total = trainees.length;
  const pages = Math.ceil(total / PER_PAGE);
  const page  = Math.min(State.traineePage, Math.max(1, pages));
  State.traineePage = page;
  const slice = trainees.slice((page-1)*PER_PAGE, page*PER_PAGE);

  document.getElementById('trainee-count').textContent =
    `Showing ${slice.length} of ${total} trainees`;

  const tbody = document.getElementById('trainee-tbody');
  if (!slice.length) {
    tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state">
      <div class="empty-icon">🔍</div>
      <h3>No trainees found</h3>
      <p>Try adjusting your search or filter criteria.</p>
    </div></td></tr>`;
  } else {
    tbody.innerHTML = slice.map(t => {
      const badge = statusBadge(t.status);
      const isAdmin = ['Administrator','Registrar'].includes(State.user?.role || 'Administrator');
      return `<tr>
        <td><input type="checkbox" style="accent-color:var(--navy)"></td>
        <td class="td-id">${t.id}</td>
        <td class="td-name">${t.firstName} ${t.lastName}</td>
        <td>${t.batch}</td>
        <td style="max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${t.course}">${t.course}</td>
        <td>${t.contact}</td>
        <td>${badge}</td>
        <td>
          <div class="action-btns">
            <button class="btn-icon-only" data-tip="View Profile" onclick="viewProfile('${t.id}')">👁️</button>
            ${isAdmin ? `<button class="btn-icon-only" data-tip="Edit" onclick="editTrainee('${t.id}')">✏️</button>
            <button class="btn-icon-only" data-tip="Delete" onclick="deleteTrainee('${t.id}')">🗑️</button>` : ''}
          </div>
        </td>
      </tr>`;
    }).join('');
  }

  // Pagination
  const pag = document.getElementById('trainee-pagination');
  if (pages <= 1) { pag.innerHTML = ''; return; }
  let html = `<span class="page-info">Page ${page} of ${pages}</span>`;
  html += `<button class="page-btn" onclick="traineeGoPage(${page-1})" ${page===1?'disabled':''}>‹</button>`;
  for (let i=1;i<=pages;i++) {
    if (i===1||i===pages||Math.abs(i-page)<=1) {
      html += `<button class="page-btn ${i===page?'active':''}" onclick="traineeGoPage(${i})">${i}</button>`;
    } else if (Math.abs(i-page)===2) {
      html += `<span style="padding:0 .3rem;color:var(--text-faint)">…</span>`;
    }
  }
  html += `<button class="page-btn" onclick="traineeGoPage(${page+1})" ${page===pages?'disabled':''}>›</button>`;
  pag.innerHTML = html;
}

function traineeGoPage(p) { State.traineePage = p; drawTraineeTable(); }

function statusBadge(s) {
  const map = {
    'Verified':'badge-verified','Incomplete':'badge-incomplete',
    'Draft':'badge-draft','Submitted':'badge-submitted',
    'Active':'badge-active','Published':'badge-published',
    'Updated':'badge-updated','Ready':'badge-ready',
    'Attention':'badge-attention'
  };
  return `<span class="badge ${map[s]||'badge-draft'}">${s}</span>`;
}

// View profile → navigate
function viewProfile(id) {
  State.profileView = id;
  State.instrTab = 'trainees';
  navTo('profiles');
  setTimeout(() => showProfileDetail(id), 100);
}

// ── Add/Edit Trainee Form ──────────────────────────────────
function openAddTrainee(editId) {
  const panel = document.getElementById('trainee-panel');
  const title = document.getElementById('trainee-panel-title');
  const form  = document.getElementById('trainee-form');
  form.reset();
  form.querySelectorAll('.field-input').forEach(f=>f.classList.remove('error'));
  form.querySelectorAll('.field-error').forEach(f=>f.classList.remove('show'));
  document.getElementById('dup-warning').classList.remove('show');
  document.getElementById('doc-list').innerHTML = buildDocChecklist({});
  document.getElementById('trainee-form').dataset.editId = '';

  if (editId) {
    const t = DB.trainees.find(x => x.id === editId);
    if (!t) return;
    title.textContent = 'Edit Trainee';
    form.dataset.editId = editId;
    // Fill personal
    document.getElementById('f-first').value   = t.firstName;
    document.getElementById('f-middle').value  = t.middleName;
    document.getElementById('f-last').value    = t.lastName;
    document.getElementById('f-dob').value     = t.dob;
    document.getElementById('f-gender').value  = t.gender;
    document.getElementById('f-civil').value   = t.civil;
    document.getElementById('f-contact').value = t.contact;
    document.getElementById('f-email').value   = t.email;
    document.getElementById('f-address').value = t.address;
    document.getElementById('f-brgy').value    = t.barangay;
    document.getElementById('f-mun').value     = t.municipality;
    document.getElementById('f-prov').value    = t.province;
    // Fill training
    document.getElementById('f-tesda').value   = t.tesda;
    document.getElementById('f-batch').value   = t.batch;
    document.getElementById('f-course').value  = t.course;
    document.getElementById('f-start').value   = t.startDate;
    document.getElementById('f-end').value     = t.endDate;
    document.getElementById('f-trainer').value = t.trainer;
    // Docs
    document.getElementById('doc-list').innerHTML = buildDocChecklist(t.docs);
  } else {
    title.textContent = 'Add New Trainee';
  }
  openPanel('trainee-panel');
}
window.editTrainee = openAddTrainee;

function buildDocChecklist(docs) {
  const items = [
    { key:'birthCert',        label:'Birth Certificate' },
    { key:'validId',          label:'Valid ID (Government-issued)' },
    { key:'barangayClearance',label:'Barangay Clearance' },
    { key:'medical',          label:'Medical Certificate' },
    { key:'photo',            label:'2x2 ID Photo' },
    { key:'tesdaForm',        label:'TESDA Registration Form' },
  ];
  return items.map(d => `
    <div class="doc-item ${docs[d.key]?'checked':''}" id="doc-wrap-${d.key}">
      <label for="doc-${d.key}">
        <span>${docs[d.key]?'✅':'📄'}</span>
        ${d.label}
      </label>
      <label class="doc-toggle">
        <input type="checkbox" id="doc-${d.key}" name="${d.key}" ${docs[d.key]?'checked':''} onchange="updateDocItem(this)">
        <span class="doc-toggle-slider"></span>
      </label>
    </div>
  `).join('');
}
window.updateDocItem = function(input) {
  const wrap = input.closest('.doc-item');
  const icon = wrap.querySelector('label span');
  if (input.checked) { wrap.classList.add('checked');   icon.textContent = '✅'; }
  else               { wrap.classList.remove('checked'); icon.textContent = '📄'; }
};

function validateTraineeForm() {
  let ok = true;
  const req = ['f-first','f-last','f-dob','f-contact','f-address','f-brgy','f-mun','f-prov','f-batch','f-course'];
  req.forEach(id => {
    const el = document.getElementById(id);
    const err = document.getElementById(id + '-err');
    if (!el.value.trim()) {
      el.classList.add('error');
      if (err) { err.textContent = 'This field is required.'; err.classList.add('show'); }
      ok = false;
    } else {
      el.classList.remove('error');
      if (err) err.classList.remove('show');
    }
  });
  // Contact format
  const contact = document.getElementById('f-contact');
  const contactErr = document.getElementById('f-contact-err');
  if (contact.value && !/^09\d{9}$/.test(contact.value)) {
    contact.classList.add('error');
    if (contactErr) { contactErr.textContent = 'Format must be 09XXXXXXXXX (11 digits).'; contactErr.classList.add('show'); }
    ok = false;
  }
  return ok;
}

function checkDuplicate(first, last, contact, editId) {
  return DB.trainees.some(t =>
    t.id !== editId &&
    t.firstName.toLowerCase() === first.toLowerCase() &&
    t.lastName.toLowerCase()  === last.toLowerCase()  &&
    t.contact === contact
  );
}

function collectDocs() {
  const keys = ['birthCert','validId','barangayClearance','medical','photo','tesdaForm'];
  const docs = {};
  keys.forEach(k => { docs[k] = document.getElementById('doc-'+k)?.checked || false; });
  return docs;
}

function saveTrainee(status) {
  if (!validateTraineeForm()) {
    toast('Validation Error', 'Please fill in all required fields.', 'error');
    return;
  }
  const editId = document.getElementById('trainee-form').dataset.editId;
  const first   = document.getElementById('f-first').value.trim();
  const last    = document.getElementById('f-last').value.trim();
  const contact = document.getElementById('f-contact').value.trim();

  if (!State.isOnline && status === 'Submitted') {
    toast('Offline Mode', 'Form queued for sync when online.', 'warning');
    return;
  }

  // Duplicate check
  if (!editId && checkDuplicate(first, last, contact, '')) {
    document.getElementById('dup-warning').classList.add('show');
    State.dupWarning = true;
    // still allow save with warning
  }

  const trainees = DB.trainees;
  const now = new Date().toISOString().split('T')[0];
  const trainee = {
    id: editId || 'T-'+now.replace(/-/g,'').slice(0,8)+'-'+String(trainees.length+1).padStart(3,'0'),
    firstName:    first,
    middleName:   document.getElementById('f-middle').value.trim(),
    lastName:     last,
    dob:          document.getElementById('f-dob').value,
    gender:       document.querySelector('input[name="f-gender"]:checked')?.value || 'Male',
    civil:        document.getElementById('f-civil').value,
    contact,
    email:        document.getElementById('f-email').value.trim(),
    address:      document.getElementById('f-address').value.trim(),
    barangay:     document.getElementById('f-brgy').value.trim(),
    municipality: document.getElementById('f-mun').value.trim(),
    province:     document.getElementById('f-prov').value.trim(),
    tesda:        document.getElementById('f-tesda').value.trim(),
    batch:        document.getElementById('f-batch').value,
    course:       document.getElementById('f-course').value,
    startDate:    document.getElementById('f-start').value,
    endDate:      document.getElementById('f-end').value,
    trainer:      document.getElementById('f-trainer').value,
    status,
    docs:         collectDocs(),
    createdAt:    editId ? (trainees.find(t=>t.id===editId)?.createdAt || now) : now,
    updatedAt:    now,
  };

  if (editId) {
    const idx = trainees.findIndex(t=>t.id===editId);
    if (idx>=0) trainees[idx] = trainee;
  } else {
    trainees.unshift(trainee);
  }
  DB.saveTrainees(trainees);
  closePanel('trainee-panel');
  drawTraineeTable();
  toast(editId?'Record Updated':'Trainee Added',
    editId ? `${first} ${last} has been updated.` : `${first} ${last} added successfully.`,
    'success');
}

function deleteTrainee(id) {
  showConfirm('Are you sure you want to delete this trainee record? This action cannot be undone.', () => {
    const trainees = DB.trainees.filter(t => t.id !== id);
    DB.saveTrainees(trainees);
    drawTraineeTable();
    toast('Deleted', 'Trainee record removed.', 'warning');
  });
}
window.deleteTrainee = deleteTrainee;

// ═══════════════════════════════════════════════════════════
// PROFILES & RECORDS
// ═══════════════════════════════════════════════════════════
function renderProfiles() {
  setBreadcrumbs(['Home','Profiles & Records']);
  switchProfileTab(State.instrTab || 'trainees');
  if (State.profileView) {
    setTimeout(() => showProfileDetail(State.profileView), 150);
  }
}

function switchProfileTab(tab) {
  State.instrTab = tab;
  document.querySelectorAll('#profiles-tab-btns .tab-btn').forEach(b =>
    b.classList.toggle('active', b.dataset.tab === tab));
  document.getElementById('trainees-grid').style.display = tab==='trainees'?'':'none';
  document.getElementById('instructors-grid').style.display = tab==='instructors'?'':'none';

  if (tab === 'trainees') renderTraineeCards();
  else renderInstructorCards();
}
window.switchProfileTab = switchProfileTab;

function renderTraineeCards() {
  const grid = document.getElementById('trainees-grid');
  const trainees = DB.trainees;
  grid.innerHTML = trainees.map(t => {
    const pct = docPct(t.docs);
    const cnt = docCount(t.docs);
    const col = BATCH_COLORS[t.batch] || '#0B1F4B';
    const fillCls = pctFill(pct);
    return `<div class="profile-card">
      <div class="profile-avatar" style="background:${col}">${initials(t.firstName,t.lastName)}</div>
      <h4>${t.firstName} ${t.lastName}</h4>
      <p class="p-meta">${t.batch} · ${t.course.split(' ').slice(0,3).join(' ')}…</p>
      ${statusBadge(t.status)}
      <div class="progress-wrap mt-1">
        <div class="progress-label"><span>Documents</span><span>${cnt}/6 (${pct}%)</span></div>
        <div class="progress-bar"><div class="progress-fill ${fillCls}" style="width:${pct}%"></div></div>
      </div>
      <button class="btn btn-primary btn-sm mt-1 full-width" onclick="showProfileDetail('${t.id}')">View Profile</button>
    </div>`;
  }).join('');
}
window.showProfileDetail = function(id) {
  State.profileView = id;
  const t = DB.trainees.find(x => x.id === id);
  if (!t) return;
  setBreadcrumbs(['Home','Profiles & Records', `${t.firstName} ${t.lastName}`]);
  const detail = document.getElementById('profile-detail-wrap');
  detail.style.display = 'block';
  document.getElementById('trainees-grid').style.display = 'none';
  document.getElementById('instructors-grid').style.display = 'none';
  document.getElementById('profiles-tab-btns').style.display = 'none';

  const col = BATCH_COLORS[t.batch] || '#0B1F4B';
  const pct = docPct(t.docs);
  document.getElementById('profile-detail-wrap').innerHTML = `
    <div class="profile-detail">
      <div class="profile-hero">
        <div class="profile-hero-avatar" style="background:${col}">${initials(t.firstName,t.lastName)}</div>
        <div class="profile-hero-info">
          <h2>${t.firstName} ${t.middleName} ${t.lastName}</h2>
          <p>${t.batch} · ${t.course} · ${statusBadge(t.status)}</p>
        </div>
        <div style="margin-left:auto;display:flex;gap:.75rem;flex-wrap:wrap">
          <button class="btn btn-secondary btn-sm" onclick="editTrainee('${t.id}');navTo('trainee_intake')">✏️ Edit</button>
          <button class="btn btn-secondary btn-sm" onclick="closeProfileDetail()">← Back</button>
        </div>
      </div>
      <div class="profile-tabs" id="prof-tabs">
        <div class="profile-tab active" data-ptab="personal" onclick="switchPTab('personal')">Personal Info</div>
        <div class="profile-tab" data-ptab="training" onclick="switchPTab('training')">Training Details</div>
        <div class="profile-tab" data-ptab="documents" onclick="switchPTab('documents')">Documents (${docCount(t.docs)}/6)</div>
        <div class="profile-tab" data-ptab="activity" onclick="switchPTab('activity')">Activity Log</div>
      </div>
      <div class="profile-tab-body" id="prof-tab-body">
        ${renderProfileTab(t, 'personal')}
      </div>
    </div>`;
  State.profileTab = 'personal';
};
window.switchPTab = function(tab) {
  State.profileTab = tab;
  document.querySelectorAll('#prof-tabs .profile-tab').forEach(b => b.classList.toggle('active', b.dataset.ptab===tab));
  const t = DB.trainees.find(x => x.id === State.profileView);
  document.getElementById('prof-tab-body').innerHTML = renderProfileTab(t, tab);
};
function renderProfileTab(t, tab) {
  if (tab === 'personal') return `
    <div class="info-grid">
      <div class="info-field"><div class="f-label">First Name</div><div class="f-val">${t.firstName}</div></div>
      <div class="info-field"><div class="f-label">Middle Name</div><div class="f-val">${t.middleName||'—'}</div></div>
      <div class="info-field"><div class="f-label">Last Name</div><div class="f-val">${t.lastName}</div></div>
      <div class="info-field"><div class="f-label">Date of Birth</div><div class="f-val">${fmt(t.dob)}</div></div>
      <div class="info-field"><div class="f-label">Gender</div><div class="f-val">${t.gender}</div></div>
      <div class="info-field"><div class="f-label">Civil Status</div><div class="f-val">${t.civil}</div></div>
      <div class="info-field"><div class="f-label">Contact No.</div><div class="f-val">${t.contact}</div></div>
      <div class="info-field"><div class="f-label">Email</div><div class="f-val">${t.email||'—'}</div></div>
      <div class="info-field" style="grid-column:1/-1"><div class="f-label">Address</div><div class="f-val">${t.address}</div></div>
      <div class="info-field"><div class="f-label">Barangay</div><div class="f-val">${t.barangay}</div></div>
      <div class="info-field"><div class="f-label">Municipality</div><div class="f-val">${t.municipality}</div></div>
      <div class="info-field"><div class="f-label">Province</div><div class="f-val">${t.province}</div></div>
    </div>`;
  if (tab === 'training') return `
    <div class="info-grid">
      <div class="info-field"><div class="f-label">TESDA Reg. No.</div><div class="f-val">${t.tesda||'—'}</div></div>
      <div class="info-field"><div class="f-label">Batch</div><div class="f-val">${t.batch}</div></div>
      <div class="info-field" style="grid-column:1/-1"><div class="f-label">Course / Qualification</div><div class="f-val">${t.course}</div></div>
      <div class="info-field"><div class="f-label">Training Start Date</div><div class="f-val">${fmt(t.startDate)}</div></div>
      <div class="info-field"><div class="f-label">Training End Date</div><div class="f-val">${fmt(t.endDate)}</div></div>
      <div class="info-field"><div class="f-label">Trainer Assigned</div><div class="f-val">${t.trainer}</div></div>
      <div class="info-field"><div class="f-label">Status</div><div class="f-val">${statusBadge(t.status)}</div></div>
    </div>`;
  if (tab === 'documents') {
    const items = [
      {key:'birthCert',label:'Birth Certificate'},
      {key:'validId',label:'Valid ID'},
      {key:'barangayClearance',label:'Barangay Clearance'},
      {key:'medical',label:'Medical Certificate'},
      {key:'photo',label:'2x2 ID Photo'},
      {key:'tesdaForm',label:'TESDA Registration Form'}
    ];
    return `<div class="doc-checklist">
      ${items.map(d=>`
        <div class="doc-item ${t.docs[d.key]?'checked':''}">
          <label><span>${t.docs[d.key]?'✅':'📄'}</span> ${d.label}</label>
          <button class="btn btn-secondary btn-sm">Upload</button>
        </div>`).join('')}
    </div>
    <div style="margin-top:1rem;font-size:.82rem;color:var(--text-muted)">
      Document Completeness: <strong>${docPct(t.docs)}%</strong> (${docCount(t.docs)}/6)
    </div>`;
  }
  if (tab === 'activity') return `
    <div class="activity-timeline">
      <div class="timeline-item"><span class="timeline-dot"></span><div class="timeline-content"><p>Record created by Administrator</p><time>${fmt(t.createdAt)}</time></div></div>
      ${t.docs.birthCert?`<div class="timeline-item"><span class="timeline-dot"></span><div class="timeline-content"><p>Document added: Birth Certificate</p><time>${fmt(t.createdAt)}</time></div></div>`:''}
      <div class="timeline-item"><span class="timeline-dot"></span><div class="timeline-content"><p>Profile updated by Registrar</p><time>${fmt(t.updatedAt)}</time></div></div>
      <div class="timeline-item"><span class="timeline-dot"></span><div class="timeline-content"><p>Status changed to ${t.status}</p><time>${fmt(t.updatedAt)}</time></div></div>
    </div>`;
  return '';
}
window.closeProfileDetail = function() {
  State.profileView = null;
  document.getElementById('profile-detail-wrap').style.display = 'none';
  document.getElementById('profile-detail-wrap').innerHTML = '';
  document.getElementById('profiles-tab-btns').style.display = '';
  switchProfileTab(State.instrTab);
};

function renderInstructorCards() {
  const grid = document.getElementById('instructors-grid');
  grid.innerHTML = SEED_INSTRUCTORS.map(i => `
    <div class="profile-card">
      <div class="profile-avatar" style="background:var(--teal)">${initials(i.firstName,i.lastName)}</div>
      <h4>${i.firstName} ${i.lastName}</h4>
      <p class="p-meta">${i.qualification}</p>
      ${statusBadge(i.status)}
      <div style="margin-top:.75rem;font-size:.78rem;color:var(--text-muted);text-align:left;width:100%">
        <strong>Assigned Courses:</strong><br>
        ${i.assignedCourses.map(c=>`• ${c}`).join('<br>')}
      </div>
    </div>`).join('');
}

// ═══════════════════════════════════════════════════════════
// ANNOUNCEMENTS
// ═══════════════════════════════════════════════════════════
let announceFilter = 'All';
function renderAnnouncements() {
  setBreadcrumbs(['Home','Announcements']);
  const isEditor = ['Administrator','Focal Person'].includes(State.user?.role||'Administrator');
  document.getElementById('post-announce-btn').style.display = isEditor ? '' : 'none';
  drawAnnouncements();
}
function drawAnnouncements() {
  let list = DB.announcements;
  if (announceFilter !== 'All') {
    list = list.filter(a => a.category.toLowerCase().includes(announceFilter.toLowerCase()));
  }
  const container = document.getElementById('announce-list');
  if (!list.length) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">📢</div><h3>No announcements</h3><p>No announcements match this filter.</p></div>`;
    return;
  }
  const isEditor = ['Administrator','Focal Person'].includes(State.user?.role||'Administrator');
  container.innerHTML = list.map(a => {
    const catBadge = { Schedule:'badge-schedule', Deadline:'badge-deadline', General:'badge-general', 'Important Notice':'badge-notice' }[a.category]||'badge-draft';
    const preview  = a.message.length>160 ? a.message.slice(0,160)+'…' : a.message;
    return `<div class="announce-card">
      ${a.priority==='Urgent'?'<div class="urgent-ribbon">URGENT</div>':''}
      <div class="announce-card-head">
        <span class="badge ${catBadge} announce-cat-badge">${a.category}</span>
        <h4>${a.title}</h4>
        ${a.priority==='Urgent'?'<span class="badge badge-incomplete" style="flex-shrink:0">🔴 Urgent</span>':''}
      </div>
      <p class="announce-preview">${preview}${a.message.length>160?` <span class="read-more" onclick="readMore('${a.id}')">Read more</span>`:''}
      </p>
      <div class="announce-footer">
        <span>📌 ${a.postedBy}</span>
        <span>🕒 ${new Date(a.postedAt).toLocaleString('en-PH',{dateStyle:'medium',timeStyle:'short'})}</span>
        <div class="announce-audience">${a.audience.map(x=>`<span class="audience-tag">${x}</span>`).join('')}</div>
        ${isEditor?`
        <div style="display:flex;gap:.4rem;margin-left:auto">
          <button class="btn-icon-only btn-sm" data-tip="Edit" onclick="editAnnounce('${a.id}')">✏️</button>
          <button class="btn-icon-only btn-sm" data-tip="Delete" onclick="deleteAnnounce('${a.id}')">🗑️</button>
        </div>`:''}
      </div>
    </div>`;
  }).join('');
}
window.readMore = function(id) {
  const a = DB.announcements.find(x=>x.id===id);
  if (!a) return;
  document.getElementById('read-more-title').textContent = a.title;
  document.getElementById('read-more-body').textContent  = a.message;
  openModal('read-more-modal');
};
window.editAnnounce = function(id) {
  const a = DB.announcements.find(x=>x.id===id);
  if (!a) return;
  State.editAnnounce = id;
  openAnnounceForm();
  setTimeout(() => {
    document.getElementById('a-title').value    = a.title;
    document.getElementById('a-category').value = a.category;
    document.getElementById('a-msg').value       = a.message;
    document.getElementById('a-priority').value  = a.priority;
    // audience checkboxes
    document.querySelectorAll('#a-audience .check-pill').forEach(pill => {
      const val = pill.querySelector('input').value;
      pill.classList.toggle('checked', a.audience.includes(val));
      pill.querySelector('input').checked = a.audience.includes(val);
    });
  }, 100);
};
window.deleteAnnounce = function(id) {
  showConfirm('Delete this announcement? This cannot be undone.', () => {
    const list = DB.announcements.filter(a=>a.id!==id);
    DB.saveAnnouncements(list);
    drawAnnouncements();
    toast('Deleted','Announcement removed.','warning');
  });
};
function openAnnounceForm() {
  State.announceFormOpen = true;
  document.getElementById('announce-form-panel').classList.add('open');
  if (!State.editAnnounce) {
    document.getElementById('announce-form').reset();
    document.querySelectorAll('#a-audience .check-pill').forEach(p=>{p.classList.remove('checked');p.querySelector('input').checked=false;});
  }
}
window.openAnnounceForm = openAnnounceForm;
function closeAnnounceForm() {
  State.announceFormOpen = false;
  State.editAnnounce = null;
  document.getElementById('announce-form-panel').classList.remove('open');
}
window.closeAnnounceForm = closeAnnounceForm;
function postAnnouncement() {
  if (!State.isOnline) { toast('Offline', 'Cannot post while offline.','warning'); return; }
  const title    = document.getElementById('a-title').value.trim();
  const category = document.getElementById('a-category').value;
  const msg      = document.getElementById('a-msg').value.trim();
  const priority = document.getElementById('a-priority').value;
  const audience = [...document.querySelectorAll('#a-audience .check-pill.checked')]
    .map(p=>p.querySelector('input').value);
  if (!title||!msg) { toast('Error','Title and message are required.','error'); return; }
  const list = DB.announcements;
  if (State.editAnnounce) {
    const idx = list.findIndex(a=>a.id===State.editAnnounce);
    if (idx>=0) {
      list[idx] = {...list[idx], title, category, message:msg, priority, audience: audience.length?audience:['All Trainees'], edited:true, postedAt:new Date().toISOString()};
    }
  } else {
    list.unshift({
      id:'A-'+Date.now(), title, category, message:msg, priority,
      audience: audience.length?audience:['All Trainees'],
      postedBy: State.user?.role||'Administrator',
      postedAt: new Date().toISOString(), edited:false
    });
  }
  DB.saveAnnouncements(list);
  closeAnnounceForm();
  drawAnnouncements();
  toast(State.editAnnounce?'Updated':'Posted','Announcement published successfully.','success');
}
window.postAnnouncement = postAnnouncement;
function filterAnnounce(cat) {
  announceFilter = cat;
  document.querySelectorAll('#announce-filter-tabs .tab-btn').forEach(b=>b.classList.toggle('active',b.dataset.cat===cat));
  drawAnnouncements();
}
window.filterAnnounce = filterAnnounce;

// ═══════════════════════════════════════════════════════════
// SCHEDULE COORDINATION
// ═══════════════════════════════════════════════════════════
function renderSchedule() {
  setBreadcrumbs(['Home','Schedule Coordination']);
  drawScheduleView();
}
function switchSchView(v) {
  State.schView = v;
  document.querySelectorAll('.view-btn').forEach(b=>b.classList.toggle('active',b.dataset.view===v));
  document.getElementById('cal-section').style.display  = v==='month'?'':'none';
  document.getElementById('list-section').style.display = v!=='month'?'':'none';
  if (v==='month') buildCalendar(State.schMonth);
  else drawScheduleTable();
}
window.switchSchView = switchSchView;

function drawScheduleView() {
  const v = State.schView;
  document.getElementById('cal-section').style.display  = v==='month'?'':'none';
  document.getElementById('list-section').style.display = v!=='month'?'':'none';
  if (v==='month') buildCalendar(State.schMonth);
  else drawScheduleTable();
}

function drawScheduleTable() {
  const schedules = DB.schedules;
  const tbody = document.getElementById('schedule-tbody');
  const typeColor = { Assessment:'badge-draft', Orientation:'badge-submitted', Training:'badge-published', Intake:'badge-draft', Event:'badge-verified' };
  tbody.innerHTML = schedules.map(s => `
    <tr>
      <td class="td-name">${s.title}</td>
      <td>${s.batch}</td>
      <td>${fmt(s.date)}</td>
      <td>${s.time}</td>
      <td>${s.venue}</td>
      <td>${s.trainer}</td>
      <td><span class="badge ${typeColor[s.type]||'badge-draft'}">${s.type}</span></td>
      <td>${statusBadge(s.status)}</td>
      <td>
        <div class="action-btns">
          <button class="btn-icon-only btn-sm" data-tip="Edit" onclick="editScheduleItem('${s.id}')">✏️</button>
          <button class="btn-icon-only btn-sm" data-tip="Delete" onclick="deleteScheduleItem('${s.id}')">🗑️</button>
        </div>
      </td>
    </tr>`).join('');
}
window.editScheduleItem = function(id) {
  const s = DB.schedules.find(x=>x.id===id);
  if (!s) return;
  State.editSchedule = id;
  document.getElementById('sch-title').value    = s.title;
  document.getElementById('sch-batch').value    = s.batch;
  document.getElementById('sch-date').value     = s.date;
  document.getElementById('sch-time').value     = s.time;
  document.getElementById('sch-duration').value = s.duration;
  document.getElementById('sch-venue').value    = s.venue;
  document.getElementById('sch-trainer').value  = s.trainer;
  document.getElementById('sch-type').value     = s.type;
  document.getElementById('sch-notes').value    = s.notes;
  openModal('schedule-modal');
};
window.deleteScheduleItem = function(id) {
  showConfirm('Delete this schedule entry?', () => {
    const list = DB.schedules.filter(s=>s.id!==id);
    DB.saveSchedules(list);
    drawScheduleTable();
    toast('Deleted','Schedule entry removed.','warning');
  });
};
function saveSchedule() {
  const title   = document.getElementById('sch-title').value.trim();
  const batch   = document.getElementById('sch-batch').value;
  const date    = document.getElementById('sch-date').value;
  const time    = document.getElementById('sch-time').value;
  if (!title||!batch||!date||!time) { toast('Error','Title, batch, date and time are required.','error'); return; }

  // Conflict detection
  const scheds = DB.schedules;
  const conflict = scheds.find(s => s.id!==State.editSchedule && s.batch===batch && s.date===date && s.time===time);
  if (conflict) {
    toast('Schedule Conflict', `⚠️ ${batch} already has "${conflict.title}" on this date/time.`, 'warning');
    return;
  }

  const entry = {
    id:       State.editSchedule || 'S-'+Date.now(),
    title,
    batch,
    date,
    time,
    duration: document.getElementById('sch-duration').value,
    venue:    document.getElementById('sch-venue').value.trim() || '—',
    trainer:  document.getElementById('sch-trainer').value.trim() || '—',
    type:     document.getElementById('sch-type').value,
    status:   'Published',
    notes:    document.getElementById('sch-notes').value.trim(),
  };
  if (State.editSchedule) {
    const idx = scheds.findIndex(s=>s.id===State.editSchedule);
    if (idx>=0) scheds[idx]=entry;
  } else {
    scheds.push(entry);
  }
  DB.saveSchedules(scheds);
  closeModal('schedule-modal');
  State.editSchedule = null;
  drawScheduleTable();
  toast(State.editSchedule?'Updated':'Saved','Schedule entry saved.','success');
}
window.saveSchedule = saveSchedule;

// Calendar
function buildCalendar(monthDate) {
  const cal = document.getElementById('cal-grid');
  if (!cal) return;
  const year  = monthDate.getFullYear();
  const month = monthDate.getMonth();
  document.getElementById('cal-month-label').textContent =
    monthDate.toLocaleDateString('en-PH', {month:'long',year:'numeric'});

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month+1, 0).getDate();
  const today = new Date();

  let html = '';
  // Day headers
  ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(d => {
    html += `<div class="cal-day-header">${d}</div>`;
  });

  // Blank cells before first day
  for (let i=0; i<firstDay; i++) html += `<div class="cal-cell other-month"></div>`;

  const scheds = DB.schedules;
  for (let d=1; d<=daysInMonth; d++) {
    const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const isToday = today.getFullYear()===year && today.getMonth()===month && today.getDate()===d;
    const events  = scheds.filter(s => s.date === dateStr);
    const typeClass = { Assessment:'green', Orientation:'orange', Training:'blue', Intake:'blue', Event:'orange' };
    const evHTML = events.slice(0,2).map(e=>`<div class="cal-event ${typeClass[e.type]||'blue'}">${e.batch}</div>`).join('');
    html += `<div class="cal-cell ${isToday?'today':''}" onclick="showCalDay('${dateStr}')">
      <span class="cal-date">${d}</span>
      ${evHTML}
      ${events.length>2?`<div class="cal-event blue">+${events.length-2} more</div>`:''}
    </div>`;
  }
  cal.innerHTML = html;
}
window.showCalDay = function(dateStr) {
  const events = DB.schedules.filter(s=>s.date===dateStr);
  if (!events.length) return;
  document.getElementById('cal-day-title').textContent = fmt(dateStr);
  document.getElementById('cal-day-list').innerHTML = events.map(e=>`
    <div class="timeline-item">
      <span class="timeline-dot"></span>
      <div class="timeline-content">
        <p><strong>${e.title}</strong> — ${e.batch}</p>
        <p style="font-size:.82rem;color:var(--text-muted)">${e.time} · ${e.venue} · ${e.trainer}</p>
        <time>${e.notes}</time>
      </div>
    </div>`).join('');
  openModal('cal-day-modal');
};
window.calPrev = function() { State.schMonth = new Date(State.schMonth.getFullYear(), State.schMonth.getMonth()-1); buildCalendar(State.schMonth); };
window.calNext = function() { State.schMonth = new Date(State.schMonth.getFullYear(), State.schMonth.getMonth()+1); buildCalendar(State.schMonth); };

// ═══════════════════════════════════════════════════════════
// REPORT READINESS
// ═══════════════════════════════════════════════════════════
function renderReport() {
  setBreadcrumbs(['Home','Report Readiness']);
  // Ring chart
  const circ = 2 * Math.PI * 45;
  const pct  = 77;
  const offset = circ - (pct/100)*circ;
  document.getElementById('ring-dash').style.strokeDasharray  = `${circ}`;
  document.getElementById('ring-dash').style.strokeDashoffset = `${offset}`;

  // Batch table
  const tbody = document.getElementById('batch-tbody');
  tbody.innerHTML = BATCH_SUMMARY.map(b => {
    const statusIcon = {Ready:'✅',Attention:'⚠️',Incomplete:'🔴'}[b.status]||'—';
    const fillCls    = pctFill(b.pct);
    return `<tr>
      <td class="td-name">${b.batch}</td>
      <td>${b.total}</td>
      <td style="color:var(--green);font-weight:700">${b.complete}</td>
      <td style="color:var(--red);font-weight:700">${b.incomplete}</td>
      <td>
        <div style="display:flex;align-items:center;gap:.6rem">
          <div class="progress-bar" style="width:80px">
            <div class="progress-fill ${fillCls}" style="width:${b.pct}%"></div>
          </div>
          <span style="font-size:.82rem;font-weight:700">${b.pct}%</span>
        </div>
      </td>
      <td><span class="batch-status-icon">${statusIcon}</span> ${statusBadge(b.status)}</td>
    </tr>`;
  }).join('');

  // Accordion for missing docs
  const acc = document.getElementById('missing-docs-acc');
  acc.innerHTML = BATCH_SUMMARY.map(b => {
    const trainees = DB.trainees.filter(t=>t.batch===b.batch&&docPct(t.docs)<100);
    if (!trainees.length) return '';
    return `<div class="accordion-item">
      <div class="accordion-head" onclick="toggleAccordion(this)">
        <span>${b.batch}</span>
        <span class="badge badge-incomplete">${trainees.length} trainees</span>
        <span class="accordion-arrow">›</span>
      </div>
      <div class="accordion-body">
        <table style="width:100%">
          <thead><tr><th>Trainee</th><th>Missing Documents</th><th>Completeness</th></tr></thead>
          <tbody>
            ${trainees.map(t=>{
              const missing = Object.entries(t.docs).filter(([,v])=>!v).map(([k])=>({
                birthCert:'Birth Cert',validId:'Valid ID',barangayClearance:'Brgy. Clearance',
                medical:'Medical Cert',photo:'2x2 Photo',tesdaForm:'TESDA Form'
              }[k]||k));
              const pct2=docPct(t.docs);
              return `<tr>
                <td class="td-name">${t.firstName} ${t.lastName}</td>
                <td style="font-size:.8rem;color:var(--red)">${missing.join(', ')||'—'}</td>
                <td>
                  <div style="display:flex;align-items:center;gap:.5rem">
                    <div class="progress-bar" style="width:60px"><div class="progress-fill ${pctFill(pct2)}" style="width:${pct2}%"></div></div>
                    <span style="font-size:.78rem">${pct2}%</span>
                  </div>
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
  }).join('');
}
window.toggleAccordion = function(head) {
  const item = head.parentElement;
  item.classList.toggle('open');
};
function exportCSV() {
  const trainees = DB.trainees;
  const rows = [['ID','Name','Batch','Course','Status','Document %','Contact']];
  trainees.forEach(t=>rows.push([t.id,`${t.firstName} ${t.lastName}`,t.batch,t.course,t.status,docPct(t.docs)+'%',t.contact]));
  const csv  = rows.map(r=>r.map(c=>`"${c}"`).join(',')).join('\n');
  const blob = new Blob([csv],{type:'text/csv'});
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download='TESDAConnect_Report.csv'; a.click();
  URL.revokeObjectURL(url);
  toast('Exported','Report CSV downloaded.','success');
}
window.exportCSV = exportCSV;
function exportPDF() { window.print(); }
window.exportPDF = exportPDF;

// ═══════════════════════════════════════════════════════════
// SETTINGS
// ═══════════════════════════════════════════════════════════
function renderSettings() {
  setBreadcrumbs(['Home','Settings']);
  document.getElementById('dark-toggle').checked = State.darkMode;
  document.getElementById('notif-toggle').checked = true;
}
function toggleDarkMode() {
  State.darkMode = !State.darkMode;
  document.documentElement.dataset.theme = State.darkMode ? 'dark' : 'light';
  localStorage.setItem('tesdaconnect_theme', State.darkMode ? 'dark' : 'light');
  // Re-render charts if on dashboard
  if (State.currentView === 'dashboard') {
    setTimeout(() => { renderEnrollmentChart(); renderDonutChart(); }, 100);
  }
  toast('Theme Changed', State.darkMode?'Dark mode enabled':'Light mode enabled','info');
}
window.toggleDarkMode = toggleDarkMode;

// ═══════════════════════════════════════════════════════════
// SKELETON LOADER
// ═══════════════════════════════════════════════════════════
function showSkeleton(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = `
    <div class="skel-row"></div><div class="skel-row w60"></div>
    <div class="skel-row w40"></div><div class="skel-row"></div>
    <div class="skel-row w60"></div>
  `;
}

// ═══════════════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  // Apply saved theme
  const savedTheme = localStorage.getItem('tesdaconnect_theme') || 'light';
  State.darkMode   = savedTheme === 'dark';
  document.documentElement.dataset.theme = savedTheme;

  initLogin();

  // Sidebar toggle (desktop & mobile)
  document.getElementById('menu-btn').addEventListener('click', () => {
    if (window.innerWidth <= 768) {
      document.getElementById('sidebar').classList.toggle('mobile-open');
    } else {
      document.body.classList.toggle('sidebar-collapsed');
    }
  });

  // Nav items
  document.querySelectorAll('.nav-item[data-view]').forEach(item => {
    item.addEventListener('click', () => navTo(item.dataset.view));
  });

  // Overlay click closes panels/modals
  document.getElementById('overlay').addEventListener('click', () => {
    document.querySelectorAll('.modal.open').forEach(m => m.classList.remove('open'));
    document.querySelectorAll('.side-panel.open').forEach(p => p.classList.remove('open'));
    document.getElementById('overlay').classList.remove('open');
    if (State.notifOpen) { toggleNotif(); }
    closeAnnounceForm();
  });

  // Online pill toggle
  document.getElementById('online-pill').addEventListener('click', toggleOnline);

  // Notifications
  document.getElementById('notif-btn').addEventListener('click', e => { e.stopPropagation(); toggleNotif(); });
  renderNotifications();

  // Mark all read
  document.getElementById('mark-all-read').addEventListener('click', markAllRead);

  // Logout
  document.getElementById('logout-btn').addEventListener('click', () => {
    showConfirm('Are you sure you want to sign out?', () => {
      document.getElementById('app').classList.remove('visible');
      document.getElementById('login-screen').style.cssText = '';
      document.getElementById('login-screen').classList.remove('visible');
      document.getElementById('landing-screen').classList.add('visible');
      document.getElementById('login-form').reset();
    });
  });

  // Trainee intake search & filter
  document.getElementById('trainee-search').addEventListener('input', e => {
    State.traineeFilter.q = e.target.value;
    State.traineePage = 1;
    if (State.currentView === 'trainee_intake') drawTraineeTable();
  });
  document.getElementById('trainee-batch-filter').addEventListener('change', e => {
    State.traineeFilter.batch = e.target.value;
    State.traineePage = 1;
    if (State.currentView === 'trainee_intake') drawTraineeTable();
  });
  document.getElementById('trainee-status-filter').addEventListener('change', e => {
    State.traineeFilter.status = e.target.value;
    State.traineePage = 1;
    if (State.currentView === 'trainee_intake') drawTraineeTable();
  });

  // Add trainee button
  document.getElementById('add-trainee-btn').addEventListener('click', () => openAddTrainee());

  // Audience checkboxes in announce form
  document.querySelectorAll('#a-audience .check-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      pill.classList.toggle('checked');
      pill.querySelector('input').checked = pill.classList.contains('checked');
    });
  });

  // Contact real-time validation
  document.getElementById('f-contact').addEventListener('input', function() {
    const err = document.getElementById('f-contact-err');
    if (this.value && !/^09\d{9}$/.test(this.value)) {
      this.classList.add('error');
      if(err){err.textContent='Format: 09XXXXXXXXX (11 digits)';err.classList.add('show');}
    } else {
      this.classList.remove('error');
      if(err) err.classList.remove('show');
    }
  });

  // Close notif on outside click
  document.addEventListener('click', e => {
    if (State.notifOpen && !e.target.closest('#notif-dropdown') && !e.target.closest('#notif-btn')) {
      State.notifOpen = false;
      document.getElementById('notif-dropdown').classList.remove('open');
    }
  });

  // Simulate service worker
  if ('serviceWorker' in navigator) {
    console.log('[TESDAConnect] PWA: Service Worker simulation active');
  }

  updateOnlineUI();
  setBreadcrumbs(['Home']);
  initLandingMockup();
});

// ═══════════════════════════════════════════════════════════
// LANDING PAGE INTERACTIVE LOGIC
// ═══════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════
// LANDING PAGE INTERACTIVE LOGIC
// ═══════════════════════════════════════════════════════════
const LandingState = {
  institution: 'mamburao',
  isOnline: true
};

const LANDING_DATA = {
  balli: {
    name: 'Balli School of Technology',
    stats: { trainees: '240+', batches: '8', courses: '12', label: 'Tech Courses', offline: '100%' },
    progress: '84%',
    checks: [
      { label: 'Double-Enrollment Rule', desc: 'No active overlapping registrations found', status: 'Passed', initials: 'DE', color: '#0B1F4B' },
      { label: 'Report Readiness Check', desc: 'MIS 03-02 registry format validated', status: 'Ready', initials: 'RR', color: '#7C3AED' },
      { label: 'Service Worker Cache', desc: 'LocalStorage synced with Balli Tech central DB', status: 'Active', initials: 'SW', color: '#0891B2' }
    ]
  },
  mamburao: {
    name: 'Mamburao Integrated Farm',
    stats: { trainees: '0', batches: '0', courses: '0', label: 'Agro Courses', offline: '0%' },
    progress: '0%',
    checks: [
      { label: 'Double-Enrollment Rule', desc: 'No trainees registered yet', status: 'Inactive', initials: 'DE', color: '#15803D' },
      { label: 'Report Readiness Check', desc: 'Registry database is currently empty', status: 'Empty', initials: 'RR', color: '#C2410C' },
      { label: 'Service Worker Cache', desc: 'LocalStorage initialized for Mamburao', status: 'Active', initials: 'SW', color: '#7C3AED' }
    ]
  }
};

function initLandingMockup() {
  updateLandingUI();
}

function setLandingInstitution(inst) {
  if (inst !== 'balli' && inst !== 'mamburao') return;
  LandingState.institution = inst;
  
  // Update switcher buttons active state
  const swBalli = document.getElementById('sw-balli');
  if (swBalli) swBalli.classList.toggle('active', inst === 'balli');
  const swMamburao = document.getElementById('sw-mamburao');
  if (swMamburao) swMamburao.classList.toggle('active', inst === 'mamburao');
  
  // Update landing screen class
  const landingScreen = document.getElementById('landing-screen');
  if (landingScreen) {
    landingScreen.classList.remove('theme-balli', 'theme-mamburao');
    landingScreen.classList.add(`theme-${inst}`);
  }
  
  updateLandingUI();
  
  // Smoothly alert user
  toast('Institution Changed', `Branding shifted to ${LANDING_DATA[inst].name}`, 'info');
}

function toggleLandingSyncSim() {
  LandingState.isOnline = !LandingState.isOnline;
  
  const pill = document.getElementById('landing-sim-pill');
  const badge = document.getElementById('mockup-sync-badge');
  const icon = document.getElementById('mockup-sync-icon');
  const title = document.getElementById('mockup-sync-title');
  const desc = document.getElementById('mockup-sync-desc');
  const storageInfo = document.getElementById('mockup-storage-info');
  
  if (LandingState.isOnline) {
    if (pill) {
      pill.className = 'landing-sim-pill online';
      const simText = pill.querySelector('.sim-text');
      if (simText) simText.textContent = 'Sync: Online';
    }
    if (badge) {
      badge.className = 'mockup-badge online';
      badge.textContent = 'ONLINE';
    }
    if (icon) {
      icon.className = 'sync-icon-spin';
      icon.textContent = '🔄';
    }
    if (title) title.textContent = 'Sync Engine active';
    if (desc) desc.textContent = 'LocalStorage synchronized with central cloud repository';
    if (storageInfo) storageInfo.textContent = 'Storage Status: Synchronized';
    
    toast('Sync Restored', 'Mockup sync database is fully up-to-date.', 'success');
  } else {
    if (pill) {
      pill.className = 'landing-sim-pill offline';
      const simText = pill.querySelector('.sim-text');
      if (simText) simText.textContent = 'Sync: Offline';
    }
    if (badge) {
      badge.className = 'mockup-badge offline';
      badge.textContent = 'OFFLINE';
    }
    if (icon) {
      icon.className = '';
      icon.textContent = '⏸️';
    }
    if (title) title.textContent = 'Sync Engine paused';
    if (desc) desc.textContent = 'Offline mode simulated. System storing logs in LocalStorage.';
    if (storageInfo) storageInfo.textContent = 'Storage Status: 3 Changes Cached Locally';
    
    toast('Offline Mode Active', 'Sync engine paused. Operations stored locally.', 'warning');
  }
  
  updateLandingUI();
}

function updateLandingUI() {
  const inst = LandingState.institution;
  const data = LANDING_DATA[inst];
  if (!data) return;
  
  // Update logo dynamically
  const landingLogo = document.getElementById('landing-logo');
  if (landingLogo) {
    if (inst === 'balli') {
      landingLogo.src = 'https://scontent.fmnl34-1.fna.fbcdn.net/v/t39.30808-6/710497277_1738197547605724_2837290259287634832_n.jpg?stp=dst-jpg_p526x296_tt6&_nc_cat=111&ccb=1-7&_nc_sid=127cfc&_nc_eui2=AeGoTd9GuSxRKjxL-xf5zwJfk7LxX-k7k5eTsvFf6TuTl2I0N6zJmDBoOdiGfh1rkvYkbeNJuRsldFOeyZyREqGz&_nc_ohc=PTZZ4JLs5HQQ7kNvwHZgC_w&_nc_oc=Adp-QuqjPWcgTy9hLrNK700AxSUiRVU92kUj_xdEvsFnhKq4lOEF3OAWuLzxlK_qMoUtejtCxFMfRRHwZgyYC5LR&_nc_zt=23&_nc_ht=scontent.fmnl34-1.fna&_nc_gid=SoI5bhyALjXHUnXg_6zrQA&_nc_ss=7b2a8&oh=00_Af8KLJPdePfTvTvskDgEcSSCY7EUhjl_SkwYbYVWEjQxPA&oe=6A22FA19';
    } else {
      landingLogo.src = 'https://scontent.fmnl34-1.fna.fbcdn.net/v/t39.30808-1/343215416_626765016133491_6779899820223814162_n.jpg?stp=c47.0.371.371a_dst-jpg_s200x200_tt6&_nc_cat=105&ccb=1-7&_nc_sid=2d3e12&_nc_eui2=AeGCtztcdrT0Nuj5W0ZR4hjYexaHgK0qdQd7FoeArSp1B9SSmsvx-smzjuB2s4oUYU92SaFcAOVgEBDMNlhAVNvP&_nc_ohc=dU2seAzSzxgQ7kNvwGR9DP_&_nc_oc=AdrJmDi7V1C87FZPOzbKfI22vUfGhsfCZqgQ-RYEj-Mi3x7YtKljUbRVxvoJZgMa2QbSyVnKVMlRj-cAmlFeDU_L&_nc_zt=24&_nc_ht=scontent.fmnl34-1.fna&_nc_gid=ZMX2rn_oH1RKIhEfvGVqQg&_nc_ss=7b2a8&oh=00_Af9f7TJXZ4d_kKIo3aNP_dOhH-pE6UAgo6cbCHLCkvV6pw&oe=6A22FB9C';
    }
  }
  
  // Update copy and labels
  const badgeInst = document.getElementById('badge-inst');
  if (badgeInst) badgeInst.textContent = data.name;
  
  const statTrainees = document.getElementById('stat-trainees');
  if (statTrainees) statTrainees.textContent = data.stats.trainees;
  
  const statBatches = document.getElementById('stat-batches');
  if (statBatches) statBatches.textContent = data.stats.batches;
  
  const statOffline = document.getElementById('stat-offline');
  if (statOffline) statOffline.textContent = data.stats.offline;
  
  const statCourses = document.getElementById('stat-courses');
  if (statCourses) statCourses.textContent = data.stats.courses;
  
  const statCoursesLbl = document.getElementById('stat-courses-lbl');
  if (statCoursesLbl) statCoursesLbl.textContent = data.stats.label;
  
  // Update progress bar
  const mockupProgVal = document.getElementById('mockup-prog-val');
  if (mockupProgVal) mockupProgVal.textContent = data.progress;
  
  const mockupProgFill = document.getElementById('mockup-prog-fill');
  if (mockupProgFill) mockupProgFill.style.width = data.progress;
  
  const mockupBatchVal = document.getElementById('mockup-batch-val');
  const mockupBatchLbl = document.getElementById('mockup-batch-lbl');
  
  if (LandingState.isOnline) {
    if (mockupBatchVal) mockupBatchVal.textContent = '0 Flags';
    if (mockupBatchLbl) {
      mockupBatchLbl.textContent = 'All Trainees Validated';
      mockupBatchLbl.className = 'm-sub text-green';
    }
  } else {
    if (mockupBatchVal) mockupBatchVal.textContent = '3 Cached';
    if (mockupBatchLbl) {
      mockupBatchLbl.textContent = 'Changes Pending Sync';
      mockupBatchLbl.className = 'm-sub text-amber';
    }
  }
  
  // Update checks list
  const listEl = document.getElementById('mockup-check-list');
  if (listEl) {
    listEl.innerHTML = data.checks.map((c, index) => {
      const isOnline = LandingState.isOnline;
      let statusClass = 'ready';
      let statusText = c.status;
      let checkDesc = c.desc;
      
      if (!isOnline) {
        if (index === 2) {
          statusClass = 'cached';
          statusText = 'Offline';
          checkDesc = 'Offline database mode active. Sync paused.';
        } else {
          statusClass = 'cached';
          statusText = 'Cached';
          checkDesc = 'Saved locally in LocalStorage buffer';
        }
      } else if (index === 2) {
        statusText = 'Synced';
      }
      
      return `
        <div class="mockup-row">
          <div class="mockup-row-left">
            <div class="mockup-avatar" style="background:${c.color}">${c.initials}</div>
            <div>
              <div class="mockup-name">${c.label}</div>
              <div class="mockup-course">${checkDesc}</div>
            </div>
          </div>
          <span class="mockup-status-pill ${statusClass}">${statusText}</span>
        </div>
      `;
    }).join('');
  }
}
