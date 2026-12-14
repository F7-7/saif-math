/**
 * Data transcribed from the textbook, lesson 2-4 (pages 83–89).
 * Every matrix and system below was read visually from the scanned pages.
 * Values are kept as strings so they go straight into the exact Rational engine.
 */

export type M2 = [[string, string], [string, string]];
export type M3 = [[string, string, string], [string, string, string], [string, string, string]];

export interface BookSystem {
  coeffs: string[][];
  rhs: string[];
  vars: string[];
}

export const LESSON = {
  number: '2-4',
  titleAr: 'المحدِّدات وقاعدة كرامر',
  titleEn: "Determinants & Cramer's Rule",
  student: 'سيف وليد عيسى عواد',
  subject: 'الرياضيات',
  grade: 'الصف الثاني الثانوي',
  pages: '83–89',
};

/** p.83 — key concept example */
export const KEY_CONCEPT_2X2: M2 = [
  ['4', '5'],
  ['-3', '6'],
];

/** p.83 — Example 1 */
export const EXAMPLE_1A: M2 = [
  ['5', '-4'],
  ['8', '9'],
];
export const EXAMPLE_1B: M2 = [
  ['0', '6'],
  ['4', '-11'],
];

/** p.83 — Check your understanding 1A, 1B */
export const CHECK_1A: M2 = [
  ['-6', '-7'],
  ['10', '8'],
];
export const CHECK_1B: M2 = [
  ['7', '5'],
  ['9', '-4'],
];

/** p.84 — Example 2 */
export const EXAMPLE_2: M3 = [
  ['4', '-8', '3'],
  ['-3', '2', '6'],
  ['-4', '5', '9'],
];

/** p.85 — Check your understanding 2A, 2B */
export const CHECK_2A: M3 = [
  ['-5', '9', '4'],
  ['-2', '-1', '5'],
  ['-4', '6', '2'],
];
export const CHECK_2B: M3 = [
  ['-8', '-4', '4'],
  ['0', '-5', '-8'],
  ['3', '4', '1'],
];

/** p.85 — key concept figure: triangle with vertices (-4,3), (3,1), (-2,-2) */
export const KEY_CONCEPT_TRIANGLE: [string, string][] = [
  ['-4', '3'],
  ['3', '1'],
  ['-2', '-2'],
];

/** p.85 — Example 3 (triangle area, coordinates in km) */
export const EXAMPLE_3: [string, string][] = [
  ['0', '0'],
  ['4', '12'],
  ['-2', '8'],
];

/** p.86 — Check 3 (maps): points, each unit = 0.5 km */
export const CHECK_3 = {
  points: [
    ['11', '9'],
    ['6', '4'],
    ['3', '15'],
  ] as [string, string][],
  unitKm: '0.5',
};

/** p.86 — Example 4 */
export const EXAMPLE_4: BookSystem = {
  coeffs: [
    ['5', '-6'],
    ['3', '4'],
  ],
  rhs: ['15', '-29'],
  vars: ['x', 'y'],
};

/** p.87 — Check 4A, 4B */
export const CHECK_4A: BookSystem = {
  coeffs: [
    ['7', '3'],
    ['-5', '-7'],
  ],
  rhs: ['37', '-41'],
  vars: ['x', 'y'],
};
export const CHECK_4B: BookSystem = {
  coeffs: [
    ['8', '-5'],
    ['9', '7'],
  ],
  rhs: ['70', '3'],
  vars: ['x', 'y'],
};

/** p.87 — Example 5 */
export const EXAMPLE_5: BookSystem = {
  coeffs: [
    ['4', '5', '-6'],
    ['3', '-2', '7'],
    ['7', '-6', '-8'],
  ],
  rhs: ['-14', '47', '15'],
  vars: ['x', 'y', 'z'],
};

/** p.88 — Check 5A, 5B */
export const CHECK_5A: BookSystem = {
  coeffs: [
    ['3', '5', '2'],
    ['-4', '3', '-5'],
    ['5', '4', '-7'],
  ],
  rhs: ['-7', '-19', '-15'],
  vars: ['x', 'y', 'z'],
};
export const CHECK_5B: BookSystem = {
  coeffs: [
    ['6', '5', '2'],
    ['-1', '3', '7'],
    ['5', '-7', '-3'],
  ],
  rhs: ['-1', '12', '-52'],
  vars: ['x', 'y', 'z'],
};

/* ---------------- Exercises (تأكد — p.88, تدرب وحل المسائل — p.89) ---------------- */

