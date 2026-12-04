const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const crypto = require('crypto');

const PORT = process.env.PORT || 3002;
const DATA_DIR = path.join(__dirname, 'data');
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.createHash('sha256').update(`g51-red0-${__dirname}`).digest('hex');
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};

// Helpers for JSON
function readJson(filename) {
  try {
    const filePath = path.join(DATA_DIR, filename);
    if (!fs.existsSync(filePath)) return [];
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    console.error(`Error reading ${filename}:`, err);
    return [];
  }
}

function writeJson(filename, data) {
  try {
    const filePath = path.join(DATA_DIR, filename);
    const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmpPath, filePath);
    return true;
  } catch (err) {
    console.error(`Error writing ${filename}:`, err);
    return false;
  }
}

// Password hashing (scrypt + random salt + timing-safe comparison)
function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(plain), salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function verifyPassword(plain, stored) {
  if (!stored || typeof stored !== 'string') return false;
  if (stored.startsWith('scrypt:')) {
    const parts = stored.split(':');
    if (parts.length !== 3) return false;
    const [, salt, hashHex] = parts;
    const derived = crypto.scryptSync(String(plain), salt, 64);
    const expected = Buffer.from(hashHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }
  // Legacy plaintext fallback (upgraded to scrypt on successful login)
  const a = Buffer.from(String(plain));
  const b = Buffer.from(String(stored));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Signed Session Tokens (HMAC-SHA256)
function createSessionToken(user) {
  const payload = Buffer.from(JSON.stringify({
    id: user.id,
    username: user.username,
    role: user.role || 'user',
    exp: Date.now() + TOKEN_TTL_MS
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(req) {
  const authHeader = req.headers['authorization'] || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const dotIdx = token.indexOf('.');
  if (dotIdx === -1) return null;

  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data || !data.id || Date.now() > data.exp) return null;
    const users = readJson('users.json');
    const user = users.find(u => u.id === data.id);
    return user || null;
  } catch (e) {
    return null;
  }
}

function requireAuth(req, res) {
  const user = verifySessionToken(req);
  if (!user) {
    sendJson(res, 401, { success: false, message: 'Avtorizatsiya talab qilinadi (tizimga qayta kiring).' });
    return null;
  }
  return user;
}

function requireAdmin(req, res) {
  const user = requireAuth(req, res);
  if (!user) return null;
  if (user.role !== 'admin') {
    sendJson(res, 403, { success: false, message: 'Ruxsat rad etildi: faqat Admin huquqi talab qilinadi.' });
    return null;
  }
  return user;
}

// HTB Rank calculation
function calculateRank(points) {
  if (points >= 3000) return 'Omniscient';
  if (points >= 2000) return 'Elite Hacker';
  if (points >= 1200) return 'Pro Hacker';
  if (points >= 600) return 'Hacker';
  return 'Script Kiddie';
}

// Mask sensitive flags in logs
function maskFlag(flag) {
  if (!flag || typeof flag !== 'string') return '***';
  if (flag.length <= 8) return '****';
  return `${flag.substring(0, 4)}***${flag.substring(flag.length - 3)}`;
}

// Rate Limiter
const rateLimitMap = new Map();

function checkRateLimit(key, maxAttempts = 5, windowMs = 60000) {
  const now = Date.now();
  const timestamps = rateLimitMap.get(key) || [];
  const validTimestamps = timestamps.filter(t => now - t < windowMs);

  if (validTimestamps.length >= maxAttempts) {
    const oldest = validTimestamps[0];
    const waitSeconds = Math.ceil((windowMs - (now - oldest)) / 1000);
    return { allowed: false, waitSeconds };
  }

  validTimestamps.push(now);
  rateLimitMap.set(key, validTimestamps);
  return { allowed: true };
}

// In-memory active machine instances
const activeLabs = {};

// Parse request body with 64 KB size limit (DoS protection)
function parseBody(req, maxBytes = 65536) {
  return new Promise((resolve, reject) => {
    let body = '';
    let size = 0;
    let aborted = false;
    req.on('data', chunk => {
      if (aborted) return;
      size += chunk.length;
      if (size > maxBytes) {
        aborted = true;
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      body += chunk.toString();
    });
    req.on('end', () => {
      if (aborted) return;
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        resolve({});
      }
    });
    req.on('error', err => {
      if (!aborted) reject(err);
    });
  });
}

// Send JSON response with security headers
function sendJson(res, statusCode, data) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    ...SECURITY_HEADERS
  };
  if (process.env.ALLOWED_ORIGIN) {
    headers['Access-Control-Allow-Origin'] = process.env.ALLOWED_ORIGIN;
    headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization';
  }
  res.writeHead(statusCode, headers);
  res.end(JSON.stringify(data));
}

// Helper to log user visits
function logVisit(req, username = 'Guest', role = 'guest', page = '/') {
  try {
    const rawIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    let ip = rawIp.replace('::ffff:', '');
    if (ip === '::1' || ip === '127.0.0.1') ip = '195.158.30.12';

    const visits = readJson('visits.json');
    const newVisit = {
      id: `vis-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ip,
      country: ip.startsWith('195.158') || ip.startsWith('84.54') ? 'Uzbekistan' : 'Germany',
      city: ip.startsWith('195.158') ? 'Tashkent' : ip.startsWith('84.54') ? 'Samarkand' : 'Frankfurt',
      username,
      role,
      page,
      userAgent: req.headers['user-agent'] || 'Browser/Unknown',
      timestamp: new Date().toISOString()
    };

    visits.unshift(newVisit);
    if (visits.length > 200) visits.pop();
    writeJson('visits.json', visits);
  } catch (e) {
    console.error('Visit log error:', e);
  }
}

// Check and award achievements
function checkAndAwardAchievements(user) {
  if (!user.badges) user.badges = [];
  const newlyAwarded = [];

  // Bloodthirsty
  const machines = readJson('machines.json');
  const hasFirstBlood = machines.some(m => 
    (m.firstBloodUser && m.firstBloodUser.username === user.username) ||
    (m.firstBloodRoot && m.firstBloodRoot.username === user.username)
  );
  if (hasFirstBlood && !user.badges.includes('ach-1')) {
    user.badges.push('ach-1');
    newlyAwarded.push('ach-1');
  }

  // Root King (2+ root solves)
  const rootSolves = (user.solvedMachines || []).filter(m => m.type === 'root').length;
  if (rootSolves >= 2 && !user.badges.includes('ach-2')) {
    user.badges.push('ach-2');
    newlyAwarded.push('ach-2');
  }

  // Web Slayer (2+ web solves)
  const challenges = readJson('challenges.json');
  const webSolved = (user.solvedChallenges || []).filter(cid => {
    const ch = challenges.find(c => c.id === cid);
    return ch && ch.category.toLowerCase() === 'web';
  }).length;
  if (webSolved >= 2 && !user.badges.includes('ach-3')) {
    user.badges.push('ach-3');
    newlyAwarded.push('ach-3');
  }

  // Certified Pro (Pro Hacker or Omniscient)
  if ((user.points || 0) >= 1200 && !user.badges.includes('ach-7')) {
    user.badges.push('ach-7');
    if (!user.certificateId) {
      user.certificateId = `HTW-CERT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      user.certificateDate = new Date().toISOString().split('T')[0];
    }
    newlyAwarded.push('ach-7');
  }

  return newlyAwarded;
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    return res.end();
  }

  if (pathname === '/healthz') {
    return sendJson(res, 200, { status: 'ok', service: 'g51-red0-ctf' });
  }

  // REST API
  if (pathname.startsWith('/api/')) {
    try {
      // 1. Auth: Login
      if (pathname === '/api/auth/login' && method === 'POST') {
        const remoteIp = req.socket.remoteAddress || 'unknown';
        const loginLimit = checkRateLimit(`login_${remoteIp}`, 10, 60000);
        if (!loginLimit.allowed) {
          return sendJson(res, 429, { success: false, message: `Juda ko‘p urinish. ${loginLimit.waitSeconds} soniya kuting.` });
        }

        const { email, password } = await parseBody(req);
        if (!email || !password) {
          return sendJson(res, 400, { success: false, message: 'Email va parolni kiriting!' });
        }
        const users = readJson('users.json');

        const user = users.find(u =>
          (u.email.toLowerCase() === String(email).toLowerCase() || u.username.toLowerCase() === String(email).toLowerCase()) &&
          verifyPassword(password, u.password)
        );

        if (!user) {
          logVisit(req, String(email).slice(0, 60), 'failed_login', '/api/auth/login');
          return sendJson(res, 401, { success: false, message: 'Noto‘g‘ri login yoki parol kiritildi!' });
        }

        // Transparently upgrade legacy plaintext password to scrypt hash
        if (!String(user.password).startsWith('scrypt:')) {
          user.password = hashPassword(password);
        }

        checkAndAwardAchievements(user);
        writeJson('users.json', users);

        logVisit(req, user.username, user.role, '/dashboard');
        const safeUser = { ...user };
        delete safeUser.password;
        return sendJson(res, 200, { success: true, user: safeUser, token: createSessionToken(user) });
      }

      // 2. Auth: Register
      if (pathname === '/api/auth/register' && method === 'POST') {
        const remoteIp = req.socket.remoteAddress || 'unknown';
        const regLimit = checkRateLimit(`reg_${remoteIp}`, 5, 60000);
        if (!regLimit.allowed) {
          return sendJson(res, 429, { success: false, message: `Juda ko‘p urinish. ${regLimit.waitSeconds} soniya kuting.` });
        }

        const { username, email, password } = await parseBody(req);
        if (!username || !email || !password) {
          return sendJson(res, 400, { success: false, message: 'Barcha maydonlarni to‘ldiring!' });
        }
        if (String(password).length < 6) {
          return sendJson(res, 400, { success: false, message: 'Parol kamida 6 ta belgidan iborat bo‘lishi kerak!' });
        }

        const users = readJson('users.json');
        if (users.some(u => u.username.toLowerCase() === String(username).toLowerCase())) {
          return sendJson(res, 400, { success: false, message: 'Bu username band qilingan!' });
        }
        if (users.some(u => u.email.toLowerCase() === String(email).toLowerCase())) {
          return sendJson(res, 400, { success: false, message: 'Bu email allaqachon ro‘yxatdan o‘tgan!' });
        }

        const newUser = {
          id: `usr-${Date.now()}`,
          username: String(username).trim().slice(0, 40),
          email: String(email).trim().toLowerCase().slice(0, 120),
          password: hashPassword(password),
          role: 'user',
          rank: 'Script Kiddie',
          points: 0,
          avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(username)}`,
          country: 'UZ',
          teamId: null,
          teamName: null,
          badges: [],
          academyProgress: [],
          certificateId: null,
          unlockedHints: [],
          joinedAt: new Date().toISOString(),
          solvedMachines: [],
          solvedChallenges: [],
          bio: 'G51 Red 0 ishtirokchisi.'
        };

        users.push(newUser);
        writeJson('users.json', users);
        logVisit(req, newUser.username, 'user', '/register');

        const safeUser = { ...newUser };
        delete safeUser.password;
        return sendJson(res, 201, { success: true, user: safeUser, token: createSessionToken(newUser) });
      }

      // 3. User details (authenticated session only — no IDOR)
      if (pathname === '/api/auth/me' && method === 'GET') {
        const authUser = requireAuth(req, res);
        if (!authUser) return;
        const users = readJson('users.json');
        const user = users.find(u => u.id === authUser.id);
        if (!user) return sendJson(res, 404, { success: false, message: 'Foydalanuvchi topilmadi' });

        checkAndAwardAchievements(user);
        writeJson('users.json', users);

        const safeUser = { ...user };
        delete safeUser.password;
        return sendJson(res, 200, { success: true, user: safeUser });
      }

      // 4. IN-BROWSER INTERACTIVE TERMINAL EXECUTION ENGINE
      if (pathname === '/api/terminal/execute' && method === 'POST') {
        const { command, userId } = await parseBody(req);
        const cmd = (command || '').trim();
        const parts = cmd.split(' ');
        const mainCmd = parts[0].toLowerCase();
        const arg1 = parts[1] || '';

        const users = readJson('users.json');
        const user = users.find(u => u.id === userId) || { username: 'guest', role: 'user' };

        // Award Terminal Ninja badge
        if (user && user.badges && !user.badges.includes('ach-5')) {
          user.badges.push('ach-5');
          user.points = (user.points || 0) + 20;
          writeJson('users.json', users);
        }

        let output = '';

        switch (mainCmd) {
          case 'help':
            output = `[+] HACK THE WORLD - KIBER TERMINAL BUYRUQLARI:
  nmap <ip>         - Target IP bo‘yicha portlar va servislar skaneri
  ping <ip>         - Tarmoq kechikishi va aloqasini tekshirish
  whoami            - Joriy login va sessiya identifikatori
  id                - Foydalanuvchi UID, GID va xavfsizlik guruhlari
  uname -a          - Linux kernel va operatsion tizim yadrosi
  curl <url>        - Veb sahifa sarlavhalari va javob kodi
  sudo -l           - Imtiyozlarni ko‘tarish huquqlari (GTFOBins)
  ls / dir          - Joriy katalogdagi fayllar ro‘yxati
  cat <fayl>        - Matnli fayl tarkibini o‘qish
  ifconfig / ip a   - Virtual VPN tun0 tarmoq interfeysi
  clear             - Terminal ekranini tozalash`;
            break;

          case 'whoami':
            output = `${user.username} (${user.role === 'admin' ? 'root/admin' : 'standard_user'})`;
            break;

          case 'id':
            output = `uid=1000(${user.username}) gid=1000(${user.username}) groups=1000(${user.username}),27(sudo),100(users)`;
            break;

          case 'uname':
            output = `Linux htw-kali-arena 6.8.0-kali-amd64 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux`;
            break;

          case 'ifconfig':
          case 'ip':
            output = `tun0: flags=4305<UP,POINTOPOINT,RUNNING,NOARP,MULTICAST>  mtu 1500
        inet 10.10.14.88  netmask 255.255.254.0  destination 10.10.14.88
        inet6 fe80::a00:27ff:fe4e:66b1  prefixlen 64  scopeid 0x20<link>
        RX packets 4210  bytes 3140592 (3.1 MB)
        TX packets 3890  bytes 2940120 (2.9 MB)`;
            break;

          case 'nmap':
            if (!arg1) {
              output = `Xatolik: IP manzilni kiriting! Masalan: nmap 10.10.10.11`;
            } else {
              output = `Starting Nmap 7.94 ( https://nmap.org )
Nmap scan report for target (${arg1})
Host is up (0.018s latency).
Not shown: 996 closed tcp ports (reset)
PORT     STATE SERVICE VERSION
22/tcp   open  ssh     OpenSSH 8.9p1 Ubuntu 3ubuntu0.6 (Ubuntu Linux; protocol 2.0)
80/tcp   open  http    Apache httpd 2.4.52 ((Ubuntu))
| http-methods: GET HEAD POST OPTIONS
|_http-title: Hack The World Target Portal
445/tcp  open  netbios Microsoft Windows RPC / SMB
Service Info: OS: Linux; CPE: cpe:/o:linux:linux_kernel

Nmap done: 1 IP address (1 host up) scanned in 2.14 seconds`;
            }
            break;

          case 'ping':
            if (!arg1) {
              output = `Xatolik: IP manzilni kiriting! Masalan: ping 10.10.10.11`;
            } else {
              output = `PING ${arg1} (${arg1}) 56(84) bytes of data.
64 bytes from ${arg1}: icmp_seq=1 ttl=64 time=17.2 ms
64 bytes from ${arg1}: icmp_seq=2 ttl=64 time=16.8 ms
64 bytes from ${arg1}: icmp_seq=3 ttl=64 time=17.0 ms
--- ${arg1} ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2003ms`;
            }
            break;

          case 'sudo':
            if (arg1 === '-l') {
              output = `Matching Defaults entries for ${user.username} on target:
    env_reset, mail_badpass, secure_path=/usr/local/sbin\\:/usr/local/bin\\:/usr/sbin\\:/usr/bin

User ${user.username} may run the following commands on target:
    (root) NOPASSWD: /usr/bin/python3 /opt/automation/backup.py
    (root) NOPASSWD: /usr/bin/systemctl status [Vulnerable to GTFOBins PrivEsc!]`;
            } else {
              output = `sudo: ${arg1 || 'buyruq'}: Buyruqni bajarish uchun root paroli talab etiladi.`;
            }
            break;

          case 'ls':
          case 'dir':
            output = `user.txt  linpeas.sh  backup.sh  id_rsa.pub  app.py  config.json`;
            break;

          case 'cat':
            if (arg1 === 'user.txt') {
              output = `[+] User Flag Topildi: HTW{us3r_fl4g_s4uc3_pwn3d_9918}\n(Buni mashina sahifasidagi 'User Flag' tugmasi orqali topshiring!)`;
            } else if (arg1 === 'app.py') {
              output = `import os\nfrom flask import Flask, request\napp = Flask(__name__)\n# VULNERABLE TO SSTI:\n@app.route('/')\ndef index():\n    return render_template_string(request.args.get('name'))`;
            } else {
              output = `cat: ${arg1 || 'fayl'}: Fayl topilmadi yoki o‘qish huquqi yo‘q.`;
            }
            break;

          case 'curl':
            output = `HTTP/1.1 200 OK\nServer: Apache/2.4.52\nX-Powered-By: PHP/8.1\nContent-Type: text/html; charset=UTF-8\n\n<!DOCTYPE html><html><head><title>Pwn Arena</title></head><body><h1>Target Active</h1></body></html>`;
            break;

          default:
            output = `bash: ${mainCmd}: buyruq topilmadi. Mavjud buyruqlar ro‘yxati uchun 'help' deb yozing.`;
        }

        return sendJson(res, 200, { success: true, command: cmd, output });
      }

      // 5. ACHIEVEMENTS & BADGES
      if (pathname === '/api/achievements' && method === 'GET') {
        const achievements = readJson('achievements.json');
        return sendJson(res, 200, { success: true, achievements });
      }

      // 6. ACADEMY LEARNING PATHS
      if (pathname === '/api/academy/paths' && method === 'GET') {
        const academy = readJson('academy.json');
        return sendJson(res, 200, { success: true, paths: academy });
      }

      // 7. ACADEMY SUBMIT QUIZ
      if (pathname === '/api/academy/submit-quiz' && method === 'POST') {
        const { moduleId, answer, userId } = await parseBody(req);
        const academy = readJson('academy.json');
        const users = readJson('users.json');

        let foundQuiz = null;
        for (const p of academy) {
          const mod = p.modules.find(m => m.id === moduleId);
          if (mod) {
            foundQuiz = mod.quiz;
            break;
          }
        }

        if (!foundQuiz) return sendJson(res, 404, { success: false, message: 'Dars topilmadi' });

        const user = users.find(u => u.id === userId);
        if (!user) return sendJson(res, 404, { success: false, message: 'Foydalanuvchi topilmadi' });

        if (!user.academyProgress) user.academyProgress = [];

        const isCorrect = answer.trim() === foundQuiz.answer.trim();

        if (isCorrect) {
          if (!user.academyProgress.includes(moduleId)) {
            user.academyProgress.push(moduleId);
            user.points = (user.points || 0) + 15;
            user.rank = calculateRank(user.points);
            checkAndAwardAchievements(user);
            writeJson('users.json', users);
          }

          const safeUser = { ...user };
          delete safeUser.password;
          return sendJson(res, 200, { success: true, message: 'To‘g‘ri javob! +15 ball berildi!', user: safeUser });
        } else {
          return sendJson(res, 400, { success: false, message: 'Javob noto‘g‘ri! Nazariyani qayta o‘qib chiqing.' });
        }
      }

      // 8. KING OF THE HILL (KotH Battle Arena)
      if (pathname === '/api/koth/status' && method === 'GET') {
        const koth = readJson('koth.json');
        return sendJson(res, 200, { success: true, koth });
      }

      if (pathname === '/api/koth/capture' && method === 'POST') {
        const { flag, userId } = await parseBody(req);
        const koth = readJson('koth.json');
        const users = readJson('users.json');

        const user = users.find(u => u.id === userId);
        if (!user) return sendJson(res, 404, { success: false, message: 'Foydalanuvchi topilmadi' });

        if (flag.trim() === koth.captureFlag) {
          koth.currentKing = {
            username: user.username,
            team: user.teamName || 'Yakka',
            capturedAt: new Date().toISOString(),
            defenseSeconds: 0,
            pointsPerMinute: 10
          };

          // Update KotH leaderboard
          let entry = koth.leaderboard.find(l => l.username === user.username);
          if (!entry) {
            entry = { username: user.username, team: user.teamName || 'Yakka', heldMinutes: 1, points: 50 };
            koth.leaderboard.unshift(entry);
          } else {
            entry.points += 50;
            entry.heldMinutes += 5;
          }

          user.points = (user.points || 0) + 50;
          user.rank = calculateRank(user.points);

          writeJson('koth.json', koth);
          writeJson('users.json', users);

          const safeUser = { ...user };
          delete safeUser.password;

          return sendJson(res, 200, {
            success: true,
            message: `👑 QAL’A EGALLANDI! Siz King of the Hill chempionisiz! (+50 pts)`,
            user: safeUser,
            koth
          });
        } else {
          return sendJson(res, 400, { success: false, message: 'KotH flagi noto‘g‘ri!' });
        }
      }

      // 9. CERTIFICATE DETAILS
      if (pathname === '/api/certificate' && method === 'GET') {
        const userId = parsedUrl.query.userId;
        const users = readJson('users.json');
        const user = users.find(u => u.id === userId);

        if (!user) return sendJson(res, 404, { success: false, message: 'Foydalanuvchi topilmadi' });

        const certId = user.certificateId || `HTW-CERT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        const issueDate = user.certificateDate || new Date().toISOString().split('T')[0];

        return sendJson(res, 200, {
          success: true,
          certificate: {
            certId,
            fullName: user.username,
            rank: user.rank,
            points: user.points,
            issueDate,
            organization: "Hack The World Cybersecurity Institute",
            skills: ["Web Penetration Testing", "Privilege Escalation", "Binary Exploitation", "Network Security"]
          }
        });
      }

      // 10. MACHINES LIST
      if (pathname === '/api/machines' && method === 'GET') {
        const machines = readJson('machines.json');
        const safeMachines = machines.map(m => {
          const copy = { ...m };
          delete copy.userFlag;
          delete copy.rootFlag;
          return copy;
        });
        return sendJson(res, 200, { success: true, machines: safeMachines });
      }

      // 11. SPAWN MACHINE
      if (pathname === '/api/machines/spawn' && method === 'POST') {
        const { machineId, userId } = await parseBody(req);
        const machines = readJson('machines.json');
        const machine = machines.find(m => m.id === machineId);
        if (!machine) return sendJson(res, 404, { success: false, message: 'Mashina topilmadi' });

        const expiresAt = Date.now() + 90 * 60 * 1000;
        activeLabs[userId] = {
          machineId: machine.id,
          machineName: machine.name,
          targetIp: machine.ip,
          expiresAt
        };

        return sendJson(res, 200, {
          success: true,
          message: `${machine.name} mashinasi ishga tushirildi! Sizga 1 soat 30 daqiqa vaqt berildi.`,
          lab: activeLabs[userId]
        });
      }

      // 12. RESET MACHINE
      if (pathname === '/api/machines/reset' && method === 'POST') {
        const { machineId, userId } = await parseBody(req);
        const machines = readJson('machines.json');
        const machine = machines.find(m => m.id === machineId);
        if (!machine) return sendJson(res, 404, { success: false, message: 'Mashina topilmadi' });

        if (activeLabs[userId] && activeLabs[userId].machineId === machineId) {
          activeLabs[userId].expiresAt = Date.now() + 90 * 60 * 1000;
        }

        return sendJson(res, 200, {
          success: true,
          message: `${machine.name} qayta yuklandi (Reboot). Holat tozalab yangilandi!`,
          lab: activeLabs[userId]
        });
      }

      // 13. TERMINATE LAB
      if (pathname === '/api/machines/terminate' && method === 'POST') {
        const { userId } = await parseBody(req);
        if (activeLabs[userId]) delete activeLabs[userId];
        return sendJson(res, 200, { success: true, message: 'Laboratoriya mashinasi to‘xtatildi.' });
      }

      // 14. SUBMIT MACHINE FLAG
      if (pathname === '/api/machines/submit-flag' && method === 'POST') {
        const { machineId, flagType, flag, userId } = await parseBody(req);
        const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
        
        const rateCheck = checkRateLimit(`rate_${userId}_${clientIp}`, 5, 60000);
        if (!rateCheck.allowed) {
          return sendJson(res, 429, {
            success: false,
            message: `Flag topshirish tezligi oshib ketdi. Iltimos, ${rateCheck.waitSeconds} soniya kuting!`
          });
        }

        const machines = readJson('machines.json');
        const users = readJson('users.json');
        const submissions = readJson('submissions.json');

        const machine = machines.find(m => m.id === machineId);
        const user = users.find(u => u.id === userId);

        if (!machine || !user) return sendJson(res, 400, { success: false, message: 'Noto‘g‘ri so‘rov!' });

        const cleanFlag = (flag || '').trim();
        const expectedFlag = flagType === 'root' ? machine.rootFlag : machine.userFlag;
        let points = flagType === 'root' ? machine.rootPoints : machine.userPoints;

        const alreadySolved = user.solvedMachines && user.solvedMachines.some(
          s => s.machineId === machineId && s.type === flagType
        );

        if (alreadySolved) {
          return sendJson(res, 400, { success: false, message: `Siz bu ${flagType.toUpperCase()} flagni allaqachon topshirgansiz!` });
        }

        const isValid = cleanFlag === expectedFlag;

        const newSub = {
          id: `sub-${Date.now()}`,
          userId: user.id,
          username: user.username,
          target: `${machine.name} (${flagType.toUpperCase()} Flag)`,
          type: 'machine',
          flag: maskFlag(cleanFlag),
          status: isValid ? 'VALID' : 'INVALID',
          pointsAwarded: isValid ? points : 0,
          timestamp: new Date().toISOString()
        };
        submissions.unshift(newSub);
        writeJson('submissions.json', submissions);

        if (isValid) {
          let firstBloodNotice = '';
          if (flagType === 'user' && !machine.firstBloodUser) {
            machine.firstBloodUser = { username: user.username, time: new Date().toISOString() };
            points += 10;
            firstBloodNotice = ' 🩸 FIRST BLOOD! Siz birinchi bo‘lib yechdingiz (+10 bonus)!';
          } else if (flagType === 'root' && !machine.firstBloodRoot) {
            machine.firstBloodRoot = { username: user.username, time: new Date().toISOString() };
            points += 10;
            firstBloodNotice = ' 🩸 FIRST BLOOD ROOT! Siz birinchi bo‘lib yechdingiz (+10 bonus)!';
          }

          if (!user.solvedMachines) user.solvedMachines = [];
          user.solvedMachines.push({ machineId, type: flagType });
          user.points = (user.points || 0) + points;
          user.rank = calculateRank(user.points);
          machine.solves = (machine.solves || 0) + 1;

          if (user.teamId) {
            const teams = readJson('teams.json');
            const team = teams.find(t => t.id === user.teamId);
            if (team) {
              team.points = (team.points || 0) + points;
              const mem = team.members.find(m => m.userId === user.id);
              if (mem) mem.points = (mem.points || 0) + points;
              writeJson('teams.json', teams);
            }
          }

          checkAndAwardAchievements(user);
          writeJson('users.json', users);
          writeJson('machines.json', machines);

          const safeUser = { ...user };
          delete safeUser.password;

          return sendJson(res, 200, {
            success: true,
            message: `PWNED! To‘g‘ri flag! +${points} ochko qo‘shildi!${firstBloodNotice}`,
            user: safeUser
          });
        } else {
          return sendJson(res, 400, { success: false, message: 'Flag noto‘g‘ri! Qayta urinib ko‘ring.' });
        }
      }

      // 15. SUBMIT WRITE-UP
      if (pathname === '/api/writeups/submit' && method === 'POST') {
        const { targetId, title, content, userId } = await parseBody(req);
        if (!title || !content || !userId) return sendJson(res, 400, { success: false, message: 'Ma’lumotlar to‘liq emas' });

        const machines = readJson('machines.json');
        const users = readJson('users.json');
        const user = users.find(u => u.id === userId);
        const machine = machines.find(m => m.id === targetId);

        if (!machine || !user) return sendJson(res, 404, { success: false, message: 'Topilmadi' });

        if (!machine.writeups) machine.writeups = [];
        machine.writeups.unshift({
          id: `w-${Date.now()}`,
          userId: user.id,
          username: user.username,
          title,
          content,
          date: new Date().toISOString()
        });

        writeJson('machines.json', machines);
        return sendJson(res, 200, { success: true, message: 'Write-up topshirildi!' });
      }

      // 16. CHALLENGES LIST (with optional category, difficulty, search filters)
      if (pathname === '/api/challenges' && method === 'GET') {
        let challenges = readJson('challenges.json');
        const { category, difficulty, q } = parsedUrl.query || {};

        const topicCounts = {};
        challenges.forEach(c => {
          const cat = c.category || 'General';
          topicCounts[cat] = (topicCounts[cat] || 0) + 1;
        });

        if (category && category !== 'All') {
          challenges = challenges.filter(c => (c.category || '').toLowerCase() === String(category).toLowerCase());
        }
        if (difficulty && difficulty !== 'All') {
          challenges = challenges.filter(c => (c.difficulty || '').toLowerCase() === String(difficulty).toLowerCase());
        }
        if (q) {
          const needle = String(q).toLowerCase();
          challenges = challenges.filter(c =>
            `${c.title || ''} ${c.category || ''} ${c.description || ''} ${c.id || ''}`.toLowerCase().includes(needle)
          );
        }

        const safeChallenges = challenges.map(c => {
          const copy = { ...c };
          delete copy.flag;
          return copy;
        });
        return sendJson(res, 200, {
          success: true,
          total: safeChallenges.length,
          topics: topicCounts,
          challenges: safeChallenges
        });
      }

      // 17. UNLOCK HINT (authenticated user only)
      if (pathname === '/api/challenges/unlock-hint' && method === 'POST') {
        const authUser = requireAuth(req, res);
        if (!authUser) return;
        const { challengeId } = await parseBody(req);
        const challenges = readJson('challenges.json');
        const users = readJson('users.json');

        const challenge = challenges.find(c => c.id === challengeId);
        const user = users.find(u => u.id === authUser.id);

        if (!challenge || !user) return sendJson(res, 404, { success: false, message: 'Topilmadi' });

        if (!user.unlockedHints) user.unlockedHints = [];

        if (user.unlockedHints.includes(challengeId)) {
          return sendJson(res, 200, { success: true, hint: challenge.hint, alreadyUnlocked: true });
        }

        const cost = challenge.hintCost || 5;
        user.points = Math.max(0, (user.points || 0) - cost);
        user.rank = calculateRank(user.points);
        user.unlockedHints.push(challengeId);

        writeJson('users.json', users);

        const safeUser = { ...user };
        delete safeUser.password;

        return sendJson(res, 200, {
          success: true,
          message: `Maslahat ochildi (-${cost} pts)`,
          hint: challenge.hint,
          user: safeUser
        });
      }

      // 18. SUBMIT CHALLENGE FLAG (authenticated user only, non-spoofable rate limit)
      if (pathname === '/api/challenges/submit-flag' && method === 'POST') {
        const authUser = requireAuth(req, res);
        if (!authUser) return;
        const { challengeId, flag } = await parseBody(req);

        const rateCheck = checkRateLimit(`flag_${authUser.id}`, 5, 60000);
        if (!rateCheck.allowed) {
          return sendJson(res, 429, {
            success: false,
            message: `Flag topshirish tezligi oshib ketdi. Iltimos, ${rateCheck.waitSeconds} soniya kuting!`
          });
        }

        const challenges = readJson('challenges.json');
        const users = readJson('users.json');
        const submissions = readJson('submissions.json');

        const challenge = challenges.find(c => c.id === challengeId);
        const user = users.find(u => u.id === authUser.id);

        if (!challenge || !user) return sendJson(res, 400, { success: false, message: 'Noto‘g‘ri so‘rov!' });

        const cleanFlag = (flag || '').trim();

        if (user.solvedChallenges && user.solvedChallenges.includes(challengeId)) {
          return sendJson(res, 400, { success: false, message: 'Bu topshiriqni allaqachon yechgansiz!' });
        }

        const isValid = cleanFlag === challenge.flag;

        const newSub = {
          id: `sub-${Date.now()}`,
          userId: user.id,
          username: user.username,
          target: challenge.title,
          type: 'challenge',
          flag: maskFlag(cleanFlag),
          status: isValid ? 'VALID' : 'INVALID',
          pointsAwarded: isValid ? challenge.points : 0,
          timestamp: new Date().toISOString()
        };
        submissions.unshift(newSub);
        writeJson('submissions.json', submissions);

        if (isValid) {
          let points = challenge.points;
          let firstBloodNotice = '';

          if (!challenge.firstBlood) {
            challenge.firstBlood = { username: user.username, time: new Date().toISOString() };
            points += 10;
            firstBloodNotice = ' 🩸 FIRST BLOOD! Siz birinchi bo‘lib yechdingiz (+10 bonus)!';
          }

          if (!user.solvedChallenges) user.solvedChallenges = [];
          user.solvedChallenges.push(challengeId);
          user.points = (user.points || 0) + points;
          user.rank = calculateRank(user.points);
          challenge.solves = (challenge.solves || 0) + 1;

          if (user.teamId) {
            const teams = readJson('teams.json');
            const team = teams.find(t => t.id === user.teamId);
            if (team) {
              team.points = (team.points || 0) + points;
              const mem = team.members.find(m => m.userId === user.id);
              if (mem) mem.points = (mem.points || 0) + points;
              writeJson('teams.json', teams);
            }
          }

          checkAndAwardAchievements(user);
          writeJson('users.json', users);
          writeJson('challenges.json', challenges);

          const safeUser = { ...user };
          delete safeUser.password;

          return sendJson(res, 200, {
            success: true,
            message: `Flag to‘g‘ri! +${points} ochko taqdim etildi!${firstBloodNotice}`,
            user: safeUser
          });
        } else {
          return sendJson(res, 400, { success: false, message: 'Flag noto‘g‘ri! Kod yoki shifrni yana tahlil qiling.' });
        }
      }

      // 19. LEADERBOARD
      if (pathname === '/api/leaderboard' && method === 'GET') {
        const config = readJson('config.json');
        const users = readJson('users.json');
        const teams = readJson('teams.json');

        const individual = [...users]
          .sort((a, b) => (b.points || 0) - (a.points || 0))
          .map((u, index) => ({
            rankNumber: index + 1,
            id: u.id,
            username: u.username,
            rankTitle: u.rank,
            points: u.points,
            avatar: u.avatar,
            country: u.country || 'UZ',
            teamName: u.teamName || 'Yakka',
            badgesCount: (u.badges || []).length,
            certificateId: u.certificateId,
            machinesCount: (u.solvedMachines || []).length,
            challengesCount: (u.solvedChallenges || []).length,
            bio: u.bio
          }));

        const teamsList = [...teams]
          .sort((a, b) => (b.points || 0) - (a.points || 0))
          .map((t, index) => ({
            rankNumber: index + 1,
            id: t.id,
            name: t.name,
            code: t.code,
            points: t.points,
            avatar: t.avatar,
            leaderName: t.leaderName,
            memberCount: (t.members || []).length,
            description: t.description
          }));

        return sendJson(res, 200, {
          success: true,
          isFrozen: config.scoreboardFrozen || false,
          leaderboard: individual,
          teams: teamsList
        });
      }

      // 20. SCOREBOARD FREEZE
      if (pathname === '/api/crm/config/toggle-freeze' && method === 'POST') {
        if (!requireAdmin(req, res)) return;
        const config = readJson('config.json');
        config.scoreboardFrozen = !config.scoreboardFrozen;
        writeJson('config.json', config);
        return sendJson(res, 200, {
          success: true,
          message: config.scoreboardFrozen ? 'Reyting jadvali muzlatildi (Frozen)!' : 'Reyting jadvali muzdan tushirildi (Unfrozen)!',
          isFrozen: config.scoreboardFrozen
        });
      }

      // 21. TEAMS LIST & MANAGEMENT
      if (pathname === '/api/teams' && method === 'GET') {
        const teams = readJson('teams.json');
        return sendJson(res, 200, { success: true, teams });
      }

      if (pathname === '/api/teams/create' && method === 'POST') {
        const { name, description, userId } = await parseBody(req);
        if (!name || !userId) return sendJson(res, 400, { success: false, message: 'Jamoa nomini kiriting!' });

        const users = readJson('users.json');
        const user = users.find(u => u.id === userId);
        if (!user) return sendJson(res, 404, { success: false, message: 'Foydalanuvchi topilmadi' });
        if (user.teamId) return sendJson(res, 400, { success: false, message: 'Siz allaqachon jamoaga a’zosiz!' });

        const teams = readJson('teams.json');
        const code = `HTW-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;

        const newTeam = {
          id: `team-${Date.now()}`,
          name: name.trim(),
          code,
          leaderId: user.id,
          leaderName: user.username,
          avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(name)}`,
          members: [
            { userId: user.id, username: user.username, role: 'Leader', points: user.points || 0 }
          ],
          points: user.points || 0,
          description: description || 'CTF jamoasi.',
          createdAt: new Date().toISOString()
        };

        teams.push(newTeam);
        user.teamId = newTeam.id;
        user.teamName = newTeam.name;

        // Squad Leader achievement
        if (!user.badges.includes('ach-6')) user.badges.push('ach-6');

        writeJson('teams.json', teams);
        writeJson('users.json', users);

        const safeUser = { ...user };
        delete safeUser.password;
        return sendJson(res, 201, { success: true, message: `Jamoa tuzildi! Kodi: ${code}`, team: newTeam, user: safeUser });
      }

      if (pathname === '/api/teams/join' && method === 'POST') {
        const { code, userId } = await parseBody(req);
        if (!code || !userId) return sendJson(res, 400, { success: false, message: 'Kodni kiriting!' });

        const users = readJson('users.json');
        const user = users.find(u => u.id === userId);
        if (!user) return sendJson(res, 404, { success: false, message: 'Foydalanuvchi topilmadi' });
        if (user.teamId) return sendJson(res, 400, { success: false, message: 'Siz allaqachon jamoaga a’zosiz!' });

        const teams = readJson('teams.json');
        const team = teams.find(t => t.code.toUpperCase() === code.trim().toUpperCase());
        if (!team) return sendJson(res, 404, { success: false, message: 'Bunday kodli jamoa topilmadi!' });

        team.members.push({ userId: user.id, username: user.username, role: 'Member', points: user.points || 0 });
        team.points = (team.points || 0) + (user.points || 0);

        user.teamId = team.id;
        user.teamName = team.name;

        if (!user.badges.includes('ach-6')) user.badges.push('ach-6');

        writeJson('teams.json', teams);
        writeJson('users.json', users);

        const safeUser = { ...user };
        delete safeUser.password;
        return sendJson(res, 200, { success: true, message: `"${team.name}" jamoasiga qo‘shildingiz!`, team, user: safeUser });
      }

      if (pathname === '/api/teams/leave' && method === 'POST') {
        const authUser = requireAuth(req, res);
        if (!authUser) return;
        const users = readJson('users.json');
        const user = users.find(u => u.id === authUser.id);
        if (!user || !user.teamId) return sendJson(res, 400, { success: false, message: 'Jamoa topilmadi' });

        const teams = readJson('teams.json');
        const team = teams.find(t => t.id === user.teamId);
        if (team) {
          team.members = team.members.filter(m => m.userId !== user.id);
          team.points = Math.max(0, (team.points || 0) - (user.points || 0));
          writeJson('teams.json', teams);
        }

        user.teamId = null;
        user.teamName = null;
        writeJson('users.json', users);

        const safeUser = { ...user };
        delete safeUser.password;
        return sendJson(res, 200, { success: true, message: 'Jamoani tark etdingiz.', user: safeUser });
      }

      // 22. VISITS (Admin only)
      if (pathname === '/api/visits' && method === 'GET') {
        if (!requireAdmin(req, res)) return;
        const visits = readJson('visits.json');
        return sendJson(res, 200, { success: true, visits: visits.slice(0, 100) });
      }

      if (pathname === '/api/visits/log' && method === 'POST') {
        const { username, role, page } = await parseBody(req);
        logVisit(req, String(username || 'Guest').slice(0, 40), String(role || 'guest').slice(0, 20), String(page || '/').slice(0, 80));
        return sendJson(res, 200, { success: true });
      }

      // 23. CRM USERS (Admin only)
      if (pathname === '/api/crm/users' && method === 'GET') {
        if (!requireAdmin(req, res)) return;
        const users = readJson('users.json');
        const safeUsers = users.map(u => {
          const copy = { ...u };
          delete copy.password;
          return copy;
        });
        return sendJson(res, 200, { success: true, users: safeUsers });
      }

      if (pathname === '/api/crm/users/create' && method === 'POST') {
        if (!requireAdmin(req, res)) return;
        const { username, email, password, role, points } = await parseBody(req);
        if (!username || !email || !password) {
          return sendJson(res, 400, { success: false, message: 'Barcha maydonlarni to‘ldiring!' });
        }

        const users = readJson('users.json');
        if (users.some(u => u.username.toLowerCase() === String(username).toLowerCase())) {
          return sendJson(res, 400, { success: false, message: 'Bu username band!' });
        }
        if (users.some(u => u.email.toLowerCase() === String(email).toLowerCase())) {
          return sendJson(res, 400, { success: false, message: 'Bu email band!' });
        }

        const userPoints = parseInt(points) || 0;
        const newUser = {
          id: `usr-${Date.now()}`,
          username: String(username).trim().slice(0, 40),
          email: String(email).trim().toLowerCase().slice(0, 120),
          password: hashPassword(String(password).trim()),
          role: role === 'admin' ? 'admin' : 'user',
          rank: calculateRank(userPoints),
          points: userPoints,
          avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(username)}`,
          country: 'UZ',
          teamId: null,
          teamName: null,
          badges: [],
          academyProgress: [],
          certificateId: null,
          unlockedHints: [],
          joinedAt: new Date().toISOString(),
          solvedMachines: [],
          solvedChallenges: [],
          bio: 'Admin tomonidan yaratilgan hisob.'
        };

        users.push(newUser);
        writeJson('users.json', users);

        const safeUser = { ...newUser };
        delete safeUser.password;
        return sendJson(res, 201, { success: true, message: 'Foydalanuvchi muvaffaqiyatli qo‘shildi!', user: safeUser });
      }

      // 24. GLOBAL STATS
      if (pathname === '/api/stats' && method === 'GET') {
        const users = readJson('users.json');
        const machines = readJson('machines.json');
        const challenges = readJson('challenges.json');
        const submissions = readJson('submissions.json');
        const teams = readJson('teams.json');
        const config = readJson('config.json');

        const totalSolves = submissions.filter(s => s.status === 'VALID').length;

        return sendJson(res, 200, {
          success: true,
          stats: {
            totalHackers: users.length,
            totalMachines: machines.length,
            totalChallenges: challenges.length,
            totalTeams: teams.length,
            totalSolves,
            scoreboardFrozen: config.scoreboardFrozen || false,
            activeLabsCount: Object.keys(activeLabs).length
          }
        });
      }

      // 25. CRM MACHINES & CHALLENGES (Admin only)
      if (pathname === '/api/crm/machines' && method === 'POST') {
        if (!requireAdmin(req, res)) return;
        const body = await parseBody(req);
        const machines = readJson('machines.json');

        const newMachine = {
          id: `m-${Date.now()}`,
          name: body.name || 'Unnamed Machine',
          os: body.os || 'Linux',
          difficulty: body.difficulty || 'Easy',
          points: parseInt(body.points) || 20,
          userPoints: Math.floor((parseInt(body.points) || 20) / 2),
          rootPoints: Math.ceil((parseInt(body.points) || 20) / 2),
          ip: body.ip || `10.10.10.${Math.floor(Math.random() * 200) + 20}`,
          avatar: body.avatar || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=200&auto=format&fit=crop&q=60',
          description: body.description || 'Custom CTF Machine.',
          tags: body.tags ? body.tags.split(',').map(t => t.trim()) : ['CTF', 'Lab'],
          rating: 5.0,
          solves: 0,
          firstBloodUser: null,
          firstBloodRoot: null,
          writeups: [],
          userFlag: body.userFlag || `HTW{user_custom_${Math.random().toString(36).substring(7)}}`,
          rootFlag: body.rootFlag || `HTW{root_custom_${Math.random().toString(36).substring(7)}}`,
          status: 'Active'
        };

        machines.push(newMachine);
        writeJson('machines.json', machines);
        return sendJson(res, 201, { success: true, message: 'Mashina qo‘shildi!', machine: newMachine });
      }

      if (pathname === '/api/crm/challenges' && method === 'POST') {
        if (!requireAdmin(req, res)) return;
        const body = await parseBody(req);
        const challenges = readJson('challenges.json');

        const newChallenge = {
          id: `c-${Date.now()}`,
          title: body.title || 'New Challenge',
          category: body.category || 'Web',
          difficulty: body.difficulty || 'Easy',
          points: parseInt(body.points) || 30,
          hintCost: 5,
          solves: 0,
          firstBlood: null,
          description: body.description || 'Custom challenge.',
          hint: body.hint || 'No hints.',
          flag: body.flag || `HTW{ch_custom_${Math.random().toString(36).substring(7)}}`,
          downloadUrl: '#',
          author: body.author || 'Admin'
        };

        challenges.push(newChallenge);
        writeJson('challenges.json', challenges);
        return sendJson(res, 201, { success: true, message: 'Challenge qo‘shildi!', challenge: newChallenge });
      }

      // 26. CRM LOGS (Admin only)
      if (pathname === '/api/crm/logs' && method === 'GET') {
        if (!requireAdmin(req, res)) return;
        const submissions = readJson('submissions.json');
        return sendJson(res, 200, { success: true, logs: submissions.slice(0, 50) });
      }

      // 27. VPN DOWNLOAD (sanitized filename — prevents Content-Disposition header injection)
      if (pathname === '/api/vpn/download' && method === 'GET') {
        const rawUser = String(parsedUrl.query.username || 'operator');
        const username = rawUser.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'operator';
        const ovpnContent = `client
dev tun
proto udp
remote vpn.hacktheworld.io 1337
resolv-retry infinite
nobind
persist-key
persist-tun
remote-cert-tls server
cipher AES-256-GCM
auth SHA256
verb 3
# Hack The World OpenVPN Connection Pack for ${username}
<ca>
-----BEGIN CERTIFICATE-----
MIIDHzCCAgegAwIBAgIUHTW...HACK_THE_WORLD_ROOT_CA...
-----END CERTIFICATE-----
</ca>
<cert>
-----BEGIN CERTIFICATE-----
MIIC5DCCAcwCCQC8...CLIENT_CERT_FOR_${username}...
-----END CERTIFICATE-----
</cert>
<key>
-----BEGIN PRIVATE KEY-----
MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC6...
-----END PRIVATE KEY-----
</key>
`;
        res.writeHead(200, {
          'Content-Type': 'application/x-openvpn-profile',
          'Content-Disposition': `attachment; filename="${username}_HTW_lab.ovpn"`
        });
        return res.end(ovpnContent);
      }

      return sendJson(res, 404, { success: false, message: 'API yo‘nalishi topilmadi' });
    } catch (err) {
      if (err && err.message === 'PAYLOAD_TOO_LARGE') {
        return sendJson(res, 413, { success: false, message: 'So‘rov hajmi ruxsat etilgan limitdan oshib ketdi (max 64 KB).' });
      }
      console.error('API Error:', err);
      return sendJson(res, 500, { success: false, message: 'Serverda ichki xatolik yuz berdi' });
    }
  }

  // Static files serving (strict path traversal guard + security headers)
  const requestedPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const filePath = path.resolve(PUBLIC_DIR, requestedPath);

  if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403, SECURITY_HEADERS);
    return res.end('Access Denied');
  }

  const extname = String(path.extname(filePath)).toLowerCase();
  const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.ovpn': 'application/x-openvpn-profile'
  };

  const contentType = mimeTypes[extname] || 'application/octet-stream';

  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (err2, spaContent) => {
          if (err2) {
            res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end('<h1>404 - Sahifa topilmadi</h1>');
          } else {
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', ...SECURITY_HEADERS });
            res.end(spaContent, 'utf-8');
          }
        });
      } else {
        res.writeHead(500, SECURITY_HEADERS);
        res.end(`Server Error: ${error.code}`);
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType, ...SECURITY_HEADERS });
      res.end(content, 'utf-8');
    }
  });
});

const HOST = '0.0.0.0';
server.listen(PORT, HOST, () => {
  console.log(`====================================================`);
  console.log(`  G51 RED 0 — TACTICAL CYBER RANGE & CTF ARENA v3.0`);
  console.log(`  Listening on http://${HOST}:${PORT}`);
  console.log(`====================================================`);
});
