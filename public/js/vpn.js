/**
 * Hack The World - VPN Lab Access & Connection Simulator (Cyber Orange)
 */

function renderVpn(container) {
  const user = state.currentUser || { username: 'hacker' };

  container.innerHTML = `
    <div class="space-y-6 max-w-4xl">
      <div>
        <h1 class="font-orbitron font-extrabold text-2xl text-white flex items-center gap-2.5">
          <i class="fa-solid fa-shield-halved text-orange-500"></i> VPN LAB TARMOQQA ULANISH
        </h1>
        <p class="text-xs text-slate-400 font-mono mt-1">
          Hack The World laboratoriya mashinalari izolyatsiyalangan xavfsiz VPN tarmoqda joylashgan. Ularga kirish uchun OpenVPN (.ovpn) paketini yuklab oling.
        </p>
      </div>

      <div class="p-6 rounded-3xl bg-[#0d121d] border border-[#222d42] space-y-6 shadow-2xl">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#222d42]">
          <div class="flex items-center space-x-4">
            <div class="w-14 h-14 rounded-2xl ${state.vpnConnected ? 'bg-orange-500/10 border-orange-500/40 text-orange-400 glow-orange' : 'bg-[#141b29] text-slate-500 border-[#222d42]'} border flex items-center justify-center text-2xl transition">
              <i class="fa-solid fa-network-wired"></i>
            </div>
            <div>
              <div class="text-xs font-mono text-slate-400 uppercase">Tarmoq Holati</div>
              <div class="text-xl font-bold font-mono ${state.vpnConnected ? 'text-orange-400 text-glow-orange' : 'text-slate-300'}">
                ${state.vpnConnected ? 'ULANGAN (CONNECTED)' : 'ULANMAGAN (DISCONNECTED)'}
              </div>
              <div class="text-xs font-mono text-slate-400 mt-0.5">
                ${state.vpnConnected ? `Virtual IP: <strong class="text-white">${state.vpnIp || '10.10.14.88'}</strong> (tun0)` : 'Hech qanday faol tunnel aniqlanmadi'}
              </div>
            </div>
          </div>

          <div>
            ${state.vpnConnected ? `
              <button onclick="disconnectVpnSimulator()" class="px-5 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-mono text-xs font-bold transition flex items-center gap-2">
                <i class="fa-solid fa-power-off"></i> VPNni Uzish
              </button>
            ` : `
              <button onclick="connectVpnSimulator()" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-black font-mono text-xs font-extrabold transition flex items-center gap-2 shadow-lg shadow-orange-500/20">
                <i class="fa-solid fa-plug"></i> Tezkor Ulanish (Simulyatsiya)
              </button>
            `}
          </div>
        </div>

        <!-- 3 Step Connection Guide -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
          <div class="p-4 rounded-2xl bg-[#07090e] border border-[#222d42] space-y-2">
            <div class="text-orange-400 font-bold flex items-center gap-1.5">
              <span class="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center text-[10px]">1</span>
              Serverni Tanlang
            </div>
            <select id="vpnServerSelect" class="w-full px-2.5 py-1.5 bg-[#141b29] border border-[#222d42] rounded-xl text-slate-300 focus:outline-none focus:border-orange-500">
              <option value="asia-free-1">Asia (Tashkent) - 14ms</option>
              <option value="eu-free-1">Europe (Frankfurt) - 38ms</option>
              <option value="us-free-1">US East (Virginia) - 98ms</option>
            </select>
            <div class="text-[11px] text-slate-500">Eng yaqin serverni tanlash pingni kamaytiradi.</div>
          </div>

          <div class="p-4 rounded-2xl bg-[#07090e] border border-[#222d42] space-y-2">
            <div class="text-amber-400 font-bold flex items-center gap-1.5">
              <span class="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[10px]">2</span>
              .OVPN Paketini Oling
            </div>
            <a href="/api/vpn/download?username=${encodeURIComponent(user.username)}" download="${user.username}_HTW_lab.ovpn" class="block w-full text-center py-1.5 bg-[#141b29] hover:bg-[#1f283b] text-amber-400 border border-[#222d42] rounded-xl transition">
              <i class="fa-solid fa-download mr-1"></i> Yuklab Olish (.ovpn)
            </a>
            <div class="text-[11px] text-slate-500">Shaxsiy sertifikat va kalitlar bilan birga.</div>
          </div>

          <div class="p-4 rounded-2xl bg-[#07090e] border border-[#222d42] space-y-2">
            <div class="text-orange-400 font-bold flex items-center gap-1.5">
              <span class="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center text-[10px]">3</span>
              Terminalda Ishga Tushiring
            </div>
            <div class="p-1.5 bg-black/60 rounded-lg text-orange-400 text-[10px] truncate select-all">
              sudo openvpn lab.ovpn
            </div>
            <div class="text-[11px] text-slate-500">Kali Linux yoki Windows OpenVPN orqali.</div>
          </div>
        </div>

        <!-- Terminal Ping Test Simulator -->
        <div class="space-y-2">
          <div class="flex items-center justify-between text-xs font-mono">
            <span class="text-slate-400"><i class="fa-solid fa-terminal mr-1 text-orange-400"></i> Tarmoq Diagnostikasi (Ping Test)</span>
            <button onclick="runVpnPingTest()" class="text-orange-400 hover:underline">Ping yuborish &rarr;</button>
          </div>
          <div id="vpnTerminalOutput" class="p-3 rounded-2xl bg-[#05070a] border border-[#1a2333] font-mono text-xs text-slate-400 h-28 overflow-y-auto space-y-1">
            <div class="text-slate-600">// Terminal tayyor. Ulanishni tekshirish uchun "Ping yuborish" tugmasini bosing.</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function connectVpnSimulator() {
  state.vpnConnected = true;
  state.vpnIp = '10.10.14.88';

  const dot = document.getElementById('vpnStatusDot');
  const text = document.getElementById('vpnStatusText');
  if (dot) dot.className = 'w-2.5 h-2.5 rounded-full bg-orange-500 radar-dot-orange';
  if (text) text.innerText = 'VPN: 10.10.14.88';

  showToast('VPN Ulandi!', 'Tunnel muvaffaqiyatli o‘rnatildi (10.10.14.88)', 'success');
  renderVpn(document.getElementById('mainContent'));
}

function disconnectVpnSimulator() {
  state.vpnConnected = false;
  state.vpnIp = null;

  const dot = document.getElementById('vpnStatusDot');
  const text = document.getElementById('vpnStatusText');
  if (dot) dot.className = 'w-2.5 h-2.5 rounded-full bg-slate-500';
  if (text) text.innerText = 'VPN: Offline';

  showToast('VPN Uzildi', 'Laboratoriya aloqasi to‘xtatildi.', 'info');
  renderVpn(document.getElementById('mainContent'));
}

function runVpnPingTest() {
  const terminal = document.getElementById('vpnTerminalOutput');
  if (!terminal) return;

  terminal.innerHTML = `
    <div class="text-orange-400">$ ping -c 3 10.10.10.1</div>
    <div class="text-slate-400">PING 10.10.10.1 (10.10.10.1) 56(84) bytes of data.</div>
  `;

  setTimeout(() => {
    terminal.innerHTML += `<div class="text-slate-300">64 bytes from 10.10.10.1: icmp_seq=1 ttl=64 time=18.4 ms</div>`;
  }, 400);

  setTimeout(() => {
    terminal.innerHTML += `<div class="text-slate-300">64 bytes from 10.10.10.1: icmp_seq=2 ttl=64 time=16.8 ms</div>`;
  }, 800);

  setTimeout(() => {
    terminal.innerHTML += `
      <div class="text-slate-300">64 bytes from 10.10.10.1: icmp_seq=3 ttl=64 time=17.2 ms</div>
      <div class="text-orange-400 mt-1">--- 10.10.10.1 ping statistics --- 3 packets transmitted, 3 received, 0% packet loss</div>
      <div class="text-amber-400">[SUCCESS] Lab gateway bilan aloqa 100% barqaror!</div>
    `;
    terminal.scrollTop = terminal.scrollHeight;
  }, 1200);
}
