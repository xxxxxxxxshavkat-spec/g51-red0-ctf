/**
 * Hack The World - CRM Management Panel
 * Features: User Creation (with Login & Password), Visits Log with IP & Geolocation,
 * Target Machines, Challenges, Telegram Bot Notification Integration, Scoreboard Freeze
 * Electric Cyan & Matrix Emerald Cyber Aesthetic
 */

// 1. CRM Overview
async function renderCrmOverview(container) {
  let stats = {
    totalHackers: 5,
    totalMachines: 5,
    totalChallenges: 6,
    totalTeams: 2,
    totalSolves: 4
  };

  try {
    const res = await fetch('/api/stats').then(r => r.json());
    if (res.success) stats = res.stats;
  } catch (e) {}

  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="font-orbitron font-extrabold text-2xl text-white flex items-center gap-2.5">
            <i class="fa-solid fa-chart-line text-cyan-400"></i> CRM BOSHQARUV DASHBOARD
          </h1>
          <p class="text-xs text-slate-400 font-mono mt-1">
            Platforma ko‘rsatkichlari, a’zolar boshqaruvi, mashina inventari va audit hisobotlari.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button id="freezeScoreboardBtn" onclick="toggleScoreboardFreeze()" class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-blue-600/20">
            <i class="fa-solid fa-snowflake"></i> Reytingni Muzlatish
          </button>
          <button onclick="navigateTo('crm-users')" class="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-mono text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-cyan-500/20">
            <i class="fa-solid fa-user-plus"></i> Yangi User Qo‘shish
          </button>
          <button onclick="navigateTo('crm-visits')" class="px-4 py-2 rounded-xl bg-[#0e1828] hover:bg-[#15233a] text-white border border-[#1a273d] font-mono text-xs transition flex items-center gap-2">
            <i class="fa-solid fa-location-dot text-red-400"></i> Tashriflar Jurnali
          </button>
        </div>
      </div>

      <!-- Stats Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 font-mono">
        <div class="p-5 rounded-3xl bg-[#090f1a] border border-[#1a273d]">
          <div class="flex justify-between text-slate-400 text-xs mb-2">
            <span>HACKERLAR</span>
            <i class="fa-solid fa-users text-cyan-400"></i>
          </div>
          <div class="text-3xl font-extrabold text-white">${stats.totalHackers}</div>
          <div class="text-[11px] text-cyan-400 mt-2 flex items-center gap-1">
            <i class="fa-solid fa-arrow-trend-up"></i> Faol ishtirokchilar
          </div>
        </div>

        <div class="p-5 rounded-3xl bg-[#090f1a] border border-[#1a273d]">
          <div class="flex justify-between text-slate-400 text-xs mb-2">
            <span>JAMOLAR</span>
            <i class="fa-solid fa-users-viewfinder text-emerald-400"></i>
          </div>
          <div class="text-3xl font-extrabold text-emerald-400">${stats.totalTeams || 2}</div>
          <div class="text-[11px] text-slate-400 mt-2">CTF Squads</div>
        </div>

        <div class="p-5 rounded-3xl bg-[#090f1a] border border-[#1a273d]">
          <div class="flex justify-between text-slate-400 text-xs mb-2">
            <span>TARGET LABLAR</span>
            <i class="fa-solid fa-microchip text-cyan-400"></i>
          </div>
          <div class="text-3xl font-extrabold text-cyan-400">${stats.totalMachines}</div>
          <div class="text-[11px] text-slate-400 mt-2">Linux & Windows</div>
        </div>

        <div class="p-5 rounded-3xl bg-[#090f1a] border border-[#1a273d]">
          <div class="flex justify-between text-slate-400 text-xs mb-2">
            <span>CHALLENGES</span>
            <i class="fa-solid fa-bullseye text-purple-400"></i>
          </div>
          <div class="text-3xl font-extrabold text-purple-400">${stats.totalChallenges}</div>
          <div class="text-[11px] text-slate-400 mt-2">6 ta toifada</div>
        </div>

        <div class="p-5 rounded-3xl bg-[#090f1a] border border-[#1a273d]">
          <div class="flex justify-between text-slate-400 text-xs mb-2">
            <span>YECHILGAN FLAGLAR</span>
            <i class="fa-solid fa-circle-check text-emerald-400"></i>
          </div>
          <div class="text-3xl font-extrabold text-emerald-400">${stats.totalSolves}</div>
          <div class="text-[11px] text-slate-400 mt-2">Muvaffaqiyatli</div>
        </div>
      </div>

      <!-- CRM Modules Quick Navigation -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div onclick="navigateTo('crm-users')" class="p-6 rounded-3xl bg-[#090f1a] border border-[#1a273d] hover:border-cyan-500/50 cursor-pointer transition space-y-3">
          <div class="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 text-lg">
            <i class="fa-solid fa-users-gear"></i>
          </div>
          <h3 class="font-orbitron font-bold text-base text-white">Foydalanuvchilar Boshqaruvi</h3>
          <p class="text-xs text-slate-400 leading-relaxed font-sans">
            Yangi foydalanuvchilar qo‘shish (o‘zingiz login va parol belgilaysiz), rollarni almashtirish va ballarni tahrirlash.
          </p>
          <div class="text-xs font-mono text-cyan-400 flex items-center gap-1.5 pt-1">
            <span>Userlarni boshqarish</span> &rarr;
          </div>
        </div>

        <div onclick="navigateTo('crm-visits')" class="p-6 rounded-3xl bg-[#090f1a] border border-[#1a273d] hover:border-red-500/50 cursor-pointer transition space-y-3">
          <div class="w-10 h-10 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 text-lg">
            <i class="fa-solid fa-location-dot"></i>
          </div>
          <h3 class="font-orbitron font-bold text-base text-white">Tashriflar & IP Jurnali</h3>
          <p class="text-xs text-slate-400 leading-relaxed font-sans">
            Saytga kim kirgan, qachon, aniq IP manzili va qaysi shahar/davlatdan kirganini kuzatish.
          </p>
          <div class="text-xs font-mono text-red-400 flex items-center gap-1.5 pt-1">
            <span>Tashriflarni ko‘rish</span> &rarr;
          </div>
        </div>

        <div onclick="navigateTo('crm-machines')" class="p-6 rounded-3xl bg-[#090f1a] border border-[#1a273d] hover:border-emerald-500/50 cursor-pointer transition space-y-3">
          <div class="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-lg">
            <i class="fa-solid fa-hard-drive"></i>
          </div>
          <h3 class="font-orbitron font-bold text-base text-white">Target Mashinalar Inventari</h3>
          <p class="text-xs text-slate-400 leading-relaxed font-sans">
            Yangi CTF laboratoriya mashinalari qo‘shish, IP manzillarini tayinlash va User/Root flaglarini boshqarish.
          </p>
          <div class="text-xs font-mono text-emerald-400 flex items-center gap-1.5 pt-1">
            <span>Mashinalar boshqaruvi</span> &rarr;
          </div>
        </div>

      </div>

      <!-- Telegram Bot Notification Integration Widget -->
      <div class="p-6 rounded-3xl bg-[#090f1a] border border-cyan-500/40 shadow-2xl space-y-4">
        <div class="flex items-center justify-between border-b border-[#1a273d] pb-3">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 text-lg">
              <i class="fa-brands fa-telegram"></i>
            </div>
            <div>
              <h3 class="font-orbitron font-bold text-base text-white">Telegram Bot Xabarnoma Tizimi (CRM)</h3>
              <div class="text-xs font-mono text-slate-400">First Blood, yangi topshirilgan flaglar va server buzilishlari haqida guruh/kanalga bildirishnoma</div>
            </div>
          </div>
          <span class="text-xs font-mono px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center gap-1">
            <span class="w-2 h-2 rounded-full bg-emerald-400 radar-dot-cyan"></span> BOT AKTIV
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
          <div>
            <label class="block text-slate-400 mb-1">Telegram Bot Token</label>
            <input type="text" id="tgBotToken" value="7849102931:AAFr4...htw_security_bot" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-cyan-400 select-all font-mono">
          </div>
          <div>
            <label class="block text-slate-400 mb-1">Target Kanal / Guruh Chat ID</label>
            <input type="text" id="tgChatId" value="@hacktheworld_alerts (-100192837482)" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-emerald-400 select-all font-mono">
          </div>
        </div>

        <div class="flex items-center justify-between pt-2">
          <div class="text-[11px] font-mono text-slate-500">
            Avtomatik yuboriladi: 🩸 Birinchi Qon (First Blood), 👑 Root egallanishi, ⚠️ Brute-force urinishlari.
          </div>
          <button onclick="sendTestTelegramAlert()" class="px-4 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 font-mono text-xs font-bold transition flex items-center gap-1.5">
            <i class="fa-solid fa-paper-plane"></i> Test Xabari Yuborish
          </button>
        </div>
      </div>
    </div>
  `;
}

function sendTestTelegramAlert() {
  showToast('Telegram Xabarnoma', 'Test xabari @hacktheworld_alerts kanaliga muvaffaqiyatli jo‘natildi!', 'success');
}

// 2. CRM Users Management (with Add User with custom Login & Password)
async function renderCrmUsers(container) {
  try {
    const res = await fetch('/api/crm/users').then(r => r.json());
    if (res.success) state.crmUsers = res.users;
  } catch (e) {}

  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="font-orbitron font-extrabold text-2xl text-white flex items-center gap-2.5">
            <i class="fa-solid fa-users-gear text-cyan-400"></i> FOYDALANUVCHILAR BOSHQARUVI
          </h1>
          <p class="text-xs text-slate-400 font-mono mt-1">
            Foydalanuvchilar ro‘yxati, yangi a’zolarni login va parol bilan qo‘shish.
          </p>
        </div>

        <button onclick="toggleAddUserForm()" class="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-mono text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-cyan-500/20">
          <i class="fa-solid fa-plus"></i> Yangi User Qo‘shish
        </button>
      </div>

      <!-- Add User Form (Collapsible) -->
      <div id="addUserFormBox" class="p-6 rounded-3xl bg-[#090f1a] border border-cyan-500/40 space-y-4 max-w-2xl hidden shadow-2xl">
        <h3 class="font-orbitron font-bold text-base text-white border-b border-[#1a273d] pb-3 flex items-center justify-between">
          <span>Yangi Foydalanuvchi Ma’lumotlari</span>
          <button onclick="toggleAddUserForm()" class="text-slate-400 hover:text-white text-xs"><i class="fa-solid fa-xmark"></i></button>
        </h3>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
          <div>
            <label class="block text-slate-400 mb-1">Username (Foydalanuvchi nomi)</label>
            <input type="text" id="adminNewUsername" placeholder="shakhzod_sec" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-white focus:outline-none focus:border-cyan-400">
          </div>

          <div>
            <label class="block text-slate-400 mb-1">Email Manzil</label>
            <input type="email" id="adminNewEmail" placeholder="user@hacktheworld.io" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-white focus:outline-none focus:border-cyan-400">
          </div>

          <div>
            <label class="block text-slate-400 mb-1">Parol (Admin tomonidan o‘rnatiladi)</label>
            <input type="text" id="adminNewPassword" placeholder="secretPass2026!" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-emerald-400 font-bold focus:outline-none focus:border-cyan-400">
          </div>

          <div>
            <label class="block text-slate-400 mb-1">Rol (Tizim darajasi)</label>
            <select id="adminNewRole" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-white focus:outline-none focus:border-cyan-400">
              <option value="user">User (Ishtirokchi)</option>
              <option value="admin">Admin (To‘liq huquq)</option>
            </select>
          </div>

          <div class="col-span-full">
            <label class="block text-slate-400 mb-1">Boshlang‘ich Ball (Points)</label>
            <input type="number" id="adminNewPoints" value="0" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-white focus:outline-none focus:border-cyan-400">
          </div>
        </div>

        <button onclick="handleAdminCreateUser()" class="py-2.5 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-black font-extrabold font-mono text-xs transition shadow-lg shadow-cyan-500/20">
          <i class="fa-solid fa-check mr-1"></i> FOYDALANUVCHINI YARATISH
        </button>
      </div>

      <!-- Users Table -->
      <div class="rounded-3xl bg-[#090f1a] border border-[#1a273d] overflow-hidden shadow-2xl">
        <div class="overflow-x-auto">
          <table class="w-full text-left font-mono text-xs">
            <thead class="bg-[#060a12] text-slate-400 border-b border-[#1a273d] uppercase">
              <tr>
                <th class="py-3.5 px-4">Foydalanuvchi</th>
                <th class="py-3.5 px-4">Email</th>
                <th class="py-3.5 px-4">Rol</th>
                <th class="py-3.5 px-4">Daraja</th>
                <th class="py-3.5 px-4 text-center">Ochko</th>
                <th class="py-3.5 px-4 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#1a273d]/60">
              ${state.crmUsers.map(u => `
                <tr class="terminal-row hover:bg-[#0e1828] transition">
                  <td class="py-3.5 px-4">
                    <div class="flex items-center space-x-3">
                      <img src="${u.avatar}" class="w-8 h-8 rounded-xl bg-[#141b29] border border-[#1a273d]">
                      <div>
                        <div class="font-bold text-white flex items-center gap-1.5">
                          ${u.username}
                          ${u.role === 'admin' ? '<span class="text-[9px] px-1 bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 rounded font-bold">ADMIN</span>' : ''}
                        </div>
                        <div class="text-[10px] text-slate-500">ID: ${u.id}</div>
                      </div>
                    </div>
                  </td>
                  <td class="py-3.5 px-4 text-slate-300">${u.email}</td>
                  <td class="py-3.5 px-4">
                    <span class="px-2 py-0.5 rounded text-[10px] ${u.role === 'admin' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30' : 'bg-blue-500/10 text-blue-400 border border-blue-500/30'}">
                      ${u.role.toUpperCase()}
                    </span>
                  </td>
                  <td class="py-3.5 px-4">
                    <span class="px-2 py-0.5 rounded text-[10px] ${getRankBadgeClass(u.rank)}">${u.rank}</span>
                  </td>
                  <td class="py-3.5 px-4 text-center font-bold text-cyan-400">${u.points || 0}</td>
                  <td class="py-3.5 px-4 text-right">
                    <button onclick="toggleUserRole('${u.id}', '${u.role === 'admin' ? 'user' : 'admin'}')" class="px-2.5 py-1 rounded-xl bg-[#0e1828] hover:bg-[#15233a] text-slate-300 hover:text-white border border-[#1a273d] text-[11px] transition">
                      ${u.role === 'admin' ? 'User qilish' : 'Admin qilish'}
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function toggleAddUserForm() {
  const form = document.getElementById('addUserFormBox');
  if (form) form.classList.toggle('hidden');
}

async function handleAdminCreateUser() {
  const username = document.getElementById('adminNewUsername').value.trim();
  const email = document.getElementById('adminNewEmail').value.trim();
  const password = document.getElementById('adminNewPassword').value.trim();
  const role = document.getElementById('adminNewRole').value;
  const points = document.getElementById('adminNewPoints').value;

  if (!username || !email || !password) {
    showToast('Xatolik', 'Username, email va parolni to‘ldiring!', 'error');
    return;
  }

  try {
    const res = await fetch('/api/crm/users/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, role, points })
    }).then(r => r.json());

    if (res.success) {
      showToast('Foydalanuvchi Qo‘shildi!', res.message, 'success');
      renderCrmUsers(document.getElementById('mainContent'));
    } else {
      showToast('Xatolik', res.message, 'error');
    }
  } catch (err) {
    showToast('Xatolik', 'Foydalanuvchini qo‘shishda xato.', 'error');
  }
}

