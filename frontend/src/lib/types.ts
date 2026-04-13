// ─── Types partagés ProPulse ──────────────────────────────────────────────────

export interface UserDetails {
  id:         number;
  username:   string;
  email:      string;
  first_name: string;
  last_name:  string;
}

export interface Opportunity {
  id:          number;
  title:       string;
  company:     string;
  location:    string;
  match_score: number;
  pitch:       string;
  url:         string;
  posted_at:   string | null;
  status:      "NEW" | "INTERESTED" | "APPLIED" | "REJECTED";
  created_at:  string;
}

export interface Milestone {
  id:           number;
  pathway:      number;
  title:        string;
  description:  string;
  due_date:     string | null;
  completed:    boolean;
  completed_at: string | null;
}

export interface Pathway {
  id:          number;
  title:       string;
  description: string;
  type:        "PROFESSIONAL" | "PERSONAL" | "SKILL";
  created_at:  string;
  is_active:   boolean;
  milestones:  Milestone[];
}

export interface Project {
  id:             number;
  title:          string;
  description:    string;
  role:           string;
  technologies:   string;
  link:           string;
  date_completed: string | null;
}

export interface Achievement {
  id:           number;
  title:        string;
  date_earned:  string;
  category:     string;
  evidence_url: string;
}

export interface WorkExperience {
  id:          number;
  company:     string;
  title:       string;
  location:    string;
  start_date:  string;
  end_date:    string | null;
  is_current:  boolean;
  description: string;
  order:       number;
}

export type EducationDegree =
  | "BEPC" | "BAC" | "BTS" | "DUT"
  | "LICENCE" | "MASTER" | "DOCTORAT"
  | "DIPLOME" | "FORMATION" | "AUTRE";

export interface Education {
  id:             number;
  institution:    string;
  degree:         EducationDegree;
  degree_display: string;
  field_of_study: string;
  start_year:     number;
  end_year:       number | null;
  is_current:     boolean;
  description:    string;
  location:       string;
}

export interface Certification {
  id:             number;
  name:           string;
  issuer:         string;
  date_obtained:  string;
  expiry_date:    string | null;
  credential_id:  string;
  credential_url: string;
}

export type LanguageLevel =
  | "BASIC" | "CONVERSATIONAL" | "PROFESSIONAL" | "BILINGUAL" | "NATIVE";

export interface Language {
  id:            number;
  name:          string;
  level:         LanguageLevel;
  level_display: string;
  order:         number;
}

export interface Profile {
  id:               number;
  full_name:        string;
  headline:         string;
  story:            string;
  values:           string;
  aspirations:      string;
  skills_context:   string;
  translated_skills: Record<string, string>;
  views:            number;
  matching_score:   number;
  updated_at:       string;
  user_details:     UserDetails;
  // Contact
  phone:         string;
  city:          string;
  country:       string;
  linkedin_url:  string;
  github_url:    string;
  portfolio_url: string;
  // Sections CV
  work_experiences: WorkExperience[];
  educations:       Education[];
  certifications:   Certification[];
  languages:        Language[];
  // Autres
  projects:         Project[];
  pathways:         Pathway[];
  achievements:     Achievement[];
  opportunities:    Opportunity[];
}

export interface Message {
  role:    "user" | "assistant";
  content: string;
}

export interface InterviewSessionMeta {
  id:         number;
  created_at: string;
  updated_at: string;
}

export type TaskStatus = "PENDING" | "STARTED" | "SUCCESS" | "FAILURE" | "RETRY";

export interface TaskStatusResponse {
  task_id: string;
  status:  TaskStatus;
  data?:   Record<string, unknown>;
  error?:  string;
}
