/**
 * Hack The World - Dashboard Overview & Skill Matrix (Electric Cyan & Matrix Emerald)
 */

let radarChartInstance = null;

async function renderDashboard(container) {
  const user = state.currentUser || {
    username: 'Mehmon',
    rank: 'Script Kiddie',
    points: 0,
    solvedMachines: [],
    solvedChallenges: []
  };

  const userFlagCount = (user.solvedMachines || []).filter(m => m.type === 'user').length;
  const rootFlagCount = (user.solvedMachines || []).filter(m => m.type === 'root').length;
  const challengeCount = (user.solvedChallenges || []).length;

  container.innerHTML = `
    <!-- Top Welcome Banner -->
    <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0d1524] via-[#09101a] to-[#04070d] border border-cyan-500/30 p-6 md:p-8 shadow-2xl">
      <div class="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
        <i class="fa-solid fa-terminal text-[220px] text-cyan-500"></i>
      </div>

      <div class="relative z-10 max-w-2xl space-y-3">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/40 text-cyan-400 text-xs font-mono">
          <span class="w-2 h-2 rounded-full bg-cyan-400 radar-dot-cyan"></span>
          ARENA STATUS: OPERATIONAL
        </div>
        <h1 class="font-orbitron font-extrabold text-2xl md:text-3xl text-white tracking-wide">
          XUSH KELIBSIZ, <span class="bg-gradient-to-r from-cyan-400 via-emerald-400 to-cyan-400 bg-clip-text text-transparent uppercase">${user.username}</span>!
        </h1>
        <p class="text-slate-300 text-xs sm:text-sm leading-relaxed font-sans">
          Hack The World kiberxavfsizlik va RedTeam maydoniga xush kelibsiz. Mashinalarni ishga tushiring, zaifliklarni toping, o‘z jamoangizni tuzing va jahon reytingida yetakchilikni qo‘lga oling!
        </p>

        <div class="pt-2 flex flex-wrap gap-3">
          <button onclick="navigateTo('machines')" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-black font-extrabold font-mono text-xs transition flex items-center gap-2 shadow-lg shadow-cyan-500/25">
            <i class="fa-solid fa-server"></i> MASHINALARNI KO‘RISH
          </button>
          <button onclick="navigateTo('academy')" class="px-5 py-2.5 rounded-xl bg-[#0e1828] hover:bg-[#15233a] text-cyan-400 border border-cyan-500/30 font-mono text-xs transition flex items-center gap-2">
            <i class="fa-solid fa-graduation-cap"></i> AKADEMIYA YO‘LAKLARI
          </button>
          <button onclick="toggleTerminalDrawer()" class="px-5 py-2.5 rounded-xl bg-[#0e1828] hover:bg-[#15233a] text-emerald-400 border border-emerald-500/30 font-mono text-xs transition flex items-center gap-2">
            <i class="fa-solid fa-terminal"></i> WEB CLI TERMINAL
          </button>
          <button onclick="navigateTo('vpn')" class="px-5 py-2.5 rounded-xl bg-[#0e1828] hover:bg-[#15233a] text-white border border-[#1a273d] font-mono text-xs transition flex items-center gap-2">
            <i class="fa-solid fa-network-wired text-cyan-400"></i> VPN ULASH
          </button>
        </div>
      </div>
    </div>

    <!-- 4 Key Metrics Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
      
      <div class="p-5 rounded-3xl bg-[#090f1a] border border-[#1a273d] card-hover-effect">
        <div class="flex items-center justify-between text-slate-400 text-xs mb-2">
          <span>UMUMIY OCHKO</span>
          <i class="fa-solid fa-bolt text-cyan-400 text-base"></i>
        </div>
        <div class="text-3xl font-extrabold text-white">${user.points || 0} <span class="text-xs text-slate-500 font-normal">pts</span></div>
        <div class="mt-2 text-xs flex items-center gap-2">
          <span class="px-2 py-0.5 rounded text-[10px] font-bold ${getRankBadgeClass(user.rank)}">${user.rank || 'Script Kiddie'}</span>
          <span class="text-slate-400 text-[11px]">Daraja</span>
        </div>
      </div>

      <div class="p-5 rounded-3xl bg-[#090f1a] border border-[#1a273d] card-hover-effect">
        <div class="flex items-center justify-between text-slate-400 text-xs mb-2">
          <span>EGALLANGAN MASHINALAR</span>
          <i class="fa-solid fa-skull text-emerald-400 text-base"></i>
        </div>
        <div class="text-3xl font-extrabold text-white">${rootFlagCount} <span class="text-xs text-slate-500 font-normal">/ ${state.machines.length || 5}</span></div>
        <div class="mt-2 text-xs flex items-center gap-3 text-slate-400">
          <span class="text-cyan-400"><i class="fa-solid fa-user text-[10px] mr-1"></i>${userFlagCount} User</span>
          <span class="text-emerald-400"><i class="fa-solid fa-crown text-[10px] mr-1"></i>${rootFlagCount} Root</span>
        </div>
      </div>

      <div class="p-5 rounded-3xl bg-[#090f1a] border border-[#1a273d] card-hover-effect">
        <div class="flex items-center justify-between text-slate-400 text-xs mb-2">
          <span>JAMOA HOLATI</span>
          <i class="fa-solid fa-users-viewfinder text-purple-400 text-base"></i>
        </div>
        <div class="text-xl font-extrabold text-white truncate">${user.teamName || 'Yakka Tartibda'}</div>
        <div class="mt-2 text-xs text-slate-400">
          ${user.teamId ? '<span class="text-purple-400 font-bold">Faol Jamoa</span>' : '<button onclick="navigateTo(\'teams\')" class="text-cyan-400 hover:underline">Jamoa tuzish &rarr;</button>'}
        </div>
      </div>

      <div class="p-5 rounded-3xl bg-[#090f1a] border border-[#1a273d] card-hover-effect">
        <div class="flex items-center justify-between text-slate-400 text-xs mb-2">
          <span>LAB TARMOQ (VPN)</span>
          <i class="fa-solid fa-shield-halved ${state.vpnConnected ? 'text-cyan-400' : 'text-slate-500'} text-base"></i>
        </div>
        <div class="text-lg font-bold ${state.vpnConnected ? 'text-cyan-400' : 'text-slate-400'}">
          ${state.vpnConnected ? state.vpnIp || '10.10.14.88' : 'Ulanmagan'}
        </div>
        <div class="mt-2 text-xs flex items-center justify-between">
          <span class="text-slate-500 text-[11px]">${state.vpnConnected ? 'tun0 active' : 'Offline'}</span>
          <button onclick="navigateTo('vpn')" class="text-cyan-400 hover:underline text-xs">Sozlash &rarr;</button>
        </div>
      </div>

    </div>

    <!-- Grid: Radar Chart & Recent Solves -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      <!-- Skill Radar -->
      <div class="lg:col-span-1 p-6 rounded-3xl bg-[#090f1a] border border-[#1a273d] flex flex-col justify-between shadow-xl">
        <div>
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
              <i class="fa-solid fa-chart-pie text-cyan-400"></i> Ko‘nikmalar Matritsasi
            </h2>
            <span class="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded">HTW Skills</span>
          </div>
          <p class="text-xs text-slate-400 mb-4 font-sans">
            Web, Kripto, Pwn, Revers va Forensics bo‘yicha tajribangiz.
          </p>
        </div>

        <div class="relative w-full aspect-square max-w-[280px] mx-auto my-auto flex items-center justify-center">
          <canvas id="skillsRadarChart"></canvas>
        </div>

        <div class="mt-4 pt-4 border-t border-[#1a273d] text-[11px] font-mono text-slate-400 flex justify-between">
          <span>Asosiy yo‘nalish:</span>
          <span class="text-emerald-400 font-bold">Web & Privilege Escalation</span>
        </div>
      </div>

      <!-- Right Column: Rank Hierarchy & Live Stream -->
      <div class="lg:col-span-2 space-y-6">
        
        <div class="p-6 rounded-3xl bg-[#090f1a] border border-[#1a273d] space-y-4 shadow-xl">
          <div class="flex items-center justify-between">
            <h2 class="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
              <i class="fa-solid fa-stairs text-cyan-400"></i> Daraja Bosqichlari (Rank Hierarchy)
            </h2>
            <span class="text-xs font-mono text-cyan-400">${user.points || 0} / 3000 pts</span>
          </div>

          <div class="w-full bg-[#04070d] h-3 rounded-full overflow-hidden p-0.5 border border-[#1a273d]">
            <div class="bg-gradient-to-r from-cyan-500 via-emerald-400 to-purple-500 h-full rounded-full transition-all duration-700" style="width: ${Math.min(100, Math.max(5, ((user.points || 0) / 3000) * 100))}%"></div>
          </div>

          <div class="grid grid-cols-5 gap-1 text-center font-mono text-[10px]">
            <div class="${(user.points || 0) >= 0 ? 'text-cyan-400 font-bold' : 'text-slate-500'}">
              Script Kiddie<br><span class="text-[9px] text-slate-500">0+</span>
            </div>
            <div class="${(user.points || 0) >= 600 ? 'text-emerald-400 font-bold' : 'text-slate-500'}">
              Hacker<br><span class="text-[9px] text-slate-500">600+</span>
            </div>
            <div class="${(user.points || 0) >= 1200 ? 'text-cyan-400 font-bold' : 'text-slate-500'}">
              Pro Hacker<br><span class="text-[9px] text-slate-500">1200+</span>
            </div>
            <div class="${(user.points || 0) >= 2000 ? 'text-purple-400 font-bold' : 'text-slate-500'}">
              Elite Hacker<br><span class="text-[9px] text-slate-500">2000+</span>
            </div>
            <div class="${(user.points || 0) >= 3000 ? 'text-red-400 font-bold' : 'text-slate-500'}">
              Omniscient<br><span class="text-[9px] text-slate-500">3000+</span>
            </div>
          </div>
        </div>

        <div class="p-6 rounded-3xl bg-[#090f1a] border border-[#1a273d] space-y-4 shadow-xl">
          <div class="flex items-center justify-between">
            <h2 class="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
              <i class="fa-solid fa-satellite-dish text-cyan-400"></i> Jonli Hujumlar & Yechimlar Oqimi
            </h2>
            <button onclick="navigateTo('crm-logs')" class="text-xs text-slate-400 hover:text-white font-mono">Barchasi &rarr;</button>
          </div>

          <div id="dashboardRecentSolves" class="space-y-2.5 font-mono text-xs">
            <div class="text-slate-500 text-center py-4">Yuklanmoqda...</div>
          </div>
        </div>

      </div>

    </div>
  `;

  initRadarChart();
  loadDashboardSolves();
}

