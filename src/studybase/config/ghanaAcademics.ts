export interface Institution {
  id: string;
  name: string;
  type: 'University' | 'Technical University' | 'Nursing College' | 'College of Education' | 'Specialized College';
}

export interface Faculty {
  id: string;
  name: string;
  departments: string[];
}

export const GHANA_INSTITUTIONS: Institution[] = [
  { id: 'ug', name: 'University of Ghana (UG)', type: 'University' },
  { id: 'knust', name: 'Kwame Nkrumah University of Science and Technology (KNUST)', type: 'University' },
  { id: 'ucc', name: 'University of Cape Coast (UCC)', type: 'University' },
  { id: 'upsa', name: 'University of Professional Studies, Accra (UPSA)', type: 'University' },
  { id: 'uew', name: 'University of Education, Winneba (UEW)', type: 'University' },
  { id: 'uds', name: 'University for Development Studies (UDS)', type: 'University' },
  { id: 'ashesi', name: 'Ashesi University', type: 'University' },
  { id: 'umat', name: 'University of Mines and Technology (UMaT)', type: 'University' },
  { id: 'uhas', name: 'University of Health and Allied Sciences (UHAS)', type: 'University' },
  { id: 'narh-bita', name: 'Narh-Bita College', type: 'Specialized College' },
  { id: 'nursing-accra', name: 'Accra College of Nursing and Midwifery', type: 'Nursing College' },
  { id: 'nursing-korlebu', name: 'Korle-Bu Midwifery Training School', type: 'Nursing College' },
  { id: 'coe-accra', name: 'Accra College of Education', type: 'College of Education' },
  { id: 'kstu', name: 'Kumasi Technical University (KsTU)', type: 'Technical University' },
  { id: 'atu', name: 'Accra Technical University (ATU)', type: 'Technical University' },
  { id: 'ttu', name: 'Takoradi Technical University (TTU)', type: 'Technical University' },
];

export const GHANA_FACULTIES: Faculty[] = [
  {
    id: 'health',
    name: 'Health & Nursing',
    departments: ['General Nursing', 'Midwifery', 'Public Health', 'Medical Laboratory Science', 'Pharmacy', 'Physician Assistantship', 'Medicine & Surgery']
  },
  {
    id: 'engineering',
    name: 'Engineering',
    departments: ['Computer Engineering', 'Mechanical Engineering', 'Electrical/Electronic Engineering', 'Civil Engineering', 'Biomedical Engineering', 'Geomatic Engineering']
  },
  {
    id: 'business',
    name: 'Business & Economics',
    departments: ['BSc Administration (Accounting)', 'Banking and Finance', 'Marketing', 'Human Resource Management', 'Procurement & Supply Chain', 'Economics']
  },
  {
    id: 'computing',
    name: 'Computing & IT',
    departments: ['Computer Science', 'Information Technology', 'Software Engineering', 'Cybersecurity', 'Data Science']
  },
  {
    id: 'law',
    name: 'Law',
    departments: ['Bachelor of Laws (LLB)', 'Public Law', 'Commercial Law']
  },
  {
    id: 'education',
    name: 'Education',
    departments: ['Basic Education', 'Early Childhood Education', 'Mathematics Education', 'Science Education', 'Special Education']
  },
  {
    id: 'arts',
    name: 'Arts & Social Sciences',
    departments: ['Psychology', 'Sociology', 'Political Science', 'Information Studies', 'English', 'Communication Studies']
  },
  {
    id: 'applied-sciences',
    name: 'Applied Sciences',
    departments: ['Biochemistry', 'Biological Sciences', 'Chemistry', 'Mathematics', 'Statistics', 'Physics']
  }
];

export const ACADEMIC_LEVELS = [
  { id: '100', name: 'Level 100' },
  { id: '200', name: 'Level 200' },
  { id: '300', name: 'Level 300' },
  { id: '400', name: 'Level 400' }
] as const;

export interface GoverningCouncil {
  id: string;
  name: string;
  shortName: string;
  category: 'Health & Medical' | 'Engineering & Built Environment' | 'Business & Finance' | 'Law & Public Policy' | 'Education' | 'Computing & Tech' | 'Custom / International';
  description: string;
}

