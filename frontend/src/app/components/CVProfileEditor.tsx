/**
 * CVProfileEditor — modal à onglets pour compléter toutes les sections du CV.
 * Onglets : Contact · Expériences · Formation · Certifications · Langues
 */
import { useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  X, Plus, Trash2, Save,
  Phone, MapPin, Linkedin, Github, Globe,
  Briefcase, GraduationCap, Award, Languages,
} from "lucide-react";
import { toast } from "sonner";
import { updateProfile } from "../../lib/api";
import {
  createWorkExperience, deleteWorkExperience,
  createEducation,      deleteEducation,
  createCertification,  deleteCertification,
  createLanguage,       deleteLanguage,
} from "../../lib/api";
import type {
  Profile, WorkExperience, Education,
  Certification, Language, EducationDegree, LanguageLevel,
} from "../../lib/types";

interface Props {
  profile: Profile;
  onClose:  () => void;
  onUpdate: () => void;
}

type Tab = "contact" | "experience" | "education" | "certifications" | "languages";

const TABS: { id: Tab; label: string; Icon: React.ElementType }[] = [
  { id: "contact",        label: "Contact",         Icon: Phone        },
  { id: "experience",     label: "Expériences",     Icon: Briefcase    },
  { id: "education",      label: "Formation",       Icon: GraduationCap },
  { id: "certifications", label: "Certifications",  Icon: Award        },
  { id: "languages",      label: "Langues",         Icon: Languages    },
];

const DEGREES: { value: EducationDegree; label: string }[] = [
  { value: "BEPC",      label: "BEPC / Brevet"        },
  { value: "BAC",       label: "Baccalauréat"         },
  { value: "BTS",       label: "BTS"                  },
  { value: "DUT",       label: "DUT"                  },
  { value: "LICENCE",   label: "Licence (Bac+3)"      },
  { value: "MASTER",    label: "Master (Bac+5)"       },
  { value: "DOCTORAT",  label: "Doctorat"             },
  { value: "DIPLOME",   label: "Diplôme professionnel" },
  { value: "FORMATION", label: "Formation"            },
  { value: "AUTRE",     label: "Autre"                },
];

const LEVELS: { value: LanguageLevel; label: string }[] = [
  { value: "BASIC",          label: "Notions de base"       },
  { value: "CONVERSATIONAL", label: "Conversationnel"       },
  { value: "PROFESSIONAL",   label: "Professionnel"         },
  { value: "BILINGUAL",      label: "Bilingue"              },
  { value: "NATIVE",         label: "Langue maternelle"     },
];

const field = "w-full px-3 py-2.5 bg-muted/30 border border-border rounded-lg text-sm focus:ring-2 focus:ring-accent/40 outline-none transition-all";
const label = "block text-xs font-medium text-muted-foreground mb-1.5";

// ─────────────────────────────────────────────────────────────────────────────

