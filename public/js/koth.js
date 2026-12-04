/**
 * Hack The World - King of the Hill (KotH) Live Battle Arena
 */

let kothInterval = null;
let currentKothData = null;

async function renderKotH(container) {
  try {
    const res = await fetch('/api/koth/status').then(r => r.json());
    if (res.success) {
      currentKothData = res.koth;
    }
  } catch (e) {
    console.error('KotH error:', e);
  }

  const koth = currentKothData || {
    hillName: 'The Citadel',
    ip: '10.10.99.1',
    currentKing: { username: 'root_admin', team: 'ZeroDay Army', defenseSeconds: 2400 },
    leaderboard: []
  };

  const king = koth.currentKing || { username: 'None', team: 'None', defenseSeconds: 0 };

  container.innerHTML = `
    <!-- KotH Banner -->
    <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0d1524] via-[#140a1c] to-[#04070d] border border-red-500/30 p-6 md:p-8 shadow-2xl">
      <div class="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
        <i class="fa-solid fa-crown text-[200px] text-red-500"></i>
      </div>

      <div class="relative z-10 max-w-2xl space-y-3">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/40 text-red-400 text-xs font-mono">
          <span class="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
          LIVE PVP ARENA // 1v1 BATTLE OF THE HILL
        </div>
        <h1 class="font-orbitron font-extrabold text-2xl md:text-3xl text-white tracking-wide">
          KING OF THE <span class="bg-gradient-to-r from-red-500 via-amber-400 to-purple-400 bg-clip-text text-transparent">HILL (KotH)</span>
        </h1>
        <p class="text-slate-300 text-xs sm:text-sm leading-relaxed font-sans">
          Harbiy serverga (The Citadel) hujum qiling, ildiz (root) huquqini egallab, maxsus qamal flagini topshiring. Qal’ani qancha ko‘p ushlab tursangiz, har daqiqa uchun shuncha ko‘p ochko olasiz!
        </p>
      </div>
    </div>

    <!-- Active Crown Holder & Hill Target -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      <!-- Current King Card -->
      <div class="p-6 rounded-3xl bg-[#090f1a] border border-amber-500/40 shadow-2xl relative overflow-hidden flex flex-col justify-between">
        <div class="absolute top-0 right-0 p-4 opacity-15">
          <i class="fa-solid fa-crown text-8xl text-amber-400"></i>
        </div>

        <div>
          <div class="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold mb-2 flex items-center gap-1.5">
            <i class="fa-solid fa-crown"></i> HOZIRGI QAL’A HUKMDORI (KING)
          </div>
          
          <div class="flex items-center gap-4 my-3">
            <img src="https://api.dicebear.com/7.x/bottts/svg?seed=${king.username}" class="w-16 h-16 rounded-2xl bg-[#141b29] border-2 border-amber-400 p-1">
            <div>
              <div class="font-orbitron font-extrabold text-xl text-white">${king.username}</div>
              <div class="text-xs font-mono text-cyan-400">${king.team || 'Yakka tartibda'}</div>
            </div>
          </div>
        </div>

        <div class="mt-4 pt-4 border-t border-[#1a273d] space-y-2 font-mono text-xs">
          <div class="flex justify-between items-center text-slate-400">
            <span>Himoya davomiyligi:</span>
            <span id="kothDefenseTimer" class="text-amber-400 font-bold text-sm">${formatSeconds(king.defenseSeconds || 0)}</span>
          </div>
          <div class="flex justify-between items-center text-slate-400">
            <span>Daromad tezligi:</span>
            <span class="text-emerald-400 font-bold">+10 pts / daqiqa</span>
          </div>
        </div>
      </div>

      <!-- Target Machine & Flag Submit -->
      <div class="lg:col-span-2 p-6 rounded-3xl bg-[#090f1a] border border-[#1a273d] shadow-xl flex flex-col justify-between space-y-4">
        <div>
          <div class="flex items-center justify-between mb-3">
            <div>
              <div class="font-orbitron font-bold text-base text-white flex items-center gap-2">
                <i class="fa-solid fa-server text-red-400"></i> ${koth.hillName}
              </div>
              <div class="text-xs font-mono text-cyan-400 mt-0.5">
                Target IP: <span class="bg-[#04070d] px-2 py-0.5 rounded border border-[#1a273d] font-bold">${koth.ip}</span>
              </div>
            </div>
            <span class="text-xs font-mono px-2.5 py-1 rounded bg-red-500/20 text-red-400 border border-red-500/40">
              Qiyinlik: INSANE
            </span>
          </div>

          <div class="p-3.5 rounded-xl bg-[#04070d] border border-[#1a273d] text-xs font-mono text-slate-300 space-y-1.5">
            <div class="text-amber-400 font-bold"><i class="fa-solid fa-crosshairs mr-1"></i> Qal’ani egallash yo‘riqnomasi:</div>
            <div>1. VPN tarmog‘iga ulaning va <code class="text-cyan-400">${koth.ip}</code> manzilini skaner qiling.</div>
            <div>2. Zaiflikni topib root shell oling va <code class="text-red-400">/root/koth.flag</code> faylidagi flagni o‘qing.</div>
            <div>3. Flagni quyidagi maydonga kiritib yangi Qal’a Hukmdori bo‘ling!</div>
          </div>
        </div>

        <!-- Submit Capture Form -->
        <div class="pt-2">
          <label class="block text-xs font-mono text-red-400 uppercase mb-1.5">
            <i class="fa-solid fa-flag mr-1"></i> Qal’a Flagini Topshirish (HTW{...})
          </label>
          <div class="flex gap-2">
            <input type="text" id="kothFlagInput" placeholder="HTW{koth_c1t4d3l_...}" class="flex-1 px-4 py-2.5 bg-[#04070d] border border-red-500/40 rounded-xl text-red-400 font-mono text-xs focus:outline-none focus:border-red-500">
            <button onclick="submitKothCapture()" class="px-5 py-2.5 bg-gradient-to-r from-red-500 to-amber-500 hover:from-red-400 hover:to-amber-400 text-black font-extrabold font-mono text-xs rounded-xl transition shadow-lg shadow-red-500/25 flex items-center gap-1.5 shrink-0">
              <i class="fa-solid fa-crown"></i> EGALLASH
            </button>
          </div>
        </div>
      </div>

    </div>

    <!-- KotH Leaderboard Table -->
    <div class="p-6 rounded-3xl bg-[#090f1a] border border-[#1a273d] shadow-xl space-y-4">
      <div class="flex items-center justify-between border-b border-[#1a273d] pb-3">
        <h3 class="font-orbitron font-bold text-sm text-white flex items-center gap-2">
          <i class="fa-solid fa-shield-halved text-amber-400"></i> KotH Eng Ko‘p Himoyalaganlar
        </h3>
        <span class="text-xs font-mono text-slate-400">Barcha mavsum</span>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left font-mono text-xs">
          <thead>
            <tr class="border-b border-[#1a273d] text-slate-400 uppercase text-[10px]">
              <th class="py-2.5 px-3">O‘rin</th>
              <th class="py-2.5 px-3">Hacker</th>
              <th class="py-2.5 px-3">Jamoa</th>
              <th class="py-2.5 px-3">Ushlab turilgan vaqt</th>
              <th class="py-2.5 px-3 text-right">Olingan Ochko</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#1a273d]">
            ${(koth.leaderboard || []).map((row, idx) => `
              <tr class="hover:bg-[#0e1828] transition">
                <td class="py-3 px-3 font-bold ${idx === 0 ? 'text-amber-400' : idx === 1 ? 'text-slate-300' : 'text-slate-500'}">
                  #${idx + 1}
                </td>
                <td class="py-3 px-3 flex items-center gap-2 font-bold text-white">
                  <img src="https://api.dicebear.com/7.x/bottts/svg?seed=${row.username}" class="w-6 h-6 rounded-lg bg-[#141b29]">
                  ${row.username}
                </td>
                <td class="py-3 px-3 text-cyan-400">${row.team || 'Yakka'}</td>
                <td class="py-3 px-3 text-slate-300">${row.heldMinutes} daqiqa</td>
                <td class="py-3 px-3 text-right font-bold text-emerald-400">+${row.points} pts</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Start ticking counter
  if (kothInterval) clearInterval(kothInterval);
  kothInterval = setInterval(() => {
    if (currentKothData && currentKothData.currentKing) {
      currentKothData.currentKing.defenseSeconds = (currentKothData.currentKing.defenseSeconds || 0) + 1;
      const timerEl = document.getElementById('kothDefenseTimer');
      if (timerEl) {
        timerEl.innerText = formatSeconds(currentKothData.currentKing.defenseSeconds);
      }
    }
  }, 1000);
}

function formatSeconds(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m} daq ${s} son`;
}

async function submitKothCapture() {
  if (!state.currentUser) {
    showToast('Xatolik', 'Avval tizimga kiring!', 'error');
    return;
  }

  const input = document.getElementById('kothFlagInput');
  if (!input || !input.value.trim()) {
    showToast('Ogohlantirish', 'Flagni kiriting!', 'info');
    return;
  }

  const flag = input.value.trim();

  try {
    const res = await fetch('/api/koth/capture', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        flag,
        userId: state.currentUser.id
      })
    }).then(r => r.json());

    if (res.success) {
      showToast('👑 QAL’A EGALLANDI!', res.message, 'success');
      triggerVictoryCelebration();

      if (res.user) {
        state.currentUser = res.user;
        localStorage.setItem('htw_user', JSON.stringify(res.user));
        updateAuthUI();
      }

      currentKothData = res.koth;
      renderKotH(document.getElementById('mainContent'));
    } else {
      showToast('Xato Flag', res.message || 'KotH flagi noto‘g‘ri!', 'error');
    }
  } catch (err) {
    showToast('Xatolik', 'Serverga so‘rov yuborishda xato yuz berdi.', 'error');
  }
}