export const GHANA_GOVERNING_COUNCILS: GoverningCouncil[] = [
  {
    id: 'nmc',
    name: 'Nursing and Midwifery Council of Ghana',
    shortName: 'NMC Ghana',
    category: 'Health & Medical',
    description: 'Regulates nursing and midwifery education, professional practice, and licensure examinations in Ghana.'
  },
  {
    id: 'mdc',
    name: 'Medical and Dental Council',
    shortName: 'MDC Ghana',
    category: 'Health & Medical',
    description: 'Regulates the training and practice of medicine, dentistry, and allied medical professions.'
  },
  {
    id: 'pcg',
    name: 'Pharmacy Council Ghana',
    shortName: 'Pharmacy Council',
    category: 'Health & Medical',
    description: 'Ensures the highest standards of pharmacy education, practice, and pharmaceutical care.'
  },
  {
    id: 'ahpc',
    name: 'Allied Health Professions Council',
    shortName: 'AHPC',
    category: 'Health & Medical',
    description: 'Regulates allied health professions including medical laboratory science, physiotherapy, and radiography.'
  },
  {
    id: 'glc',
    name: 'General Legal Council',
    shortName: 'GLC Ghana School of Law',
    category: 'Law & Public Policy',
    description: 'Governs legal education, professional bar exams, and admission to the Ghanaian Bar.'
  },
  {
    id: 'icag',
    name: 'Institute of Chartered Accountants, Ghana',
    shortName: 'ICAG',
    category: 'Business & Finance',
    description: 'Sets professional accounting standards and professional qualifying examinations (CA Ghana).'
  },
  {
    id: 'cib',
    name: 'Chartered Institute of Bankers, Ghana',
    shortName: 'CIB Ghana',
    category: 'Business & Finance',
    description: 'Promotes professional banking standards and banking education.'
  },
  {
    id: 'cimg',
    name: 'Chartered Institute of Marketing, Ghana',
    shortName: 'CIMG',
    category: 'Business & Finance',
    description: 'Regulates and promotes professional marketing practice and education in Ghana.'
  },
  {
    id: 'ghie',
    name: 'Ghana Institution of Engineering',
    shortName: 'GhIE',
    category: 'Engineering & Built Environment',
    description: 'Professional body for engineering practitioners and professional engineering exams.'
  },
  {
    id: 'ghis',
    name: 'Ghana Institution of Surveyors',
    shortName: 'GhIS',
    category: 'Engineering & Built Environment',
    description: 'Regulates quantity surveying, land surveying, and valuation surveying.'
  },
  {
    id: 'arc',
    name: 'Architects Registration Council',
    shortName: 'ARC Ghana',
    category: 'Engineering & Built Environment',
    description: 'Controls the practice of architecture and architectural education.'
  },
  {
    id: 'ntc',
    name: 'National Teaching Council (GTLE)',
    shortName: 'NTC / GTLE',
    category: 'Education',
    description: 'Conducts the Ghana Teacher Licensure Examination (GTLE) and teacher professional registration.'
  },
  {
    id: 'iipgh',
    name: 'Institute of ICT Professionals, Ghana',
    shortName: 'IIPGH',
    category: 'Computing & Tech',
    description: 'Professional ICT body advancing computing standards, cybersecurity, and digital skills.'
  },
  {
    id: 'gtec',
    name: 'Ghana Tertiary Education Commission (GTEC)',
    shortName: 'GTEC Syllabus',
    category: 'Education',
    description: 'National tertiary curriculum standards, university degree syllabi, and accreditation frameworks.'
  },
  {
    id: 'custom',
    name: 'Custom / International Governing Board',
    shortName: 'Custom / Intl',
    category: 'Custom / International',
    description: 'Custom regulatory body or international professional standard (e.g. USMLE, ACCA, CFA, NCLEX).'
  }
];

export interface GHS_Tier {
  id: string;
  name: string;
  priceTag: string;
  badgeColor: string;
  features: string[];
  isPopular?: boolean;
}

export const GHS_TIERS: GHS_Tier[] = [
  {
    id: 'free',
    name: 'Free Starter Tier',
    priceTag: 'Free',
    badgeColor: 'bg-slate-700 text-slate-200',
    features: [
      'Access to 50 daily AI quota resets at midnight GMT',
      'Curriculum Mode exam simulator & flashcards',
      'Basic timetable & note pad'
    ]
  },
  {
    id: 'base_5',
    name: 'Base Pass',
    priceTag: 'GHS 5 one-time',
    badgeColor: 'bg-blue-500/20 text-blue-300 border border-blue-500/30',
    features: [
      'Unlock all 15 Ghanaian Governing Council Past Questions (Pasco)',
      '100 AI generation quota booster',
      'Priority offline backup & restore'
    ]
  },
  {
    id: 'standard_1',
    name: 'Daily Intensive',
    priceTag: 'GHS 1 / day',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
    features: [
      'Unlimited AI Quota for 24 hours',
      'Ranked Arena Multiplayer leaderboards access',
      'Advanced analytics & PPC / COP tracking'
    ]
  },
  {
    id: 'monthly_30',
    name: 'Monthly Pro Semester',
    priceTag: 'GHS 30 / month',
    badgeColor: 'bg-[#EAB308]/20 text-[#EAB308] border border-[#EAB308]/40',
    isPopular: true,
    features: [
      'Everything in Daily Intensive + Priority AI speed',
      'All 15 Governing Council Licensure modes unlocked',
      'Full semester academic backup & cloud sync'
    ]
  },
  {
    id: 'lifetime_100',
    name: 'Lifetime VVIP Scholar',
    priceTag: 'GHS 100 one-time',
    badgeColor: 'bg-gradient-to-r from-amber-400 to-yellow-500 text-[#0B1120] font-black',
    features: [
      'Lifetime unlimited access across all semesters & years',
      'VVIP badge on Level 100–400 leaderboards',
      'Direct priority access to future clinical & engineering modules'
    ]
  }
];

export const ACADEMIC_SEMESTERS = [
  { id: 'sem1', name: 'Semester 1' },
  { id: 'sem2', name: 'Semester 2' }
] as const;
