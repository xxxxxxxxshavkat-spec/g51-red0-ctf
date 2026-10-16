const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const PUBLIC_DIR = path.join(__dirname, 'public');

// Helper to read JSON safely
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

// Helper to write JSON safely
function writeJson(filename, data) {
  try {
    const filePath = path.join(DATA_DIR, filename);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error(`Error writing ${filename}:`, err);
    return false;
  }
}

// Helper to calculate HTB rank
function calculateRank(points) {
  if (points >= 3000) return 'Omniscient';
  if (points >= 2000) return 'Elite Hacker';
  if (points >= 1200) return 'Pro Hacker';
  if (points >= 600) return 'Hacker';
  return 'Script Kiddie';
}

// Helper to mask sensitive flags in audit logs
function maskFlag(flag) {
  if (!flag || typeof flag !== 'string') return '***';
  if (flag.length <= 8) return '****';
  return `${flag.substring(0, 4)}***${flag.substring(flag.length - 3)}`;
}

// Rate Limiter Memory Store { key: [timestamp, timestamp, ...] }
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

// In-memory active machine instances { userId: { machineId, machineName, targetIp, expiresAt } }
const activeLabs = {};

// Helper to parse request body
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        resolve({});
      }
    });
    req.on('error', err => reject(err));
  });
}

// Helper to send JSON response
function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data));
}