export function CVProfileEditor({ profile, onClose, onUpdate }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("contact");
  const [saving, setSaving]       = useState(false);

  // ── Contact state ──────────────────────────────────────────────────────────
  const [contact, setContact] = useState({
    phone:         profile.phone        ?? "",
    city:          profile.city         ?? "Dakar",
    country:       profile.country      ?? "Sénégal",
    linkedin_url:  profile.linkedin_url ?? "",
    github_url:    profile.github_url   ?? "",
    portfolio_url: profile.portfolio_url ?? "",
  });

  // ── Nouveaux éléments (formulaires locaux) ─────────────────────────────────
  const [newExp, setNewExp] = useState<Partial<WorkExperience>>({ is_current: false });
  const [newEdu, setNewEdu] = useState<Partial<Education>>({ degree: "LICENCE", is_current: false });
  const [newCert, setNewCert] = useState<Partial<Certification>>({});
  const [newLang, setNewLang] = useState<Partial<Language>>({ level: "CONVERSATIONAL" });

  // ── Sauvegarde contact ─────────────────────────────────────────────────────
  const saveContact = async () => {
    setSaving(true);
    try {
      await updateProfile(profile.id, contact);
      toast.success("Informations de contact sauvegardées.");
      onUpdate();
    } finally {
      setSaving(false);
    }
  };

  // ── Ajout expérience ───────────────────────────────────────────────────────
  const addExp = async () => {
    if (!newExp.company || !newExp.title || !newExp.start_date) {
      toast.error("Entreprise, poste et date de début sont requis."); return;
    }
    setSaving(true);
    try {
      await createWorkExperience(newExp);
      setNewExp({ is_current: false });
      toast.success("Expérience ajoutée.");
      onUpdate();
    } finally { setSaving(false); }
  };

  const removeExp = async (id: number) => {
    await deleteWorkExperience(id);
    toast.success("Expérience supprimée.");
    onUpdate();
  };

  // ── Ajout formation ────────────────────────────────────────────────────────
  const addEdu = async () => {
    if (!newEdu.institution || !newEdu.start_year) {
      toast.error("Établissement et année de début sont requis."); return;
    }
    setSaving(true);
    try {
      await createEducation(newEdu);
      setNewEdu({ degree: "LICENCE", is_current: false });
      toast.success("Formation ajoutée.");
      onUpdate();
    } finally { setSaving(false); }
  };

  const removeEdu = async (id: number) => {
    await deleteEducation(id);
    toast.success("Formation supprimée.");
    onUpdate();
  };

  // ── Ajout certification ────────────────────────────────────────────────────
  const addCert = async () => {
    if (!newCert.name || !newCert.issuer || !newCert.date_obtained) {
      toast.error("Nom, organisme et date sont requis."); return;
    }
    setSaving(true);
    try {
      await createCertification(newCert);
      setNewCert({});
      toast.success("Certification ajoutée.");
      onUpdate();
    } finally { setSaving(false); }
  };

  const removeCert = async (id: number) => {
    await deleteCertification(id);
    toast.success("Certification supprimée.");
    onUpdate();
  };

  // ── Ajout langue ───────────────────────────────────────────────────────────
  const addLang = async () => {
    if (!newLang.name) { toast.error("Nom de la langue requis."); return; }
    setSaving(true);
    try {
      await createLanguage(newLang);
      setNewLang({ level: "CONVERSATIONAL" });
      toast.success("Langue ajoutée.");
      onUpdate();
    } finally { setSaving(false); }
  };

  const removeLang = async (id: number) => {
    await deleteLanguage(id);
    toast.success("Langue supprimée.");
    onUpdate();
  };

  // ─────────────────────────────────────────────────────────────────────────────
  const modal = (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-background/70 backdrop-blur-md p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        className="bg-background w-full max-w-2xl h-[88vh] rounded-2xl border border-border shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/30 flex-shrink-0">
          <div>
            <h2 className="text-lg font-bold">Compléter mon CV</h2>
            <p className="text-xs text-muted-foreground">Ces informations apparaîtront dans votre CV PDF exporté.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors">
            <X className="size-5" />
          </button>
        </div>

        {/* Onglets */}
        <div className="flex border-b border-border bg-muted/20 flex-shrink-0 overflow-x-auto">
          {TABS.map(({ id, label: lbl, Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-1.5 px-4 py-3 text-xs font-semibold whitespace-nowrap transition-colors border-b-2 ${
                activeTab === id
                  ? "border-accent text-accent bg-accent/5"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"
              }`}
            >
              <Icon className="size-3.5" />
              {lbl}
            </button>
          ))}
        </div>

        {/* Contenu */}
        <div className="flex-1 overflow-y-auto p-6">

          {/* ── CONTACT ─────────────────────────────────────────────────── */}
          {activeTab === "contact" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label}><Phone className="size-3 inline mr-1" />Téléphone</label>
                  <input className={field} placeholder="+221 77 000 00 00"
                    value={contact.phone} onChange={e => setContact({ ...contact, phone: e.target.value })} />
                </div>
                <div>
                  <label className={label}><MapPin className="size-3 inline mr-1" />Ville</label>
                  <input className={field} placeholder="Dakar"
                    value={contact.city} onChange={e => setContact({ ...contact, city: e.target.value })} />
                </div>
                <div>
                  <label className={label}>Pays</label>
                  <input className={field} placeholder="Sénégal"
                    value={contact.country} onChange={e => setContact({ ...contact, country: e.target.value })} />
                </div>
                <div>
                  <label className={label}><Linkedin className="size-3 inline mr-1" />LinkedIn URL</label>
                  <input className={field} placeholder="https://linkedin.com/in/..."
                    value={contact.linkedin_url} onChange={e => setContact({ ...contact, linkedin_url: e.target.value })} />
                </div>
                <div>
                  <label className={label}><Github className="size-3 inline mr-1" />GitHub URL</label>
                  <input className={field} placeholder="https://github.com/..."
                    value={contact.github_url} onChange={e => setContact({ ...contact, github_url: e.target.value })} />
                </div>
                <div>
                  <label className={label}><Globe className="size-3 inline mr-1" />Portfolio URL</label>
                  <input className={field} placeholder="https://monsite.com"
                    value={contact.portfolio_url} onChange={e => setContact({ ...contact, portfolio_url: e.target.value })} />
                </div>
              </div>
              <button onClick={saveContact} disabled={saving}
                className="w-full py-2.5 bg-accent text-accent-foreground rounded-lg font-medium flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50">
                <Save className="size-4" />{saving ? "Enregistrement…" : "Sauvegarder le contact"}
              </button>
            </div>
          )}

          {/* ── EXPÉRIENCES ─────────────────────────────────────────────── */}
          {activeTab === "experience" && (
            <div className="space-y-5">
              {/* Liste existante */}
              {(profile.work_experiences ?? []).map(exp => (
                <div key={exp.id} className="p-4 rounded-xl border border-border bg-muted/20 flex justify-between gap-3">
                  <div>
                    <p className="font-semibold text-sm">{exp.title}</p>
                    <p className="text-xs text-muted-foreground">{exp.company} · {exp.location}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {exp.start_date} → {exp.is_current ? "Présent" : exp.end_date}
                    </p>
                  </div>
                  <button onClick={() => removeExp(exp.id)} className="text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0">
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}

              {/* Formulaire ajout */}
              <div className="p-4 rounded-xl border border-dashed border-border space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Ajouter une expérience</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={label}>Poste *</label>
                    <input className={field} placeholder="Chargé de projet"
                      value={newExp.title ?? ""} onChange={e => setNewExp({ ...newExp, title: e.target.value })} />
                  </div>
                  <div>
                    <label className={label}>Entreprise *</label>
                    <input className={field} placeholder="ACME Corp"
                      value={newExp.company ?? ""} onChange={e => setNewExp({ ...newExp, company: e.target.value })} />
                  </div>
                  <div>
                    <label className={label}>Lieu</label>
                    <input className={field} placeholder="Dakar, Sénégal"
                      value={newExp.location ?? ""} onChange={e => setNewExp({ ...newExp, location: e.target.value })} />
                  </div>
                  <div>
                    <label className={label}>Date de début *</label>
                    <input type="date" className={field}
                      value={newExp.start_date ?? ""} onChange={e => setNewExp({ ...newExp, start_date: e.target.value })} />
                  </div>
                  <div>
                    <label className={label}>Date de fin</label>
                    <input type="date" className={field} disabled={!!newExp.is_current}
                      value={newExp.end_date ?? ""} onChange={e => setNewExp({ ...newExp, end_date: e.target.value })} />
                  </div>
                  <div className="flex items-center gap-2 pt-5">
                    <input type="checkbox" id="exp-current" checked={!!newExp.is_current}
                      onChange={e => setNewExp({ ...newExp, is_current: e.target.checked, end_date: undefined })} />
                    <label htmlFor="exp-current" className="text-sm">Poste actuel</label>
                  </div>
                </div>
                <div>
                  <label className={label}>Description des missions</label>
                  <textarea className={`${field} min-h-[80px] resize-none`} placeholder="Responsabilités, réalisations…"
                    value={newExp.description ?? ""} onChange={e => setNewExp({ ...newExp, description: e.target.value })} />
                </div>
                <button onClick={addExp} disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50">
                  <Plus className="size-4" />Ajouter
                </button>
              </div>
            </div>
          )}

          {/* ── FORMATION ───────────────────────────────────────────────── */}
          {activeTab === "education" && (
            <div className="space-y-5">
              {(profile.educations ?? []).map(edu => (
                <div key={edu.id} className="p-4 rounded-xl border border-border bg-muted/20 flex justify-between gap-3">
                  <div>
                    <p className="font-semibold text-sm">{edu.degree_display}{edu.field_of_study ? ` — ${edu.field_of_study}` : ""}</p>
                    <p className="text-xs text-muted-foreground">{edu.institution}{edu.location ? ` · ${edu.location}` : ""}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {edu.start_year} → {edu.is_current ? "En cours" : edu.end_year}
                    </p>
                  </div>
                  <button onClick={() => removeEdu(edu.id)} className="text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0">
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}

              <div className="p-4 rounded-xl border border-dashed border-border space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Ajouter une formation</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={label}>Établissement *</label>
                    <input className={field} placeholder="Université Cheikh Anta Diop"
                      value={newEdu.institution ?? ""} onChange={e => setNewEdu({ ...newEdu, institution: e.target.value })} />
                  </div>
                  <div>
                    <label className={label}>Diplôme</label>
                    <select className={field} value={newEdu.degree ?? "AUTRE"}
                      onChange={e => setNewEdu({ ...newEdu, degree: e.target.value as EducationDegree })}>
                      {DEGREES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={label}>Spécialité / Filière</label>
                    <input className={field} placeholder="Informatique, Gestion…"
                      value={newEdu.field_of_study ?? ""} onChange={e => setNewEdu({ ...newEdu, field_of_study: e.target.value })} />
                  </div>
                  <div>
                    <label className={label}>Lieu</label>
                    <input className={field} placeholder="Dakar"
                      value={newEdu.location ?? ""} onChange={e => setNewEdu({ ...newEdu, location: e.target.value })} />
                  </div>
                  <div>
                    <label className={label}>Année début *</label>
                    <input type="number" className={field} placeholder="2020" min="1980" max="2030"
                      value={newEdu.start_year ?? ""} onChange={e => setNewEdu({ ...newEdu, start_year: +e.target.value })} />
                  </div>
                  <div>
                    <label className={label}>Année fin</label>
                    <input type="number" className={field} placeholder="2023" min="1980" max="2030"
                      disabled={!!newEdu.is_current}
                      value={newEdu.end_year ?? ""} onChange={e => setNewEdu({ ...newEdu, end_year: +e.target.value })} />
                  </div>
                  <div className="flex items-center gap-2 pt-5">
                    <input type="checkbox" id="edu-current" checked={!!newEdu.is_current}
                      onChange={e => setNewEdu({ ...newEdu, is_current: e.target.checked, end_year: undefined })} />
                    <label htmlFor="edu-current" className="text-sm">En cours</label>
                  </div>
                </div>
                <div>
                  <label className={label}>Mention, activités, notes</label>
                  <textarea className={`${field} min-h-[60px] resize-none`} placeholder="Mention Bien, délégué de classe…"
                    value={newEdu.description ?? ""} onChange={e => setNewEdu({ ...newEdu, description: e.target.value })} />
                </div>
                <button onClick={addEdu} disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50">
                  <Plus className="size-4" />Ajouter
                </button>
              </div>
            </div>
          )}

          {/* ── CERTIFICATIONS ──────────────────────────────────────────── */}
          {activeTab === "certifications" && (
            <div className="space-y-5">
              {(profile.certifications ?? []).map(cert => (
                <div key={cert.id} className="p-4 rounded-xl border border-border bg-muted/20 flex justify-between gap-3">
                  <div>
                    <p className="font-semibold text-sm">{cert.name}</p>
                    <p className="text-xs text-muted-foreground">{cert.issuer} · {cert.date_obtained}</p>
                    {cert.credential_id && <p className="text-xs text-muted-foreground">ID : {cert.credential_id}</p>}
                  </div>
                  <button onClick={() => removeCert(cert.id)} className="text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0">
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}

              <div className="p-4 rounded-xl border border-dashed border-border space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Ajouter une certification</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={label}>Nom de la certification *</label>
                    <input className={field} placeholder="Google Project Management"
                      value={newCert.name ?? ""} onChange={e => setNewCert({ ...newCert, name: e.target.value })} />
                  </div>
                  <div>
                    <label className={label}>Organisme délivrant *</label>
                    <input className={field} placeholder="Google / Coursera"
                      value={newCert.issuer ?? ""} onChange={e => setNewCert({ ...newCert, issuer: e.target.value })} />
                  </div>
                  <div>
                    <label className={label}>Date d'obtention *</label>
                    <input type="date" className={field}
                      value={newCert.date_obtained ?? ""} onChange={e => setNewCert({ ...newCert, date_obtained: e.target.value })} />
                  </div>
                  <div>
                    <label className={label}>Date d'expiration</label>
                    <input type="date" className={field}
                      value={newCert.expiry_date ?? ""} onChange={e => setNewCert({ ...newCert, expiry_date: e.target.value })} />
                  </div>
                  <div>
                    <label className={label}>ID de la certification</label>
                    <input className={field} placeholder="ABC-123-XYZ"
                      value={newCert.credential_id ?? ""} onChange={e => setNewCert({ ...newCert, credential_id: e.target.value })} />
                  </div>
                  <div>
                    <label className={label}>Lien de vérification</label>
                    <input className={field} placeholder="https://credential.net/..."
                      value={newCert.credential_url ?? ""} onChange={e => setNewCert({ ...newCert, credential_url: e.target.value })} />
                  </div>
                </div>
                <button onClick={addCert} disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50">
                  <Plus className="size-4" />Ajouter
                </button>
              </div>
            </div>
          )}

          {/* ── LANGUES ─────────────────────────────────────────────────── */}
          {activeTab === "languages" && (
            <div className="space-y-5">
              {(profile.languages ?? []).map(lang => (
                <div key={lang.id} className="p-3 rounded-xl border border-border bg-muted/20 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-sm">{lang.name}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent">{lang.level_display}</span>
                  </div>
                  <button onClick={() => removeLang(lang.id)} className="text-muted-foreground hover:text-red-500 transition-colors">
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}

              <div className="p-4 rounded-xl border border-dashed border-border space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Ajouter une langue</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={label}>Langue *</label>
                    <input className={field} placeholder="Français, Anglais, Wolof…"
                      value={newLang.name ?? ""} onChange={e => setNewLang({ ...newLang, name: e.target.value })} />
                  </div>
                  <div>
                    <label className={label}>Niveau</label>
                    <select className={field} value={newLang.level ?? "CONVERSATIONAL"}
                      onChange={e => setNewLang({ ...newLang, level: e.target.value as LanguageLevel })}>
                      {LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
                    </select>
                  </div>
                </div>
                <button onClick={addLang} disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50">
                  <Plus className="size-4" />Ajouter
                </button>
              </div>
            </div>
          )}

        </div>{/* /contenu */}
      </motion.div>
    </div>
  );

  return createPortal(modal, document.body);
}
