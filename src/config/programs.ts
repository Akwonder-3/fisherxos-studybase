export interface Course {
  id: string;
  name: string;
}

export interface Program {
  id: string;
  name: string;
  description: string;
  courses: Course[];
}

export const PROGRAMS: Program[] = [
  {
    id: 'nursing',
    name: 'Nursing',
    description: 'Comprehensive nursing study materials and exam prep.',
    courses: [
      { id: 'anatomy', name: 'Anatomy & Physiology' },
      { id: 'pharmacology', name: 'Pharmacology' },
      { id: 'med-surg', name: 'Medical-Surgical Nursing' },
    ]
  },
  {
    id: 'midwifery',
    name: 'Midwifery',
    description: 'Specialized content for midwifery students.',
    courses: [
      { id: 'obstetrics', name: 'Obstetrics' },
      { id: 'neonatal', name: 'Neonatal Care' },
    ]
  }
];
