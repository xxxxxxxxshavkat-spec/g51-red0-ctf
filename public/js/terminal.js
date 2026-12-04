/**
 * Hack The World - Interactive In-Browser Cyber Terminal Emulator
 * Connects directly to /api/terminal/execute
 */

let terminalHistory = [];
let historyIndex = -1;
let isTerminalOpen = false;

function toggleTerminalDrawer() {
  const drawer = document.getElementById('webTerminalDrawer');
  if (!drawer) return;

  isTerminalOpen = !isTerminalOpen;
  if (isTerminalOpen) {
    drawer.classList.remove('translate-y-full');
    drawer.classList.add('translate-y-0');
    const input = document.getElementById('terminalInput');
    if (input) {
      setTimeout(() => input.focus(), 150);
    }
  } else {
    drawer.classList.remove('translate-y-0');
    drawer.classList.add('translate-y-full');
  }
}

function initTerminal() {
  const input = document.getElementById('terminalInput');
  const body = document.getElementById('terminalBody');
  if (!input || !body) return;

  input.addEventListener('keydown', async (e) => {
    if (e.key === 'Enter') {
      const command = input.value.trim();
      input.value = '';
      if (!command) return;

      terminalHistory.push(command);
      historyIndex = terminalHistory.length;

      // Echo command
      const promptUser = (state.currentUser && state.currentUser.username) ? state.currentUser.username : 'hacker';
      appendTerminalOutput(`<div class="flex items-center gap-2 text-cyan-400 font-bold mt-2">
        <span class="text-emerald-400">┌──(${promptUser}㉿hacktheworld)-[~]</span>
      </div>
      <div class="flex items-center gap-2 text-slate-200">
        <span class="text-emerald-400">└─$</span> <span>${escapeHtml(command)}</span>
      </div>`);

      // Built-in 'clear' command
      if (command.toLowerCase() === 'clear') {
        body.innerHTML = `
          <div class="text-slate-400 text-xs">
            Hack The World Interactive CLI v2.4 (x86_64-pc-linux-gnu)<br>
            Buyruqlar ro'yxatini ko'rish uchun <span class="text-cyan-400 font-bold">'help'</span> yozing.
          </div>
        `;
        return;
      }

      // Execute on server
      try {
        const res = await fetch('/api/terminal/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            command,
            userId: state.currentUser ? state.currentUser.id : null
          })
        }).then(r => r.json());

        if (res.output) {
          appendTerminalOutput(`<div class="text-slate-300 font-mono text-xs whitespace-pre-wrap leading-relaxed py-1">${escapeHtml(res.output)}</div>`);
        } else if (res.error) {
          appendTerminalOutput(`<div class="text-red-400 font-mono text-xs py-1">Xatolik: ${escapeHtml(res.error)}</div>`);
        }
      } catch (err) {
        appendTerminalOutput(`<div class="text-red-400 font-mono text-xs py-1">Tarmoq xatosi: Server bilan aloqa yo'q.</div>`);
      }

      // Scroll to bottom
      body.scrollTop = body.scrollHeight;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (terminalHistory.length > 0 && historyIndex > 0) {
        historyIndex--;
        input.value = terminalHistory[historyIndex];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex < terminalHistory.length - 1) {
        historyIndex++;
        input.value = terminalHistory[historyIndex];
      } else {
        historyIndex = terminalHistory.length;
        input.value = '';
      }
    }
  });
}

function appendTerminalOutput(html) {
  const body = document.getElementById('terminalBody');
  if (!body) return;
  const div = document.createElement('div');
  div.innerHTML = html;
  body.appendChild(div);
  body.scrollTop = body.scrollHeight;
}

function escapeHtml(str) {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

document.addEventListener('DOMContentLoaded', () => {
  initTerminal();
});
