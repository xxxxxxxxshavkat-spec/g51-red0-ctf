/**
 * Hack The World - Machines (HTB Style with First Blood 🩸, Reset Lab, Write-ups)
 * Electric Cyan & Matrix Emerald Cyber Aesthetic
 */

let activeMachineFilter = {
  os: 'all',
  difficulty: 'all',
  search: ''
};

let currentModalTarget = null;

async function renderMachines(container) {
  try {
    const res = await fetch('/api/machines').then(r => r.json());
    if (res.success) state.machines = res.machines;
  } catch (e) {}

  container.innerHTML = `
    <div class="space-y-4">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="font-orbitron font-extrabold text-2xl text-white flex items-center gap-2.5">
            <i class="fa-solid fa-server text-cyan-400"></i> TARGET LAB MASHINALAR (HTB)
          </h1>
          <p class="text-xs text-slate-400 font-mono mt-1">
            Mashinani ishga tushiring (1 soat 30 minut vaqt beriladi). Zaifliklarni topib, User va Root flaglarini oling!
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <div class="relative">
            <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 font-mono text-xs">
              <i class="fa-solid fa-magnifying-glass"></i>
            </span>
            <input type="text" id="machineSearchInput" oninput="handleMachineSearch(this.value)" placeholder="Mashina qidirish..." class="pl-8 pr-3 py-1.5 bg-[#090f1a] border border-[#1a273d] rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-400">
          </div>

          <select id="machineOsFilter" onchange="handleMachineOsFilter(this.value)" class="px-3 py-1.5 bg-[#090f1a] border border-[#1a273d] rounded-xl text-xs font-mono text-slate-300 focus:outline-none focus:border-cyan-400">
            <option value="all">Barcha OS</option>
            <option value="Linux">Linux</option>
            <option value="Windows">Windows</option>
          </select>

          <select id="machineDiffFilter" onchange="handleMachineDiffFilter(this.value)" class="px-3 py-1.5 bg-[#090f1a] border border-[#1a273d] rounded-xl text-xs font-mono text-slate-300 focus:outline-none focus:border-cyan-400">
            <option value="all">Barcha Qiyinchilik</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
            <option value="Insane">Insane</option>
          </select>
        </div>
      </div>

      <div id="machinesGrid" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <!-- Rendered dynamically -->
      </div>
    </div>
  `;

  renderFilteredMachines();
}