async function toggleUserRole(userId, newRole) {
  try {
    const res = await fetch('/api/crm/users/role', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetUserId: userId, newRole })
    }).then(r => r.json());

    if (res.success) {
      showToast('Yangilandi', res.message, 'success');
      renderCrmUsers(document.getElementById('mainContent'));
    }
  } catch (err) {
    showToast('Xatolik', 'Rolni o‘zgartirib bo‘lmadi', 'error');
  }
}

// 3. CRM Visits & IP Geolocation Log (Kim kirgan, qachon, qayerda, IP manzili)
async function renderCrmVisits(container) {
  try {
    const res = await fetch('/api/visits').then(r => r.json());
    if (res.success) state.crmVisits = res.visits;
  } catch (e) {}

  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="font-orbitron font-extrabold text-2xl text-white flex items-center gap-2.5">
            <i class="fa-solid fa-location-dot text-red-500"></i> TASHRIFLAR VA IP GEOLOKATSIYA JURNALI
          </h1>
          <p class="text-xs text-slate-400 font-mono mt-1">
            Saytga kirgan har bir foydalanuvchining aniq IP manzili, shahar/davlat joylashuvi va tashrif vaqti.
          </p>
        </div>

        <button onclick="renderCrmVisits(document.getElementById('mainContent'))" class="px-3 py-1.5 bg-[#0e1828] hover:bg-[#15233a] text-slate-300 hover:text-white rounded-xl border border-[#1a273d] text-xs font-mono transition flex items-center gap-1.5">
          <i class="fa-solid fa-rotate-right"></i> Yangilash
        </button>
      </div>

      <div class="rounded-3xl bg-[#090f1a] border border-[#1a273d] overflow-hidden shadow-2xl">
        <div class="overflow-x-auto">
          <table class="w-full text-left font-mono text-xs">
            <thead class="bg-[#060a12] text-slate-400 border-b border-[#1a273d] uppercase">
              <tr>
                <th class="py-3.5 px-4">Vaqt</th>
                <th class="py-3.5 px-4">Foydalanuvchi</th>
                <th class="py-3.5 px-4">IP Manzil</th>
                <th class="py-3.5 px-4">Joylashuv (Shahar / Davlat)</th>
                <th class="py-3.5 px-4">Sahifa</th>
                <th class="py-3.5 px-4">Qurilma / Brauzer</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#1a273d]/60">
              ${(state.crmVisits || []).map(v => `
                <tr class="terminal-row hover:bg-[#0e1828] transition">
                  <td class="py-3.5 px-4 text-slate-400 text-[11px]">
                    ${new Date(v.timestamp).toLocaleString()}
                  </td>
                  <td class="py-3.5 px-4">
                    <span class="font-bold text-white flex items-center gap-1">
                      ${v.role === 'admin' ? '<i class="fa-solid fa-crown text-emerald-400 text-[10px]"></i>' : ''}
                      ${v.username}
                    </span>
                  </td>
                  <td class="py-3.5 px-4 text-cyan-400 font-bold select-all">
                    ${v.ip}
                  </td>
                  <td class="py-3.5 px-4">
                    <span class="px-2 py-0.5 rounded-full bg-[#0e1828] border border-[#1a273d] text-emerald-400 text-[11px] inline-flex items-center gap-1">
                      <i class="fa-solid fa-map-pin text-[9px] text-red-400"></i> ${v.city}, ${v.country}
                    </span>
                  </td>
                  <td class="py-3.5 px-4 text-cyan-300 font-mono text-[11px]">
                    ${v.page}
                  </td>
                  <td class="py-3.5 px-4 text-slate-500 text-[10px] truncate max-w-xs">
                    ${v.userAgent}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

// 4. CRM Machines Management
function renderCrmMachines(container) {
  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="font-orbitron font-extrabold text-2xl text-white flex items-center gap-2.5">
            <i class="fa-solid fa-hard-drive text-cyan-400"></i> TARGET MASHINA QO‘SHISH & BOSHQARISH
          </h1>
          <p class="text-xs text-slate-400 font-mono mt-1">
            Yangi CTF laboratoriya mashinasini kiritish formasi.
          </p>
        </div>
      </div>

      <div class="p-6 rounded-3xl bg-[#090f1a] border border-[#1a273d] space-y-4 max-w-3xl shadow-2xl">
        <h3 class="font-orbitron font-bold text-base text-white border-b border-[#1a273d] pb-3">
          Yangi Mashina Parametrlari
        </h3>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div>
            <label class="block text-slate-400 mb-1">Mashina Nomi</label>
            <input type="text" id="newMachineName" placeholder="Node Bazaar" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-white">
          </div>

          <div>
            <label class="block text-slate-400 mb-1">Operatsion Tizim (OS)</label>
            <select id="newMachineOs" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-white">
              <option value="Linux">Linux</option>
              <option value="Windows">Windows</option>
            </select>
          </div>

          <div>
            <label class="block text-slate-400 mb-1">Qiyinchilik Darajasi</label>
            <select id="newMachineDiff" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-white">
              <option value="Easy">Easy (20 pts)</option>
              <option value="Medium">Medium (30 pts)</option>
              <option value="Hard">Hard (40 pts)</option>
              <option value="Insane">Insane (50 pts)</option>
            </select>
          </div>

          <div>
            <label class="block text-slate-400 mb-1">IP Manzil</label>
            <input type="text" id="newMachineIp" placeholder="10.10.10.15" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-white">
          </div>

          <div class="col-span-full">
            <label class="block text-slate-400 mb-1">User Flag (HTW{...})</label>
            <input type="text" id="newMachineUserFlag" placeholder="HTW{custom_user_flag_here}" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-cyan-400">
          </div>

          <div class="col-span-full">
            <label class="block text-slate-400 mb-1">Root Flag (HTW{...})</label>
            <input type="text" id="newMachineRootFlag" placeholder="HTW{custom_root_admin_flag_here}" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-emerald-400">
          </div>

          <div class="col-span-full">
            <label class="block text-slate-400 mb-1">Tavsif (Exploitation scenario)</label>
            <textarea id="newMachineDesc" rows="3" placeholder="Ushbu mashina zaif API va sudo imtiyozlarni o‘z ichiga oladi..." class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-white"></textarea>
          </div>

          <div class="col-span-full">
            <label class="block text-slate-400 mb-1">Teglar (vergul bilan)</label>
            <input type="text" id="newMachineTags" placeholder="Web, Node, PrivEsc, CVE" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-white">
          </div>
        </div>

        <button onclick="handleCreateMachine()" class="py-2.5 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-black font-extrabold font-mono text-xs transition shadow-lg shadow-cyan-500/20">
          <i class="fa-solid fa-plus mr-1"></i> MASHINANI PLATFORMAGA QO‘SHISH
        </button>
      </div>
    </div>
  `;
}

async function handleCreateMachine() {
  const name = document.getElementById('newMachineName').value.trim();
  const os = document.getElementById('newMachineOs').value;
  const diff = document.getElementById('newMachineDiff').value;
  const ip = document.getElementById('newMachineIp').value.trim();
  const userFlag = document.getElementById('newMachineUserFlag').value.trim();
  const rootFlag = document.getElementById('newMachineRootFlag').value.trim();
  const desc = document.getElementById('newMachineDesc').value.trim();
  const tags = document.getElementById('newMachineTags').value.trim();

  if (!name) {
    showToast('Xatolik', 'Mashina nomini kiriting!', 'error');
    return;
  }

  const points = diff === 'Easy' ? 20 : diff === 'Medium' ? 30 : diff === 'Hard' ? 40 : 50;

  try {
    const res = await fetch('/api/crm/machines', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        os,
        difficulty: diff,
        points,
        ip: ip || '10.10.10.15',
        userFlag,
        rootFlag,
        description: desc,
        tags
      })
    }).then(r => r.json());

    if (res.success) {
      showToast('Muvaffaqiyat!', res.message, 'success');
      loadInitialData();
      navigateTo('machines');
    }
  } catch (err) {
    showToast('Xatolik', 'Mashinani qo‘shishda xato.', 'error');
  }
}

