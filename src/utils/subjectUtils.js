// Utility functions for subject abbreviations, class subject lists and grading.

// Display abbreviations for legacy long-form subject names. The new canonical
// labels are already what the school prints on result cards, so most entries
// simply return the name unchanged.
const SUBJECT_ABBREVIATIONS = {
  'Physical and Health Education': 'P H E',
  'Information & Communication Technology': 'ICT',
  'Cultural and creative arts': 'C C A',
  'Christian Religious Knowledge': 'C R S',
  'Basic Science': 'Basic Science',
  'English Studies': 'English Studies',
  'Mathematics': 'Mathematics',
  'Social Studies': 'Social Studies',
  'Fine Art': 'Fine Art',
  'French': 'French',
  'Business Studies': 'Business Studies',
  'Home Economics': 'Home Economics',
  'Agricultural Science': 'Agric Science',
  'Literature': 'Literature',
  'Government': 'Government',
  'Commerce': 'Commerce',
  'Economics': 'Economics',
  'Geography': 'Geography',
  'History': 'H I S',
  'Accounting': 'Accounting',
  'Further Mathematics': 'Further Math',
  'Chemistry': 'Chemistry',
  'Physics': 'Physics',
  'Biology': 'Biology'
};

// Reverse mapping for expanding abbreviations back to full names
const ABBREVIATION_TO_FULL = Object.fromEntries(
  Object.entries(SUBJECT_ABBREVIATIONS).map(([full, abbr]) => [abbr, full])
);

// Function to abbreviate subject names
export function abbreviateSubject(subjectName) {
  // First check if it's already an abbreviation
  if (ABBREVIATION_TO_FULL[subjectName]) {
    return subjectName; // Already abbreviated
  }

  // Check if we have a direct mapping
  if (SUBJECT_ABBREVIATIONS[subjectName]) {
    return SUBJECT_ABBREVIATIONS[subjectName];
  }

  // For compound subjects like "English Language & Literature"
  // Try to find partial matches
  for (const [full, abbr] of Object.entries(SUBJECT_ABBREVIATIONS)) {
    if (subjectName.includes(full)) {
      return abbr;
    }
  }

  // If no mapping found, return original name
  return subjectName;
}

// Function to expand abbreviated subject names
export function expandSubjectAbbreviation(abbr) {
  return ABBREVIATION_TO_FULL[abbr] || abbr;
}

// Standardized remarks for student performance
export const STANDARD_REMARKS = [
  'Excellent',
  'Very good',
  'Good',
  'Fair',
  'Poor',
  'Outstanding',
  'Satisfactory',
  'More effort',
  'Great effort',
  'Needs improvement',
  'Satisfactory progress',
  'Outstanding performance'
];

// Grade-based remarks mapping (primary scale). Kept for compatibility with
// screens that offer a remark picker.
export const GRADE_REMARKS = {
  'A+': ['Excellent', 'Outstanding', 'Exceptional'],
  'A': ['Excellent', 'Outstanding', 'Superior'],
  'B+': ['Very Good', 'Good', 'Above average'],
  'B': ['Good', 'Satisfactory', 'Competent'],
  'C+': ['Fair', 'Average', 'Acceptable'],
  'C': ['Fair', 'Average', 'Basic'],
  'D': ['Weak', 'Below average', 'Needs improvement'],
  'E': ['Failed', 'Poor', 'Unsatisfactory']
};

// The exact remark the result card prints for each grade, per level.
export const GRADE_REMARKS_BY_LEVEL = {
  nursery: {
    A: 'Excellent',
    'B+': 'Very Good',
    B: 'Good',
    C: 'Fair',
    D: 'Weak',
    E: 'Failed'
  },
  primary: {
    A: 'Excellent',
    'B+': 'Very Good',
    B: 'Good',
    C: 'Fair',
    D: 'Weak',
    E: 'Failed'
  },
  secondary: {
    'A+': 'Excellent',
    A: 'Very Good',
    'B+': 'Very Good',
    B: 'Good',
    'C+': 'Fair',
    C: 'Fair',
    D: 'Below Average',
    E: 'Poor'
  }
};

// Function to get standard remarks for a grade
export function getStandardRemarks(grade) {
  return GRADE_REMARKS[grade] || ['Needs improvement'];
}

