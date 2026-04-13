"""
CV PDF generator using fpdf2 — 2-column A4 layout.
No system dependencies (cairo/GTK free).
"""
from __future__ import annotations
from fpdf import FPDF
from fpdf.errors import FPDFUnicodeEncodingException

# ── Palette ───────────────────────────────────────────────────────────────────
TEAL        = (0, 105, 143)      # #00698f
TEAL_LIGHT  = (0, 140, 190)
WHITE       = (255, 255, 255)
DARK        = (34, 34, 34)
GREY        = (85, 85, 85)
LIGHT_GREY  = (200, 200, 200)
BG_SKILL    = (240, 247, 250)

# ── Layout (mm, A4 = 210×297) ─────────────────────────────────────────────────
PAGE_W, PAGE_H = 210, 297
MARGIN_OUTER   = 0
SIDEBAR_W      = 67        # ~32 %
MAIN_W         = PAGE_W - SIDEBAR_W
SIDEBAR_PAD    = 10
MAIN_PAD       = 12

LANG_WIDTHS = {"NATIVE": 1.0, "BILINGUAL": 0.90, "PROFESSIONAL": 0.75,
               "CONVERSATIONAL": 0.50, "BASIC": 0.25}


class CVPDF(FPDF):
    _TEXT_REPLACEMENTS = str.maketrans({
        "✉": "@",
        "✆": "Tel ",
        "⌖": "Loc ",
        "◈": "Portfolio ",
        "·": " - ",
        "•": " - ",
        "—": " - ",
        "–": " - ",
        "→": " -> ",
        "’": "'",
        "‘": "'",
        "“": '"',
        "”": '"',
        "…": "...",
        "\u00a0": " ",
    })

    # ── helpers ───────────────────────────────────────────────────────────────
    def _sidebar_x(self) -> float:  return SIDEBAR_PAD
    def _main_x(self) -> float:     return SIDEBAR_W + MAIN_PAD

    def normalize_text(self, text):
        if text is None:
            return ""
        if not isinstance(text, str):
            text = str(text)
        text = text.translate(self._TEXT_REPLACEMENTS)
        try:
            return super().normalize_text(text)
        except FPDFUnicodeEncodingException:
            return text.encode("latin-1", errors="replace").decode("latin-1")

    def _rgb(self, color: tuple) -> None:
        self.set_text_color(*color)

    def _fill(self, color: tuple) -> None:
        self.set_fill_color(*color)

    def _draw_color(self, color: tuple) -> None:
        self.set_draw_color(*color)

    # ── sidebar section title ─────────────────────────────────────────────────
    def _s_title(self, text: str, y: float) -> float:
        self.set_xy(SIDEBAR_PAD, y + 6)
        self._fill((255, 255, 255))
        self.set_draw_color(255, 255, 255)
        self.set_line_width(0.2)
        self.line(SIDEBAR_PAD, y + 5, SIDEBAR_W - SIDEBAR_PAD, y + 5)
        self.set_font("Helvetica", "B", 7)
        self._rgb((200, 230, 240))
        self.set_xy(SIDEBAR_PAD, y + 7)
        self.cell(SIDEBAR_W - 2 * SIDEBAR_PAD, 5, text.upper(), ln=True)
        return self.get_y() + 2

    # ── main section title ────────────────────────────────────────────────────
    def _m_title(self, text: str, y: float) -> float:
        self.set_xy(self._main_x(), y)
        self.set_font("Helvetica", "B", 9)
        self._rgb(TEAL)
        self._draw_color(TEAL)
        self.set_line_width(0.4)
        usable = MAIN_W - MAIN_PAD
        self.cell(usable, 6, text.upper())
        self.ln()
        self.line(self._main_x(), self.get_y(),
                  self._main_x() + usable, self.get_y())
        return self.get_y() + 3

    # ── sidebar text line ─────────────────────────────────────────────────────
    def _s_line(self, text: str, y: float, bold=False,
                size=8.5, color=None) -> float:
        self.set_xy(SIDEBAR_PAD, y)
        self.set_font("Helvetica", "B" if bold else "", size)
        self._rgb(color or (230, 240, 245))
        avail = SIDEBAR_W - 2 * SIDEBAR_PAD
        self.multi_cell(avail, 4.5, text, align="L")
        return self.get_y()

    # ── main multi-line text ──────────────────────────────────────────────────
    def _m_text(self, text: str, y: float, size=8.5,
                color=None, bold=False, indent=0) -> float:
        x = self._main_x() + indent
        self.set_xy(x, y)
        self.set_font("Helvetica", "B" if bold else "", size)
        self._rgb(color or DARK)
        avail = MAIN_W - MAIN_PAD - indent
        self.multi_cell(avail, 4.8, text, align="L")
        return self.get_y()


