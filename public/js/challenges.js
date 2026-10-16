/**
 * Hack The World - CTF Challenges Module (with First Blood 🩸 & Hint Unlock)
 */

let activeChallengeCategory = 'All';

async function renderChallenges(container) {
  try {
    const res = await fetch('/api/challenges').then(r => r.json());
    if (res.success) state.challenges = res.challenges;
  } catch (e) {}

  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="font-orbitron font-extrabold text-2xl text-white flex items-center gap-2.5">
            <i class="fa-solid fa-puzzle-piece text-orange-500"></i> CTF TOPSHIRIQLARI (CHALLENGES)
          </h1>
          <p class="text-xs text-slate-400 font-mono mt-1">
            Kriptografiya, Web zaifliklar, Binary pwn, Reverse engineering va Forensics topshiriqlari.
          </p>
        </div>

        <div class="flex items-center gap-2 font-mono text-xs">
          <span class="text-slate-400">Jami topshiriqlar:</span>
          <span class="text-orange-400 font-bold bg-orange-500/10 border border-orange-500/30 px-2.5 py-0.5 rounded-full">${state.challenges.length}</span>
        </div>
      </div>

      <!-- Categories Filter Tabs -->
      <div class="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        ${['All', 'Web', 'Crypto', 'Pwn', 'Reversing', 'Forensics', 'OSINT'].map(cat => `
          <button onclick="setChallengeCategory('${cat}')" id="cat-btn-${cat}" class="px-4 py-2 rounded-xl text-xs font-mono font-semibold transition shrink-0 ${activeChallengeCategory === cat ? 'bg-orange-500 text-black shadow-lg shadow-orange-500/25 font-bold' : 'bg-[#0d121d] border border-[#222d42] text-slate-300 hover:text-white hover:bg-[#141c2b]'}">
            ${getCategoryIcon(cat)} ${cat}
          </button>
        `).join('')}
      </div>

      <!-- Challenges Grid -->
      <div id="challengesContainer" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <!-- Rendered dynamically -->
      </div>
    </div>
  `;

  renderFilteredChallenges();
}

function getCategoryIcon(cat) {
  switch (cat.toLowerCase()) {
    case 'web': return '<i class="fa-solid fa-globe mr-1.5 text-cyan-400"></i>';
    case 'crypto': return '<i class="fa-solid fa-key mr-1.5 text-amber-400"></i>';
    case 'pwn': return '<i class="fa-solid fa-bug mr-1.5 text-red-400"></i>';
    case 'reversing': return '<i class="fa-solid fa-microchip mr-1.5 text-orange-400"></i>';
    case 'forensics': return '<i class="fa-solid fa-magnifying-glass-chart mr-1.5 text-indigo-400"></i>';
    case 'osint': return '<i class="fa-solid fa-satellite mr-1.5 text-teal-400"></i>';
    default: return '<i class="fa-solid fa-cubes mr-1.5 text-orange-400"></i>';
  }
}

function setChallengeCategory(cat) {
  activeChallengeCategory = cat;
  document.querySelectorAll('[id^="cat-btn-"]').forEach(btn => {
    btn.className = 'px-4 py-2 rounded-xl text-xs font-mono font-semibold transition shrink-0 bg-[#0d121d] border border-[#222d42] text-slate-300 hover:text-white hover:bg-[#141c2b]';
  });

  const activeBtn = document.getElementById(`cat-btn-${cat}`);
  if (activeBtn) {
    activeBtn.className = 'px-4 py-2 rounded-xl text-xs font-mono font-semibold transition shrink-0 bg-orange-500 text-black shadow-lg shadow-orange-500/25 font-bold';
  }

  renderFilteredChallenges();
}

