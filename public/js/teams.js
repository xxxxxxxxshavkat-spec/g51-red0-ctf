/**
 * Hack The World - Teams (Jamoaviy CTF Rejimi)
 * Electric Cyan & Matrix Emerald Theme
 */

async function renderTeams(container) {
  try {
    const res = await fetch('/api/teams').then(r => r.json());
    if (res.success) state.teams = res.teams;
  } catch (e) {}

  const user = state.currentUser;
  const userTeam = user && user.teamId ? state.teams.find(t => t.id === user.teamId) : null;

  container.innerHTML = `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="font-orbitron font-extrabold text-2xl text-white flex items-center gap-2.5">
            <i class="fa-solid fa-users-viewfinder text-emerald-400"></i> CTF JAMOLAR REJIMI (TEAMS)
          </h1>
          <p class="text-xs text-slate-400 font-mono mt-1">
            Do‘stlaringiz bilan birlashing, umumiy ball to‘plang va jamoaviy reytingda 1-o‘rinni egallang!
          </p>
        </div>

        <div class="text-xs font-mono text-slate-400">
          Faol jamoalar: <strong class="text-cyan-400">${state.teams.length}</strong>
        </div>
      </div>

      <!-- Current User Team Status -->
      ${userTeam ? `
        <!-- User has a team -->
        <div class="p-6 rounded-3xl bg-[#090f1a] border border-cyan-500/40 relative overflow-hidden space-y-6 shadow-2xl">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1a273d]">
            <div class="flex items-center space-x-4">
              <img src="${userTeam.avatar}" class="w-16 h-16 rounded-2xl bg-[#141b29] border-2 border-cyan-500/50 p-1">
              <div>
                <div class="flex items-center gap-2">
                  <h2 class="font-orbitron font-bold text-xl text-white">${userTeam.name}</h2>
                  <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">Sizning Jamoangiz</span>
                </div>
                <div class="text-xs font-mono text-slate-400 mt-1 flex items-center gap-3">
                  <span>Yetakchi: <strong class="text-white">${userTeam.leaderName}</strong></span>
                  <span>•</span>
                  <span>Jamoa balli: <strong class="text-cyan-400">${userTeam.points} pts</strong></span>
                </div>
              </div>
            </div>

            <!-- Team Invite Code Box -->
            <div class="flex items-center gap-2 bg-[#04070d] p-2.5 rounded-2xl border border-cyan-500/30">
              <div class="text-left font-mono text-xs">
                <div class="text-[10px] text-slate-500 uppercase">Qo‘shilish Kodi:</div>
                <div class="text-cyan-400 font-extrabold tracking-widest text-sm select-all">${userTeam.code}</div>
              </div>
              <button onclick="copyToClipboard('${userTeam.code}', 'Jamoa kodi nusxalandi!')" class="p-2 rounded-xl bg-[#0e1828] hover:bg-[#14233a] text-slate-300 hover:text-white" title="Kodni nusxalash">
                <i class="fa-regular fa-copy"></i>
              </button>
            </div>
          </div>

          <!-- Members List -->
          <div>
            <h3 class="text-xs font-mono uppercase text-slate-400 mb-3 flex items-center justify-between">
              <span>Jamoa A’zolari (${(userTeam.members || []).length})</span>
              <button onclick="leaveCurrentTeam()" class="text-red-400 hover:text-red-300 text-xs">
                <i class="fa-solid fa-arrow-right-from-bracket mr-1"></i> Jamoani tark etish
              </button>
            </h3>

            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 font-mono text-xs">
              ${(userTeam.members || []).map(m => `
                <div class="p-3 rounded-2xl bg-[#04070d] border border-[#1a273d] flex items-center justify-between">
                  <div class="flex items-center space-x-2.5">
                    <img src="https://api.dicebear.com/7.x/bottts/svg?seed=${m.username}" class="w-8 h-8 rounded-lg bg-[#141b29]">
                    <div>
                      <div class="font-bold text-white">${m.username}</div>
                      <div class="text-[10px] text-slate-500">${m.role}</div>
                    </div>
                  </div>
                  <div class="text-emerald-400 font-bold">+${m.points || 0} pts</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      ` : `
        <!-- User has no team: Option to Create or Join -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <!-- Card 1: Create Team -->
          <div class="p-6 rounded-3xl bg-[#090f1a] border border-cyan-500/30 space-y-4 shadow-xl flex flex-col justify-between">
            <div>
              <div class="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/40 text-cyan-400 flex items-center justify-center text-xl mb-3">
                <i class="fa-solid fa-plus"></i>
              </div>
              <h3 class="font-orbitron font-bold text-lg text-white">Yangi Jamoa Tuzish</h3>
              <p class="text-xs text-slate-400 mt-1 font-sans leading-relaxed">
                O‘z jamoangizga nom bering va yetakchi bo‘ling. Sizga do‘stlaringizni taklif qilish uchun 6 belgili maxsus kod taqdim etiladi.
              </p>

              <div class="mt-4 space-y-3 font-mono text-xs">
                <div>
                  <label class="block text-slate-400 mb-1">Jamoa Nomi</label>
                  <input type="text" id="newTeamName" placeholder="CyberGhosts UZ" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-white focus:outline-none focus:border-cyan-400">
                </div>
                <div>
                  <label class="block text-slate-400 mb-1">Tavsif (Qisqacha)</label>
                  <input type="text" id="newTeamDesc" placeholder="Biz CTF va Pwn musobaqalari uchun jamoamiz..." class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-white focus:outline-none focus:border-cyan-400">
                </div>
              </div>
            </div>

            <button onclick="handleCreateTeam()" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-black font-extrabold font-mono text-xs transition shadow-lg shadow-cyan-500/20">
              <i class="fa-solid fa-flag-checkered mr-1"></i> JAMOA TUZISH
            </button>
          </div>

          <!-- Card 2: Join Team with Code -->
          <div class="p-6 rounded-3xl bg-[#090f1a] border border-emerald-500/30 space-y-4 shadow-xl flex flex-col justify-between">
            <div>
              <div class="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 flex items-center justify-center text-xl mb-3">
                <i class="fa-solid fa-right-to-bracket"></i>
              </div>
              <h3 class="font-orbitron font-bold text-lg text-white">Mavjud Jamoaga Qo‘shilish</h3>
              <p class="text-xs text-slate-400 mt-1 font-sans leading-relaxed">
                Do‘stingiz yoki jamoa yetakchisi bergan 6 belgili taklif kodini kiriting va darhol ularning safiga qo‘shiling.
              </p>

              <div class="mt-4 font-mono text-xs">
                <label class="block text-slate-400 mb-1">Jamoa Taklif Kodi (6 belgi)</label>
                <input type="text" id="joinTeamCode" placeholder="HTW-Z01" class="w-full px-3 py-2.5 bg-[#04070d] border border-[#1a273d] rounded-xl text-emerald-400 font-bold uppercase tracking-widest text-center text-sm focus:outline-none focus:border-emerald-500">
                <div class="text-[11px] text-slate-500 mt-1">Masalan: HTW-Z01 yoki HTW-T77</div>
              </div>
            </div>

            <button onclick="handleJoinTeam()" class="w-full py-2.5 rounded-xl bg-[#0e1828] hover:bg-[#15233a] text-emerald-400 border border-emerald-500/40 font-extrabold font-mono text-xs transition">
              <i class="fa-solid fa-user-plus mr-1"></i> JAMOG‘A QO‘SHILISH
            </button>
          </div>

        </div>
      `}

      <!-- All Teams Directory -->
      <div class="space-y-4 pt-4">
        <h3 class="font-orbitron font-bold text-lg text-white flex items-center gap-2">
          <i class="fa-solid fa-list-ol text-cyan-400"></i> Barcha Jamoalar Katalogi
        </h3>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${state.teams.map((t, idx) => `
            <div class="p-5 rounded-3xl bg-[#090f1a] border border-[#1a273d] card-hover-effect flex flex-col justify-between space-y-4">
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-mono font-bold text-slate-500">#${idx + 1} JAMOA</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-bold">
                    ${t.points || 0} pts
                  </span>
                </div>

                <div class="flex items-center space-x-3">
                  <img src="${t.avatar}" class="w-12 h-12 rounded-xl bg-[#141b29] border border-[#1a273d] p-1">
                  <div>
                    <h4 class="font-bold text-white font-mono text-base">${t.name}</h4>
                    <div class="text-xs text-slate-400 font-mono">Yetakchi: <span class="text-emerald-400">${t.leaderName}</span></div>
                  </div>
                </div>

                <p class="text-xs text-slate-400 line-clamp-2 font-sans leading-relaxed">
                  ${t.description || 'CTF jamoasi.'}
                </p>
              </div>

              <div class="pt-3 border-t border-[#1a273d] flex items-center justify-between font-mono text-xs text-slate-400">
                <span><i class="fa-solid fa-users text-[10px] mr-1 text-cyan-400"></i> ${(t.members || []).length} a’zolar</span>
                <span class="text-[10px] text-slate-500">${new Date(t.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

async function handleCreateTeam() {
  const name = document.getElementById('newTeamName').value.trim();
  const desc = document.getElementById('newTeamDesc').value.trim();

  if (!name) {
    showToast('Xatolik', 'Jamoa nomini kiriting!', 'error');
    return;
  }

  try {
    const res = await fetch('/api/teams/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description: desc, userId: state.currentUser.id })
    }).then(r => r.json());

    if (res.success) {
      state.currentUser = res.user;
      localStorage.setItem('htw_user', JSON.stringify(res.user));
      showToast('Jamoa Yaratildi!', res.message, 'success');
      triggerVictoryCelebration();
      renderTeams(document.getElementById('mainContent'));
    } else {
      showToast('Xatolik', res.message, 'error');
    }
  } catch (err) {
    showToast('Xatolik', 'Jamoa yaratib bo‘lmadi.', 'error');
  }
}

async function handleJoinTeam() {
  const code = document.getElementById('joinTeamCode').value.trim();

  if (!code) {
    showToast('Xatolik', 'Jamoa kodini kiriting!', 'error');
    return;
  }

  try {
    const res = await fetch('/api/teams/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, userId: state.currentUser.id })
    }).then(r => r.json());

    if (res.success) {
      state.currentUser = res.user;
      localStorage.setItem('htw_user', JSON.stringify(res.user));
      showToast('Qo‘shildingiz!', res.message, 'success');
      triggerVictoryCelebration();
      renderTeams(document.getElementById('mainContent'));
    } else {
      showToast('Xatolik', res.message, 'error');
    }
  } catch (err) {
    showToast('Xatolik', 'Jamoaga qo‘shilishda xato yuz berdi.', 'error');
  }
}

async function leaveCurrentTeam() {
  if (!confirm('Haqiqatan ham jamoani tark etmoqchimisiz?')) return;

  try {
    const res = await fetch('/api/teams/leave', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: state.currentUser.id })
    }).then(r => r.json());

    if (res.success) {
      state.currentUser = res.user;
      localStorage.setItem('htw_user', JSON.stringify(res.user));
      showToast('Chiqildi', res.message, 'info');
      renderTeams(document.getElementById('mainContent'));
    }
  } catch (err) {
    showToast('Xatolik', 'Jamoani tark etib bo‘lmadi.', 'error');
  }
}
