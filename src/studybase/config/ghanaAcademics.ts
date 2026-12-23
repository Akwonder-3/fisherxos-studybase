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

export const ACADEMIC_SEMESTERS = [
  { id: 'sem1', name: 'Semester 1' },
  { id: 'sem2', name: 'Semester 2' }
] as const;
