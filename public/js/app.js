/**
 * Hack The World - Main Application Core & Router
 */

// Global State
const state = {
  currentUser: null,
  activeTab: 'dashboard',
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

  // Mobile sidebar toggle
  const sidebarBtn = document.getElementById('sidebarToggleBtn');
  const sidebar = document.getElementById('appSidebar');
  if (sidebarBtn && sidebar) {
    sidebarBtn.addEventListener('click', () => {
      sidebar.classList.toggle('hidden');
    });
  }
});

// Toast notification system (Cyber Orange)
function showToast(title, message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `p-4 rounded-2xl border pointer-events-auto transform transition-all duration-300 translate-y-2 opacity-0 shadow-2xl flex items-start space-x-3 min-w-[320px] max-w-md ${
    type === 'success'
      ? 'bg-[#1b140c] border-orange-500/60 text-orange-200'
      : type === 'error'
      ? 'bg-[#291016] border-red-500/60 text-red-200'
      : 'bg-[#121c2d] border-amber-500/60 text-amber-200'
  }`;

  const icon =
    type === 'success'
      ? 'fa-circle-check text-orange-400'
      : type === 'error'
      ? 'fa-triangle-exclamation text-red-400'
      : 'fa-circle-info text-amber-400';

  toast.innerHTML = `
    <i class="fa-solid ${icon} text-lg mt-0.5 shrink-0"></i>
    <div class="flex-1">
      <div class="font-bold text-xs uppercase font-mono tracking-wider">${title}</div>
      <div class="text-xs text-slate-300 mt-0.5">${message}</div>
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

// Sound celebration & confetti
function triggerVictoryCelebration() {
  if (window.confetti) {
    confetti({
      particleCount: 130,
      spread: 75,
      origin: { y: 0.6 },
      colors: ['#ff6a00', '#ffb700', '#ff2255', '#ffffff']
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
      el.classList.add('bg-[#192336]', 'text-orange-400', 'border-l-2', 'border-orange-500');
      el.classList.remove('text-slate-300');
    } else {
      el.classList.remove('bg-[#192336]', 'text-orange-400', 'border-l-2', 'border-orange-500');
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