// Function to check if a remark is standard
export function isStandardRemark(remark) {
  return STANDARD_REMARKS.includes(remark);
}

// Subject normalization mapping: every legacy label the system has stored is
// folded onto the canonical label printed on the new result cards.
const SUBJECT_NORMALIZATION_MAP = {
  // Mathematics / quantitative
  'mathematics': 'Mathematics/Quant.',
  'maths': 'Mathematics/Quant.',
  'mathematics/quant.': 'Mathematics/Quant.',
  'mathematics/quant': 'Mathematics/Quant.',
  'quantitative reasoning': 'Quantitative Reasoning',

  // English / verbal
  'english': 'English Studies/Verbal',
  'english language': 'English Studies/Verbal',
  'english studies': 'English Studies/Verbal',
  'english studies/verbal': 'English Studies/Verbal',
  'verbal reasoning': 'Verbal Reasoning',

  // Basic science / technology
  'basic science': 'Basic Science & Tech',
  'basic science and technology': 'Basic Science & Tech',
  'basic science & technology': 'Basic Science & Tech',
  'basic science & tech': 'Basic Science & Tech',

  // Physical & health education
  'physical and health education': 'PHE',
  'physical & health education': 'PHE',
  'p h e': 'PHE',
  'phe': 'PHE',
  'p. s. h. e': 'PHE',
  'p s h e': 'PHE',
  'pshe': 'PHE',
  'p.s.h.e': 'PHE',
  'health habit/phe': 'Health Habit/PHE',

  // ICT
  'i c t': 'ICT',
  'ict': 'ICT',
  'information and computer technology': 'ICT',
  'information & computer technology': 'ICT',
  'information and communication technology': 'ICT',
  'information & communication technology': 'ICT',
  'unformation & computer technology': 'ICT',
  'unformation and computer technology': 'ICT',

  // Christian religious studies
  'c r k': 'CRS',
  'crk': 'CRS',
  'c r s': 'CRS',
  'crs': 'CRS',
  'christian religious knowledge': 'CRS',
  'christian religious studies': 'CRS',
  'christain religious studies': 'CRS',
  'christ. rel. know.': 'Christ. Rel. Know.',

  // Cultural & creative arts
  'c c a': 'Cultural/Creative Arts/Drawing',
  'cca': 'Cultural/Creative Arts/Drawing',
  'cultural and creative arts': 'Cultural/Creative Arts/Drawing',
  'cultural & creative arts': 'Cultural/Creative Arts/Drawing',
  'cultural and creative art': 'Cultural/Creative Arts/Drawing',
  'cultural/creative arts/drawing': 'Cultural/Creative Arts/Drawing',
  'creative arts': 'Creative Arts',

  // Vocational studies
  'p v s': 'Vocational Studies',
  'pvs': 'Vocational Studies',
  'pre vocational': 'Vocational Studies',
  'pre-vocational': 'Vocational Studies',
  'vocational studies': 'Vocational Studies',

  // Handwriting / spelling
  'handwriting': 'Hand Writing',
  'hand writing': 'Hand Writing',
  'spelling/dict.': 'Spelling/Dict.',
  'spelling/dict': 'Spelling/Dict.',
  'spelling/dictation': 'Spelling/Dictation',

  // Early-years subjects
  'painting/drawing': 'Painting/Drawing',
  'practical life': 'Practical life',
  'social habit/studies': 'Social Habit/Studies',
  'general knowledge': 'General Knowledge',
  'rhymes': 'Rhymes',
  'digital technology': 'Digital Technology',
  'nature studies': 'Nature Studies',
  'nature study': 'Nature Studies',
  'abacus': 'Abacus',

  // Others
  'phonics': 'Phonics',
  'music': 'Music',
  'igbo': 'Igbo',
  'civic education': 'Civic Education',
  'home economics': 'Home Economics',
  'agricultural science': 'Agricultural Science',
  'stem/coding': 'STEM/Coding',
  'science': 'Science'
};

