/**
 * Hack The World - Leaderboard & Hall of Fame (Individual & Teams)
 * Electric Cyan & Matrix Emerald Theme
 */

let activeLeaderboardTab = 'individual';

async function renderLeaderboard(container) {
  let individualList = [];
  let teamsList = [];

  try {
    const res = await fetch('/api/leaderboard').then(r => r.json());
    if (res.success) {
      individualList = res.leaderboard || [];
      teamsList = res.teams || [];
      state.leaderboard = individualList;
      state.teams = teamsList;
    }
  } catch (e) {}

  container.innerHTML = `
    <div class="space-y-8">
      <!-- Header -->
      <div class="text-center max-w-xl mx-auto space-y-2">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/40 text-cyan-400 text-xs font-mono">
          <i class="fa-solid fa-trophy"></i> GLOBAL HALL OF FAME
        </div>
        <h1 class="font-orbitron font-extrabold text-3xl text-white">
          LIDERLAR <span class="bg-gradient-to-r from-cyan-400 via-emerald-400 to-cyan-400 bg-clip-text text-transparent">JADVALI</span>
        </h1>
        <p class="text-xs text-slate-400 font-mono">
          Yakka tartibdagi va jamoaviy kiberxavfsizlik reytingi.
        </p>

        <!-- Tabs Switcher -->
        <div class="inline-flex p-1 bg-[#090f1a] rounded-2xl border border-[#1a273d] mt-4 font-mono text-xs">
          <button id="lbTabInd" onclick="switchLbTab('individual')" class="px-5 py-2 rounded-xl transition ${activeLeaderboardTab === 'individual' ? 'bg-cyan-500 text-black font-extrabold shadow-lg shadow-cyan-500/20' : 'text-slate-400 hover:text-white'}">
            <i class="fa-solid fa-user-ninja mr-1.5"></i> Yakka Tartibda
          </button>
          <button id="lbTabTeams" onclick="switchLbTab('teams')" class="px-5 py-2 rounded-xl transition ${activeLeaderboardTab === 'teams' ? 'bg-cyan-500 text-black font-extrabold shadow-lg shadow-cyan-500/20' : 'text-slate-400 hover:text-white'}">
            <i class="fa-solid fa-users-viewfinder mr-1.5"></i> Jamoalar (Teams)
          </button>
        </div>
      </div>

      <!-- Container for dynamic table -->
      <div id="leaderboardContent">
        <!-- Rendered dynamically -->
      </div>
    </div>
  `;

  renderActiveLbView();
}

function switchLbTab(tab) {
  activeLeaderboardTab = tab;
  const btnInd = document.getElementById('lbTabInd');
  const btnTeams = document.getElementById('lbTabTeams');

  if (tab === 'individual') {
    btnInd.className = 'px-5 py-2 rounded-xl transition bg-cyan-500 text-black font-extrabold shadow-lg shadow-cyan-500/20';
    btnTeams.className = 'px-5 py-2 rounded-xl transition text-slate-400 hover:text-white';
  } else {
    btnTeams.className = 'px-5 py-2 rounded-xl transition bg-cyan-500 text-black font-extrabold shadow-lg shadow-cyan-500/20';
    btnInd.className = 'px-5 py-2 rounded-xl transition text-slate-400 hover:text-white';
  }

  renderActiveLbView();
}