# ─────────────────────────────────────────────────────────────────────────────
def build_cv_pdf(profile) -> bytes:
    """Build and return the PDF bytes for the given Profile instance."""
    pdf = CVPDF(orientation="P", unit="mm", format="A4")
    pdf.set_auto_page_break(auto=False)
    pdf.add_page()
    pdf.set_margins(0, 0, 0)

    # ── Sidebar background ────────────────────────────────────────────────────
    pdf.set_fill_color(*TEAL)
    pdf.rect(0, 0, SIDEBAR_W, PAGE_H, "F")

    # ═══════════════════════════════════════════════════════════════════════════
    # SIDEBAR
    # ═══════════════════════════════════════════════════════════════════════════
    sy = 12  # current y in sidebar

    # Avatar circle (initials)
    initials = (profile.full_name or "?")[:2].upper()
    cx, cy, r = SIDEBAR_W / 2, sy + 14, 14
    pdf.set_fill_color(255, 255, 255)
    pdf.set_draw_color(255, 255, 255)
    pdf.set_line_width(0.5)
    pdf.circle(cx - r, cy - r, r * 2, "FD")
    pdf.set_font("Helvetica", "B", 16)
    pdf.set_text_color(*TEAL)
    pdf.set_xy(cx - r, cy - 5)
    pdf.cell(r * 2, 10, initials, align="C")
    sy = cy + r + 4

    # Name
    pdf.set_font("Helvetica", "B", 12)
    pdf.set_text_color(*WHITE)
    pdf.set_xy(SIDEBAR_PAD, sy)
    pdf.multi_cell(SIDEBAR_W - 2 * SIDEBAR_PAD, 6, profile.full_name or "", align="C")
    sy = pdf.get_y() + 1

    # Headline
    if profile.headline:
        pdf.set_font("Helvetica", "I", 8)
        pdf.set_text_color(220, 235, 242)
        pdf.set_xy(SIDEBAR_PAD, sy)
        pdf.multi_cell(SIDEBAR_W - 2 * SIDEBAR_PAD, 4.5, profile.headline, align="C")
        sy = pdf.get_y() + 4

    # ── Contact ───────────────────────────────────────────────────────────────
    sy = pdf._s_title("Contact", sy)
    email = getattr(profile.user, "email", "") or ""
    if email:
        sy = pdf._s_line(f"✉  {email}", sy, size=8)
    if profile.phone:
        sy = pdf._s_line(f"✆  {profile.phone}", sy, size=8)
    city_country = ", ".join(filter(None, [profile.city, profile.country]))
    if city_country:
        sy = pdf._s_line(f"⌖  {city_country}", sy, size=8)
    if profile.linkedin_url:
        sy = pdf._s_line(f"in  {profile.linkedin_url}", sy, size=7.5)
    if profile.github_url:
        sy = pdf._s_line(f"gh  {profile.github_url}", sy, size=7.5)
    if profile.portfolio_url:
        sy = pdf._s_line(f"◈  {profile.portfolio_url}", sy, size=7.5)

    # ── Competences (IA tags) ─────────────────────────────────────────────────
    skills = profile.translated_skills or {}
    if skills:
        sy = pdf._s_title("Compétences", sy)
        pdf.set_font("Helvetica", "", 7.5)
        pdf.set_text_color(*WHITE)
        x_tag, avail_w = SIDEBAR_PAD, SIDEBAR_W - 2 * SIDEBAR_PAD
        for skill in skills.keys():
            tw = pdf.get_string_width(skill) + 5
            if x_tag + tw > SIDEBAR_W - SIDEBAR_PAD:
                x_tag = SIDEBAR_PAD
                sy += 6
            # Slightly lighter solid fill to mimic transparency without set_alpha support.
            pdf.set_fill_color(30, 120, 160)
            pdf.set_draw_color(60, 140, 180)
            pdf.set_line_width(0.1)
            pdf.rect(x_tag, sy, tw, 5, "FD")
            pdf.set_text_color(*WHITE)
            pdf.set_xy(x_tag, sy)
            pdf.cell(tw, 5, skill, align="C")
            x_tag += tw + 2
        sy += 7

    # ── Langues ───────────────────────────────────────────────────────────────
    langs = list(profile.languages.all())
    if langs:
        sy = pdf._s_title("Langues", sy)
        bar_w = SIDEBAR_W - 2 * SIDEBAR_PAD
        for lang in langs:
            pdf.set_font("Helvetica", "", 8.5)
            pdf.set_text_color(*WHITE)
            pdf.set_xy(SIDEBAR_PAD, sy)
            level_label = getattr(lang, "get_level_display", lambda: lang.level)()
            pdf.cell(bar_w, 5, f"{lang.name}  —  {level_label}")
            sy += 5
            fill_pct = LANG_WIDTHS.get(lang.level, 0.5)
            # background bar
            pdf.set_fill_color(80, 150, 175)
            pdf.rect(SIDEBAR_PAD, sy, bar_w, 3, "F")
            # filled portion
            pdf.set_fill_color(*WHITE)
            pdf.rect(SIDEBAR_PAD, sy, bar_w * fill_pct, 3, "F")
            sy += 6

    # ── Certifications ────────────────────────────────────────────────────────
    certs = list(profile.certifications.all())
    if certs:
        sy = pdf._s_title("Certifications", sy)
        for cert in certs:
            pdf.set_font("Helvetica", "B", 8.5)
            pdf.set_text_color(*WHITE)
            pdf.set_xy(SIDEBAR_PAD, sy)
            pdf.multi_cell(SIDEBAR_W - 2 * SIDEBAR_PAD, 4.5, cert.name)
            sy = pdf.get_y()
            pdf.set_font("Helvetica", "", 7.5)
            pdf.set_text_color(200, 225, 235)
            pdf.set_xy(SIDEBAR_PAD, sy)
            date_str = cert.date_obtained.strftime("%m/%Y") if cert.date_obtained else ""
            pdf.cell(SIDEBAR_W - 2 * SIDEBAR_PAD, 4, f"{cert.issuer} · {date_str}")
            sy = pdf.get_y() + 5

    # ═══════════════════════════════════════════════════════════════════════════
    # MAIN COLUMN
    # ═══════════════════════════════════════════════════════════════════════════
    my = 12  # current y in main column
    usable = MAIN_W - MAIN_PAD

    # ── Résumé ────────────────────────────────────────────────────────────────
    if profile.story:
        my = pdf._m_title("Profil", my)
        my = pdf._m_text(profile.story, my, size=8.5, color=GREY) + 4

    # ── Expériences ───────────────────────────────────────────────────────────
    exps = list(profile.work_experiences.all())
    if exps:
        my = pdf._m_title("Expériences Professionnelles", my)
        for exp in exps:
            # Left border accent
            pdf.set_fill_color(*LIGHT_GREY)
            pdf.rect(pdf._main_x(), my, 1.5, 18, "F")
            x0 = pdf._main_x() + 4

            # Title + date
            pdf.set_font("Helvetica", "B", 9.5)
            pdf.set_text_color(*DARK)
            pdf.set_xy(x0, my)
            date_end = "Présent" if exp.is_current else (exp.end_date.strftime("%m/%Y") if exp.end_date else "")
            date_str = f"{exp.start_date.strftime('%m/%Y')} – {date_end}"
            date_w = pdf.get_string_width(date_str) + 4
            pdf.cell(usable - 4 - date_w, 5, exp.title)
            pdf.set_font("Helvetica", "", 7.5)
            pdf.set_text_color(*GREY)
            pdf.set_xy(pdf._main_x() + usable - date_w, my)
            pdf.cell(date_w, 5, date_str, align="R")
            my += 5

            # Company
            loc = f"{exp.company}" + (f" · {exp.location}" if exp.location else "")
            pdf.set_font("Helvetica", "I", 8.5)
            pdf.set_text_color(*GREY)
            pdf.set_xy(x0, my)
            pdf.cell(usable - 4, 4.5, loc)
            my += 5

            # Description
            if exp.description:
                pdf.set_font("Helvetica", "", 8.5)
                pdf.set_text_color(*GREY)
                pdf.set_xy(x0, my)
                pdf.multi_cell(usable - 4, 4.5, exp.description)
                my = pdf.get_y()
            my += 4

    # ── Formation ─────────────────────────────────────────────────────────────
    edus = list(profile.educations.all())
    if edus:
        my = pdf._m_title("Formation", my)
        for edu in edus:
            pdf.set_fill_color(*LIGHT_GREY)
            pdf.rect(pdf._main_x(), my, 1.5, 16, "F")
            x0 = pdf._main_x() + 4

            degree = getattr(edu, "get_degree_display", lambda: edu.degree)()
            title = degree + (f" — {edu.field_of_study}" if edu.field_of_study else "")
            end_yr = "En cours" if edu.is_current else str(edu.end_year or "")
            date_str = f"{edu.start_year} – {end_yr}"
            date_w = pdf.get_string_width(date_str) + 4

            pdf.set_font("Helvetica", "B", 9.5)
            pdf.set_text_color(*DARK)
            pdf.set_xy(x0, my)
            pdf.cell(usable - 4 - date_w, 5, title)
            pdf.set_font("Helvetica", "", 7.5)
            pdf.set_text_color(*GREY)
            pdf.set_xy(pdf._main_x() + usable - date_w, my)
            pdf.cell(date_w, 5, date_str, align="R")
            my += 5

            loc = edu.institution + (f" · {edu.location}" if edu.location else "")
            pdf.set_font("Helvetica", "I", 8.5)
            pdf.set_text_color(*GREY)
            pdf.set_xy(x0, my)
            pdf.cell(usable - 4, 4.5, loc)
            my += 5

            if edu.description:
                pdf.set_font("Helvetica", "", 8.5)
                pdf.set_text_color(*GREY)
                pdf.set_xy(x0, my)
                pdf.multi_cell(usable - 4, 4.5, edu.description)
                my = pdf.get_y()
            my += 4

    # ── Projets ───────────────────────────────────────────────────────────────
    projects = list(profile.projects.all())
    if projects:
        my = pdf._m_title("Projets & Réalisations", my)
        for proj in projects:
            pdf.set_fill_color(*LIGHT_GREY)
            pdf.rect(pdf._main_x(), my, 1.5, 14, "F")
            x0 = pdf._main_x() + 4

            pdf.set_font("Helvetica", "B", 9.5)
            pdf.set_text_color(*DARK)
            pdf.set_xy(x0, my)
            date_str = proj.date_completed.strftime("%m/%Y") if proj.date_completed else ""
            date_w = pdf.get_string_width(date_str) + 4 if date_str else 0
            pdf.cell(usable - 4 - date_w, 5, proj.title)
            if date_str:
                pdf.set_font("Helvetica", "", 7.5)
                pdf.set_text_color(*GREY)
                pdf.set_xy(pdf._main_x() + usable - date_w, my)
                pdf.cell(date_w, 5, date_str, align="R")
            my += 5

            if proj.role:
                pdf.set_font("Helvetica", "I", 8.5)
                pdf.set_text_color(*GREY)
                pdf.set_xy(x0, my)
                pdf.cell(usable - 4, 4.5, proj.role)
                my += 5

            if proj.description:
                pdf.set_font("Helvetica", "", 8.5)
                pdf.set_text_color(*GREY)
                pdf.set_xy(x0, my)
                pdf.multi_cell(usable - 4, 4.5, proj.description)
                my = pdf.get_y()
            my += 4

    # ── Compétences détaillées ────────────────────────────────────────────────
    if skills:
        my = pdf._m_title("Détail des Compétences", my)
        for skill, context in skills.items():
            pdf.set_font("Helvetica", "B", 8.5)
            pdf.set_text_color(*DARK)
            pdf.set_xy(pdf._main_x(), my)
            sw = pdf.get_string_width(skill + " — ") + 2
            pdf.cell(sw, 5, skill + " — ")
            pdf.set_font("Helvetica", "", 8)
            pdf.set_text_color(*GREY)
            pdf.set_xy(pdf._main_x() + sw, my)
            pdf.multi_cell(usable - sw, 5, context)
            my = pdf.get_y() + 1

    # ── Réalisations ──────────────────────────────────────────────────────────
    achievements = list(profile.achievements.all())
    if achievements:
        my = pdf._m_title("Distinctions & Prix", my)
        for ach in achievements:
            pdf.set_fill_color(*TEAL)
            pdf.circle(pdf._main_x() + 1.5, my + 2.5, 2, "F")
            pdf.set_font("Helvetica", "B", 8.5)
            pdf.set_text_color(*DARK)
            pdf.set_xy(pdf._main_x() + 5, my)
            pdf.cell(usable - 5, 5, ach.title)
            my += 5

    # ── Motivations ───────────────────────────────────────────────────────────
    if profile.values or profile.aspirations:
        my = pdf._m_title("Motivations", my)
        if profile.values:
            pdf.set_font("Helvetica", "B", 8.5)
            pdf.set_text_color(*DARK)
            pdf.set_xy(pdf._main_x(), my)
            pdf.cell(usable, 5, "Valeurs : ", ln=False)
            pdf.set_font("Helvetica", "", 8.5)
            pdf.set_text_color(*GREY)
            pdf.set_xy(pdf._main_x() + pdf.get_string_width("Valeurs : ") + 1, my)
            pdf.multi_cell(usable - pdf.get_string_width("Valeurs : ") - 1, 5, profile.values)
            my = pdf.get_y() + 2
        if profile.aspirations:
            pdf.set_font("Helvetica", "B", 8.5)
            pdf.set_text_color(*DARK)
            pdf.set_xy(pdf._main_x(), my)
            pdf.cell(usable, 5, "Objectifs : ", ln=False)
            pdf.set_font("Helvetica", "", 8.5)
            pdf.set_text_color(*GREY)
            pdf.set_xy(pdf._main_x() + pdf.get_string_width("Objectifs : ") + 1, my)
            pdf.multi_cell(usable - pdf.get_string_width("Objectifs : ") - 1, 5, profile.aspirations)
            my = pdf.get_y()

    # ── Footer ────────────────────────────────────────────────────────────────
    footer_y = PAGE_H - 8
    pdf.set_draw_color(*LIGHT_GREY)
    pdf.set_line_width(0.2)
    pdf.line(pdf._main_x(), footer_y, pdf._main_x() + usable, footer_y)
    pdf.set_font("Helvetica", "", 7)
    pdf.set_text_color(*LIGHT_GREY)
    pdf.set_xy(pdf._main_x(), footer_y + 1)
    footer_text = f"Généré par ProPulse — {email}"
    pdf.cell(usable, 5, footer_text, align="C")

    return bytes(pdf.output())