// Function to normalize subject names to canonical form. The optional class
// argument matters for labels that mean different subjects at different levels
// (e.g. "Literacy" is a Nursery subject but "English Studies/Verbal" in Year 1).
export function normalizeSubjectName(subjectName, classNameOrLevel) {
  if (!subjectName) return subjectName;

  const normalized = String(subjectName).toLowerCase().trim().replace(/\s+/g, ' ');
  const level = classNameOrLevel ? getClassLevelGroup(classNameOrLevel) : '';

  // Legacy early-years labels folded onto the new Nursery 1-3 lists.
  if (level === 'nursery') {
    const nurseryAliases = {
      'pre-writing': 'Hand Writing',
      'pre writing': 'Hand Writing',
      'arts and craft': 'Creative Arts',
      'general subjects': 'General Knowledge',
      'diction': 'Spelling/Dictation',
      'christian religious knowledge': 'Christ. Rel. Know.',
      'c.r.k': 'Christ. Rel. Know.',
      'crk': 'Christ. Rel. Know.',
      'c r k': 'Christ. Rel. Know.',
      'phe': 'Health Habit/PHE',
      'p.h.e': 'Health Habit/PHE',
      'physical and health education': 'Health Habit/PHE',
      'physical & health education': 'Health Habit/PHE',
      'health habit/phe': 'Health Habit/PHE',
      'basic science': 'Science',
      'basic science & tech': 'Science',
      'ict': 'Digital Technology',
      'information & communication technology': 'Digital Technology',
      'digital technology': 'Digital Technology'
    };
    if (nurseryAliases[normalized]) return nurseryAliases[normalized];
  }

  // Legacy primary labels folded onto the Year 1-6 list.
  if (level === 'primary') {
    const primaryAliases = {
      'numeracy': 'Mathematics/Quant.',
      'literacy': 'English Studies/Verbal',
      'diction': 'Spelling/Dict.'
    };
    if (primaryAliases[normalized]) return primaryAliases[normalized];
  }

  // Direct check in normalization map
  if (SUBJECT_NORMALIZATION_MAP[normalized]) {
    return SUBJECT_NORMALIZATION_MAP[normalized];
  }

  // Check against abbreviations (reverse mapping)
  // We need to handle case insensitivity for ABBREVIATION_TO_FULL keys too
  const abbrEntry = Object.entries(ABBREVIATION_TO_FULL).find(([abbr]) =>
    abbr.toLowerCase().replace(/\s+/g, '') === normalized.replace(/\s+/g, '')
  );

  if (abbrEntry) {
    return abbrEntry[1];
  }

  return subjectName;
}

// Export the mappings for direct access
export { SUBJECT_ABBREVIATIONS, ABBREVIATION_TO_FULL };

// ---------------------------------------------------------------------------
// Class subject lists
// ---------------------------------------------------------------------------
// The school's canonical subject lists. Creche / Nursery 1 use the Nursery 1
// list; Pre-Nursery adds Nature Studies; Nursery 2 adds Digital Technology and
// Nature Studies; Nursery 3 adds Quantitative Reasoning, Verbal Reasoning and
// Abacus; Year 1-6 all share the primary list.
const NURSERY_1_SUBJECTS = [
  'Phonics',
  'Literacy',
  'Spelling/Dictation',
  'Hand Writing',
  'Numeracy',
  'Painting/Drawing',
  'Practical life',
  'Creative Arts',
  'Science',
  'Social Habit/Studies',
  'Health Habit/PHE',
  'General Knowledge',
  'Christ. Rel. Know.',
  'Rhymes',
  'Igbo'
];

const PRE_NURSERY_SUBJECTS = [
  ...NURSERY_1_SUBJECTS,
  'Nature Studies'
];

// Numeric examination subjects recorded for Pre-Nursery alongside the
// developmental checklist. Each subject is marked out of 100.
export const PRE_NURSERY_SCORE_SUBJECTS = [
  'Numeracy',
  'Literacy',
  'Practical life',
  'Nature Studies',
  'Rhymes',
  'Creative Arts',
  'Hand Writing'
];

const NURSERY_2_SUBJECTS = [
  ...NURSERY_1_SUBJECTS,
  'Digital Technology',
  'Nature Studies'
];

const NURSERY_3_SUBJECTS = [
  ...NURSERY_2_SUBJECTS,
  'Quantitative Reasoning',
  'Verbal Reasoning',
  'Abacus'
];

