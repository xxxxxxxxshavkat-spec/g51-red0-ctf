/**
 * G51 RED 0 — Tactical CTF Arena Module
 * Supports 11 G51 Red 0 curriculum tracks, search, difficulty/status filters,
 * pagination, and interactive challenge briefing modal.
 */

const G51_MODULES = [
  { key: 'All', code: 'ALL', label: 'Barcha Modullar', icon: 'fa-layer-group', color: 'text-red-400' },
  { key: 'Linux basics I', code: '02', label: 'Linux basics I', icon: 'fa-brands fa-linux', color: 'text-amber-400' },
  { key: 'Linux Basics II', code: '03', label: 'Linux Basics II', icon: 'fa-terminal', color: 'text-amber-300' },
  { key: 'Windows basics I', code: '04', label: 'Windows basics I', icon: 'fa-brands fa-windows', color: 'text-sky-400' },
  { key: 'Windows basics II', code: '05', label: 'Windows basics II', icon: 'fa-desktop', color: 'text-sky-300' },
  { key: 'Networking Fundamentals', code: '06', label: 'Networking Fundamentals', icon: 'fa-network-wired', color: 'text-emerald-400' },
  { key: 'Bash Scripting Basics', code: '07', label: 'Bash Scripting Basics', icon: 'fa-code', color: 'text-lime-400' },
  { key: 'Python Scripting Basics', code: '08', label: 'Python Scripting Basics', icon: 'fa-brands fa-python', color: 'text-yellow-400' },
  { key: 'Powershell Scripting Basics', code: '09', label: 'Powershell Scripting Basics', icon: 'fa-bolt', color: 'text-indigo-400' },
  { key: 'Linux Networking and Services I', code: '10', label: 'Linux Networking & Services I', icon: 'fa-server', color: 'text-rose-400' },
  { key: 'Linux Networking and Services II', code: '11', label: 'Linux Networking & Services II', icon: 'fa-shield-halved', color: 'text-red-400' },
  { key: 'Windows Networking and Services', code: '12', label: 'Windows Networking & Services', icon: 'fa-sitemap', color: 'text-violet-400' }
];

let activeChallengeCategory = 'All';
let activeChallengeDifficulty = 'All';
let activeChallengeStatus = 'All';
let challengeSearchQuery = '';
let currentChallengePage = 1;
const CHALLENGES_PER_PAGE = 18;

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getModuleMeta(cat) {
  return G51_MODULES.find(m => m.key.toLowerCase() === String(cat || '').toLowerCase()) || G51_MODULES[0];
}

function getDifficultyClass(diff) {
  const d = String(diff || 'Easy').toLowerCase();
  if (d === 'hard') return 'diff-hard';
  if (d === 'medium') return 'diff-medium';
  return 'diff-easy';
}