function initRadarChart() {
  const ctx = document.getElementById('skillsRadarChart');
  if (!ctx) return;

  if (radarChartInstance) radarChartInstance.destroy();

  const user = state.currentUser;
  const userSolvedCount = (user?.solvedChallenges || []).length;

  radarChartInstance = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: ['Web', 'Crypto', 'Pwn/Binary', 'Reversing', 'Forensics', 'OSINT'],
      datasets: [
        {
          label: 'Hacker Skill Level',
          data: user ? [75 + userSolvedCount * 3, 60, 45, 55, 70, 80] : [20, 20, 20, 20, 20, 20],
          backgroundColor: 'rgba(0, 240, 255, 0.2)',
          borderColor: '#00f0ff',
          borderWidth: 2,
          pointBackgroundColor: '#00ff88',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#00f0ff'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          angleLines: { color: 'rgba(255, 255, 255, 0.08)' },
          grid: { color: 'rgba(255, 255, 255, 0.08)' },
          pointLabels: {
            color: '#94a3b8',
            font: { family: 'JetBrains Mono', size: 10 }
          },
          ticks: { display: false, max: 100, min: 0 }
        }
      },
      plugins: { legend: { display: false } }
    }
  });
}

async function loadDashboardSolves() {
  const container = document.getElementById('dashboardRecentSolves');
  if (!container) return;

  try {
    const res = await fetch('/api/crm/logs').then(r => r.json());
    if (res.success && res.logs.length > 0) {
      container.innerHTML = res.logs.slice(0, 5).map(log => `
        <div class="p-2.5 rounded-xl bg-[#04070d] border ${log.status === 'VALID' ? 'border-cyan-500/30' : 'border-red-500/30'} flex items-center justify-between">
          <div class="flex items-center space-x-2.5">
            <span class="w-2 h-2 rounded-full ${log.status === 'VALID' ? 'bg-cyan-400' : 'bg-red-400'}"></span>
            <span class="text-white font-bold">${log.username}</span>
            <span class="text-slate-500">&rarr;</span>
            <span class="text-cyan-300 truncate max-w-[140px] sm:max-w-xs">${log.target}</span>
          </div>
          <div class="flex items-center space-x-2">
            ${log.status === 'VALID' ? `<span class="text-emerald-400 font-bold">+${log.pointsAwarded} pts</span>` : `<span class="text-red-400">Failed</span>`}
            <span class="text-slate-500 text-[10px] hidden sm:inline">${new Date(log.timestamp).toLocaleTimeString()}</span>
          </div>
        </div>
      `).join('');
    } else {
      container.innerHTML = `<div class="text-slate-500 text-center py-2">Hozircha faoliyat yo‘q</div>`;
    }
  } catch (err) {
    container.innerHTML = `<div class="text-slate-500 text-center py-2">Yuklab bo‘lmadi</div>`;
  }
}