function renderActiveLbView() {
  const container = document.getElementById('leaderboardContent');
  if (!container) return;

  if (activeLeaderboardTab === 'individual') {
    // Individual view
    const list = state.leaderboard || [];
    container.innerHTML = `
      <div class="rounded-3xl bg-[#090f1a] border border-[#1a273d] overflow-hidden shadow-2xl">
        <div class="overflow-x-auto">
          <table class="w-full text-left font-mono text-xs">
            <thead class="bg-[#060a12] text-slate-400 border-b border-[#1a273d] uppercase">
              <tr>
                <th class="py-3.5 px-4 w-16">#</th>
                <th class="py-3.5 px-4">Hacker Handle</th>
                <th class="py-3.5 px-4">Jamoa</th>
                <th class="py-3.5 px-4">Daraja</th>
                <th class="py-3.5 px-4 text-center">Labs</th>
                <th class="py-3.5 px-4 text-center">Challenges</th>
                <th class="py-3.5 px-4 text-right">Ochko</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#1a273d]/60">
              ${list.map(h => `
                <tr class="terminal-row hover:bg-[#0e1828] transition">
                  <td class="py-3.5 px-4 font-bold ${h.rankNumber === 1 ? 'text-amber-400 text-sm' : h.rankNumber === 2 ? 'text-slate-300' : h.rankNumber === 3 ? 'text-cyan-400' : 'text-slate-500'}">
                    #${h.rankNumber}
                  </td>
                  <td class="py-3.5 px-4">
                    <div class="flex items-center space-x-3">
                      <img src="${h.avatar}" class="w-8 h-8 rounded-xl bg-[#141b29] border border-[#1a273d]">
                      <div>
                        <div class="font-bold text-white flex items-center gap-1.5">
                          ${h.username}
                          <span class="text-[10px] text-slate-500">(${h.country})</span>
                        </div>
                        <div class="text-[10px] text-slate-400 truncate max-w-xs font-sans">${h.bio || ''}</div>
                      </div>
                    </div>
                  </td>
                  <td class="py-3.5 px-4 text-slate-300">
                    <span class="text-cyan-300">${h.teamName || 'Yakka'}</span>
                  </td>
                  <td class="py-3.5 px-4">
                    <span class="px-2 py-0.5 rounded text-[10px] ${getRankBadgeClass(h.rankTitle)}">
                      ${h.rankTitle}
                    </span>
                  </td>
                  <td class="py-3.5 px-4 text-center text-cyan-400 font-bold">${h.machinesCount}</td>
                  <td class="py-3.5 px-4 text-center text-emerald-400 font-bold">${h.challengesCount}</td>
                  <td class="py-3.5 px-4 text-right font-extrabold text-cyan-400 text-sm">
                    ${h.points}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else {
    // Teams view
    const list = state.teams || [];
    container.innerHTML = `
      <div class="rounded-3xl bg-[#090f1a] border border-[#1a273d] overflow-hidden shadow-2xl">
        <div class="overflow-x-auto">
          <table class="w-full text-left font-mono text-xs">
            <thead class="bg-[#060a12] text-slate-400 border-b border-[#1a273d] uppercase">
              <tr>
                <th class="py-3.5 px-4 w-16">#</th>
                <th class="py-3.5 px-4">Jamoa Nomi</th>
                <th class="py-3.5 px-4">Yetakchi</th>
                <th class="py-3.5 px-4 text-center">A’zolar Soni</th>
                <th class="py-3.5 px-4 text-right">Jamoa Umumiy Balli</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#1a273d]/60">
              ${list.map((t, idx) => `
                <tr class="terminal-row hover:bg-[#0e1828] transition">
                  <td class="py-3.5 px-4 font-bold ${idx === 0 ? 'text-amber-400 text-sm' : idx === 1 ? 'text-slate-300' : idx === 2 ? 'text-cyan-400' : 'text-slate-500'}">
                    #${idx + 1}
                  </td>
                  <td class="py-3.5 px-4">
                    <div class="flex items-center space-x-3">
                      <img src="${t.avatar}" class="w-9 h-9 rounded-xl bg-[#141b29] border border-[#1a273d] p-0.5">
                      <div>
                        <div class="font-bold text-white text-sm">${t.name}</div>
                        <div class="text-[10px] text-slate-500 font-sans">${t.description || ''}</div>
                      </div>
                    </div>
                  </td>
                  <td class="py-3.5 px-4 text-cyan-300 font-bold">
                    ${t.leaderName}
                  </td>
                  <td class="py-3.5 px-4 text-center text-slate-300">
                    <span class="px-2 py-0.5 rounded-full bg-[#0e1828] text-emerald-400 font-bold border border-emerald-500/30">
                      ${t.memberCount || (t.members || []).length} a’zo
                    </span>
                  </td>
                  <td class="py-3.5 px-4 text-right font-extrabold text-cyan-400 text-base">
                    ${t.points} pts
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }
}