const PRIMARY_SUBJECTS = [
  'Mathematics/Quant.',
  'English Studies/Verbal',
  'Igbo',
  'Spelling/Dict.',
  'Hand Writing',
  'Basic Science & Tech',
  'Vocational Studies',
  'Agricultural Science',
  'ICT',
  'French',
  'CRS',
  'Social Studies',
  'Cultural/Creative Arts/Drawing',
  'PHE',
  'Phonics',
  'Music',
  'Civic Education',
  'Home Economics',
  'Verbal Reasoning',
  'Quantitative Reasoning',
  'STEM/Coding',
  'Abacus'
];

export const schoolSubjects = {
  creche: NURSERY_1_SUBJECTS,
  prenursery1: PRE_NURSERY_SUBJECTS,
  prenursery2: PRE_NURSERY_SUBJECTS,
  'pre-nursery1': PRE_NURSERY_SUBJECTS,
  'pre-nursery2': PRE_NURSERY_SUBJECTS,
  nursery: NURSERY_1_SUBJECTS,
  nursery1: NURSERY_1_SUBJECTS,
  nursery2: NURSERY_2_SUBJECTS,
  nursery3: NURSERY_3_SUBJECTS,
  year1: PRIMARY_SUBJECTS,
  year2: PRIMARY_SUBJECTS,
  year3: PRIMARY_SUBJECTS,
  year4: PRIMARY_SUBJECTS,
  year5: PRIMARY_SUBJECTS,
  year6: PRIMARY_SUBJECTS
};

// Resolve the subjects actually taught in a class label. Every surface that
// offers a subject picker (results, CBT, staff assignments, lesson plans) must
// filter through this instead of flattening schoolSubjects, so a Nursery 1
// teacher is never offered Abacus and a Year 4 teacher never Painting/Drawing.
// Returns [] for labels outside the known set.
export function subjectsForClass(className) {
  const key = String(className || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!key) return [];
  if (key.includes('creche')) return schoolSubjects.creche.slice();
  if (key.includes('prenursery')) return schoolSubjects.prenursery1.slice();
  if (key.includes('nursery')) {
    if (key.includes('nursery3')) return schoolSubjects.nursery3.slice();
    if (key.includes('nursery2')) return schoolSubjects.nursery2.slice();
    return schoolSubjects.nursery1.slice();
  }
  const m = key.match(/year(\d+)/);
  if (m) return (schoolSubjects[`year${Number(m[1])}`] || []).slice();
  return [];
}

// Stable key for a class label ("Nursery 2" -> "nursery2", "Pre-Nursery 1" ->
// "prenursery1"), used where a schoolSubjects entry is needed directly.
export function classSubjectKey(className) {
  const key = String(className || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!key) return '';
  if (key.includes('creche')) return 'creche';
  if (key.includes('prenursery')) return 'prenursery1';
  if (key.includes('nursery')) {
    if (key.includes('nursery3')) return 'nursery3';
    if (key.includes('nursery2')) return 'nursery2';
    return 'nursery1';
  }
  const m = key.match(/year(\d+)/);
  return m ? `year${Number(m[1])}` : key;
}

// ---------------------------------------------------------------------------
// Pre-Nursery developmental assessment
// ---------------------------------------------------------------------------
// Pre-Nursery (PreNursery1 / PreNursery2) uses the developmental checklist
// below plus the 100-mark examination subjects in PRE_NURSERY_SCORE_SUBJECTS.
export const PRE_NURSERY_RATINGS = [
  { code: 'EM', label: 'Emerging (EM)' },
  { code: 'DAE', label: 'Development as expected (DAE)' },
  { code: 'DAX', label: 'Development above expectation (DAX)' },
  { code: 'EST', label: 'Establish (EST)' }
];