async function renderChallenges(container) {
  try {
    const res = await fetch('/api/challenges').then(r => r.json());
    if (res.success) {
      state.challenges = res.challenges;
      const badge = document.getElementById('badgeChallengeCount');
      if (badge) badge.textContent = res.challenges.length;
    }
  } catch (e) {}

  const user = state.currentUser;
  const solvedIds = new Set((user && user.solvedChallenges) || []);
  const totalCount = state.challenges.length;
  const solvedCount = state.challenges.filter(c => solvedIds.has(c.id)).length;
  const pct = totalCount ? Math.round((solvedCount / totalCount) * 100) : 0;

  container.innerHTML = `
    <div class="space-y-6">
      <!-- Top Mission Header -->
      <div class="p-6 rounded-3xl bg-gradient-to-r from-[#14141b] via-[#121218] to-[#1a0f12] border border-[#252530] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div class="space-y-1.5">
          <div class="inline-flex items-center gap-2 text-[11px] font-mono text-red-400 uppercase tracking-wider">
            <span class="w-2 h-2 rounded-full bg-red-500 pulse-dot"></span>
            G51 RED 0 CURRICULUM ARENA
          </div>
          <h1 class="font-display font-bold text-2xl md:text-3xl text-white">
            Mantiqiy CTF Topshiriqlari
          </h1>
          <p class="text-xs md:text-sm text-zinc-400 max-w-2xl">
            11 ta asosiy modul bo‘yicha tizim, skripting va tarmoq servislari mexanizmlarini tahlil qilib yechiladigan topshiriqlar.
          </p>
        </div>

        <div class="flex items-center gap-4 shrink-0">
          <div class="px-4 py-3 rounded-2xl bg-[#09090b] border border-[#252530] min-w-[165px]">
            <div class="flex items-center justify-between text-[11px] font-mono text-zinc-400 mb-1.5">
              <span>PROGRESS</span>
              <span class="text-white font-bold">${solvedCount}/${totalCount}</span>
            </div>
            <div class="w-full h-2 rounded-full bg-[#1c1c24] overflow-hidden">
              <div class="h-full bg-gradient-to-r from-red-500 to-amber-400 rounded-full transition-all" style="width:${pct}%"></div>
            </div>
            <div class="text-[10px] font-mono text-zinc-500 mt-1">${pct}% yakunlandi</div>
          </div>
        </div>
      </div>

      <!-- 11-Module Track Selector -->
      <div class="space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-mono uppercase tracking-widest text-zinc-500">G51 Red 0 Modullari</span>
          <span id="activeModuleSummary" class="text-xs font-mono text-zinc-400"></span>
        </div>
        <div id="moduleTrackGrid" class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
          <!-- Rendered dynamically -->
        </div>
      </div>

      <!-- Search & Filter Bar -->
      <div class="p-3.5 rounded-2xl bg-[#121218] border border-[#252530] flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div class="relative flex-1">
          <i class="fa-solid fa-magnifying-glass text-zinc-500 text-xs absolute left-3.5 top-1/2 -translate-y-1/2"></i>
          <input
            type="text"
            id="challengeSearchInput"
            value="${escapeHtml(challengeSearchQuery)}"
            oninput="onChallengeSearch(this.value)"
            placeholder="Topshiriq nomi, mavzu yoki kalit so‘z bo‘yicha qidirish..."
            class="w-full pl-9 pr-3 py-2 bg-[#09090b] border border-[#252530] rounded-xl text-xs font-mono text-white focus:outline-none focus:border-red-500"
          >
        </div>

        <div class="flex flex-wrap items-center gap-2 font-mono text-xs">
          <select id="challengeDiffSelect" onchange="setChallengeDifficulty(this.value)" class="px-3 py-2 rounded-xl bg-[#09090b] border border-[#252530] text-zinc-200 focus:outline-none focus:border-red-500">
            <option value="All" ${activeChallengeDifficulty === 'All' ? 'selected' : ''}>Daraja: Barchasi</option>
            <option value="Easy" ${activeChallengeDifficulty === 'Easy' ? 'selected' : ''}>Easy</option>
            <option value="Medium" ${activeChallengeDifficulty === 'Medium' ? 'selected' : ''}>Medium</option>
            <option value="Hard" ${activeChallengeDifficulty === 'Hard' ? 'selected' : ''}>Hard</option>
          </select>

          <select id="challengeStatusSelect" onchange="setChallengeStatus(this.value)" class="px-3 py-2 rounded-xl bg-[#09090b] border border-[#252530] text-zinc-200 focus:outline-none focus:border-red-500">
            <option value="All" ${activeChallengeStatus === 'All' ? 'selected' : ''}>Holat: Barchasi</option>
            <option value="Unsolved" ${activeChallengeStatus === 'Unsolved' ? 'selected' : ''}>Yechilmagan</option>
            <option value="Solved" ${activeChallengeStatus === 'Solved' ? 'selected' : ''}>Yechilgan</option>
          </select>
        </div>
      </div>

      <!-- Challenges Grid -->
      <div id="challengesContainer" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"></div>

      <!-- Pagination Controls -->
      <div id="challengesPagination" class="flex items-center justify-between pt-2"></div>
    </div>
  `;

  renderModuleTrackGrid();
  renderFilteredChallenges();
}

