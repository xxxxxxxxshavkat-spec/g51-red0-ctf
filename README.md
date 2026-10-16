# 🌐 HACK THE WORLD (HTW) - CTF PLATFORM

**Hack The World** — Hack The Box (HTB) uslubida yaratilgan, CRM boshqaruv arxitekturasiga ega zamonaviy etik xakerlik va kiberxavfsizlik o‘quv arenasi.

---

## ⚡ Asosiy Imkoniyatlar

1. **Hack The Box Uslubidagi Lab Mashinalari (Targets)**:
   - Linux va Windows operatsion tizimidagi mashinalar (Easy, Medium, Hard, Insane).
   - Haqiqiy zaifliklar (CVE, SSRF, SSTI, Sudo, Sandbox escape, Kerberos).
   - User Flag va Root Flag topshirish mexanizmi.
   - Laboratoriyani ishga tushirish (Spawn Lab) va 2 soatlik taymer.
   - Target IP nusxalash va holat monitoringi.

2. **CTF Topshiriqlari (Challenges)**:
   - Toifalar: **Web**, **Cryptography**, **Pwn/Binary Exploitation**, **Reverse Engineering**, **Digital Forensics**, **OSINT**.
   - Maslahatlar (Hints accordion), ballar va to‘g‘ri flag topshirish tekshiruvi.

3. **HTB Darajalar Tizimi (Rank Hierarchy)**:
   - `Script Kiddie` (0+ pts)
   - `Hacker` (600+ pts)
   - `Pro Hacker` (1200+ pts)
   - `Elite Hacker` (2000+ pts)
   - `Omniscient` (3000+ pts)
   - Har bir to‘g‘ri flag topshirilganda avtomatik ball hisoblanadi va daraja oshadi!

4. **Kiberxavfsizlik CRM Arxitekturasi (Admin Panel)**:
   - **CRM Overview**: Platforma xavfsizlik ko‘rsatkichlari, muvaffaqiyat foizi.
   - **Foydalanuvchilar Boshqaruvi**: Foydalanuvchilar ro‘yxati, ballar, rollarni (Admin/User) almashtirish.
   - **Mashinalar Inventari**: Yangi target mashinalarni qo‘shish formasi (nomi, OS, qiyinligi, IP, flaglar, tavsif).
   - **Challenge Manager**: Yangi CTF topshiriqlarini yaratish va boshqarish.
   - **Audit & Flag Logs**: Barcha flag urinishlari jurnali (Valid/Invalid, IP, foydalanuvchi, vaqt).

5. **VPN Lab Kirish & Simulyator**:
   - Shaxsiy `.ovpn` konfiguratsiya paketini yuklab olish.
   - VPN ulanish simulyatori va terminal ping diagnostikasi (`ping 10.10.10.1`).
   - Virtual `tun0` IP manzili (`10.10.14.88`).

6. **Autentifikatsiya & HTB Invite Challenge**:
   - Kirish va Ro‘yxatdan o‘tish formalari.
   - Hack The Box uslubidagi kriptografik taklif kodi topshirig‘i (Base64 shifrlangan).
   - Tezkor demo akkauntlar:
     - **Admin (Root)**: `admin@hacktheworld.io` / `admin123`
     - **Neo (Hacker)**: `neo@hacktheworld.io` / `password123`

---

## 🚀 Qanday Ishga Tushiriladi?

Loyihada **hech qanday qo‘shimcha kutubxona o‘rnatish shart emas** — backend toza Node.js arxitekturasida qurilgan.

### 1-usul: Windows `start.bat` orqali (Eng oson)
Loyiha papkasidagi `start.bat` faylini ikki marta bosing.

### 2-usul: Buyruqlar satri (Terminal) orqali
```bash
node server.js
```

So‘ngra brauzeringizda quyidagi manzilni oching:
👉 **http://localhost:3000**

---

## 📂 Loyiha Strukturasi

```
ctf site/
├── data/
│   ├── users.json         # Foydalanuvchilar, ballar, rollar
│   ├── machines.json      # Zaif target mashinalar va flaglar
│   ├── challenges.json    # CTF topshiriqlari toifalar bo‘yicha
│   └── submissions.json   # Flag urinishlari auditi
├── public/
│   ├── css/
│   │   └── style.css      # Cyberpunk neon uslublari va animatsiyalar
│   ├── js/
│   │   ├── app.js         # Asosiy router, taymer, bildirishnomalar (toasts)
│   │   ├── auth.js        # Kirish, ro‘yxatdan o‘tish, sessiya boshqaruvi
│   │   ├── dashboard.js   # HTB radar diagrammasi va metrikalar
│   │   ├── machines.js    # Mashinalar ro‘yxati, spawn, user/root flag
│   │   ├── challenges.js  # CTF masalalari, maslahatlar
│   │   ├── leaderboard.js # Global peshqadamlar jadvali
│   │   ├── crm.js         # CRM boshqaruv paneli (Users, Targetlar, Logs)
│   │   └── vpn.js         # VPN sozlamalari va tarmoq testi
│   └── index.html         # Master frontend interfeysi
├── server.js              # REST API & Static fayllar backend serveri
├── package.json
├── start.bat              # Windows uchun bir tugmali ishga tushiruvchi
└── README.md
```

---
*Created by Antigravity AI Project Manager*