export const EX_DET: Record<number, M2 | M3> = {
  1: [
    ['8', '6'],
    ['5', '7'],
  ],
  2: [
    ['-6', '-6'],
    ['8', '10'],
  ],
  3: [
    ['-4', '12'],
    ['9', '5'],
  ],
  4: [
    ['16', '-10'],
    ['-8', '5'],
  ],
  5: [
    ['3', '-2', '2'],
    ['-4', '2', '-5'],
    ['-3', '1', '4'],
  ],
  6: [
    ['2', '-3', '5'],
    ['-4', '6', '-2'],
    ['4', '-1', '-6'],
  ],
  7: [
    ['8', '4', '0'],
    ['-2', '-6', '-1'],
    ['5', '-3', '6'],
  ],
  8: [
    ['-5', '-3', '4'],
    ['-2', '-4', '-3'],
    ['8', '-2', '4'],
  ],
  9: [
    ['8', '3', '4'],
    ['2', '4', '2'],
    ['1', '6', '5'],
  ],
  10: [
    ['-4', '3', '0'],
    ['1', '5', '-2'],
    ['-1', '-8', '-3'],
  ],
  16: [
    ['-7', '12'],
    ['5', '6'],
  ],
  17: [
    ['-8', '-9'],
    ['11', '12'],
  ],
  18: [
    ['-5', '8'],
    ['-6', '-7'],
  ],
  19: [
    ['3', '5', '-2'],
    ['-1', '-4', '6'],
    ['-6', '-2', '5'],
  ],
  20: [
    ['2', '0', '-6'],
    ['-3', '-4', '-5'],
    ['-2', '5', '8'],
  ],
  21: [
    ['-5', '-1', '-2'],
    ['1', '8', '4'],
    ['0', '-6', '9'],
  ],
};

export const EX_SYS: Record<number, BookSystem> = {
  12: { coeffs: [['4', '-5'], ['3', '8']], rhs: ['39', '-6'], vars: ['x', 'y'] },
  13: { coeffs: [['10', '-7'], ['6', '5']], rhs: ['-59', '-63'], vars: ['c', 'd'] },
  14: {
    coeffs: [['4', '-2', '7'], ['5', '3', '-5'], ['-7', '-8', '-3']],
    rhs: ['26', '-50', '49'],
    vars: ['x', 'y', 'z'],
  },
  15: {
    coeffs: [['6', '-5', '2'], ['-5', '-3', '-8'], ['-3', '8', '-5']],
    rhs: ['-49', '-22', '55'],
    vars: ['x', 'y', 'z'],
  },
  23: { coeffs: [['6', '-5'], ['-7', '3']], rhs: ['73', '-71'], vars: ['x', 'y'] },
  24: { coeffs: [['10', '-3'], ['3', '8']], rhs: ['-34', '-28'], vars: ['a', 'b'] },
  25: {
    coeffs: [['5', '-4', '6'], ['-4', '6', '3'], ['6', '3', '7']],
    rhs: ['58', '-13', '53'],
    vars: ['x', 'y', 'z'],
  },
  26: {
    coeffs: [['8', '-4', '7'], ['5', '6', '3'], ['3', '7', '-8']],
    rhs: ['34', '-21', '-85'],
    vars: ['x', 'y', 'z'],
  },
  28: {
    coeffs: [['3', '-5', '-9'], ['4', '0', '-3'], ['-5', '-4', '-2']],
    rhs: ['17', '31', '-42'],
    vars: ['a', 'b', 'c'],
  },
  29: {
    coeffs: [['7', '8', '9'], ['-6', '7', '-5'], ['4', '5', '-2']],
    rhs: ['-149', '54', '-44'],
    vars: ['x', 'y', 'z'],
  },
};

/** Q22 (archaeology): whale bones at (5,9), (4,7), (0,3); coordinates in metres. */
export const EX_22: [string, string][] = [
  ['5', '9'],
  ['4', '7'],
  ['0', '3'],
];

/**
 * Q27 (school trip): 615 km in 7 h, 105 km/h on the highway, 45 km/h in cities.
 * Let x = hours on the highway, y = hours in cities:  x + y = 7,  105x + 45y = 615.
 */
export const EX_27: BookSystem = {
  coeffs: [['1', '1'], ['105', '45']],
  rhs: ['7', '615'],
  vars: ['x', 'y'],
};

/**
 * Q30 (paint cans): small 1.15, medium 1.75, large 2.25 riyal.
 * small = 2 × medium, total 1385 cans, total cost 2238.75 riyal.
 * Unknowns s, m, l:   s − 2m = 0,   s + m + l = 1385,   1.15s + 1.75m + 2.25l = 2238.75
 */
export const EX_30: BookSystem = {
  coeffs: [['1', '-2', '0'], ['1', '1', '1'], ['1.15', '1.75', '2.25']],
  rhs: ['0', '1385', '2238.75'],
  vars: ['s', 'm', 'l'],
};
