/**
 * G51 Red 0 - Main Application Core & Router (Hardened)
 */

// Global HTML & URL sanitization helpers (XSS protection)
window.escapeHtml = function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

window.safeUrl = function safeUrl(raw, fallback) {
  const s = String(raw || '').trim();
  if (/^https?:\/\//i.test(s)) return s;
  return fallback;
};

// Automatically attach Bearer session token to all same-origin /api/ requests
(function wrapFetchWithAuth() {
  const originalFetch = window.fetch.bind(window);
  window.fetch = function(input, init) {
    const urlStr = typeof input === 'string' ? input : (input && input.url) || '';
    if (urlStr.startsWith('/api/')) {
      const token = localStorage.getItem('htw_token');
      if (token) {
        const opts = init ? { ...init } : {};
        const headers = new Headers(opts.headers || {});
        if (!headers.has('Authorization')) {
          headers.set('Authorization', `Bearer ${token}`);
        }
        opts.headers = headers;
        return originalFetch(input, opts);
      }
    }
    return originalFetch(input, init);
  };
})();

// Global State
const state = {
  currentUser: null,
  activeTab: 'challenges',
  activeLab: null,
  vpnConnected: false,
  vpnIp: null,
  machines: [],
  challenges: [],
  teams: [],
  leaderboard: [],
  crmUsers: [],
  crmLogs: [],
  crmVisits: []
};

// DOM ready
document.addEventListener('DOMContentLoaded', () => {
  initAuth();
  initLabTimer();
  loadInitialData();
  initLiveSolveTicker();

  // Mobile sidebar toggle
  const sidebarBtn = document.getElementById('sidebarToggleBtn');
  const sidebar = document.getElementById('appSidebar');
  if (sidebarBtn && sidebar) {
    sidebarBtn.addEventListener('click', () => {
      sidebar.classList.toggle('hidden');
    });
  }
});

// Toast notification system (Electric Cyan & Emerald)
function showToast(title, message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `p-4 rounded-2xl border pointer-events-auto transform transition-all duration-300 translate-y-2 opacity-0 shadow-2xl flex items-start space-x-3 min-w-[320px] max-w-md ${
    type === 'success'
      ? 'bg-[#0a1829] border-cyan-500/60 text-cyan-200'
      : type === 'error'
      ? 'bg-[#290a12] border-red-500/60 text-red-200'
      : 'bg-[#0d1c24] border-emerald-500/60 text-emerald-200'
  }`;

  const icon =
    type === 'success'
      ? 'fa-circle-check text-cyan-400'
      : type === 'error'
      ? 'fa-triangle-exclamation text-red-400'
      : 'fa-circle-info text-emerald-400';

  toast.innerHTML = `
    <i class="fa-solid ${icon} text-lg mt-0.5 shrink-0"></i>
    <div class="flex-1">
      <div class="font-bold text-xs uppercase font-mono tracking-wider">${escapeHtml(title)}</div>
      <div class="text-xs text-slate-300 mt-0.5">${escapeHtml(message)}</div>
    </div>
    <button onclick="this.parentElement.remove()" class="text-slate-400 hover:text-white text-xs">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  }, 10);

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 4500);
}

// Sound celebration & confetti (Cyan, Emerald, Purple)
function triggerVictoryCelebration() {
  if (window.confetti) {
    confetti({
      particleCount: 130,
      spread: 75,
      origin: { y: 0.6 },
      colors: ['#00f0ff', '#00ff88', '#8b5cf6', '#ffffff']
    });
  }
}

// Router: Navigate between views
function navigateTo(tabName) {
  state.activeTab = tabName;

  // Log page visit
  if (state.currentUser) {
    fetch('/api/visits/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: state.currentUser.username,
        role: state.currentUser.role,
        page: `/${tabName}`
      })
    }).catch(() => {});
  }

  // Update navigation highlighting
  document.querySelectorAll('.nav-item').forEach(el => {
    if (el.getAttribute('data-nav') === tabName) {
      el.classList.add('bg-[#0e1828]', 'text-cyan-400', 'border-l-2', 'border-cyan-500');
      el.classList.remove('text-slate-300');
    } else {
      el.classList.remove('bg-[#0e1828]', 'text-cyan-400', 'border-l-2', 'border-cyan-500');
      el.classList.add('text-slate-300');
    }
  });

  const main = document.getElementById('mainContent');
  if (!main) return;

  switch (tabName) {
    case 'dashboard':
      renderDashboard(main);
      break;
    case 'machines':
      renderMachines(main);
      break;
    case 'challenges':
      renderChallenges(main);
      break;
    case 'academy':
      renderAcademy(main);
      break;
    case 'koth':
      renderKotH(main);
      break;
    case 'achievements':
      renderAchievements(main);
      break;
    case 'teams':
      renderTeams(main);
      break;
    case 'leaderboard':
      renderLeaderboard(main);
      break;
    case 'vpn':
      renderVpn(main);
      break;
    case 'crm-overview':
      renderCrmOverview(main);
      break;
    case 'crm-users':
      renderCrmUsers(main);
      break;
    case 'crm-visits':
      renderCrmVisits(main);
      break;
    case 'crm-machines':
      renderCrmMachines(main);
      break;
    case 'crm-challenges':
      renderCrmChallenges(main);
      break;
    case 'crm-logs':
      renderCrmLogs(main);
      break;
    default:
      renderDashboard(main);
  }
}

// Load initial data
async function loadInitialData() {
  try {
    const [mRes, cRes] = await Promise.all([
      fetch('/api/machines').then(r => r.json()),
      fetch('/api/challenges').then(r => r.json())
    ]);

    if (mRes.success) {
      state.machines = mRes.machines;
      const badge = document.getElementById('badgeMachineCount');
      if (badge) badge.innerText = mRes.machines.length;
    }

    if (cRes.success) {
      state.challenges = cRes.challenges;
      const badge = document.getElementById('badgeChallengeCount');
      if (badge) badge.innerText = cRes.challenges.length;
    }
  } catch (err) {
    console.warn('Initial data load error:', err);
  }
}

// Active Lab Timer (Exactly 1h 30m = 90 mins)
let labTimerInterval = null;

function initLabTimer() {
  const labData = localStorage.getItem('htw_active_lab');
  if (labData) {
    try {
      const parsed = JSON.parse(labData);
      if (parsed.expiresAt > Date.now()) {
        state.activeLab = parsed;
        updateTopLabBar();
        runCountdownLoop();
      } else {
        localStorage.removeItem('htw_active_lab');
      }
    } catch (e) {}
  }
}

function startLabCountdown(lab) {
  state.activeLab = lab;
  localStorage.setItem('htw_active_lab', JSON.stringify(lab));
  updateTopLabBar();
  runCountdownLoop();
}

function runCountdownLoop() {
  if (labTimerInterval) clearInterval(labTimerInterval);
  labTimerInterval = setInterval(() => {
    if (!state.activeLab) {
      clearInterval(labTimerInterval);
      return;
    }
    const remaining = state.activeLab.expiresAt - Date.now();
    if (remaining <= 0) {
      terminateCurrentLab();
      showToast('Lab Muddati Tugadi', 'Laboratoriya mashinasi vaqti (1 soat 30 daqiqa) tugadi.', 'info');
    } else {
      const hours = Math.floor(remaining / (1000 * 60 * 60));
      const mins = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((remaining % (1000 * 60)) / 1000);
      const formatted = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      const timerEl = document.getElementById('topLabTimer');
      if (timerEl) timerEl.innerText = formatted;
    }
  }, 1000);
}

function updateTopLabBar() {
  const bar = document.getElementById('topActiveLabBar');
  if (!bar) return;

  if (state.activeLab) {
    bar.classList.remove('hidden');
    document.getElementById('topLabName').innerText = state.activeLab.machineName || 'Machine';
    document.getElementById('topLabIp').innerText = state.activeLab.targetIp || '10.10.10.11';
  } else {
    bar.classList.add('hidden');
  }
}

async function terminateCurrentLab() {
  if (state.currentUser) {
    try {
      await fetch('/api/machines/terminate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: state.currentUser.id })
      });
    } catch (e) {}
  }
  state.activeLab = null;
  localStorage.removeItem('htw_active_lab');
  updateTopLabBar();
  showToast('Lab To‘xtatildi', 'Mashina muvaffaqiyatli o‘chirildi.', 'info');
  if (state.activeTab === 'machines') renderMachines(document.getElementById('mainContent'));
}

// Copy to clipboard helper
function copyToClipboard(text, message = 'Nusxalandi!') {
  navigator.clipboard.writeText(text).then(() => {
    showToast('Nusxa olindi', message, 'info');
  }).catch(() => {
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    showToast('Nusxa olindi', message, 'info');
  });
}

// Avatar modal management
const sampleAvatars = [
  'https://api.dicebear.com/7.x/bottts/svg?seed=root_admin',
  'https://api.dicebear.com/7.x/bottts/svg?seed=neo_matrix',
  'https://api.dicebear.com/7.x/bottts/svg?seed=tashkent_h4cker',
  'https://api.dicebear.com/7.x/bottts/svg?seed=cyber_phantom',
  'https://api.dicebear.com/7.x/bottts/svg?seed=zeroday_hunter',
  'https://api.dicebear.com/7.x/bottts/svg?seed=ApexPredator',
  'https://api.dicebear.com/7.x/bottts/svg?seed=RedTeamGhost',
  'https://api.dicebear.com/7.x/bottts/svg?seed=CyberNinja99'
];

let selectedAvatarUrl = null;

function openAvatarModal() {
  const modal = document.getElementById('avatarModal');
  const grid = document.getElementById('avatarGrid');
  if (!modal || !grid) return;

  grid.innerHTML = sampleAvatars.map(url => `
    <div onclick="pickAvatar('${url}')" class="p-2 rounded-2xl bg-[#141b29] hover:bg-[#1b2538] border ${selectedAvatarUrl === url ? 'border-orange-500 shadow-lg shadow-orange-500/30' : 'border-[#222d42]'} cursor-pointer transition flex items-center justify-center">
      <img src="${url}" class="w-12 h-12 rounded-xl">
    </div>
  `).join('');

  modal.classList.remove('hidden');
}

function pickAvatar(url) {
  selectedAvatarUrl = url;
  document.getElementById('customAvatarInput').value = url;
  openAvatarModal();
}

function closeAvatarModal() {
  const modal = document.getElementById('avatarModal');
  if (modal) modal.classList.add('hidden');
}

async function saveUserAvatar() {
  const custom = document.getElementById('customAvatarInput').value.trim();
  const finalAvatar = custom || selectedAvatarUrl;

  if (!finalAvatar || !state.currentUser) {
    showToast('Xatolik', 'Avatarni tanlang!', 'error');
    return;
  }

  try {
    const res = await fetch('/api/profile/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: state.currentUser.id, avatar: finalAvatar })
    }).then(r => r.json());

    if (res.success) {
      state.currentUser = res.user;
      localStorage.setItem('htw_user', JSON.stringify(res.user));
      updateAuthUI();
      closeAvatarModal();
      showToast('Avatar Yangilandi!', 'Profilingiz avatari muvaffaqiyatli saqlandi.', 'success');
    }
  } catch (err) {
    showToast('Xatolik', 'Avatarni saqlashda xato yuz berdi.', 'error');
  }
}

// Live Attack & Solve Ticker
function initLiveSolveTicker() {
  const ticker = document.getElementById('liveAttackTicker');
  if (!ticker) return;

  const mockEvents = [
    { text: '🩸 <strong class="text-white">tashkent_h4cker</strong> FIRST BLOOD oldi: <span class="text-cyan-400">Sauce (User)</span> [+50 pts]', time: 'hozirgina' },
    { text: '👑 <strong class="text-white">root_admin</strong> egalladi: <span class="text-emerald-400">The Citadel (KotH)</span> [+50 pts]', time: '2 daqiqa oldin' },
    { text: '⚡ <strong class="text-white">neo_matrix</strong> yakunladi: <span class="text-purple-400">SQL Injection Academy Path</span> [+15 pts]', time: '5 daqiqa oldin' },
    { text: '💀 <strong class="text-white">CyberNinja</strong> egalladi: <span class="text-red-400">Sentinel (Root)</span> [+40 pts]', time: '8 daqiqa oldin' },
    { text: '🛡️ <strong class="text-white">ZeroDay Army</strong> jamoaviy reytingda 1-o‘ringa chiqdi!', time: '12 daqiqa oldin' }
  ];

  let currentIdx = 0;
  function updateTicker() {
    const item = mockEvents[currentIdx % mockEvents.length];
    ticker.innerHTML = `
      <div class="flex items-center gap-2 text-xs font-mono animate-fade-in truncate">
        <span class="w-2 h-2 rounded-full bg-cyan-400 radar-dot-cyan shrink-0"></span>
        <span class="text-slate-300 truncate">${item.text}</span>
        <span class="text-slate-500 text-[10px] ml-auto shrink-0 hidden sm:inline">(${item.time})</span>
      </div>
    `;
    currentIdx++;
  }

  updateTicker();
  setInterval(updateTicker, 6000);
}
