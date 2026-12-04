/**
 * Hack The World - Achievements & Badges Showcase
 */

async function renderAchievements(container) {
  let achievements = [];
  try {
    const res = await fetch('/api/achievements').then(r => r.json());
    if (res.success) {
      achievements = res.achievements;
    }
  } catch (e) {
    console.error('Achievements error:', e);
  }

  const user = state.currentUser || { achievements: [] };
  const userBadges = user.achievements || [];

  const unlockedCount = userBadges.length;
  const totalCount = achievements.length;
  const percent = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  const rarityColors = {
    Mythic: { border: 'border-amber-400', glow: 'shadow-amber-500/30', text: 'text-amber-400', bg: 'bg-amber-500/10' },
    Legendary: { border: 'border-red-500', glow: 'shadow-red-500/30', text: 'text-red-400', bg: 'bg-red-500/10' },
    Epic: { border: 'border-purple-500', glow: 'shadow-purple-500/30', text: 'text-purple-400', bg: 'bg-purple-500/10' },
    Rare: { border: 'border-cyan-500', glow: 'shadow-cyan-500/30', text: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    Common: { border: 'border-emerald-500', glow: 'shadow-emerald-500/30', text: 'text-emerald-400', bg: 'bg-emerald-500/10' }
  };

  container.innerHTML = `
    <!-- Achievements Banner -->
    <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0d1524] via-[#09101a] to-[#04070d] border border-cyan-500/30 p-6 md:p-8 shadow-2xl">
      <div class="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
        <i class="fa-solid fa-medal text-[200px] text-cyan-500"></i>
      </div>

      <div class="relative z-10 max-w-2xl space-y-3">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/40 text-cyan-400 text-xs font-mono">
          <i class="fa-solid fa-trophy"></i> YUTUQLAR & BADJLAR
        </div>
        <h1 class="font-orbitron font-extrabold text-2xl md:text-3xl text-white tracking-wide">
          HACKER <span class="bg-gradient-to-r from-cyan-400 via-emerald-400 to-purple-400 bg-clip-text text-transparent">BADJLARI & MUVAFFAQIYATLAR</span>
        </h1>
        <p class="text-slate-300 text-xs sm:text-sm leading-relaxed font-sans">
          Har bir erishilgan yutuq sizning kiberxavfsizlikdagi tajribangizni aks ettiradi. Qonxo‘r (First Blood), Root King va boshqa kamyob badjlarni qo‘lga kiriting!
        </p>

        <div class="pt-2 flex items-center gap-4 text-xs font-mono">
          <div>
            <span class="text-slate-400">Ochilgan Badjlar:</span>
            <span class="text-cyan-400 font-bold ml-1">${unlockedCount} / ${totalCount} (${percent}%)</span>
          </div>
          <div class="w-32 bg-[#1a273d] h-2 rounded-full overflow-hidden">
            <div class="bg-gradient-to-r from-cyan-400 to-emerald-400 h-full rounded-full transition-all duration-500" style="width: ${percent}%"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Badges Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      ${achievements.map(ach => {
        const isUnlocked = userBadges.some(b => (typeof b === 'string' ? b === ach.id : b.id === ach.id));
        const style = rarityColors[ach.rarity] || rarityColors.Common;

        return `
          <div class="p-5 rounded-2xl transition relative overflow-hidden flex flex-col justify-between ${
            isUnlocked
              ? `bg-[#0e1828] border ${style.border} shadow-lg ${style.glow}`
              : 'bg-[#090f1a] border-[#1a273d] opacity-60 hover:opacity-80'
          }">
            <div>
              <div class="flex items-center justify-between mb-3">
                <span class="text-3xl">${ach.icon}</span>
                <div class="flex items-center gap-1.5">
                  <span class="text-[10px] font-mono px-2 py-0.5 rounded-full ${style.bg} ${style.text} font-bold border border-current">
                    ${ach.rarity}
                  </span>
                  ${isUnlocked ? `
                    <span class="text-emerald-400 text-xs" title="Ochilgan">
                      <i class="fa-solid fa-circle-check"></i>
                    </span>
                  ` : `
                    <span class="text-slate-500 text-xs" title="Qulflangan">
                      <i class="fa-solid fa-lock"></i>
                    </span>
                  `}
                </div>
              </div>

              <h3 class="font-orbitron font-bold text-base text-white">${ach.name}</h3>
              <p class="text-xs text-slate-300 mt-1 leading-relaxed">${ach.description}</p>
            </div>

            <div class="mt-4 pt-3 border-t border-[#1a273d] flex items-center justify-between text-xs font-mono">
              <span class="text-slate-400">${ach.category}</span>
              <span class="${isUnlocked ? 'text-emerald-400 font-bold' : 'text-slate-500'}">
                +${ach.points} pts
              </span>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}