function renderModuleTrackGrid() {
  const grid = document.getElementById('moduleTrackGrid');
  if (!grid) return;

  const user = state.currentUser;
  const solvedIds = new Set((user && user.solvedChallenges) || []);

  grid.innerHTML = G51_MODULES.map(mod => {
    const items = mod.key === 'All'
      ? state.challenges
      : state.challenges.filter(c => (c.category || '').toLowerCase() === mod.key.toLowerCase());
    const solved = items.filter(c => solvedIds.has(c.id)).length;
    const isActive = activeChallengeCategory.toLowerCase() === mod.key.toLowerCase();
    const iconClass = mod.icon.startsWith('fa-brands') ? mod.icon : `fa-solid ${mod.icon}`;

    return `
      <button
        onclick="setChallengeCategory('${mod.key.replace(/'/g, "\\'")}')"
        class="text-left p-3 rounded-2xl border transition flex flex-col justify-between gap-2 ${
          isActive
            ? 'bg-red-500/15 border-red-500 text-white shadow-lg shadow-red-500/10'
            : 'bg-[#121218] border-[#252530] text-zinc-300 hover:border-zinc-500 hover:bg-[#171720]'
        }"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-[10px] font-mono px-1.5 py-0.5 rounded ${isActive ? 'bg-red-500 text-white' : 'bg-[#1c1c24] text-zinc-400'}">${mod.code}</span>
          <i class="${iconClass} text-xs ${isActive ? 'text-red-400' : mod.color}"></i>
        </div>
        <div class="text-xs font-semibold leading-snug line-clamp-2">${mod.label}</div>
        <div class="flex items-center justify-between text-[10px] font-mono text-zinc-500">
          <span>${solved}/${items.length}</span>
          <span>${items.length ? Math.round((solved / items.length) * 100) : 0}%</span>
        </div>
      </button>
    `;
  }).join('');
}

function setChallengeCategory(cat) {
  activeChallengeCategory = cat;
  currentChallengePage = 1;
  renderModuleTrackGrid();
  renderFilteredChallenges();
}

function setChallengeDifficulty(diff) {
  activeChallengeDifficulty = diff;
  currentChallengePage = 1;
  renderFilteredChallenges();
}

function setChallengeStatus(status) {
  activeChallengeStatus = status;
  currentChallengePage = 1;
  renderFilteredChallenges();
}

function onChallengeSearch(val) {
  challengeSearchQuery = val || '';
  currentChallengePage = 1;
  renderFilteredChallenges();
}

