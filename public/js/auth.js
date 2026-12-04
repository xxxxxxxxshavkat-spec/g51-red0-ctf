/**
 * Hack The World - Authentication & Gatekeeper Logic
 * Electric Cyan & Matrix Emerald Theme
 */

function initAuth() {
  const storedUser = localStorage.getItem('htw_user');
  const storedToken = localStorage.getItem('htw_token');
  if (storedUser && storedToken) {
    try {
      state.currentUser = JSON.parse(storedUser);
      showAppScreen();
      fetchUserData(state.currentUser.id);
    } catch (e) {
      state.currentUser = null;
      localStorage.removeItem('htw_user');
      localStorage.removeItem('htw_token');
      showGatekeeperScreen();
    }
  } else {
    state.currentUser = null;
    showGatekeeperScreen();
  }
  updateAuthUI();
}

function showGatekeeperScreen() {
  const gate = document.getElementById('gatekeeperPortal');
  const app = document.getElementById('appContainer');
  if (gate) gate.classList.remove('hidden');
  if (app) app.classList.add('hidden');
}

function showAppScreen() {
  const gate = document.getElementById('gatekeeperPortal');
  const app = document.getElementById('appContainer');
  if (gate) gate.classList.add('hidden');
  if (app) app.classList.remove('hidden');
  navigateTo(state.activeTab || 'challenges');
}

async function fetchUserData(userId) {
  try {
    const res = await fetch(`/api/auth/me?userId=${userId}`).then(r => r.json());
    if (res.success) {
      state.currentUser = res.user;
      localStorage.setItem('htw_user', JSON.stringify(res.user));
      updateAuthUI();
    }
  } catch (err) {
    console.error('Failed to sync user data:', err);
  }
}