function renderFilteredChallenges() {
  const container = document.getElementById('challengesContainer');
  if (!container) return;

  const user = state.currentUser;
  const filtered = state.challenges.filter(c => {
    if (activeChallengeCategory === 'All') return true;
    return c.category.toLowerCase() === activeChallengeCategory.toLowerCase();
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-16 text-center text-slate-500 font-mono">
        <i class="fa-solid fa-box-open text-4xl mb-3 block opacity-30 text-orange-500"></i>
        Bu toifada topshiriqlar mavjud emas
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(c => {
    const isSolved = user && user.solvedChallenges && user.solvedChallenges.includes(c.id);
    const isHintUnlocked = user && user.unlockedHints && user.unlockedHints.includes(c.id);

    return `
      <div class="p-5 rounded-3xl bg-[#0d121d] border ${isSolved ? 'border-orange-500/50 bg-[#16120e]' : 'border-[#222d42]'} card-hover-effect flex flex-col justify-between space-y-4">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#141b29] border border-[#222d42] text-slate-300">
              ${c.category}
            </span>
            <div class="flex items-center gap-1.5">
              <span class="text-xs font-mono font-bold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-full border border-orange-500/30">
                ${c.points} pts
              </span>
              ${isSolved ? `
                <span class="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold flex items-center gap-1">
                  <i class="fa-solid fa-check"></i> YECHILDI
                </span>
              ` : ''}
            </div>
          </div>

          <h3 class="font-orbitron font-bold text-base text-white hover:text-orange-400 transition cursor-pointer">
            ${c.title}
          </h3>

          <p class="text-xs text-slate-400 leading-relaxed font-sans">
            ${c.description}
          </p>

          <!-- First Blood Badge -->
          ${c.firstBlood ? `
            <div class="p-2 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-between text-[11px] font-mono">
              <span class="text-red-400 font-bold flex items-center gap-1">
                🩸 FIRST BLOOD:
              </span>
              <span class="text-white font-bold">${c.firstBlood.username}</span>
            </div>
          ` : `
            <div class="p-1.5 rounded-lg bg-[#07090e] border border-[#222d42] text-[10px] font-mono text-slate-500 flex items-center gap-1">
              <span>🩸 First Blood hali olinmagan! (+10 bonus ball)</span>
            </div>
          `}

          <!-- Hint Unlock System -->
          <div id="hintBox-${c.id}" class="text-xs font-mono bg-[#07090e] p-2.5 rounded-2xl border border-[#222d42]">
            ${isHintUnlocked ? `
              <div class="text-amber-400 font-bold flex items-center gap-1.5 mb-1">
                <i class="fa-regular fa-lightbulb"></i> Maslahat (Ochilgan):
              </div>
              <div class="text-slate-300 text-[11px] leading-relaxed">
                ${c.hint}
              </div>
            ` : `
              <div class="flex items-center justify-between">
                <span class="text-slate-500 text-[11px] flex items-center gap-1">
                  <i class="fa-solid fa-lock text-slate-600"></i> Maslahat yopiq
                </span>
                <button onclick="unlockHintAction('${c.id}', ${c.hintCost || 5})" class="text-amber-400 hover:text-amber-300 text-[11px] underline">
                  Ochish (-${c.hintCost || 5} pts)
                </button>
              </div>
            `}
          </div>
        </div>

        <div class="pt-3 border-t border-[#222d42] flex items-center justify-between text-xs font-mono">
          <span class="text-slate-500 flex items-center gap-1">
            <i class="fa-solid fa-user-ninja text-[10px] text-amber-400"></i> ${c.solves || 0} yechimlar
          </span>

          <button onclick="openFlagModal('challenge', '${c.id}', '', '${c.title}')" class="px-4 py-2 rounded-xl ${isSolved ? 'bg-orange-500/10 text-orange-400 border border-orange-500/30' : 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-black font-extrabold shadow-lg shadow-orange-500/20'} transition flex items-center gap-1.5">
            <i class="fa-solid fa-flag text-xs"></i>
            <span>${isSolved ? 'Qayta topshirish' : 'Flag Topshirish'}</span>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

async function unlockHintAction(challengeId, cost) {
  if (!confirm(`Haqiqatan ham ushbu maslahatni ${cost} ball evaziga ochmoqchimisiz?`)) return;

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
    } else {
      showToast('Xatolik', res.message, 'error');
    }
  } catch (err) {
    showToast('Xatolik', 'Maslahatni ochib bo‘lmadi', 'error');
  }
}