export const PRE_NURSERY_CHECKLIST = [
  {
    title: 'EXERCISES OF PRACTICAL LIFE',
    sections: [
      {
        title: 'Independence',
        items: [
          { id: 'pn-ind-1', label: 'has settled into school environment' },
          { id: 'pn-ind-2', label: 'can feed self' },
          { id: 'pn-ind-3', label: 'toilet management' },
          { id: 'pn-ind-4', label: 'can choose and complete activity' },
          { id: 'pn-ind-5', label: 'can dress and undress self' },
          { id: 'pn-ind-6', label: 'can walk with little or no assistance' },
          { id: 'pn-ind-7', label: 'coordination' }
        ]
      },
      {
        title: 'Fine Motor Skills',
        items: [
          { id: 'pn-fine-1', label: 'can hold crayon correctly' },
          { id: 'pn-fine-2', label: 'can hold pencil correctly' },
          { id: 'pn-fine-3', label: 'can carry materials' },
          { id: 'pn-fine-4', label: 'can roll/fold floor/table mat' },
          { id: 'pn-fine-5', label: 'can carry and tuck in chair' },
          { id: 'pn-fine-6', label: 'can build blacks and prisms in sequence' },
          { id: 'pn-fine-7', label: 'can pour without spillage' },
          { id: 'pn-fine-8', label: 'can transfer with spoon without spillage' },
          { id: 'pn-fine-9', label: 'can thread large beads' },
          { id: 'pn-fine-10', label: 'can manipulate puzzles and arrange correctly' },
          { id: 'pn-fine-11', label: 'can open and close boxes and bottles' },
          { id: 'pn-fine-12', label: 'can turn pages without pouring' },
          { id: 'pn-fine-13', label: 'can turn taps on and off' }
        ]
      },
      {
        title: 'Gross Motor Skills',
        items: [
          { id: 'pn-gross-1', label: 'can jump' },
          { id: 'pn-gross-2', label: 'can run' },
          { id: 'pn-gross-3', label: 'can catch and throw a ball' },
          { id: 'pn-gross-4', label: 'can climb up and come downstairs without assistance' },
          { id: 'pn-gross-5', label: 'can do classroom cleaning activity' },
          { id: 'pn-gross-6', label: 'can walk on the line (balancing exercise)' },
          { id: 'pn-gross-7', label: 'with bean bag on head', sub: true },
          { id: 'pn-gross-8', label: 'carrying objects in hand', sub: true }
        ]
      },
      {
        title: 'Concentration',
        items: [
          { id: 'pn-conc-1', label: 'can engage in activity for more than five minutes' },
          { id: 'pn-conc-2', label: 'can work independently without distraction' },
          { id: 'pn-conc-3', label: 'can concentrate in group discussion' }
        ]
      },
      {
        title: 'Order',
        items: [
          { id: 'pn-order-1', label: 'can put personal belongings in allocated places' },
          { id: 'pn-order-2', label: 'can replace materials back to shelves' },
          { id: 'pn-order-3', label: 'can use materials correctly' },
          { id: 'pn-order-4', label: 'follows groups room routines' }
        ]
      }
    ]
  }
];

// Flat view for result entry, loading and previews.
export const PRE_NURSERY_ITEMS = PRE_NURSERY_CHECKLIST.flatMap((category) =>
  category.sections.flatMap((section) =>
    section.items.map((item) => ({
      id: item.id,
      label: item.label,
      category: category.title,
      section: section.title,
      sub: !!item.sub
    }))
  )
);

