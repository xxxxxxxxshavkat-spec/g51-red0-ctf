import os
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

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
    run_badge = title_p.add_run("KIBERXAVFSIZLIK VA CTF PLATFORMASI\n")
    run_badge.font.size = Pt(10)
    run_badge.font.bold = True
    run_badge.font.color.rgb = RGBColor(234, 88, 12) # Orange 600

    run_title = title_p.add_run("HACK THE WORLD (HTW)")
    run_title.font.size = Pt(26)
    run_title.font.bold = True
    run_title.font.color.rgb = RGBColor(15, 23, 42) # Slate 900

    sub_p = doc.add_paragraph()
    sub_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    sub_p.paragraph_format.space_after = Pt(24)
    run_sub = sub_p.add_run("Hack The Box Uslubidagi O‘quv Arenasi, Jamoaviy CTF va CRM Boshqaruv Tizimi\nTo‘liq Texnik Hujjat va Qo‘llanma (v2.0 Enterprise)")
    run_sub.font.size = Pt(12)
    run_sub.font.italic = True
    run_sub.font.color.rgb = RGBColor(100, 116, 139)

    # Info Box Table
    info_table = doc.add_table(rows=4, cols=2)
    info_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    info_data = [
        ("Loyiha Nomi", "Hack The World (HTW) CTF Platform"),
        ("Asosiy Dizayn Mavzusi", "Cyber Orange / Apelsin va Amber Neon Obsidian"),
        ("Admin Paroli", "admin111 (admin@hacktheworld.io)"),
        ("Jonli Internet Havolasi", "https://107226e94590e6.lhr.life (Global HTTPS)")
    ]
    for row_idx, (k, v) in enumerate(info_data):
        row = info_table.rows[row_idx]
        row.cells[0].paragraphs[0].add_run(k).bold = True
        row.cells[1].paragraphs[0].add_run(v)
        set_cell_background(row.cells[0], "FFF7ED") # light orange
        set_cell_background(row.cells[1], "F8FAFC")
        set_cell_margins(row.cells[0])
        set_cell_margins(row.cells[1])

    doc.add_paragraph().paragraph_format.space_after = Pt(14)

    # 1. Kirish
    h1 = doc.add_heading("1. Loyiha Haqida va Umumiy Arxitektura", level=1)
    h1.paragraph_format.space_before = Pt(14)
    h1.paragraph_format.space_after = Pt(6)
    for run in h1.runs:
        run.font.color.rgb = RGBColor(234, 88, 12)

    p1 = doc.add_paragraph(
        "\"Hack The World\" — zamonaviy axborot xavfsizligi, penetratsion testlash (pentest) va etik xakerlikni "
        "o‘rganishga mo‘ljallangan to‘laqonli CTF (Capture The Flag) platformasidir. Platforma dunyoga mashhur "
        "\"Hack The Box\" (HTB) ekotizimi andozasida ishlab chiqilgan bo‘lib, to‘liq CRM (Customer Relationship Management) "
        "boshqaruv arxitekturasi bilan birlashtirilgan."
    )
    p1.paragraph_format.line_spacing = 1.15

    p2 = doc.add_paragraph(
        "Base44 platformasining cheklovlaridan (klient tomonidagi zaifliklar, pullik tariflar, backend funksiya yo‘qligi) "
        "farqli ravishda, ushbu loyiha mustaqil Node.js arxitekturasida yaratilgan bo‘lib, barcha tekshiruvlar, hisob-kitoblar "
        "va audit yozuvlari 100% server tomonda xavfsiz amalga oshiriladi."
    )
    p2.paragraph_format.line_spacing = 1.15

    # 2. Asosiy Imkoniyatlar
    h2 = doc.add_heading("2. Platformaning Asosiy Modullari va Funksiyalari", level=1)
    h2.paragraph_format.space_before = Pt(14)
    h2.paragraph_format.space_after = Pt(6)
    for run in h2.runs:
        run.font.color.rgb = RGBColor(234, 88, 12)

    modules = [
        ("Hack The Box Uslubidagi Lab Mashinalar (Targets):", 
         "Linux va Windows operatsion tizimlaridagi zaif virtual laboratoriyalar (Sauce, Sandworm, OmniVault, Codify, CyberNexus). "
         "Har bir mashina uchun 1 soat 30 daqiqa (90m) orqaga sanash taymeri, Target IP taqsimoti, nmap/ping/ssh buyruqlari, "
         "User Flag va Root Flag topshirish hamda mashinani Reboot (Reset) qilish imkoniyati."),
        
        ("CTF Topshiriqlari Katalogi (Challenges):",
         "Web Exploitation, Cryptography, Pwn / Binary Exploitation, Reverse Engineering, Digital Forensics va OSINT toifalaridagi "
         "amaliy masalalar. Har bir masala uchun qiyinchilik darajasi, ballar va muallif ko‘rsatilgan."),

        ("Atomik First Blood 🩸 Tizimi:",
         "Har bir mashina (User va Root) hamda CTF masalasini birinchi bo‘lib yechgan ishtirokchiga avtomatik \"🩸 First Blood\" "
         "unvoni va +10 qo‘shimcha bonus ball taqdim etiladi. Ismi doimiy ravishda masala kartasida muhrlanadi."),

        ("Maslahatlar (Hint Unlock) Tizimi:",
         "Ishtirokchilar topshiriqlarni mustaqil yechishi uchun maslahatlar boshida yopiq bo‘ladi. Foydalanuvchi xohishiga ko‘ra "
         "ball evaziga (-5 pts yoki -10 pts) maslahatni ochishi mumkin."),

        ("Write-up (Yechim Isboti) Qabul Qilish:",
         "Foydalanuvchilar o‘zlarining eksployt yo‘llari va yechim hisobotlarini (Recon, Exploitation, PrivEsc) to‘g‘ridan-to‘g‘ri "
         "mashina kartasi orqali serverga topshirishlari mumkin."),

        ("Jamoaviy CTF Rejimi (Teams):",
         "Ishtirokchilar o‘z jamoasini tuzishi yoki 6 belgili taklif kodi (masalan: HTW-Z01) orqali mavjud jamoaga a’zo bo‘lishi mumkin. "
         "Liderlar jadvalida alohida \"Jamoalar Reytingi\" aks etadi va jamoa a’zolarining barcha ballari birlashtiriladi."),

        ("VPN Lab Tarmoq & Simulyator:",
         "Izolyatsiyalangan tarmoqqa kirish uchun shaxsiy OpenVPN (.ovpn) konfiguratsiya fayli, virtual IP (10.10.14.88) "
         "va jonli terminal orqali ping diagnostikasi (ping 10.10.10.1)."),

        ("Profil va Kiber-Avatarlar:",
         "Ishtirokchilar o‘z profilida robotlar, xakerlar va kiber-qahramonlar avatarlaridan birini tanlashi yoki o‘z rasm havolasini qo‘yishi mumkin.")
    ]

    for title, desc in modules:
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.space_after = Pt(4)
        run_t = p.add_run(title + " ")
        run_t.bold = True
        run_t.font.color.rgb = RGBColor(15, 23, 42)
        p.add_run(desc)

    # 3. Xavfsizlik Tahlili
    h3 = doc.add_heading("3. Xavfsizlik Audit Tahlili va Bartaraf Etilgan Zaifliklar", level=1)
    h3.paragraph_format.space_before = Pt(14)
    h3.paragraph_format.space_after = Pt(6)
    for run in h3.runs:
        run.font.color.rgb = RGBColor(234, 88, 12)

    sec_p = doc.add_paragraph(
        "Oldingi arxitekturadagi barcha xavfsizlik va aldash (cheating) zaifliklari server tomonda to‘liq yopildi:"
    )

    sec_table = doc.add_table(rows=6, cols=3)
    sec_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    headers = ["Zaiflik (Audit)", "Oldingi Xavf", "Hack The World Yechimi"]
    for c_idx, h in enumerate(headers):
        cell = sec_table.rows[0].cells[c_idx]
        cell.paragraphs[0].add_run(h).bold = True
        set_cell_background(cell, "FED7AA") # Amber 200
        set_cell_margins(cell)

    sec_rows = [
        ("P0: Client-side Flag tekshiruvi", "Flag xeshi brauzerga ochiq borardi, DevTools orqali ko‘rinar edi.", "100% Server-side tekshiruv. Flag yoki uning xeshi HECH QACHON brauzerga berilmaydi (Zero Flag Leakage)."),
        ("P0: Ballarni soxtalashtirish", "Foydalanuvchi brauzer orqali o‘ziga xohlagancha ball yozardi.", "Barcha ballar va darajalar faqat serverda to‘g‘ri flag tasdiqlangach hisoblanadi."),
        ("P1: Anti-Brute-Force yo‘qligi", "Foydalanuvchi cheksiz so‘rov bilan flagni taxmin qila olardi.", "Sliding Window Rate Limiter: 1 daqiqada 5 tadan ortiq xato urinishda 429 Too Many Requests bilan bloklanadi."),
        ("P1: Flag loglarida ochiq matn", "Barcha urinishlar logda ochiq saqlanib, sizib chiqishi mumkin edi.", "Masked Logging: Flaglar loglarda HTW{***ag} shaklida yashirin saqlanadi."),
        ("P1: Reytingni muzlatish", "Musobaqa finalida natijalarni yashirib bo‘lmas edi.", "Scoreboard Freeze ❄️: Admin bitta tugma bilan reytingni muzlatib, intriganini saqlaydi.")
    ]

    for r_idx, (z, x, y) in enumerate(sec_rows, start=1):
        row = sec_table.rows[r_idx]
        row.cells[0].paragraphs[0].add_run(z).bold = True
        row.cells[1].paragraphs[0].add_run(x)
        row.cells[2].paragraphs[0].add_run(y)
        bg = "FFF7ED" if r_idx % 2 == 1 else "FFFFFF"
        for c in row.cells:
            set_cell_background(c, bg)
            set_cell_margins(c)

    doc.add_paragraph().paragraph_format.space_after = Pt(14)

    # 4. CRM Boshqaruv
    h4 = doc.add_heading("4. CRM Boshqaruv Paneli (Admin)", level=1)
    h4.paragraph_format.space_before = Pt(14)
    h4.paragraph_format.space_after = Pt(6)
    for run in h4.runs:
        run.font.color.rgb = RGBColor(234, 88, 12)

    crm_points = [
        ("Maxsus Foydalanuvchi Yaratish:", "Admin panelida yangi ishtirokchi uchun Login (Username), Email va o‘zi istagan Parolni to‘g‘ridan-to‘g‘ri kiritib yangi hisob ochish imkoniyati mavjud."),
        ("Tashriflar va IP Geolokatsiya Jurnali:", "Saytga kirgan har bir tashrif buyuruvchining aniq IP manzili, shahar/davlat joylashuvi (Toshkent, Samarqand va h.k.), sahifasi va aniq vaqti avtomatik qayd etiladi."),
        ("Target Mashinalar Inventari:", "Yangi zaif mashinalarni nom, OS, qiyinchilik, IP, ballar va User/Root flaglari bilan kiritish."),
        ("Challenge Manager:", "Yangi CTF topshiriqlarini yaratish va tahrirlash."),
        ("Reytingni Muzlatish (Freeze):", "Musobaqa vaqtida ommaviy jadvalni bitta bosishda to‘xtatish.")
    ]
    for title, desc in crm_points:
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.space_after = Pt(4)
        run_t = p.add_run(title + " ")
        run_t.bold = True
        run_t.font.color.rgb = RGBColor(15, 23, 42)
        p.add_run(desc)

    # 5. Ishga tushirish va Webga chiqarish
    h5 = doc.add_heading("5. Ishga Tushirish va Webga Chiqarish Qo‘llanmasi", level=1)
    h5.paragraph_format.space_before = Pt(14)
    h5.paragraph_format.space_after = Pt(6)
    for run in h5.runs:
        run.font.color.rgb = RGBColor(234, 88, 12)

    doc.add_paragraph("Platformani ishga tushirishning 3 xil qulay usuli mavjud:")

    methods = [
        ("1-usul: Ish Stolidagi Ilova Yorlig‘i orqali (Desktop App):",
         "Kompyuteringiz ish stolida tayyor \"Hack The World CTF\" yorlig‘i yaratilgan. Uni ikki marta bosganda server va brauzer bir zumda ochiladi."),
        ("2-usul: Jonli Global Internet Havolasi (Hozir faol):",
         "https://107226e94590e6.lhr.life — ushbu havola orqali istalgan joydan, telefondan yoki do‘stlaringiz kompyuteridan to‘g‘ridan-to‘g‘ri kirish mumkin."),
        ("3-usul: 1-Bosishda Internetga Chiqarish (start_public_web.bat):",
         "Papkadagi start_public_web.bat faylini bosganda platforma avtomatik ravishda butun dunyo uchun ochiq HTTPS havolaga ulanadi."),
        ("4-usul: Doimiy 24/7 Bulutli Xosting (Render.com / Docker):",
         "Loyiha ichida tayyor Dockerfile va render.yaml mavjud. GitHub repozitoriyga push qilib, Render.com ga ulanganda platforma kompyuteringiz o‘chiq bo‘lsa ham 24/7 ishlaydi.")
    ]
    for title, desc in methods:
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.space_after = Pt(4)
        run_t = p.add_run(title + " ")
        run_t.bold = True
        run_t.font.color.rgb = RGBColor(15, 23, 42)
        p.add_run(desc)

    # 6. Hisob ma'lumotlari
    h6 = doc.add_heading("6. Standart Tizim Hisoblari", level=1)
    h6.paragraph_format.space_before = Pt(14)
    h6.paragraph_format.space_after = Pt(6)
    for run in h6.runs:
        run.font.color.rgb = RGBColor(234, 88, 12)

    acc_table = doc.add_table(rows=3, cols=4)
    acc_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    acc_headers = ["Rol", "Email / Login", "Parol", "Vazifasi"]
    for c_idx, h in enumerate(acc_headers):
        cell = acc_table.rows[0].cells[c_idx]
        cell.paragraphs[0].add_run(h).bold = True
        set_cell_background(cell, "FED7AA")
        set_cell_margins(cell)

    acc_rows = [
        ("Root Admin", "admin@hacktheworld.io", "admin111", "CRM, Foydalanuvchilar, Mashinalar va Audit nazorati"),
        ("Hacker (Neo)", "neo@hacktheworld.io", "password123", "Laboratoriya ishtirokchisi, Jamoa a’zosi")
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

    # Footer note
    doc.add_paragraph().paragraph_format.space_after = Pt(20)
    footer_p = doc.add_paragraph()
    footer_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_foot = footer_p.add_run("Hujjat Antigravity AI Project Manager tomonidan avtomatik generatsiya qilindi.\nHack The World — Learn, Hack, Dominate.")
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