// Helper to log user visit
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

  // REST API
  if (pathname.startsWith('/api/')) {
    try {
      // 1. Auth: Login (Admin password is admin111)
      if (pathname === '/api/auth/login' && method === 'POST') {
        const { email, password } = await parseBody(req);
        const users = readJson('users.json');
        
        const user = users.find(u => 
          (u.email.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === email.toLowerCase()) && 
          u.password === password
        );

        if (!user) {
          logVisit(req, email, 'failed_login', '/api/auth/login');
          return sendJson(res, 401, { success: false, message: 'Noto‘g‘ri login yoki parol kiritildi!' });
        }

        logVisit(req, user.username, user.role, '/dashboard');
        const safeUser = { ...user };
        delete safeUser.password;
        return sendJson(res, 200, { success: true, user: safeUser, token: `htw_token_${user.id}_${Date.now()}` });
      }

      // 2. Auth: Register
      if (pathname === '/api/auth/register' && method === 'POST') {
        const { username, email, password } = await parseBody(req);
        if (!username || !email || !password) {
          return sendJson(res, 400, { success: false, message: 'Barcha maydonlarni to‘ldiring!' });
        }

        const users = readJson('users.json');
        if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
          return sendJson(res, 400, { success: false, message: 'Bu username band qilingan!' });
        }
        if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
          return sendJson(res, 400, { success: false, message: 'Bu email allaqachon ro‘yxatdan o‘tgan!' });
        }

        const newUser = {
          id: `usr-${Date.now()}`,
          username: username.trim(),
          email: email.trim().toLowerCase(),
          password,
          role: 'user',
          rank: 'Script Kiddie',
          points: 0,
          avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(username)}`,
          country: 'UZ',
          teamId: null,
          teamName: null,
          unlockedHints: [],
          joinedAt: new Date().toISOString(),
          solvedMachines: [],
          solvedChallenges: [],
          bio: 'Hack The World ishtirokchisi. CTF ga tayyor!'
        };

        users.push(newUser);
        writeJson('users.json', users);
        logVisit(req, newUser.username, 'user', '/register');

        const safeUser = { ...newUser };
        delete safeUser.password;
        return sendJson(res, 201, { success: true, user: safeUser, token: `htw_token_${newUser.id}_${Date.now()}` });
      }

      // 3. User details
      if (pathname === '/api/auth/me' && method === 'GET') {
        const userId = parsedUrl.query.userId;
        const users = readJson('users.json');
        const user = users.find(u => u.id === userId);
        if (!user) {
          return sendJson(res, 404, { success: false, message: 'Foydalanuvchi topilmadi' });
        }
        const safeUser = { ...user };
        delete safeUser.password;
        return sendJson(res, 200, { success: true, user: safeUser });
      }

      // 4. Profile update
      if (pathname === '/api/profile/update' && method === 'POST') {
        const { userId, avatar, bio, country } = await parseBody(req);
        const users = readJson('users.json');
        const user = users.find(u => u.id === userId);
        if (!user) return sendJson(res, 404, { success: false, message: 'Foydalanuvchi topilmadi' });

        if (avatar) user.avatar = avatar;
        if (bio !== undefined) user.bio = bio;
        if (country) user.country = country;

        writeJson('users.json', users);
        const safeUser = { ...user };
        delete safeUser.password;
        return sendJson(res, 200, { success: true, message: 'Profil muvaffaqiyatli yangilandi!', user: safeUser });
      }

      // 5. Machines list (Zero flag leakage: flags stripped on server)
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

      // 6. Spawn Machine Lab (1 hour 30 mins)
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

      // 7. Reset Machine (Simulated clean state reboot)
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
          message: `${machine.name} qayta ishga tushirildi (Reboot). Holat tozalab yangilandi!`,
          lab: activeLabs[userId]
        });
      }

      // 8. Terminate Lab
      if (pathname === '/api/machines/terminate' && method === 'POST') {
        const { userId } = await parseBody(req);
        if (activeLabs[userId]) delete activeLabs[userId];
        return sendJson(res, 200, { success: true, message: 'Laboratoriya mashinasi to‘xtatildi.' });
      }

      // 9. Submit Machine Flag (Server-Side Validation + Rate Limit + First Blood Bonus + Masked Logging)
      if (pathname === '/api/machines/submit-flag' && method === 'POST') {
        const { machineId, flagType, flag, userId } = await parseBody(req);
        const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
        
        // P1 Fix: Rate Limiting
        const rateCheck = checkRateLimit(`rate_${userId}_${clientIp}`, 5, 60000);
        if (!rateCheck.allowed) {
          return sendJson(res, 429, {
            success: false,
            message: `Flag topshirish tezligi oshib ketdi (Anti-Brute Force). Iltimos, ${rateCheck.waitSeconds} soniya kuting!`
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

        // P1 Fix: Masked logging in submissions
        const newSub = {
          id: `sub-${Date.now()}`,
          userId: user.id,
          username: user.username,
          target: `${machine.name} (${flagType.toUpperCase()} Flag)`,
          type: 'machine',
          flag: maskFlag(cleanFlag), // MASKED!
          status: isValid ? 'VALID' : 'INVALID',
          pointsAwarded: isValid ? points : 0,
          timestamp: new Date().toISOString()
        };
        submissions.unshift(newSub);
        writeJson('submissions.json', submissions);

        if (isValid) {
          let firstBloodNotice = '';
          // P0 Fix: Atomic First Blood check
          if (flagType === 'user' && !machine.firstBloodUser) {
            machine.firstBloodUser = { username: user.username, time: new Date().toISOString() };
            points += 10; // First Blood Bonus
            firstBloodNotice = ' 🩸 FIRST BLOOD! Siz birinchi bo‘lib yechdingiz (+10 bonus)!';
          } else if (flagType === 'root' && !machine.firstBloodRoot) {
            machine.firstBloodRoot = { username: user.username, time: new Date().toISOString() };
            points += 10; // First Blood Bonus
            firstBloodNotice = ' 🩸 FIRST BLOOD ROOT! Siz birinchi bo‘lib yechdingiz (+10 bonus)!';
          }

          if (!user.solvedMachines) user.solvedMachines = [];
          user.solvedMachines.push({ machineId, type: flagType });
          user.points = (user.points || 0) + points;
          user.rank = calculateRank(user.points);
          machine.solves = (machine.solves || 0) + 1;

          // Team point sync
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

      // 10. Submit Write-up Proof of Work
      if (pathname === '/api/writeups/submit' && method === 'POST') {
        const { targetId, title, content, userId } = await parseBody(req);
        if (!title || !content || !userId) {
          return sendJson(res, 400, { success: false, message: 'Write-up sarlavhasi va matnini to‘ldiring!' });
        }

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
        return sendJson(res, 200, { success: true, message: 'Write-up muvaffaqiyatli topshirildi!' });
      }

      // 11. Challenges list (Zero flag leakage)
      if (pathname === '/api/challenges' && method === 'GET') {
        const challenges = readJson('challenges.json');
        const safeChallenges = challenges.map(c => {
          const copy = { ...c };
          delete copy.flag;
          return copy;
        });
        return sendJson(res, 200, { success: true, challenges: safeChallenges });
      }

      // 12. Unlock Hint with point deduction
      if (pathname === '/api/challenges/unlock-hint' && method === 'POST') {
        const { challengeId, userId } = await parseBody(req);
        const challenges = readJson('challenges.json');
        const users = readJson('users.json');

        const challenge = challenges.find(c => c.id === challengeId);
        const user = users.find(u => u.id === userId);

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

      // 13. Submit Challenge Flag (Server-Side Validation + Rate Limit + First Blood)
      if (pathname === '/api/challenges/submit-flag' && method === 'POST') {
        const { challengeId, flag, userId } = await parseBody(req);
        const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';

        const rateCheck = checkRateLimit(`rate_${userId}_${clientIp}`, 5, 60000);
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
        const user = users.find(u => u.id === userId);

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
          flag: maskFlag(cleanFlag), // MASKED!
          status: isValid ? 'VALID' : 'INVALID',
          pointsAwarded: isValid ? challenge.points : 0,
          timestamp: new Date().toISOString()
        };
        submissions.unshift(newSub);
        writeJson('submissions.json', submissions);

        if (isValid) {
          let points = challenge.points;
          let firstBloodNotice = '';

          // Atomic First Blood
          if (!challenge.firstBlood) {
            challenge.firstBlood = { username: user.username, time: new Date().toISOString() };
            points += 10;
            firstBloodNotice = ' 🩸 FIRST BLOOD! Siz ushbu masalani birinchi bo‘lib yechdingiz (+10 bonus)!';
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

          writeJson('users.json', users);
          writeJson('challenges.json', challenges);

          const safeUser = { ...user };
          delete safeUser.password;

          return sendJson(res, 200, {
            success: true,
            message: `Ajoyib! To‘g‘ri flag! +${points} ochko taqdim etildi!${firstBloodNotice}`,
            user: safeUser
          });
        } else {
          return sendJson(res, 400, { success: false, message: 'Flag noto‘g‘ri! Kod yoki shifrni yana tahlil qiling.' });
        }
      }

      // 14. Leaderboard (with Scoreboard Freeze support)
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
          freezeTime: config.freezeTime,
          leaderboard: individual,
          teams: teamsList
        });
      }

      // 15. Toggle Scoreboard Freeze (Admin)
      if (pathname === '/api/crm/config/toggle-freeze' && method === 'POST') {
        const config = readJson('config.json');
        config.scoreboardFrozen = !config.scoreboardFrozen;
        config.freezeTime = config.scoreboardFrozen ? new Date().toISOString() : null;
        writeJson('config.json', config);
        return sendJson(res, 200, {
          success: true,
          message: config.scoreboardFrozen ? 'Reyting jadvali muzlatildi (Frozen)!' : 'Reyting jadvali muzdan tushirildi (Unfrozen)!',
          isFrozen: config.scoreboardFrozen
        });
      }

      // 16. Teams Management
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

        writeJson('teams.json', teams);
        writeJson('users.json', users);

        const safeUser = { ...user };
        delete safeUser.password;
        return sendJson(res, 200, { success: true, message: `"${team.name}" jamoasiga qo‘shildingiz!`, team, user: safeUser });
      }

      if (pathname === '/api/teams/leave' && method === 'POST') {
        const { userId } = await parseBody(req);
        const users = readJson('users.json');
        const user = users.find(u => u.id === userId);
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

      // 17. Visits Log
      if (pathname === '/api/visits' && method === 'GET') {
        const visits = readJson('visits.json');
        return sendJson(res, 200, { success: true, visits: visits.slice(0, 100) });
      }

      if (pathname === '/api/visits/log' && method === 'POST') {
        const { username, role, page } = await parseBody(req);
        logVisit(req, username || 'Guest', role || 'guest', page || '/');
        return sendJson(res, 200, { success: true });
      }

      // 18. CRM: Create User with custom credentials
      if (pathname === '/api/crm/users/create' && method === 'POST') {
        const { username, email, password, role, points } = await parseBody(req);
        if (!username || !email || !password) {
          return sendJson(res, 400, { success: false, message: 'Username, Email va Parol to‘ldirilishi shart!' });
        }

        const users = readJson('users.json');
        if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
          return sendJson(res, 400, { success: false, message: 'Bu username mavjud!' });
        }
        if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
          return sendJson(res, 400, { success: false, message: 'Bu email mavjud!' });
        }

        const userPoints = parseInt(points) || 0;
        const newUser = {
          id: `usr-${Date.now()}`,
          username: username.trim(),
          email: email.trim().toLowerCase(),
          password: password.trim(),
          role: role === 'admin' ? 'admin' : 'user',
          rank: calculateRank(userPoints),
          points: userPoints,
          avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(username)}`,
          country: 'UZ',
          teamId: null,
          teamName: null,
          unlockedHints: [],
          joinedAt: new Date().toISOString(),
          solvedMachines: [],
          solvedChallenges: [],
          bio: 'Admin tomonidan qo‘shilgan foydalanuvchi.'
        };

        users.push(newUser);
        writeJson('users.json', users);

        const safeUser = { ...newUser };
        delete safeUser.password;
        return sendJson(res, 201, { success: true, message: `Foydalanuvchi qo‘shildi! Parol: ${password}`, user: safeUser });
      }

      // 19. Global Stats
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

      // 20. CRM: Get All Users
      if (pathname === '/api/crm/users' && method === 'GET') {
        const users = readJson('users.json');
        const safeUsers = users.map(u => {
          const copy = { ...u };
          delete copy.password;
          return copy;
        });
        return sendJson(res, 200, { success: true, users: safeUsers });
      }

      // 21. CRM: Toggle User Role
      if (pathname === '/api/crm/users/role' && method === 'POST') {
        const { targetUserId, newRole } = await parseBody(req);
        const users = readJson('users.json');
        const user = users.find(u => u.id === targetUserId);
        if (!user) return sendJson(res, 404, { success: false, message: 'Foydalanuvchi topilmadi' });
        user.role = newRole;
        writeJson('users.json', users);
        return sendJson(res, 200, { success: true, message: `Rol ${newRole} ga o‘zgartirildi!` });
      }

      // 22. CRM: Create Machine
      if (pathname === '/api/crm/machines' && method === 'POST') {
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
          description: body.description || 'Custom CTF Machine added via CRM.',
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
        return sendJson(res, 201, { success: true, message: 'Yangi mashina muvaffaqiyatli qo‘shildi!', machine: newMachine });
      }

      // 23. CRM: Create Challenge
      if (pathname === '/api/crm/challenges' && method === 'POST') {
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
          description: body.description || 'Custom challenge added via CRM.',
          hint: body.hint || 'No hints yet.',
          flag: body.flag || `HTW{ch_custom_${Math.random().toString(36).substring(7)}}`,
          downloadUrl: '#',
          author: body.author || 'Admin'
        };

        challenges.push(newChallenge);
        writeJson('challenges.json', challenges);
        return sendJson(res, 201, { success: true, message: 'Yangi challenge muvaffaqiyatli qo‘shildi!', challenge: newChallenge });
      }

      // 24. CRM: Submission Logs (with masked flags)
      if (pathname === '/api/crm/logs' && method === 'GET') {
        const submissions = readJson('submissions.json');
        return sendJson(res, 200, { success: true, logs: submissions.slice(0, 50) });
      }

      // 25. VPN: Download .ovpn
      if (pathname === '/api/vpn/download' && method === 'GET') {
        const username = parsedUrl.query.username || 'hacker';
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
      console.error('API Error:', err);
      return sendJson(res, 500, { success: false, message: 'Serverda ichki xatolik yuz berdi' });
    }
  }

  // Static files serving
  let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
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
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(spaContent, 'utf-8');
          }
        });
      } else {
        res.writeHead(500);
        res.end(`Server Error: ${error.code}`);
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`  🔥 HACK THE WORLD (HTW) ENTERPRISE CTF ONLINE!   `);
  console.log(`  🛡️  Zero-Leak Flag Engine & Atomic First Blood 🩸 `);
  console.log(`  ⚡ Anti-Brute-Force Rate Limiting Active          `);
  console.log(`  🌐 Server: http://localhost:${PORT}               `);
  console.log(`====================================================`);
});