function updateAuthUI() {
  const headerSection = document.getElementById('userHeaderSection');
  const sidebarAvatar = document.getElementById('sidebarAvatar');
  const sidebarUsername = document.getElementById('sidebarUsername');
  const sidebarRankBadge = document.getElementById('sidebarRankBadge');
  const sidebarPointsBadge = document.getElementById('sidebarPointsBadge');

  if (state.currentUser) {
    const u = state.currentUser;
    if (headerSection) {
      const safeName = escapeHtml(u.username);
      const safeRank = escapeHtml(u.rank || 'Operator');
      const avatarSrc = safeUrl(u.avatar, 'https://api.dicebear.com/7.x/bottts/svg?seed=' + encodeURIComponent(u.username || 'guest'));
      headerSection.innerHTML = `
        <div class="flex items-center space-x-3">
          <div class="hidden sm:flex flex-col items-end">
            <span class="text-xs font-bold text-white flex items-center gap-1.5">
              ${u.role === 'admin' ? '<i class="fa-solid fa-crown text-amber-400 text-[10px]" title="Platform Admin"></i>' : ''}
              ${safeName}
            </span>
            <span class="text-[10px] font-mono text-amber-400">${Number(u.points) || 0} PTS | ${safeRank}</span>
          </div>
          <img onclick="openAvatarModal()" src="${avatarSrc}" class="w-9 h-9 rounded-xl bg-[#16161d] border border-red-500/40 p-0.5 cursor-pointer hover:border-red-400 transition" title="Avatarni o‘zgartirish">
          <button onclick="handleLogout()" class="text-zinc-400 hover:text-red-400 text-sm p-1.5 rounded-lg hover:bg-[#16161d] transition" title="Chiqish">
            <i class="fa-solid fa-arrow-right-from-bracket"></i>
          </button>
        </div>
      `;
    }

    if (sidebarAvatar) sidebarAvatar.src = u.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.username}`;
    if (sidebarUsername) sidebarUsername.innerText = u.username;
    if (sidebarRankBadge) {
      sidebarRankBadge.innerText = u.rank || 'Script Kiddie';
      sidebarRankBadge.className = `text-[10px] font-mono px-1.5 py-0.2 rounded font-semibold ${getRankBadgeClass(u.rank)}`;
    }
    if (sidebarPointsBadge) sidebarPointsBadge.innerText = `${u.points || 0} pts`;
  }
}

function getRankBadgeClass(rank) {
  switch (rank) {
    case 'Omniscient':
      return 'badge-omniscient';
    case 'Elite Hacker':
      return 'badge-elite';
    case 'Pro Hacker':
      return 'badge-pro';
    case 'Hacker':
      return 'badge-hacker';
    default:
      return 'badge-script-kiddie';
  }
}

// Switch between Login and Register in Gatekeeper
function switchGatekeeperTab(tab) {
  const loginForm = document.getElementById('gateLoginForm');
  const registerForm = document.getElementById('gateRegisterForm');
  const tabLogin = document.getElementById('gateTabLogin');
  const tabRegister = document.getElementById('gateTabRegister');

  if (tab === 'login') {
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    tabLogin.className = 'flex-1 py-2 text-xs font-bold font-mono rounded-lg transition bg-cyan-500 text-black shadow-lg shadow-cyan-500/20';
    tabRegister.className = 'flex-1 py-2 text-xs font-bold font-mono rounded-lg transition text-slate-400 hover:text-white';
  } else {
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
    tabRegister.className = 'flex-1 py-2 text-xs font-bold font-mono rounded-lg transition bg-cyan-500 text-black shadow-lg shadow-cyan-500/20';
    tabLogin.className = 'flex-1 py-2 text-xs font-bold font-mono rounded-lg transition text-slate-400 hover:text-white';
  }
}

// Fill demo credentials
function fillGateDemo(type) {
  if (type === 'admin') {
    document.getElementById('gateEmail').value = 'admin@hacktheworld.io';
    document.getElementById('gatePassword').value = 'admin111';
  } else {
    document.getElementById('gateEmail').value = 'neo@hacktheworld.io';
    document.getElementById('gatePassword').value = 'password123';
  }
}

// Handle Gatekeeper Login
async function handleGatekeeperLogin() {
  const email = document.getElementById('gateEmail').value.trim();
  const password = document.getElementById('gatePassword').value.trim();

  if (!email || !password) {
    showToast('Xatolik', 'Email va parolni kiriting!', 'error');
    return;
  }

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    }).then(r => r.json());

    if (res.success) {
      state.currentUser = res.user;
      localStorage.setItem('htw_user', JSON.stringify(res.user));
      if (res.token) localStorage.setItem('htw_token', res.token);
      updateAuthUI();
      showAppScreen();
      showToast('Xush kelibsiz!', `${res.user.username}, G51 Red 0 poligoniga kirdingiz.`, 'success');
    } else {
      showToast('Kirish muvaffaqiyatsiz', res.message || 'Xatolik', 'error');
    }
  } catch (err) {
    showToast('Server Xatosi', 'Server bilan bog‘lanishda xato.', 'error');
  }
}

// Handle Gatekeeper Register
async function handleGatekeeperRegister() {
  const username = document.getElementById('gateRegUsername').value.trim();
  const email = document.getElementById('gateRegEmail').value.trim();
  const password = document.getElementById('gateRegPassword').value.trim();

  if (!username || !email || !password) {
    showToast('Xatolik', 'Barcha maydonlarni to‘ldiring!', 'error');
    return;
  }

  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    }).then(r => r.json());

    if (res.success) {
      state.currentUser = res.user;
      localStorage.setItem('htw_user', JSON.stringify(res.user));
      if (res.token) localStorage.setItem('htw_token', res.token);
      updateAuthUI();
      showAppScreen();
      showToast('Hisob Yaratildi!', `Xush kelibsiz, ${res.user.username}!`, 'success');
      triggerVictoryCelebration();
    } else {
      showToast('Xatolik', res.message, 'error');
    }
  } catch (err) {
    showToast('Server Xatosi', 'Serverga ulanishda xato.', 'error');
  }
}

// Handle Logout
function handleLogout() {
  state.currentUser = null;
  localStorage.removeItem('htw_user');
  localStorage.removeItem('htw_token');
  showGatekeeperScreen();
  showToast('Chiqildi', 'Terminal sessiyasi yakunlandi.', 'info');
}