function renderFilteredMachines() {
  const grid = document.getElementById('machinesGrid');
  if (!grid) return;

  const user = state.currentUser;
  const filtered = state.machines.filter(m => {
    const matchesSearch = !activeMachineFilter.search || m.name.toLowerCase().includes(activeMachineFilter.search.toLowerCase()) || m.description.toLowerCase().includes(activeMachineFilter.search.toLowerCase());
    const matchesOs = activeMachineFilter.os === 'all' || m.os.toLowerCase() === activeMachineFilter.os.toLowerCase();
    const matchesDiff = activeMachineFilter.difficulty === 'all' || m.difficulty.toLowerCase() === activeMachineFilter.difficulty.toLowerCase();
    return matchesSearch && matchesOs && matchesDiff;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-16 text-center text-slate-500 font-mono">
        <i class="fa-solid fa-server text-4xl mb-3 block opacity-30 text-cyan-400"></i>
        Hech qanday mashina topilmadi
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(m => {
    const isUserSolved = user && user.solvedMachines && user.solvedMachines.some(s => s.machineId === m.id && s.type === 'user');
    const isRootSolved = user && user.solvedMachines && user.solvedMachines.some(s => s.machineId === m.id && s.type === 'root');
    const isLabActive = state.activeLab && state.activeLab.machineId === m.id;

    return `
      <div class="rounded-3xl bg-[#090f1a] border border-[#1a273d] overflow-hidden card-hover-effect flex flex-col justify-between">
        <div>
          <!-- Banner -->
          <div class="h-32 relative bg-cover bg-center overflow-hidden" style="background-image: url('${m.avatar}')">
            <div class="absolute inset-0 bg-gradient-to-t from-[#090f1a] via-[#090f1a]/70 to-transparent"></div>
            
            <div class="absolute top-3 left-3 flex items-center gap-1.5">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${getDifficultyClass(m.difficulty)}">
                ${m.difficulty}
              </span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-black/60 border border-white/10 text-white flex items-center gap-1">
                <i class="fa-brands fa-${m.os.toLowerCase() === 'windows' ? 'windows text-cyan-400' : 'linux text-emerald-400'}"></i>
                ${m.os}
              </span>
            </div>

            <div class="absolute top-3 right-3 flex items-center gap-1.5">
              <span class="text-xs font-mono font-bold text-amber-400 flex items-center gap-1 bg-black/60 px-2 py-0.5 rounded-full border border-amber-500/30">
                <i class="fa-solid fa-star text-[10px]"></i> ${m.rating || 4.8}
              </span>
            </div>

            <div class="absolute bottom-2 right-3 flex items-center gap-2">
              <span class="px-2 py-0.5 rounded text-[10px] font-mono flex items-center gap-1 ${isUserSolved ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40' : 'bg-black/50 text-slate-500'}">
                <i class="fa-solid fa-user"></i> User
              </span>
              <span class="px-2 py-0.5 rounded text-[10px] font-mono flex items-center gap-1 ${isRootSolved ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-black/50 text-slate-500'}">
                <i class="fa-solid fa-crown"></i> Root
              </span>
            </div>
          </div>

          <div class="p-5 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="font-orbitron font-bold text-lg text-white">${m.name}</h3>
              <span class="text-xs font-mono text-cyan-400 font-bold">${m.points} pts</span>
            </div>

            <p class="text-xs text-slate-400 line-clamp-2 leading-relaxed font-sans">
              ${m.description}
            </p>

            <!-- First Blood Indicators -->
            <div class="grid grid-cols-2 gap-2 text-[10px] font-mono">
              <div class="p-1.5 rounded-lg bg-red-500/10 border border-red-500/20 truncate">
                <span class="text-red-400 font-bold">🩸 1st User:</span>
                <span class="text-slate-300">${m.firstBloodUser ? m.firstBloodUser.username : 'Olinmagan'}</span>
              </div>
              <div class="p-1.5 rounded-lg bg-red-500/10 border border-red-500/20 truncate">
                <span class="text-red-400 font-bold">🩸 1st Root:</span>
                <span class="text-slate-300">${m.firstBloodRoot ? m.firstBloodRoot.username : 'Olinmagan'}</span>
              </div>
            </div>

            <!-- Tags -->
            <div class="flex flex-wrap gap-1.5 pt-1">
              ${(m.tags || []).map(t => `<span class="px-2 py-0.5 rounded text-[10px] font-mono bg-[#0e1828] text-slate-300 border border-[#1a273d]">${t}</span>`).join('')}
            </div>

            <!-- Target IP & Pentest Commands -->
            <div class="p-3 rounded-2xl bg-[#04070d] border border-[#1a273d] space-y-2 font-mono text-xs">
              <div class="flex items-center justify-between">
                <span class="text-slate-400">Target IP:</span>
                <div class="flex items-center gap-2">
                  <span class="text-cyan-400 font-bold">${m.ip}</span>
                  <button onclick="copyToClipboard('${m.ip}', 'IP nusxalandi!')" class="text-slate-400 hover:text-white" title="IP nusxalash">
                    <i class="fa-regular fa-copy"></i>
                  </button>
                </div>
              </div>

              <div class="pt-1 border-t border-[#1a273d] flex items-center justify-between text-[10px] text-slate-500">
                <span>Buyruqlar:</span>
                <div class="flex gap-1.5">
                  <button onclick="copyToClipboard('nmap -sC -sV ${m.ip}', 'Nmap nusxalandi!')" class="hover:text-cyan-400 underline">nmap</button>
                  <span>•</span>
                  <button onclick="copyToClipboard('ping -c 3 ${m.ip}', 'Ping nusxalandi!')" class="hover:text-emerald-400 underline">ping</button>
                  <span>•</span>
                  <button onclick="openWriteupModal('${m.id}', '${m.name}')" class="hover:text-cyan-400 underline font-bold">write-up</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="p-5 pt-0 space-y-2">
          ${isLabActive ? `
            <div class="flex items-center gap-2">
              <button onclick="terminateCurrentLab()" class="flex-1 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/40 text-red-400 font-mono text-xs font-bold transition flex items-center justify-center gap-1.5">
                <i class="fa-solid fa-power-off"></i> To‘xtatish
              </button>
              <button onclick="resetMachineLab('${m.id}')" class="px-3 py-2 rounded-xl bg-[#0e1828] hover:bg-[#15233a] text-cyan-400 border border-[#1a273d] font-mono text-xs" title="Mashinani Reboot qilish">
                <i class="fa-solid fa-rotate-right"></i>
              </button>
            </div>
          ` : `
            <button onclick="spawnMachineLab('${m.id}')" class="w-full py-2.5 rounded-xl bg-[#0e1828] hover:bg-[#15233a] text-cyan-400 border border-cyan-500/30 hover:border-cyan-500 font-mono text-xs font-bold transition flex items-center justify-center gap-2">
              <i class="fa-solid fa-play"></i> Mashinani Ishga Tushirish (1h 30m)
            </button>
          `}

          <div class="grid grid-cols-2 gap-2 pt-1 font-mono text-xs">
            <button onclick="openFlagModal('machine', '${m.id}', 'user', '${m.name}')" class="py-2 px-2 rounded-xl ${isUserSolved ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30' : 'bg-[#080e18] text-slate-300 hover:text-white border border-[#1a273d] hover:border-cyan-500/50'} transition flex items-center justify-center gap-1.5 truncate">
              <i class="fa-solid ${isUserSolved ? 'fa-check text-cyan-400' : 'fa-flag text-cyan-400'}"></i>
              <span>${isUserSolved ? 'User Owned' : 'User Flag'}</span>
            </button>

            <button onclick="openFlagModal('machine', '${m.id}', 'root', '${m.name}')" class="py-2 px-2 rounded-xl ${isRootSolved ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-[#080e18] text-slate-300 hover:text-white border border-[#1a273d] hover:border-emerald-500/50'} transition flex items-center justify-center gap-1.5 truncate">
              <i class="fa-solid ${isRootSolved ? 'fa-check text-emerald-400' : 'fa-crown text-emerald-400'}"></i>
              <span>${isRootSolved ? 'Root Owned' : 'Root Flag'}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function getDifficultyClass(diff) {
  switch (diff.toLowerCase()) {
    case 'easy': return 'diff-easy';
    case 'medium': return 'diff-medium';
    case 'hard': return 'diff-hard';
    case 'insane': return 'diff-insane';
    default: return 'diff-easy';
  }
}

function handleMachineSearch(val) {
  activeMachineFilter.search = val;
  renderFilteredMachines();
}

function handleMachineOsFilter(val) {
  activeMachineFilter.os = val;
  renderFilteredMachines();
}

function handleMachineDiffFilter(val) {
  activeMachineFilter.difficulty = val;
  renderFilteredMachines();
}

async function spawnMachineLab(machineId) {
  if (!state.currentUser) {
    showToast('Diqqat', 'Avval tizimga kiring!', 'error');
    return;
  }

  try {
    const res = await fetch('/api/machines/spawn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ machineId, userId: state.currentUser.id })
    }).then(r => r.json());

    if (res.success) {
      startLabCountdown(res.lab);
      showToast('Lab Faollashtirildi!', res.message, 'success');
      renderFilteredMachines();
    } else {
      showToast('Xatolik', res.message, 'error');
    }
  } catch (err) {
    showToast('Xatolik', 'Labni ishga tushirishda xato.', 'error');
  }
}

async function resetMachineLab(machineId) {
  if (!confirm('Mashinani qayta yuklamoqchimisiz (Reboot)? Barcha jarayonlar tozalanadi.')) return;

  try {
    const res = await fetch('/api/machines/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ machineId, userId: state.currentUser.id })
    }).then(r => r.json());

    if (res.success) {
      startLabCountdown(res.lab);
      showToast('Mashina Qayta Yuklandi!', res.message, 'info');
      renderFilteredMachines();
    }
  } catch (err) {
    showToast('Xatolik', 'Mashinani qayta yuklashda xato.', 'error');
  }
}

// Open Writeup Dialog
function openWriteupModal(machineId, machineName) {
  const title = prompt(`${machineName} bo‘yicha Write-up (Yechim) sarlavhasini kiriting:`);
  if (!title) return;
  const content = prompt(`Write-up matnini (Recon, Exploitation, PrivEsc bosqichlari) kiriting:`);
  if (!content) return;

  fetch('/api/writeups/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      targetId: machineId,
      title,
      content,
      userId: state.currentUser.id
    })
  }).then(r => r.json()).then(res => {
    if (res.success) {
      showToast('Write-up Qabul Qilindi!', res.message, 'success');
    } else {
      showToast('Xatolik', res.message, 'error');
    }
  }).catch(() => showToast('Xatolik', 'Yuborishda xato', 'error'));
}

function openFlagModal(type, targetId, flagType = '', targetName = '') {
  currentModalTarget = { type, id: targetId, flagType, name: targetName };
  const modal = document.getElementById('flagModal');
  const title = document.getElementById('flagModalTitle');
  const sub = document.getElementById('flagModalSubtitle');
  const info = document.getElementById('flagModalInfoBox');
  const input = document.getElementById('flagInput');

  input.value = '';

  if (type === 'machine') {
    title.innerText = `${targetName} - Flag Topshirish`;
    sub.innerText = `${flagType.toUpperCase()} tizim bayrog‘i`;
    info.innerHTML = `
      <div class="flex justify-between text-slate-300">
        <span>Target:</span> <strong class="text-white">${targetName}</strong>
      </div>
      <div class="flex justify-between text-slate-300">
        <span>Kategoriya:</span> <strong class="text-emerald-400">${flagType.toUpperCase()} Privilege Escalation</strong>
      </div>
      <div class="flex justify-between text-slate-300">
        <span>Mukofot:</span> <strong class="text-cyan-400">+${flagType === 'root' ? '15' : '10'} pts (1st blood: +10 bonus)</strong>
      </div>
    `;
  } else {
    title.innerText = `${targetName} - Flag Topshirish`;
    sub.innerText = `CTF Topshirig‘i tekshiruvi`;
    info.innerHTML = `
      <div class="flex justify-between text-slate-300">
        <span>Topshiriq:</span> <strong class="text-white">${targetName}</strong>
      </div>
      <div class="flex justify-between text-slate-300">
        <span>Holat:</span> <strong class="text-cyan-400">Server-side tekshiruv</strong>
      </div>
    `;
  }

  modal.classList.remove('hidden');
}

function closeFlagModal() {
  const modal = document.getElementById('flagModal');
  if (modal) modal.classList.add('hidden');
}

// Submit Flag Action (Client NEVER compares flags - 100% server-side)
async function submitFlagAction() {
  const flag = document.getElementById('flagInput').value.trim();
  if (!flag) {
    showToast('Xatolik', 'Iltimos, flagni kiriting!', 'error');
    return;
  }

  if (!currentModalTarget) return;

  try {
    let endpoint = currentModalTarget.type === 'machine' ? '/api/machines/submit-flag' : '/api/challenges/submit-flag';
    let payload = currentModalTarget.type === 'machine'
      ? { machineId: currentModalTarget.id, flagType: currentModalTarget.flagType, flag, userId: state.currentUser.id }
      : { challengeId: currentModalTarget.id, flag, userId: state.currentUser.id };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(r => r.json());

    if (res.success) {
      state.currentUser = res.user;
      localStorage.setItem('htw_user', JSON.stringify(res.user));
      updateAuthUI();
      closeFlagModal();
      showToast('PWNED!', res.message, 'success');
      triggerVictoryCelebration();

      if (state.activeTab === 'machines') renderFilteredMachines();
      if (state.activeTab === 'challenges') renderFilteredChallenges();
      if (state.activeTab === 'dashboard') renderDashboard(document.getElementById('mainContent'));
    } else {
      showToast('Xatolik', res.message, 'error');
    }
  } catch (err) {
    showToast('Xatolik', 'Flag tekshirishda xato yuz berdi.', 'error');
  }
}
