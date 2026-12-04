/**
 * Hack The World - Academy & Guided Cybersecurity Learning Paths
 */

let academyPaths = [];
let activePathId = null;

async function renderAcademy(container) {
  try {
    const res = await fetch('/api/academy/paths').then(r => r.json());
    if (res.success) {
      academyPaths = res.paths;
    }
  } catch (e) {
    console.error('Academy fetch error:', e);
  }

  if (!activePathId && academyPaths.length > 0) {
    activePathId = academyPaths[0].id;
  }

  const user = state.currentUser || { points: 0, academyProgress: {} };
  const userProgress = user.academyProgress || {};

  const activePath = academyPaths.find(p => p.id === activePathId) || academyPaths[0];

  container.innerHTML = `
    <!-- Academy Header Banner -->
    <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0d1524] via-[#09101a] to-[#04070d] border border-cyan-500/30 p-6 md:p-8 shadow-2xl">
      <div class="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
        <i class="fa-solid fa-graduation-cap text-[200px] text-cyan-500"></i>
      </div>

      <div class="relative z-10 max-w-2xl space-y-3">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/40 text-cyan-400 text-xs font-mono">
          <i class="fa-solid fa-brain"></i> HTB ACADEMY // SYSTEMATIK TA'LIM
        </div>
        <h1 class="font-orbitron font-extrabold text-2xl md:text-3xl text-white tracking-wide">
          KIBERXAVFSIZLIK <span class="bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">O‘QUV YO‘LAKLARI</span>
        </h1>
        <p class="text-slate-300 text-xs sm:text-sm leading-relaxed font-sans">
          Nazariy bilimlar, professional xakerlik usullari va interaktiv viktorinalar orqali kiberxavfsizlik ko‘nikmalaringizni amalda mustahkamlang. Har bir to‘g‘ri test uchun +50 ochko beriladi!
        </p>
      </div>
    </div>

    <!-- Learning Path Selection Tabs -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      ${academyPaths.map(path => {
        const isActive = path.id === activePathId;
        const solvedCount = (userProgress[path.id] || []).length;
        const totalCount = path.modules ? path.modules.length : 0;
        const percent = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;

        return `
          <div onclick="selectAcademyPath('${path.id}')" class="p-5 rounded-2xl cursor-pointer transition border ${
            isActive ? 'bg-[#0e1828] border-cyan-500 shadow-lg shadow-cyan-500/20' : 'bg-[#090f1a] border-[#1a273d] hover:border-cyan-500/40'
          }">
            <div class="flex items-center justify-between mb-3">
              <div class="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 text-lg">
                <i class="fa-solid ${path.icon}"></i>
              </div>
              <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">${path.level}</span>
            </div>
            <h3 class="font-orbitron font-bold text-sm text-white">${path.title}</h3>
            <p class="text-xs text-slate-400 mt-1 line-clamp-2">${path.description}</p>
            
            <div class="mt-4 pt-3 border-t border-[#1a273d] flex items-center justify-between text-xs font-mono">
              <span class="text-slate-400"><i class="fa-solid fa-clock mr-1"></i>${path.duration}</span>
              <span class="${percent === 100 ? 'text-emerald-400' : 'text-cyan-400'} font-bold">${solvedCount}/${totalCount} (${percent}%)</span>
            </div>
          </div>
        `;
      }).join('')}
    </div>

    <!-- Active Path Detail & Modules -->
    ${activePath ? `
      <div class="space-y-6">
        <div class="flex items-center justify-between border-b border-[#1a273d] pb-3">
          <div>
            <h2 class="font-orbitron font-bold text-lg text-white flex items-center gap-2">
              <i class="fa-solid ${activePath.icon} text-cyan-400"></i> ${activePath.title}
            </h2>
            <div class="text-xs font-mono text-slate-400 mt-1">${activePath.description}</div>
          </div>
          <span class="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
            Modullar soni: ${activePath.modules ? activePath.modules.length : 0} ta
          </span>
        </div>

        <div class="space-y-4">
          ${(activePath.modules || []).map((mod, idx) => {
            const isCompleted = (userProgress[activePath.id] || []).includes(mod.id);

            return `
              <div class="p-6 rounded-2xl bg-[#090f1a] border ${isCompleted ? 'border-emerald-500/40 bg-emerald-950/10' : 'border-[#1a273d]'} shadow-xl space-y-4">
                <div class="flex items-start justify-between">
                  <div class="flex items-center gap-3">
                    <span class="w-8 h-8 rounded-lg ${isCompleted ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'} flex items-center justify-center font-mono font-bold text-xs">
                      ${idx + 1}
                    </span>
                    <div>
                      <h4 class="font-orbitron font-bold text-sm text-white">${mod.title}</h4>
                      <div class="text-[11px] font-mono text-slate-400"><i class="fa-solid fa-stopwatch mr-1"></i>O‘qish vaqti: ${mod.duration}</div>
                    </div>
                  </div>
                  <div>
                    ${isCompleted ? `
                      <span class="text-xs font-mono text-emerald-400 bg-emerald-500/20 px-2.5 py-1 rounded-full border border-emerald-500/40 flex items-center gap-1.5">
                        <i class="fa-solid fa-circle-check"></i> YAKUNLANDI (+50 pts)
                      </span>
                    ` : `
                      <span class="text-xs font-mono text-slate-400 bg-slate-800 px-2.5 py-1 rounded-full">
                        Kutilmoqda
                      </span>
                    `}
                  </div>
                </div>

                <!-- Theory block -->
                <div class="p-4 rounded-xl bg-[#04070d] border border-[#1a273d] text-xs text-slate-300 leading-relaxed font-sans">
                  <strong class="text-cyan-400 block mb-1 font-mono uppercase text-[11px]">
                    <i class="fa-solid fa-book-open mr-1"></i> Nazariy Tushuncha:
                  </strong>
                  ${mod.theory}
                </div>

                <!-- Quiz section -->
                ${mod.quiz ? `
                  <div class="p-4 rounded-xl bg-[#0d1524] border border-[#1a273d] space-y-3">
                    <div class="text-xs font-bold font-mono text-white flex items-center gap-2">
                      <i class="fa-solid fa-question-circle text-cyan-400"></i> ${mod.quiz.question}
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      ${mod.quiz.options.map((opt, optIdx) => `
                        <label class="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#080d16] border border-[#1a273d] hover:border-cyan-500/40 cursor-pointer text-xs font-mono text-slate-200 transition">
                          <input type="radio" name="quiz_${activePath.id}_${mod.id}" value="${escapeHtml(opt)}" ${isCompleted ? 'disabled' : ''} class="text-cyan-500 focus:ring-0">
                          <span>${opt}</span>
                        </label>
                      `).join('')}
                    </div>

                    ${!isCompleted ? `
                      <div class="pt-1 flex justify-end">
                        <button onclick="submitAcademyQuiz('${activePath.id}', '${mod.id}')" class="px-4 py-2 bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-black font-extrabold text-xs font-mono rounded-xl transition shadow-lg shadow-cyan-500/20 flex items-center gap-1.5">
                          <i class="fa-solid fa-paper-plane"></i> Javobni Tasdiqlash (+50 pts)
                        </button>
                      </div>
                    ` : ''}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    ` : ''}
  `;
}

function selectAcademyPath(pathId) {
  activePathId = pathId;
  renderAcademy(document.getElementById('mainContent'));
}

async function submitAcademyQuiz(pathId, moduleId) {
  if (!state.currentUser) {
    showToast('Xatolik', 'Iltimos, avval tizimga kiring!', 'error');
    return;
  }

  const selectedInput = document.querySelector(`input[name="quiz_${pathId}_${moduleId}"]:checked`);
  if (!selectedInput) {
    showToast('Ogohlantirish', 'Iltimos, variantlardan birini tanlang!', 'info');
    return;
  }

  const answer = selectedInput.value;

  try {
    const res = await fetch('/api/academy/submit-quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pathId,
        moduleId,
        answer,
        userId: state.currentUser.id
      })
    }).then(r => r.json());

    if (res.success) {
      showToast('To‘g‘ri Javob! 🎓', res.message || '+50 ochko berildi!', 'success');
      triggerVictoryCelebration();

      // Update state
      if (res.user) {
        state.currentUser = res.user;
        localStorage.setItem('htw_user', JSON.stringify(res.user));
        updateAuthUI();
      }

      renderAcademy(document.getElementById('mainContent'));
    } else {
      showToast('Noto‘g‘ri Javob', res.error || 'Yana bir bor urinib ko‘ring.', 'error');
    }
  } catch (err) {
    showToast('Xatolik', 'Serverga so‘rov yuborishda xatolik yuz berdi.', 'error');
  }
}
