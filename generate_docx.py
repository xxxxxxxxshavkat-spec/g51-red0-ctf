import os
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls

def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=120, bottom=120, left=180, right=180):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="{top}" w:type="dxa"/><w:bottom w:w="{bottom}" w:type="dxa"/><w:left w:w="{left}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/></w:tcMar>')
    tcPr.append(tcMar)

def create_document():
    doc = Document()

    # Page Margins
    for section in doc.sections:
        section.top_margin = Inches(0.8)
        section.bottom_margin = Inches(0.8)
        section.left_margin = Inches(0.8)
        section.right_margin = Inches(0.8)

    # Styles
    styles = doc.styles
    normal_style = styles['Normal']
    normal_style.font.name = 'Calibri'
    normal_style.font.size = Pt(11)
    normal_style.font.color.rgb = RGBColor(30, 41, 59)

    # Header / Title Block
    title_p = doc.add_paragraph()
    title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title_p.paragraph_format.space_after = Pt(4)
    run_badge = title_p.add_run("OFFENSIVE CYBERSECURITY & CTF PLATFORM\n")
    run_badge.font.size = Pt(10)
    run_badge.font.bold = True
    run_badge.font.color.rgb = RGBColor(0, 153, 184) # Cyan 600

    run_title = title_p.add_run("HACK THE WORLD (HTW)")
    run_title.font.size = Pt(26)
    run_title.font.bold = True
    run_title.font.color.rgb = RGBColor(15, 23, 42) # Slate 900

    sub_p = doc.add_paragraph()
    sub_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    sub_p.paragraph_format.space_after = Pt(24)
    run_sub = sub_p.add_run("Hack The Box Uslubidagi RedTeam Arenasi, Akademiya, KotH, CLI Terminal va CRM Tizimi\nTo‘liq Texnik Hujjat va Qo‘llanma (v3.0 Enterprise Edition)")
    run_sub.font.size = Pt(12)
    run_sub.font.italic = True
    run_sub.font.color.rgb = RGBColor(100, 116, 139)

    # Info Box Table
    info_table = doc.add_table(rows=5, cols=2)
    info_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    info_data = [
        ("Loyiha Nomi", "Hack The World (HTW) CTF & Cyber Lab Platform"),
        ("Vizual Uslub & Mavzu", "Electric Neon Cyan (#00f0ff) + Matrix Emerald (#00ff88) Obsidian"),
        ("Admin Login & Paroli", "admin@hacktheworld.io | admin111 (To‘liq boshqaruv)"),
        ("Demo Hacker Hisobi", "neo@hacktheworld.io | password123"),
        ("Lokal Port & Manzil", "http://localhost:3000 (3000/TCP)")
    ]
    for row_idx, (k, v) in enumerate(info_data):
        row = info_table.rows[row_idx]
        row.cells[0].paragraphs[0].add_run(k).bold = True
        row.cells[1].paragraphs[0].add_run(v)
        set_cell_background(row.cells[0], "ECFEFF") # light cyan
        set_cell_background(row.cells[1], "F8FAFC")
        set_cell_margins(row.cells[0])
        set_cell_margins(row.cells[1])

    doc.add_paragraph().paragraph_format.space_after = Pt(14)

    # 1. Kirish
    h1 = doc.add_heading("1. Loyiha Haqida va Yangi Dizayn Tizimi", level=1)
    h1.paragraph_format.space_before = Pt(14)
    h1.paragraph_format.space_after = Pt(6)
    for run in h1.runs:
        run.font.color.rgb = RGBColor(0, 153, 184)

    p1 = doc.add_paragraph(
        "\"Hack The World\" (HTW) — zamonaviy axborot xavfsizligi, penetratsion testlash (pentest) va etik xakerlikni "
        "o‘rganishga mo‘ljallangan korporativ darajadagi CTF (Capture The Flag) platformasidir. Foydalanuvchi talabiga asosan, "
        "eski to‘q sariq (apelsin) dizayn butunlay olib tashlandi va professional RedTeam maydonlariga mos bo‘lgan "
        "Electric Neon Cyan (#00f0ff) hamda Matrix Emerald Green (#00ff88) kiber-obsidian ranglar palitrasiga o‘tkazildi."
    )
    p1.paragraph_format.line_spacing = 1.15

    p2 = doc.add_paragraph(
        "Platforma to‘liq server-side xavfsizlik arxitekturasiga (Zero Flag Leakage, Sliding Window Anti-Bruteforce, "
        "Atomik First Blood, Masked Logging) ega bo‘lib, nafaqat musobaqalar o‘tkazish, balki kiber-mutaxassislarni tizimli "
        "o‘qitish va ularga xalqaro standartdagi sertifikat berish imkoniyatini taqdim etadi."
    )
    p2.paragraph_format.line_spacing = 1.15

    # 2. Yangi Qo'shilgan 7 ta Enterprise Imkoniyat
    h2 = doc.add_heading("2. Platformaga Qo‘shilgan 7 ta Yangi Enterprise Modul", level=1)
    h2.paragraph_format.space_before = Pt(14)
    h2.paragraph_format.space_after = Pt(6)
    for run in h2.runs:
        run.font.color.rgb = RGBColor(0, 153, 184)

    new_features = [
        ("1. Interaktiv Web CLI Terminali (In-Browser Console):",
         "Foydalanuvchi qo‘shimcha konsol ochmasdan, bevosita brauzer oynasidagi terminal drawer orqali haqiqiy "
         "xakerlik buyruqlarini (nmap, ping, whoami, id, uname, cat, curl, help) bajarishi mumkin. Terminal "
         "serverdagi /api/terminal/execute dvigateliga ulanadi va mashinalar portlarini skanerlaydi."),

        ("2. Jonli Hujumlar va Yechimlar Oqimi (Real-Time Live Attack Ticker):",
         "Saytning yuqori panelida va Dashboardida barcha yangi topshirilgan flaglar, kim qaysi serverni buzgani, "
         "First Blood va jamoaviy g‘alabalar jonli radar signallari bilan doimiy yangilanib turadi."),

        ("3. Rasmiy Kiberxavfsizlik Sertifikati Generatori (HTML5 Canvas + QR Code):",
         "Foydalanuvchi Pro Hacker yoki Omniscient darajasiga yetganda, tizim uning nomi, ID raqami (HTW-CERT-2026-XXXX), "
         "berilgan sanasi, ko‘nikmalar matritsasi (Web, PrivEsc, Binary, Crypto) va tekshiruv QR kodi aks etgan yuqori "
         "aniqlikdagi rasmiy sertifikat generatsiya qiladi va uni 1-bosishda PNG formatida yuklab olishga ruxsat beradi."),

        ("4. Badjlar va Yutuqlar Tizimi (Achievements & Badges):",
         "Ishtirokchilar faoliyatiga qarab 7 ta noyob darajadagi kiber-badjlarga ega bo‘ladi: 🩸 Bloodthirsty (Legendary), "
         "👑 Root King (Epic), 🌐 Web Slayer (Rare), 🔑 Cipher Cracker (Rare), 💻 Terminal Ninja (Common), "
         "🤝 Squad Leader (Common) va 📜 Certified Pro (Mythic)."),

        ("5. HTB Academy / Kiberxavfsizlik O‘quv Yo‘laklari (Learning Paths):",
         "3 ta bosqichma-bosqich o‘quv yo‘lagi: Web Application Pentesting, Linux Privilege Escalation Master va "
         "Active Directory & Red Teaming. Har bir yo‘lak nazariy ma’ruzalar, xakerlik usullari va interaktiv viktorinalarni "
         "o‘z ichiga oladi. To‘g‘ri javob bergan talabaga +50 ochko qo‘shiladi."),

        ("6. King of the Hill (KotH / 1v1 Jonli Qal’a Qamali):",
         "\"The Citadel\" (10.10.99.1) maxsus jangovar serverini egallash uchun jonli PvP rejimi. Mashinani buzib, "
         "root flagini topshirgan hacker \"King\" (Qal’a Hukmdori) bo‘ladi. Qal’a himoyalangan har bir daqiqa uchun "
         "+10 ball avtomatik to‘planadi. Himoya taymeri soniyalarda orqaga sanaydi."),

        ("7. Telegram Bot Bildirishnoma Integratsiyasi (CRM Alerts):",
         "CRM panelida Telegram Bot sozlamalari (Bot Token va Kanal Chat ID) joylashgan. Ishtirokchilar First Blood "
         "olganida, yangi foydalanuvchi ro‘yxatdan o‘tganda yoki tizimga xakerlik hujumi uyushtirilganda, bot avtomatik "
         "ravishda administratorning Telegram kanaliga rasmiy ogohlantirish yuboradi.")
    ]

    for title, desc in new_features:
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.space_after = Pt(4)
        run_t = p.add_run(title + " ")
        run_t.bold = True
        run_t.font.color.rgb = RGBColor(15, 23, 42)
        p.add_run(desc)

    # 3. Asosiy CTF Modullari
    h3 = doc.add_heading("3. Laboratoriya Mashinalari, Challenges va Jamoalar", level=1)
    h3.paragraph_format.space_before = Pt(14)
    h3.paragraph_format.space_after = Pt(6)
    for run in h3.runs:
        run.font.color.rgb = RGBColor(0, 153, 184)

    base_modules = [
        ("Target Lab Mashinalar (Sauce, Sandworm, OmniVault, Codify, CyberNexus):",
         "Mashinani ishga tushirishda aynan 1 soat 30 daqiqa (90 min) vaqt belgilanadi va orqamachasiga sanaladi. "
         "Mashina uchun User Flag va Root Flag mavjud. Mashinani qayta yuklash (Reboot/Reset) tugmasi bor."),
        ("CTF Challenges:", "Web, Kripto, Pwn, Reversing, Forensics, OSINT bo‘yicha 6 xil toifadagi topshiriqlar."),
        ("Jamoaviy Rejim (Teams):", "6 belgili taklif kodi orqali do‘stlar bilan birlashish va umumiy reytingda qatnashish."),
        ("VPN Tarmoq & Simulyator:", "OpenVPN (.ovpn) konfiguratsiya yuklab olish, tun0 virtual IP va ping diagnostikasi.")
    ]
    for title, desc in base_modules:
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.space_after = Pt(4)
        run_t = p.add_run(title + " ")
        run_t.bold = True
        run_t.font.color.rgb = RGBColor(15, 23, 42)
        p.add_run(desc)

    # 4. CRM Boshqaruv
    h4 = doc.add_heading("4. CRM Boshqaruv Paneli va Foydalanuvchilar Yaratish", level=1)
    h4.paragraph_format.space_before = Pt(14)
    h4.paragraph_format.space_after = Pt(6)
    for run in h4.runs:
        run.font.color.rgb = RGBColor(0, 153, 184)

    crm_points = [
        ("Yangi Foydalanuvchi Yaratish (Admin tomonidan):", 
         "Admin CRM panelidan turib istalgan yangi ishtirokchi uchun Username (Login), Email va istalgan Parolni "
         "o‘zi kiritib yangi foydalanuvchi hisobini ochadi. Boshlang‘ich ball va rolni (user yoki admin) belgilash mumkin."),
        ("Tashriflar va IP Geolokatsiya Jurnali:",
         "Saytga kim kirgan, qachon kirgan, qaysi IP manzildan kirgani va aniq shahar/davlat joylashuvi (Toshkent, O‘zbekiston va h.k.) "
         "CRM panelining \"Tashriflar Jurnali\" sahifasida to‘liq jadval ko‘rinishida aks etadi."),
        ("Target Mashinalar va Challenge Boshqaruvi:",
         "Yangi virtual mashinalar, ularning IP manzillari, User/Root flaglari hamda topshiriqlarni qo‘shish."),
        ("Reytingni Muzlatish (Scoreboard Freeze ❄️):",
         "Musobaqa so‘nggi daqiqalarida intriga saqlash uchun ommaviy reyting jadvalini bitta bosishda muzlatish.")
    ]
    for title, desc in crm_points:
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.space_after = Pt(4)
        run_t = p.add_run(title + " ")
        run_t.bold = True
        run_t.font.color.rgb = RGBColor(15, 23, 42)
        p.add_run(desc)

    # 5. Standart Tizim Hisoblari
    h5 = doc.add_heading("5. Standart Tizim Hisoblari va Kirish Ma'lumotlari", level=1)
    h5.paragraph_format.space_before = Pt(14)
    h5.paragraph_format.space_after = Pt(6)
    for run in h5.runs:
        run.font.color.rgb = RGBColor(0, 153, 184)

    acc_table = doc.add_table(rows=3, cols=4)
    acc_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    acc_headers = ["Rol", "Email / Login", "Parol", "Vazifasi"]
    for c_idx, h in enumerate(acc_headers):
        cell = acc_table.rows[0].cells[c_idx]
        cell.paragraphs[0].add_run(h).bold = True
        set_cell_background(cell, "A5F3FC") # Cyan 200
        set_cell_margins(cell)

    acc_rows = [
        ("Root Admin", "admin@hacktheworld.io", "admin111", "CRM, Foydalanuvchilar, Mashinalar, IP Audit va Telegram bot nazorati"),
        ("Hacker (Neo)", "neo@hacktheworld.io", "password123", "Laboratoriya ishtirokchisi, Jamoa a’zosi, Akademiya talabasi")
    ]
    for r_idx, (r, e, pw, d) in enumerate(acc_rows, start=1):
        row = acc_table.rows[r_idx]
        row.cells[0].paragraphs[0].add_run(r).bold = True
        row.cells[1].paragraphs[0].add_run(e)
        row.cells[2].paragraphs[0].add_run(pw).bold = True
        row.cells[3].paragraphs[0].add_run(d)
        for c in row.cells:
            set_cell_background(c, "F8FAFC")
            set_cell_margins(c)

    # 6. Ishga tushirish usullari
    h6 = doc.add_heading("6. Ishga Tushirish va Foydalanish Yo‘riqnomasi", level=1)
    h6.paragraph_format.space_before = Pt(14)
    h6.paragraph_format.space_after = Pt(6)
    for run in h6.runs:
        run.font.color.rgb = RGBColor(0, 153, 184)

    methods = [
        ("1-usul: Ish Stolidagi Ilova Yorlig‘i orqali (Desktop App):",
         "Ish stolingizda joylashgan \"Hack The World CTF\" yorlig‘ini ikki marta bosganda server va brauzer avtomatik ochiladi."),
        ("2-usul: 1-Bosishda Global Internetga Chiqarish (start_public_web.bat):",
         "Loyihaning papkasidagi start_public_web.bat faylini ishga tushirsangiz, platforma butun dunyo uchun ochiq HTTPS havolaga ulanadi."),
        ("3-usul: 24/7 Doimiy Bulutli Xosting (Docker / Render.com):",
         "Loyiha ichidagi Dockerfile va render.yaml yordamida GitHub orqali Render.com ga yuklansa, kompyuter o‘chiq bo‘lsa ham 24/7 ishlaydi.")
    ]
    for title, desc in methods:
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.space_after = Pt(4)
        run_t = p.add_run(title + " ")
        run_t.bold = True
        run_t.font.color.rgb = RGBColor(15, 23, 42)
        p.add_run(desc)

    # Footer note
    doc.add_paragraph().paragraph_format.space_after = Pt(20)
    footer_p = doc.add_paragraph()
    footer_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_foot = footer_p.add_run("Hujjat Antigravity AI Project Manager tomonidan avtomatik yangilandi.\nHack The World v3.0 — Learn, Hack, Certify, Dominate.")
    r_foot.font.size = Pt(9)
    r_foot.font.italic = True
    r_foot.font.color.rgb = RGBColor(148, 163, 184)

    # Save locations
    desktop_dir = os.path.join(os.environ.get('USERPROFILE', 'C:\\Users\\BEST'), 'OneDrive', 'Desktop')
    if not os.path.exists(desktop_dir):
        desktop_dir = os.path.join(os.environ.get('USERPROFILE', 'C:\\Users\\BEST'), 'Desktop')

    desktop_path = os.path.join(desktop_dir, "Hack The World - Loyiha Hujjati.docx")
    project_path = "C:\\Users\\BEST\\.gemini\\antigravity\\scratch\\ctf site\\Hack_The_World_Loyiha_Hujjati.docx"

    doc.save(desktop_path)
    doc.save(project_path)
    print(f"[+] Word hujjati saqlandi: {desktop_path}")
    print(f"[+] Loyiha papkasida: {project_path}")

if __name__ == "__main__":
    create_document()
