/**
 * Hack The World - High-Resolution Cybersecurity Certificate Generator (Canvas + PNG)
 */

function openCertificateModal() {
  const modal = document.getElementById('certificateModal');
  if (!modal) return;
  modal.classList.remove('hidden');
  renderCertificateCanvas();
}

function closeCertificateModal() {
  const modal = document.getElementById('certificateModal');
  if (modal) modal.classList.add('hidden');
}

function renderCertificateCanvas() {
  const canvas = document.getElementById('certCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const user = state.currentUser || {
    username: 'Anonymous_Hacker',
    rank: 'Pro Hacker',
    points: 1250,
    certificateId: 'HTW-CERT-2026-9081'
  };

  const certId = user.certificateId || `HTW-CERT-2026-${(user.id || 101).toString().padStart(4, '0')}`;
  const issueDate = new Date().toLocaleDateString('uz-UZ', { year: 'numeric', month: 'long', day: 'numeric' });

  const W = canvas.width;
  const H = canvas.height;

  // Background Gradient
  const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, W * 0.7);
  bgGrad.addColorStop(0, '#0d1829');
  bgGrad.addColorStop(0.6, '#060a12');
  bgGrad.addColorStop(1, '#020408');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle Cyber Grid Pattern
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.04)';
  ctx.lineWidth = 1;
  const step = 28;
  for (let x = 0; x < W; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Outer Border
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 3;
  ctx.strokeRect(30, 30, W - 60, H - 60);

  // Inner Border
  ctx.strokeStyle = '#00ff88';
  ctx.lineWidth = 1;
  ctx.strokeRect(40, 40, W - 80, H - 80);

  // Corner Cyber Brackets
  const cornerSize = 25;
  const corners = [
    [24, 24],
    [W - 24, 24],
    [24, H - 24],
    [W - 24, H - 24]
  ];
  ctx.fillStyle = '#00f0ff';
  corners.forEach(([cx, cy]) => {
    ctx.fillRect(cx - 4, cy - 4, 8, 8);
  });

  // Top Organization Branding
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillStyle = '#00ff88';
  ctx.textAlign = 'center';
  ctx.fillText('HACK THE WORLD // OFFENSIVE CYBERSECURITY CERTIFICATION AUTHORITY', W / 2, 85);

  // Certificate Main Header
  ctx.font = '800 34px "Orbitron", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('CERTIFICATE OF ACHIEVEMENT', W / 2, 135);

  ctx.font = '500 14px "Inter", sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('Ushbu sertifikat egasi kiberxavfsizlik va axborot tizimlarini himoyalash bo‘yicha yuqori malakani isbotladi:', W / 2, 175);

  // User Name (Glowing Electric Cyan)
  ctx.font = '800 42px "Orbitron", sans-serif';
  ctx.fillStyle = '#00f0ff';
  ctx.shadowColor = 'rgba(0, 240, 255, 0.6)';
  ctx.shadowBlur = 15;
  ctx.fillText((user.username || 'CYBER_WARRIOR').toUpperCase(), W / 2, 235);
  ctx.shadowBlur = 0; // Reset shadow

  // Horizontal Accent Line
  const lineGrad = ctx.createLinearGradient(W / 2 - 250, 0, W / 2 + 250, 0);
  lineGrad.addColorStop(0, 'transparent');
  lineGrad.addColorStop(0.5, '#00f0ff');
  lineGrad.addColorStop(1, 'transparent');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 250, 255);
  ctx.lineTo(W / 2 + 250, 255);
  ctx.stroke();

  // Achievement Description
  ctx.font = '500 15px "Inter", sans-serif';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(`Unvon: ${user.rank || 'Pro Hacker'} | To‘plangan Ball: ${user.points || 0} pts`, W / 2, 290);

  ctx.font = '400 13px "Inter", sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('HTW Penetration Testing Labs, Linux Privilege Escalation, Web Exploitation hamda', W / 2, 320);
  ctx.fillText('Reverse Engineering topshiriqlarini muvaffaqiyatli topshirganligi tasdiqlanadi.', W / 2, 342);

  // Skill Badges on Certificate
  const skills = ['WEB PENTEST', 'PRIVILEGE ESCALATION', 'NETWORK SECURITY', 'BINARY EXPLOITATION', 'CRYPTOGRAPHY'];
  const startX = W / 2 - ((skills.length * 140) / 2) + 20;
  skills.forEach((skill, idx) => {
    const bx = startX + idx * 135;
    const by = 380;
    ctx.fillStyle = 'rgba(0, 240, 255, 0.08)';
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
    ctx.lineWidth = 1;
    ctx.fillRect(bx, by, 125, 28);
    ctx.strokeRect(bx, by, 125, 28);

    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillStyle = '#00f0ff';
    ctx.textAlign = 'center';
    ctx.fillText(skill, bx + 62, by + 18);
  });

  // Simulated QR Code on left
  const qrX = 110;
  const qrY = 460;
  const qrSize = 100;
  ctx.fillStyle = '#04070d';
  ctx.fillRect(qrX - 5, qrY - 5, qrSize + 10, qrSize + 10);
  ctx.strokeStyle = '#00f0ff';
  ctx.strokeRect(qrX - 5, qrY - 5, qrSize + 10, qrSize + 10);

  // Draw simulated QR blocks
  ctx.fillStyle = '#00ff88';
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      if ((r + c) % 2 === 0 || (r === 0 || r === 9 || c === 0 || c === 9) || (r > 2 && r < 7 && c > 2 && c < 7)) {
        ctx.fillRect(qrX + c * 10, qrY + r * 10, 8, 8);
      }
    }
  }

  // QR Label & Cert ID
  ctx.textAlign = 'left';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.fillStyle = '#00f0ff';
  ctx.fillText('VERIFY ID: ' + certId, qrX + qrSize + 25, qrY + 25);
  ctx.font = '400 11px "Inter", sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('Berilgan sana: ' + issueDate, qrX + qrSize + 25, qrY + 48);
  ctx.fillText('Tekshiruv: https://hacktheworld.io/verify', qrX + qrSize + 25, qrY + 70);
  ctx.fillText('Status: RASMIY TASDIQLANGAN (VALID)', qrX + qrSize + 25, qrY + 92);

  // Holographic Cyber Seal on Right
  const sealX = W - 180;
  const sealY = 510;
  ctx.save();
  ctx.beginPath();
  ctx.arc(sealX, sealY, 48, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 240, 255, 0.1)';
  ctx.fill();
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(sealX, sealY, 42, 0, Math.PI * 2);
  ctx.strokeStyle = '#00ff88';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.font = '800 11px "Orbitron", sans-serif';
  ctx.fillStyle = '#00f0ff';
  ctx.textAlign = 'center';
  ctx.fillText('HTW', sealX, sealY - 10);
  ctx.font = '700 8px "JetBrains Mono", monospace';
  ctx.fillStyle = '#00ff88';
  ctx.fillText('VERIFIED', sealX, sealY + 5);
  ctx.fillText('SECURITY SEAL', sealX, sealY + 18);
  ctx.restore();

  // Signature Block
  const sigX = W - 380;
  const sigY = 510;
  ctx.textAlign = 'center';
  ctx.font = 'italic 700 18px "Orbitron", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Root Commander', sigX, sigY + 5);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(sigX - 80, sigY + 15);
  ctx.lineTo(sigX + 80, sigY + 15);
  ctx.stroke();
  ctx.font = '400 10px "Inter", sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.fillText('HTW Certification Director', sigX, sigY + 30);
}

function downloadCertificate() {
  const canvas = document.getElementById('certCanvas');
  if (!canvas) return;
  const username = (state.currentUser && state.currentUser.username) ? state.currentUser.username : 'hacker';
  const link = document.createElement('a');
  link.download = `HackTheWorld_Certificate_${username}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast('Sertifikat Yuklandi!', 'Rasmiy kiberxavfsizlik sertifikati PNG formatida saqlandi.', 'success');
}