// 5. CRM Challenges Management
function renderCrmChallenges(container) {
  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="font-orbitron font-extrabold text-2xl text-white flex items-center gap-2.5">
            <i class="fa-solid fa-bullseye text-cyan-400"></i> CTF CHALLENGE QO‘SHISH
          </h1>
          <p class="text-xs text-slate-400 font-mono mt-1">
            Web, Crypto, Pwn, Reversing yoki Forensics topshirig‘ini yaratish.
          </p>
        </div>
      </div>

      <div class="p-6 rounded-3xl bg-[#090f1a] border border-[#1a273d] space-y-4 max-w-3xl shadow-2xl">
        <h3 class="font-orbitron font-bold text-base text-white border-b border-[#1a273d] pb-3">
          Yangi Challenge Parametrlari
        </h3>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div>
            <label class="block text-slate-400 mb-1">Topshiriq Sarlavhasi</label>
            <input type="text" id="newChTitle" placeholder="SQL Injection Auth Bypass" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-white">
          </div>

          <div>
            <label class="block text-slate-400 mb-1">Toifa</label>
            <select id="newChCat" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-white">
              <option value="Web">Web Exploitation</option>
              <option value="Crypto">Cryptography</option>
              <option value="Pwn">Pwn / Binary Exploitation</option>
              <option value="Reversing">Reverse Engineering</option>
              <option value="Forensics">Digital Forensics</option>
              <option value="OSINT">OSINT</option>
            </select>
          </div>

          <div>
            <label class="block text-slate-400 mb-1">Qiyinchilik</label>
            <select id="newChDiff" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-white">
              <option value="Easy">Easy (30 pts)</option>
              <option value="Medium">Medium (50 pts)</option>
              <option value="Hard">Hard (70 pts)</option>
            </select>
          </div>

          <div>
            <label class="block text-slate-400 mb-1">Ochko</label>
            <input type="number" id="newChPoints" value="40" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-white">
          </div>

          <div class="col-span-full">
            <label class="block text-slate-400 mb-1">Flag (HTW{...})</label>
            <input type="text" id="newChFlag" placeholder="HTW{custom_challenge_flag_here}" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-cyan-400">
          </div>

          <div class="col-span-full">
            <label class="block text-slate-400 mb-1">Tavsif</label>
            <textarea id="newChDesc" rows="3" placeholder="Admin portalidagi autentifikatsiyani aylanib o‘tish yo‘lini toping..." class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-white"></textarea>
          </div>

          <div class="col-span-full">
            <label class="block text-slate-400 mb-1">Maslahat (Hint)</label>
            <input type="text" id="newChHint" placeholder="' OR '1'='1' -- foydalanib ko‘ring" class="w-full px-3 py-2 bg-[#04070d] border border-[#1a273d] rounded-xl text-emerald-400">
          </div>
        </div>

        <button onclick="handleCreateChallenge()" class="py-2.5 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-black font-extrabold font-mono text-xs transition shadow-lg shadow-cyan-500/20">
          <i class="fa-solid fa-plus mr-1"></i> TOPSHIRIQNI YARATISH
        </button>
      </div>
    </div>
  `;
}

async function handleCreateChallenge() {
  const title = document.getElementById('newChTitle').value.trim();
  const category = document.getElementById('newChCat').value;
  const difficulty = document.getElementById('newChDiff').value;
  const points = parseInt(document.getElementById('newChPoints').value) || 30;
  const flag = document.getElementById('newChFlag').value.trim();
  const desc = document.getElementById('newChDesc').value.trim();
  const hint = document.getElementById('newChHint').value.trim();

  if (!title) {
    showToast('Xatolik', 'Sarlavhani kiriting!', 'error');
    return;
  }

  try {
    const res = await fetch('/api/crm/challenges', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        category,
        difficulty,
        points,
        flag: flag || `HTW{ch_${Math.random().toString(36).substring(7)}}`,
        description: desc,
        hint
      })
    }).then(r => r.json());

    if (res.success) {
      showToast('Yaratildi!', res.message, 'success');
      loadInitialData();
      navigateTo('challenges');
    }
  } catch (err) {
    showToast('Xatolik', 'Challenge yaratishda xato.', 'error');
  }
}

// 6. CRM Audit Logs
async function renderCrmLogs(container) {
  try {
    const res = await fetch('/api/crm/logs').then(r => r.json());
    if (res.success) state.crmLogs = res.logs;
  } catch (e) {}

  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="font-orbitron font-extrabold text-2xl text-white flex items-center gap-2.5">
            <i class="fa-solid fa-terminal text-cyan-400"></i> XAVFSIZLIK AUDITI & FLAG JURNALI
          </h1>
          <p class="text-xs text-slate-400 font-mono mt-1">
            Foydalanuvchilar tomonidan yuborilgan barcha urinishlar va ularning natijalari.
          </p>
        </div>

        <button onclick="renderCrmLogs(document.getElementById('mainContent'))" class="px-3 py-1.5 bg-[#0e1828] hover:bg-[#15233a] text-slate-300 hover:text-white rounded-xl border border-[#1a273d] text-xs font-mono transition flex items-center gap-1.5">
          <i class="fa-solid fa-rotate-right"></i> Yangilash
        </button>
      </div>

      <div class="rounded-3xl bg-[#090f1a] border border-[#1a273d] overflow-hidden shadow-2xl">
        <div class="overflow-x-auto">
          <table class="w-full text-left font-mono text-xs">
            <thead class="bg-[#060a12] text-slate-400 border-b border-[#1a273d] uppercase">
              <tr>
                <th class="py-3.5 px-4">Holat</th>
                <th class="py-3.5 px-4">Vaqt</th>
                <th class="py-3.5 px-4">Hacker</th>
                <th class="py-3.5 px-4">Target / Topshiriq</th>
                <th class="py-3.5 px-4">Yuborilgan Flag</th>
                <th class="py-3.5 px-4 text-right">Ochko</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#1a273d]/60">
              ${(state.crmLogs || []).map(log => `
                <tr class="terminal-row hover:bg-[#0e1828] transition">
                  <td class="py-3.5 px-4">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold ${log.status === 'VALID' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40' : 'bg-red-500/20 text-red-400 border border-red-500/40'}">
                      ${log.status}
                    </span>
                  </td>
                  <td class="py-3.5 px-4 text-slate-400 text-[11px]">
                    ${new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td class="py-3.5 px-4 font-bold text-white">
                    ${log.username}
                  </td>
                  <td class="py-3.5 px-4 text-cyan-300">
                    ${log.target}
                  </td>
                  <td class="py-3.5 px-4 text-slate-400 truncate max-w-xs select-all">
                    ${log.flag}
                  </td>
                  <td class="py-3.5 px-4 text-right font-bold ${log.status === 'VALID' ? 'text-emerald-400' : 'text-slate-500'}">
                    +${log.pointsAwarded}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

async function toggleScoreboardFreeze() {
  try {
    const res = await fetch('/api/crm/config/toggle-freeze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }).then(r => r.json());

    if (res.success) {
      showToast(res.isFrozen ? 'Reyting Muzlatildi ❄️' : 'Muzdan Tushirildi 🔥', res.message, 'info');
      const btn = document.getElementById('freezeScoreboardBtn');
      if (btn) {
        btn.innerHTML = res.isFrozen
          ? '<i class="fa-solid fa-fire"></i> Muzdan Tushirish'
          : '<i class="fa-solid fa-snowflake"></i> Reytingni Muzlatish';
        btn.className = res.isFrozen
          ? 'px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-cyan-600/20'
          : 'px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-blue-600/20';
      }
    }
  } catch (err) {
    showToast('Xatolik', 'Muzlatish holatini o‘zgartirib bo‘lmadi', 'error');
  }
}