export function isPreNurseryClass(classNameOrLevel) {
  const key = String(classNameOrLevel || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  return key.includes('prenursery');
}

export function isPreNurseryScoreSubject(subjectName) {
  const canonical = normalizeSubjectName(subjectName, 'PreNursery1');
  return PRE_NURSERY_SCORE_SUBJECTS.includes(canonical);
}

export function preNurseryRatingLabel(code) {
  const normalized = normalizePreNurseryRating(code);
  const found = PRE_NURSERY_RATINGS.find((rating) => rating.code === normalized);
  return found ? found.label : '';
}

export function normalizePreNurseryRating(value) {
  const raw = String(value || '').trim().toUpperCase();
  if (!raw) return '';
  for (const rating of PRE_NURSERY_RATINGS) {
    if (raw === rating.code || raw === rating.label.toUpperCase()) return rating.code;
  }
  if (raw.includes('ABOVE EXPECTATION')) return 'DAX';
  if (raw.includes('AS EXPECTED')) return 'DAE';
  if (raw.includes('EMERGING')) return 'EM';
  if (raw.includes('ESTABLISH')) return 'EST';
  return '';
}

// ---------------------------------------------------------------------------
// Grading
// ---------------------------------------------------------------------------
// "nursery" = Creche / Pre-Nursery / Nursery; "primary" = Year 1-6. Secondary
// bands are retained so legacy Year 7+ rows still grade sensibly.
const CLASS_LEVELS = new Set(['nursery', 'primary', 'secondary']);

export function getClassLevelGroup(classNameOrLevel) {
  const raw = String(classNameOrLevel || '').trim().toLowerCase();
  if (CLASS_LEVELS.has(raw)) return raw;
  const key = raw.replace(/[^a-z0-9]/g, '');
  if (!key) return 'primary';
  if (key.includes('creche') || key.includes('prenursery') || key.includes('nursery')) {
    return 'nursery';
  }
  const m = key.match(/year(\d+)/);
  if (m) return Number(m[1]) >= 7 ? 'secondary' : 'primary';
  return 'primary';
}

// Grade a score that is already on the 100-point scale (or a percentage).
export function determineGrade(score, classNameOrLevel) {
  const total = Number(score);
  const value = Number.isFinite(total) ? total : 0;
  const level = getClassLevelGroup(classNameOrLevel);

  if (level === 'secondary') {
    if (value >= 96) return 'A+';
    if (value >= 86) return 'A';
    if (value >= 80) return 'B+';
    if (value >= 70) return 'B';
    if (value >= 66) return 'C+';
    if (value >= 56) return 'C';
    if (value >= 46) return 'D';
    return 'E';
  }

  // Nursery and Primary (Year 1-6) share the same scale:
  // A = 80-100 EXCELLENT, B+ = 70-79 VERY GOOD, B = 60-69 GOOD,
  // C = 50-59 FAIR, D = 40-49 WEAK, E = 0-39 FAILED
  if (value >= 80) return 'A';
  if (value >= 70) return 'B+';
  if (value >= 60) return 'B';
  if (value >= 50) return 'C';
  if (value >= 40) return 'D';
  return 'E';
}

// Midterm scores are out of 20. Convert to a percentage so the same class
// bands apply to both the 20-mark midterm and the 100-mark term result.
export function calculateMidtermGrade(score, classNameOrLevel) {
  const raw = Number(score);
  const value = Number.isFinite(raw) ? raw : 0;
  const percentage = Math.max(0, Math.min(100, (value / 20) * 100));
  return determineGrade(percentage, classNameOrLevel);
}

// Exact remark printed for a grade in a class.
export function getGradeRemark(grade, classNameOrLevel) {
  const level = getClassLevelGroup(classNameOrLevel);
  const remarks = GRADE_REMARKS_BY_LEVEL[level] || {};
  return remarks[grade] || '';
}

// ---------------------------------------------------------------------------
// Marking scheme
// ---------------------------------------------------------------------------
// Nursery (Creche / Pre-Nursery / Nursery 1-3) sits one 100-mark examination:
// there is no continuous assessment and no midterm test. Every other class
// keeps CA 20 + Midterm Test 20 + Examination 60 = 100.
export function getScoreScheme(classNameOrLevel) {
  const level = getClassLevelGroup(classNameOrLevel);
  if (level === 'nursery') {
    return {
      level,
      hasCA: false,
      hasMidterm: false,
      max: { test: 0, midtermScore: 0, examination: 100 },
      totalMax: 100,
    };
  }
  return {
    level,
    hasCA: true,
    hasMidterm: true,
    max: { test: 20, midtermScore: 20, examination: 60 },
    totalMax: 100,
  };
}

// Ceiling for one result column in this class (0 = column does not apply).
export function scoreMaxFor(classNameOrLevel, field) {
  const max = getScoreScheme(classNameOrLevel).max[field];
  return max === undefined ? 0 : max;
}

// Sum of the columns that actually count for this class. Nursery totals come
// from the examination alone, even when a legacy row still carries CA or a
// midterm score.
export function computeSubjectTotal(subjectScores, classNameOrLevel) {
  const scheme = getScoreScheme(classNameOrLevel);
  const scores = subjectScores || {};
  const num = (value) => {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };
  if (!scheme.hasCA) return num(scores.examination);
  return num(scores.test) + num(scores.midtermScore) + num(scores.examination);
}