function setChallengePage(page) {
  currentChallengePage = page;
  renderFilteredChallenges();
  const main = document.getElementById('mainContent');
  if (main) main.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderFilteredChallenges() {
  const container = document.getElementById('challengesContainer');
  const pagination = document.getElementById('challengesPagination');
  const summary = document.getElementById('activeModuleSummary');
  if (!container) return;

  const user = state.currentUser;
  const solvedIds = new Set((user && user.solvedChallenges) || []);
  const q = challengeSearchQuery.trim().toLowerCase();

  const filtered = state.challenges.filter(c => {
    if (activeChallengeCategory !== 'All' && (c.category || '').toLowerCase() !== activeChallengeCategory.toLowerCase()) {
      return false;
    }
    if (activeChallengeDifficulty !== 'All' && (c.difficulty || '').toLowerCase() !== activeChallengeDifficulty.toLowerCase()) {
      return false;
    }
    const isSolved = solvedIds.has(c.id);
    if (activeChallengeStatus === 'Solved' && !isSolved) return false;
    if (activeChallengeStatus === 'Unsolved' && isSolved) return false;

    if (q) {
      const hay = `${c.title || ''} ${c.category || ''} ${c.description || ''} ${c.id || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (summary) {
    summary.textContent = `${filtered.length} ta topshiriq topildi`;
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-16 text-center text-zinc-500 font-mono bg-[#121218] border border-[#252530] rounded-3xl">
        <i class="fa-solid fa-box-open text-3xl mb-3 block text-zinc-600"></i>
        Filtr bo‘yicha topshiriq topilmadi
      </div>
    `;
    if (pagination) pagination.innerHTML = '';
    return;
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / CHALLENGES_PER_PAGE));
  if (currentChallengePage > totalPages) currentChallengePage = totalPages;
  const start = (currentChallengePage - 1) * CHALLENGES_PER_PAGE;
  const pageItems = filtered.slice(start, start + CHALLENGES_PER_PAGE);

  container.innerHTML = pageItems.map(c => {
    const isSolved = solvedIds.has(c.id);
    const mod = getModuleMeta(c.category);

    return `
      <div class="ops-card rounded-2xl p-5 flex flex-col justify-between gap-4 ${isSolved ? 'border-emerald-500/40 bg-[#101816]' : ''}">
        <div class="space-y-3">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#1c1c24] border border-[#2a2a36] text-zinc-300 truncate max-w-[65%]">
              ${mod.code !== 'ALL' ? `#${mod.code} ` : ''}${escapeHtml(c.category)}
            </span>
            <div class="flex items-center gap-1.5 shrink-0">
              <span class="text-[10px] font-mono px-2 py-0.5 rounded-md font-semibold ${getDifficultyClass(c.difficulty)}">
                ${escapeHtml(c.difficulty || 'Easy')}
              </span>
              <span class="text-[11px] font-mono font-bold text-amber-400">
                ${c.points} pts
              </span>
            </div>
          </div>

          <div class="space-y-1.5">
            <h3 onclick="openChallengeDetailModal('${c.id}')" class="font-display font-bold text-base text-white hover:text-red-400 transition cursor-pointer flex items-center gap-2">
              <span class="truncate">${escapeHtml(c.title)}</span>
              ${isSolved ? '<i class="fa-solid fa-circle-check text-emerald-400 text-xs shrink-0"></i>' : ''}
            </h3>
            <p class="text-xs text-zinc-400 leading-relaxed line-clamp-3">
              ${escapeHtml(c.description)}
            </p>
          </div>
        </div>

        <div class="pt-3 border-t border-[#252530] flex items-center justify-between gap-2 text-xs font-mono">
          <button onclick="openChallengeDetailModal('${c.id}')" class="text-zinc-300 hover:text-white transition flex items-center gap-1.5">
            <i class="fa-solid fa-eye text-red-400 text-[11px]"></i> Batafsil
          </button>

          <button onclick="openFlagModal('challenge', '${c.id}', '', '${escapeHtml(c.title).replace(/'/g, "\\'")}')" class="px-3.5 py-1.5 rounded-xl font-semibold transition flex items-center gap-1.5 ${
            isSolved
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/35'
              : 'bg-red-500 hover:bg-red-600 text-white'
          }">
            <i class="fa-solid fa-flag text-[10px]"></i>
            <span>${isSolved ? 'Yechilgan' : 'Flag'}</span>
          </button>
        </div>
      </div>
    `;
  }).join('');

  if (pagination) {
    pagination.innerHTML = `
      <div class="text-xs font-mono text-zinc-500">
        Ko‘rsatilmoqda: <span class="text-zinc-200">${start + 1}–${Math.min(start + CHALLENGES_PER_PAGE, filtered.length)}</span> / ${filtered.length}
      </div>
      <div class="flex items-center gap-1.5 font-mono text-xs">
        <button ${currentChallengePage <= 1 ? 'disabled' : ''} onclick="setChallengePage(${currentChallengePage - 1})" class="px-3 py-1.5 rounded-xl bg-[#121218] border border-[#252530] text-zinc-300 hover:border-red-500 disabled:opacity-40 transition">
          <i class="fa-solid fa-chevron-left"></i>
        </button>
        <span class="px-3 py-1.5 rounded-xl bg-[#16161d] border border-[#252530] text-white">
          ${currentChallengePage} / ${totalPages}
        </span>
        <button ${currentChallengePage >= totalPages ? 'disabled' : ''} onclick="setChallengePage(${currentChallengePage + 1})" class="px-3 py-1.5 rounded-xl bg-[#121218] border border-[#252530] text-zinc-300 hover:border-red-500 disabled:opacity-40 transition">
          <i class="fa-solid fa-chevron-right"></i>
        </button>
      </div>
    `;
  }
}

function openChallengeDetailModal(challengeId) {
  const c = state.challenges.find(item => item.id === challengeId);
  if (!c) return;

  const user = state.currentUser;
  const isHintUnlocked = user && user.unlockedHints && user.unlockedHints.includes(c.id);

  document.getElementById('detailTopicBadge').textContent = c.category || 'G51 Red 0';
  const diffEl = document.getElementById('detailDiffBadge');
  diffEl.textContent = c.difficulty || 'Easy';
  diffEl.className = `text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold ${getDifficultyClass(c.difficulty)}`;
  document.getElementById('detailPointsBadge').textContent = `${c.points} pts`;
  document.getElementById('detailTitle').textContent = c.title;
  document.getElementById('detailDescription').textContent = c.description;

  const artWrap = document.getElementById('detailArtifactWrap');
  const artEl = document.getElementById('detailArtifact');
  if (c.artifact) {
    artEl.textContent = c.artifact;
    artWrap.classList.remove('hidden');
  } else {
    artWrap.classList.add('hidden');
  }

  const hintBox = document.getElementById('detailHintBox');
  if (isHintUnlocked) {
    hintBox.innerHTML = `
      <div class="text-amber-400 font-bold flex items-center gap-1.5 mb-1">
        <i class="fa-regular fa-lightbulb"></i> Maslahat (Ochilgan):
      </div>
      <div class="text-zinc-300 leading-relaxed">${escapeHtml(c.hint)}</div>
    `;
  } else {
    hintBox.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="text-zinc-500 flex items-center gap-1.5">
          <i class="fa-solid fa-lock"></i> Maslahat yopiq
        </span>
        <button onclick="unlockHintAction('${c.id}', ${c.hintCost || 5})" class="text-amber-400 hover:text-amber-300 underline">
          Ochish (-${c.hintCost || 5} pts)
        </button>
      </div>
    `;
  }

  document.getElementById('detailMeta').textContent = `ID: ${c.id} • Muallif: ${c.author || 'G51 Red 0'} • Yechimlar: ${c.solves || 0}`;

  const submitBtn = document.getElementById('detailSubmitFlagBtn');
  submitBtn.onclick = () => {
    closeChallengeDetailModal();
    openFlagModal('challenge', c.id, '', c.title);
  };

  document.getElementById('challengeDetailModal').classList.remove('hidden');
}

function closeChallengeDetailModal() {
  const modal = document.getElementById('challengeDetailModal');
  if (modal) modal.classList.add('hidden');
}

async function unlockHintAction(challengeId, cost) {
  if (!confirm(`Ushbu maslahatni ${cost} ball evaziga ochmoqchimisiz?`)) return;

  try {
    const res = await fetch('/api/challenges/unlock-hint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId, userId: state.currentUser.id })
    }).then(r => r.json());

    if (res.success) {
      if (res.user) {
        state.currentUser = res.user;
        localStorage.setItem('htw_user', JSON.stringify(res.user));
        updateAuthUI();
      }
      showToast('Maslahat Ochildi!', res.message, 'info');
      renderFilteredChallenges();
      const modal = document.getElementById('challengeDetailModal');
      if (modal && !modal.classList.contains('hidden')) {
        openChallengeDetailModal(challengeId);
      }
    } else {
      showToast('Xatolik', res.message, 'error');
    }
  } catch (err) {
    showToast('Xatolik', 'Maslahatni ochib bo‘lmadi', 'error');
  }
}
