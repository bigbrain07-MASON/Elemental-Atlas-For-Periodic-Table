export interface IsotopeEntry {
  massNumber: number;
  halfLife: string;
  decayMode: string;
  abundance?: string;
  isStable: boolean;
}

export interface ElementIsotopeProfile {
  knownIsotopesCount: number;
  stableIsotopesCount: number;
  notableIsotopes: IsotopeEntry[];
}

function stable(massNumber: number, abundance: string): IsotopeEntry {
  return {
    massNumber,
    halfLife: 'Stable',
    decayMode: '—',
    abundance,
    isStable: true,
  };
}

function radio(
  massNumber: number,
  halfLife: string,
  decayMode: string,
  abundance = 'Synthetic'
): IsotopeEntry {
  return {
    massNumber,
    halfLife,
    decayMode,
    abundance,
    isStable: false,
  };
}

export const ELEMENT_ISOTOPES: Record<number, ElementIsotopeProfile> = {
  1: {
    knownIsotopesCount: 7,
    stableIsotopesCount: 2,
    notableIsotopes: [
      stable(1, '99.985%'),
      stable(2, '0.015%'),
      radio(3, '12.32 yr', 'β⁻', 'Trace'),
    ],
  },
  2: {
    knownIsotopesCount: 9,
    stableIsotopesCount: 2,
    notableIsotopes: [
      stable(3, '0.0002%'),
      stable(4, '99.9998%'),
      radio(6, '806.9 ms', 'β⁻'),
    ],
  },
  3: {
    knownIsotopesCount: 11,
    stableIsotopesCount: 2,
    notableIsotopes: [
      stable(6, '7.59%'),
      stable(7, '92.41%'),
      radio(8, '839.9 ms', 'β⁻'),
      radio(11, '8.75 ms', 'β⁻, β⁻n'),
    ],
  },
  4: {
    knownIsotopesCount: 12,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(7, '53.22 d', 'ε', 'Trace'),
      stable(9, '100%'),
      radio(10, '1.39×10⁶ yr', 'β⁻', 'Trace'),
    ],
  },
  5: {
    knownIsotopesCount: 14,
    stableIsotopesCount: 2,
    notableIsotopes: [
      radio(8, '770 ms', 'β⁺'),
      stable(10, '19.9%'),
      stable(11, '80.1%'),
      radio(12, '20.20 ms', 'β⁻'),
    ],
  },
  6: {
    knownIsotopesCount: 15,
    stableIsotopesCount: 2,
    notableIsotopes: [
      radio(11, '20.34 min', 'β⁺ / ε'),
      stable(12, '98.93%'),
      stable(13, '1.07%'),
      radio(14, '5,730 yr', 'β⁻', 'Trace'),
    ],
  },
  7: {
    knownIsotopesCount: 16,
    stableIsotopesCount: 2,
    notableIsotopes: [
      radio(13, '9.965 min', 'β⁺'),
      stable(14, '99.636%'),
      stable(15, '0.364%'),
      radio(16, '7.13 s', 'β⁻'),
    ],
  },
  8: {
    knownIsotopesCount: 17,
    stableIsotopesCount: 3,
    notableIsotopes: [
      radio(15, '122.24 s', 'β⁺ / ε'),
      stable(16, '99.757%'),
      stable(17, '0.038%'),
      stable(18, '0.205%'),
    ],
  },
  9: {
    knownIsotopesCount: 18,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(18, '109.77 min', 'β⁺ / ε'),
      stable(19, '100%'),
      radio(20, '11.16 s', 'β⁻'),
    ],
  },
  10: {
    knownIsotopesCount: 20,
    stableIsotopesCount: 3,
    notableIsotopes: [
      stable(20, '90.48%'),
      stable(21, '0.27%'),
      stable(22, '9.25%'),
      radio(24, '3.38 min', 'β⁻'),
    ],
  },
  11: {
    knownIsotopesCount: 22,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(22, '2.602 yr', 'β⁺ / ε', 'Trace'),
      stable(23, '100%'),
      radio(24, '14.96 h', 'β⁻', 'Trace'),
    ],
  },
  12: {
    knownIsotopesCount: 22,
    stableIsotopesCount: 3,
    notableIsotopes: [
      stable(24, '78.99%'),
      stable(25, '10.00%'),
      stable(26, '11.01%'),
      radio(28, '20.91 h', 'β⁻'),
    ],
  },
  13: {
    knownIsotopesCount: 23,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(26, '7.17×10⁵ yr', 'β⁺ / ε', 'Trace'),
      stable(27, '100%'),
      radio(28, '2.245 min', 'β⁻'),
    ],
  },
  14: {
    knownIsotopesCount: 23,
    stableIsotopesCount: 3,
    notableIsotopes: [
      stable(28, '92.22%'),
      stable(29, '4.69%'),
      stable(30, '3.09%'),
      radio(31, '2.62 h', 'β⁻'),
      radio(32, '153 yr', 'β⁻', 'Trace'),
    ],
  },
  15: {
    knownIsotopesCount: 24,
    stableIsotopesCount: 1,
    notableIsotopes: [
      stable(31, '100%'),
      radio(32, '14.26 d', 'β⁻', 'Trace'),
      radio(33, '25.35 d', 'β⁻', 'Trace'),
    ],
  },
  16: {
    knownIsotopesCount: 24,
    stableIsotopesCount: 4,
    notableIsotopes: [
      stable(32, '94.99%'),
      stable(33, '0.75%'),
      stable(34, '4.25%'),
      radio(35, '87.37 d', 'β⁻', 'Trace'),
      stable(36, '0.01%'),
    ],
  },
  17: {
    knownIsotopesCount: 25,
    stableIsotopesCount: 2,
    notableIsotopes: [
      stable(35, '75.76%'),
      radio(36, '3.01×10⁵ yr', 'β⁻ / ε', 'Trace'),
      stable(37, '24.24%'),
    ],
  },
  18: {
    knownIsotopesCount: 26,
    stableIsotopesCount: 3,
    notableIsotopes: [
      stable(36, '0.334%'),
      stable(38, '0.063%'),
      radio(39, '269 yr', 'β⁻', 'Trace'),
      stable(40, '99.604%'),
    ],
  },
  19: {
    knownIsotopesCount: 26,
    stableIsotopesCount: 2,
    notableIsotopes: [
      stable(39, '93.258%'),
      radio(40, '1.248×10⁹ yr', 'β⁻ / ε', '0.0117%'),
      stable(41, '6.730%'),
      radio(42, '12.36 h', 'β⁻'),
    ],
  },
  20: {
    knownIsotopesCount: 26,
    stableIsotopesCount: 5,
    notableIsotopes: [
      stable(40, '96.941%'),
      radio(41, '9.94×10⁴ yr', 'ε', 'Trace'),
      stable(42, '0.647%'),
      stable(43, '0.135%'),
      stable(44, '2.086%'),
      stable(46, '0.004%'),
      radio(48, '6.4×10¹⁹ yr', '2β⁻', '0.187%'),
    ],
  },
  21: {
    knownIsotopesCount: 27,
    stableIsotopesCount: 1,
    notableIsotopes: [
      stable(45, '100%'),
      radio(46, '83.79 d', 'β⁻'),
      radio(47, '3.35 d', 'β⁻'),
    ],
  },
  22: {
    knownIsotopesCount: 27,
    stableIsotopesCount: 5,
    notableIsotopes: [
      radio(44, '60.0 yr', 'ε'),
      stable(46, '8.25%'),
      stable(47, '7.44%'),
      stable(48, '73.72%'),
      stable(49, '5.41%'),
      stable(50, '5.18%'),
    ],
  },
  23: {
    knownIsotopesCount: 27,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(49, '330 d', 'ε'),
      radio(50, '2.71×10¹⁷ yr', 'β⁺ / β⁻', '0.25%'),
      stable(51, '99.75%'),
    ],
  },
  24: {
    knownIsotopesCount: 28,
    stableIsotopesCount: 4,
    notableIsotopes: [
      stable(50, '4.345%'),
      radio(51, '27.70 d', 'ε'),
      stable(52, '83.789%'),
      stable(53, '9.501%'),
      stable(54, '2.365%'),
    ],
  },
  25: {
    knownIsotopesCount: 27,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(53, '3.7×10⁶ yr', 'ε', 'Trace'),
      radio(54, '312.2 d', 'ε'),
      stable(55, '100%'),
    ],
  },
  26: {
    knownIsotopesCount: 30,
    stableIsotopesCount: 4,
    notableIsotopes: [
      stable(54, '5.845%'),
      radio(55, '2.737 yr', 'ε'),
      stable(56, '91.754%'),
      stable(57, '2.119%'),
      stable(58, '0.282%'),
      radio(60, '2.62×10⁶ yr', 'β⁻', 'Trace'),
    ],
  },
  27: {
    knownIsotopesCount: 30,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(57, '271.74 d', 'ε'),
      stable(59, '100%'),
      radio(60, '5.271 yr', 'β⁻'),
    ],
  },
  28: {
    knownIsotopesCount: 31,
    stableIsotopesCount: 5,
    notableIsotopes: [
      stable(58, '68.077%'),
      radio(59, '7.6×10⁴ yr', 'ε', 'Trace'),
      stable(60, '26.223%'),
      stable(61, '1.140%'),
      stable(62, '3.635%'),
      radio(63, '101.2 yr', 'β⁻'),
      stable(64, '0.926%'),
    ],
  },
  29: {
    knownIsotopesCount: 29,
    stableIsotopesCount: 2,
    notableIsotopes: [
      stable(63, '69.15%'),
      radio(64, '12.70 h', 'β⁺ / β⁻'),
      stable(65, '30.85%'),
      radio(67, '61.83 h', 'β⁻'),
    ],
  },
  30: {
    knownIsotopesCount: 32,
    stableIsotopesCount: 5,
    notableIsotopes: [
      stable(64, '49.17%'),
      radio(65, '243.9 d', 'ε / β⁺'),
      stable(66, '27.73%'),
      stable(67, '4.04%'),
      stable(68, '18.45%'),
      stable(70, '0.61%'),
    ],
  },
  31: {
    knownIsotopesCount: 31,
    stableIsotopesCount: 2,
    notableIsotopes: [
      radio(67, '3.261 d', 'ε'),
      radio(68, '67.71 min', 'β⁺ / ε'),
      stable(69, '60.108%'),
      stable(71, '39.892%'),
    ],
  },
  32: {
    knownIsotopesCount: 32,
    stableIsotopesCount: 4,
    notableIsotopes: [
      radio(68, '270.95 d', 'ε'),
      stable(70, '20.57%'),
      stable(72, '27.45%'),
      stable(73, '7.75%'),
      stable(74, '36.50%'),
      radio(76, '1.92×10²¹ yr', '2β⁻', '7.73%'),
    ],
  },
  33: {
    knownIsotopesCount: 33,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(73, '80.30 d', 'ε'),
      radio(74, '17.77 d', 'β⁺ / β⁻'),
      stable(75, '100%'),
      radio(76, '26.24 h', 'β⁻'),
    ],
  },
  34: {
    knownIsotopesCount: 34,
    stableIsotopesCount: 5,
    notableIsotopes: [
      stable(74, '0.89%'),
      stable(76, '9.37%'),
      stable(77, '7.63%'),
      stable(78, '23.77%'),
      radio(79, '3.27×10⁵ yr', 'β⁻', 'Trace'),
      stable(80, '49.61%'),
      radio(82, '8.76×10¹⁹ yr', '2β⁻', '8.73%'),
    ],
  },
  35: {
    knownIsotopesCount: 32,
    stableIsotopesCount: 2,
    notableIsotopes: [
      radio(77, '57.04 h', 'ε / β⁺'),
      stable(79, '50.69%'),
      stable(81, '49.31%'),
      radio(82, '35.28 h', 'β⁻'),
    ],
  },
  36: {
    knownIsotopesCount: 34,
    stableIsotopesCount: 5,
    notableIsotopes: [
      radio(78, '9.2×10²¹ yr', '2ε', '0.355%'),
      stable(80, '2.286%'),
      radio(81, '2.29×10⁵ yr', 'ε', 'Trace'),
      stable(82, '11.593%'),
      stable(83, '11.500%'),
      stable(84, '56.987%'),
      radio(85, '10.76 yr', 'β⁻', 'Trace'),
      stable(86, '17.279%'),
    ],
  },
  37: {
    knownIsotopesCount: 34,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(82, '1.258 min', 'β⁺ / ε'),
      stable(85, '72.17%'),
      radio(87, '4.97×10¹⁰ yr', 'β⁻', '27.83%'),
    ],
  },
  38: {
    knownIsotopesCount: 35,
    stableIsotopesCount: 4,
    notableIsotopes: [
      stable(84, '0.56%'),
      stable(86, '9.86%'),
      stable(87, '7.00%'),
      stable(88, '82.58%'),
      radio(89, '50.57 d', 'β⁻'),
      radio(90, '28.91 yr', 'β⁻', 'Trace'),
    ],
  },
  39: {
    knownIsotopesCount: 34,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(88, '106.63 d', 'ε / β⁺'),
      stable(89, '100%'),
      radio(90, '64.05 h', 'β⁻', 'Trace'),
    ],
  },
  40: {
    knownIsotopesCount: 36,
    stableIsotopesCount: 4,
    notableIsotopes: [
      stable(90, '51.45%'),
      stable(91, '11.22%'),
      stable(92, '17.15%'),
      radio(93, '1.61×10⁶ yr', 'β⁻'),
      stable(94, '17.38%'),
      radio(96, '2.35×10¹⁹ yr', '2β⁻', '2.80%'),
    ],
  },
  41: {
    knownIsotopesCount: 35,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(92, '3.47×10⁷ yr', 'ε'),
      stable(93, '100%'),
      radio(94, '2.03×10⁴ yr', 'β⁻'),
    ],
  },
  42: {
    knownIsotopesCount: 35,
    stableIsotopesCount: 6,
    notableIsotopes: [
      stable(92, '14.65%'),
      stable(94, '9.19%'),
      stable(95, '15.87%'),
      stable(96, '16.67%'),
      stable(97, '9.58%'),
      stable(98, '24.29%'),
      radio(99, '65.94 h', 'β⁻'),
      radio(100, '7.07×10¹⁸ yr', '2β⁻', '9.74%'),
    ],
  },
  43: {
    knownIsotopesCount: 36,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(97, '4.21×10⁶ yr', 'ε'),
      radio(98, '4.2×10⁶ yr', 'β⁻'),
      radio(99, '2.11×10⁵ yr', 'β⁻', 'Trace'),
    ],
  },
  44: {
    knownIsotopesCount: 36,
    stableIsotopesCount: 7,
    notableIsotopes: [
      stable(96, '5.54%'),
      stable(98, '1.87%'),
      stable(99, '12.76%'),
      stable(100, '12.60%'),
      stable(101, '17.06%'),
      stable(102, '31.55%'),
      stable(104, '18.62%'),
      radio(106, '371.8 d', 'β⁻'),
    ],
  },
  45: {
    knownIsotopesCount: 36,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(101, '3.3 yr', 'ε'),
      radio(102, '207.3 d', 'ε / β⁻'),
      stable(103, '100%'),
    ],
  },
  46: {
    knownIsotopesCount: 37,
    stableIsotopesCount: 6,
    notableIsotopes: [
      stable(102, '1.02%'),
      stable(104, '11.14%'),
      stable(105, '22.33%'),
      stable(106, '27.33%'),
      radio(107, '6.5×10⁶ yr', 'β⁻'),
      stable(108, '26.46%'),
      stable(110, '11.72%'),
    ],
  },
  47: {
    knownIsotopesCount: 39,
    stableIsotopesCount: 2,
    notableIsotopes: [
      radio(105, '41.29 d', 'ε'),
      stable(107, '51.839%'),
      radio(108, '2.382 min', 'β⁻ / ε'),
      stable(109, '48.161%'),
      radio(110, '24.56 s', 'β⁻'),
    ],
  },
  48: {
    knownIsotopesCount: 38,
    stableIsotopesCount: 6,
    notableIsotopes: [
      stable(106, '1.25%'),
      stable(108, '0.89%'),
      radio(109, '461.9 d', 'ε'),
      stable(110, '12.49%'),
      stable(111, '12.80%'),
      stable(112, '24.13%'),
      radio(113, '8.04×10¹⁵ yr', 'β⁻', '12.22%'),
      stable(114, '28.73%'),
      radio(116, '2.69×10¹⁹ yr', '2β⁻', '7.49%'),
    ],
  },
  49: {
    knownIsotopesCount: 39,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(111, '2.805 d', 'ε'),
      stable(113, '4.28%'),
      radio(115, '4.41×10¹⁴ yr', 'β⁻', '95.72%'),
    ],
  },
  50: {
    knownIsotopesCount: 40,
    stableIsotopesCount: 10,
    notableIsotopes: [
      stable(112, '0.97%'),
      stable(114, '0.66%'),
      stable(115, '0.34%'),
      stable(116, '14.54%'),
      stable(117, '7.68%'),
      stable(118, '24.22%'),
      stable(119, '8.59%'),
      stable(120, '32.58%'),
      stable(122, '4.63%'),
      stable(124, '5.79%'),
      radio(126, '2.30×10⁵ yr', 'β⁻'),
    ],
  },
  51: {
    knownIsotopesCount: 38,
    stableIsotopesCount: 2,
    notableIsotopes: [
      stable(121, '57.21%'),
      stable(123, '42.79%'),
      radio(125, '2.759 yr', 'β⁻'),
    ],
  },
  52: {
    knownIsotopesCount: 39,
    stableIsotopesCount: 6,
    notableIsotopes: [
      stable(120, '0.09%'),
      stable(122, '2.55%'),
      stable(123, '0.89%'),
      stable(124, '4.74%'),
      stable(125, '7.07%'),
      stable(126, '18.84%'),
      radio(128, '2.2×10²⁴ yr', '2β⁻', '31.74%'),
      radio(130, '7.9×10²⁰ yr', '2β⁻', '34.08%'),
    ],
  },
  53: {
    knownIsotopesCount: 37,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(123, '13.22 h', 'ε'),
      radio(125, '59.40 d', 'ε'),
      stable(127, '100%'),
      radio(129, '1.57×10⁷ yr', 'β⁻', 'Trace'),
      radio(131, '8.025 d', 'β⁻'),
    ],
  },
  54: {
    knownIsotopesCount: 40,
    stableIsotopesCount: 7,
    notableIsotopes: [
      radio(124, '1.8×10²² yr', '2ε', '0.095%'),
      stable(126, '0.089%'),
      stable(128, '1.910%'),
      stable(129, '26.401%'),
      stable(130, '4.071%'),
      stable(131, '21.232%'),
      stable(132, '26.909%'),
      stable(134, '10.436%'),
      radio(136, '2.165×10²¹ yr', '2β⁻', '8.857%'),
    ],
  },
  55: {
    knownIsotopesCount: 40,
    stableIsotopesCount: 1,
    notableIsotopes: [
      stable(133, '100%'),
      radio(134, '2.065 yr', 'β⁻'),
      radio(135, '2.3×10⁶ yr', 'β⁻'),
      radio(137, '30.08 yr', 'β⁻'),
    ],
  },
  56: {
    knownIsotopesCount: 40,
    stableIsotopesCount: 6,
    notableIsotopes: [
      radio(130, '1.2×10²¹ yr', '2ε', '0.106%'),
      stable(132, '0.101%'),
      radio(133, '10.55 yr', 'ε'),
      stable(134, '2.417%'),
      stable(135, '6.592%'),
      stable(136, '7.854%'),
      stable(137, '11.232%'),
      stable(138, '71.698%'),
    ],
  },
  57: {
    knownIsotopesCount: 39,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(137, '6.0×10⁴ yr', 'ε'),
      radio(138, '1.02×10¹¹ yr', 'ε / β⁻', '0.089%'),
      stable(139, '99.911%'),
    ],
  },
  58: {
    knownIsotopesCount: 39,
    stableIsotopesCount: 4,
    notableIsotopes: [
      stable(136, '0.185%'),
      stable(138, '0.251%'),
      stable(140, '88.450%'),
      radio(141, '32.51 d', 'β⁻'),
      stable(142, '11.114%'),
      radio(144, '284.9 d', 'β⁻'),
    ],
  },
  59: {
    knownIsotopesCount: 39,
    stableIsotopesCount: 1,
    notableIsotopes: [
      stable(141, '100%'),
      radio(142, '19.12 h', 'β⁻'),
      radio(143, '13.57 d', 'β⁻'),
    ],
  },
  60: {
    knownIsotopesCount: 38,
    stableIsotopesCount: 5,
    notableIsotopes: [
      stable(142, '27.15%'),
      stable(143, '12.17%'),
      radio(144, '2.29×10¹⁵ yr', 'α', '23.80%'),
      stable(145, '8.29%'),
      stable(146, '17.19%'),
      stable(148, '5.76%'),
      radio(150, '9.3×10¹⁸ yr', '2β⁻', '5.64%'),
    ],
  },
  61: {
    knownIsotopesCount: 38,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(145, '17.7 yr', 'ε'),
      radio(146, '5.53 yr', 'ε / β⁻'),
      radio(147, '2.623 yr', 'β⁻', 'Trace'),
    ],
  },
  62: {
    knownIsotopesCount: 38,
    stableIsotopesCount: 5,
    notableIsotopes: [
      stable(144, '3.07%'),
      radio(147, '1.06×10¹¹ yr', 'α', '14.99%'),
      radio(148, '7×10¹⁵ yr', 'α', '11.24%'),
      stable(149, '13.82%'),
      stable(150, '7.38%'),
      stable(152, '26.75%'),
      stable(154, '22.75%'),
    ],
  },
  63: {
    knownIsotopesCount: 38,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(150, '36.9 yr', 'ε'),
      radio(151, '4.6×10¹⁸ yr', 'α', '47.81%'),
      radio(152, '13.52 yr', 'ε / β⁻'),
      stable(153, '52.19%'),
    ],
  },
  64: {
    knownIsotopesCount: 37,
    stableIsotopesCount: 6,
    notableIsotopes: [
      radio(152, '1.08×10¹⁴ yr', 'α', '0.20%'),
      stable(154, '2.18%'),
      stable(155, '14.80%'),
      stable(156, '20.47%'),
      stable(157, '15.65%'),
      stable(158, '24.84%'),
      stable(160, '21.86%'),
    ],
  },
  65: {
    knownIsotopesCount: 37,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(157, '71 yr', 'ε'),
      radio(158, '180 yr', 'ε / β⁻'),
      stable(159, '100%'),
      radio(160, '72.3 d', 'β⁻'),
    ],
  },
  66: {
    knownIsotopesCount: 37,
    stableIsotopesCount: 7,
    notableIsotopes: [
      stable(156, '0.056%'),
      stable(158, '0.095%'),
      stable(160, '2.329%'),
      stable(161, '18.889%'),
      stable(162, '25.475%'),
      stable(163, '24.896%'),
      stable(164, '28.260%'),
    ],
  },
  67: {
    knownIsotopesCount: 36,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(163, '4,570 yr', 'ε'),
      stable(165, '100%'),
      radio(166, '26.82 h', 'β⁻'),
    ],
  },
  68: {
    knownIsotopesCount: 36,
    stableIsotopesCount: 6,
    notableIsotopes: [
      stable(162, '0.139%'),
      stable(164, '1.601%'),
      stable(166, '33.503%'),
      stable(167, '22.869%'),
      stable(168, '26.978%'),
      radio(169, '9.39 d', 'β⁻'),
      stable(170, '14.910%'),
    ],
  },
  69: {
    knownIsotopesCount: 35,
    stableIsotopesCount: 1,
    notableIsotopes: [
      stable(169, '100%'),
      radio(170, '128.6 d', 'β⁻'),
      radio(171, '1.92 yr', 'β⁻'),
    ],
  },
  70: {
    knownIsotopesCount: 35,
    stableIsotopesCount: 7,
    notableIsotopes: [
      stable(168, '0.123%'),
      stable(170, '2.982%'),
      stable(171, '14.09%'),
      stable(172, '21.68%'),
      stable(173, '16.103%'),
      stable(174, '32.026%'),
      stable(176, '12.996%'),
    ],
  },
  71: {
    knownIsotopesCount: 35,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(174, '3.31 yr', 'ε'),
      stable(175, '97.401%'),
      radio(176, '3.76×10¹⁰ yr', 'β⁻', '2.599%'),
      radio(177, '6.647 d', 'β⁻'),
    ],
  },
  72: {
    knownIsotopesCount: 36,
    stableIsotopesCount: 5,
    notableIsotopes: [
      radio(174, '2.0×10¹⁵ yr', 'α', '0.16%'),
      stable(176, '5.26%'),
      stable(177, '18.60%'),
      stable(178, '27.28%'),
      stable(179, '13.62%'),
      stable(180, '35.08%'),
      radio(182, '8.90×10⁶ yr', 'β⁻'),
    ],
  },
  73: {
    knownIsotopesCount: 37,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(179, '1.82 yr', 'ε'),
      radio(180, '8.154 h', 'ε / β⁻', '0.012% (180m)'),
      stable(181, '99.988%'),
      radio(182, '114.74 d', 'β⁻'),
    ],
  },
  74: {
    knownIsotopesCount: 37,
    stableIsotopesCount: 4,
    notableIsotopes: [
      radio(180, '1.8×10¹⁸ yr', 'α', '0.12%'),
      radio(181, '121.2 d', 'ε'),
      stable(182, '26.50%'),
      stable(183, '14.31%'),
      stable(184, '30.64%'),
      stable(186, '28.43%'),
    ],
  },
  75: {
    knownIsotopesCount: 37,
    stableIsotopesCount: 1,
    notableIsotopes: [
      stable(185, '37.40%'),
      radio(186, '3.719 d', 'β⁻ / ε'),
      radio(187, '4.12×10¹⁰ yr', 'β⁻', '62.60%'),
    ],
  },
  76: {
    knownIsotopesCount: 37,
    stableIsotopesCount: 6,
    notableIsotopes: [
      stable(184, '0.02%'),
      radio(186, '2.0×10¹⁵ yr', 'α', '1.59%'),
      stable(187, '1.96%'),
      stable(188, '13.24%'),
      stable(189, '16.15%'),
      stable(190, '26.26%'),
      stable(192, '40.78%'),
    ],
  },
  77: {
    knownIsotopesCount: 37,
    stableIsotopesCount: 2,
    notableIsotopes: [
      stable(191, '37.3%'),
      radio(192, '73.83 d', 'β⁻ / ε'),
      stable(193, '62.7%'),
    ],
  },
  78: {
    knownIsotopesCount: 40,
    stableIsotopesCount: 5,
    notableIsotopes: [
      radio(190, '6.5×10¹¹ yr', 'α', '0.012%'),
      stable(192, '0.782%'),
      stable(194, '32.864%'),
      stable(195, '33.775%'),
      stable(196, '25.211%'),
      stable(198, '7.356%'),
    ],
  },
  79: {
    knownIsotopesCount: 37,
    stableIsotopesCount: 1,
    notableIsotopes: [
      radio(195, '186.01 d', 'ε'),
      stable(197, '100%'),
      radio(198, '2.694 d', 'β⁻'),
    ],
  },
  80: {
    knownIsotopesCount: 40,
    stableIsotopesCount: 7,
    notableIsotopes: [
      stable(196, '0.15%'),
      stable(198, '9.97%'),
      stable(199, '16.87%'),
      stable(200, '23.10%'),
      stable(201, '13.18%'),
      stable(202, '29.86%'),
      stable(204, '6.87%'),
    ],
  },
  81: {
    knownIsotopesCount: 41,
    stableIsotopesCount: 2,
    notableIsotopes: [
      radio(201, '3.042 d', 'ε'),
      stable(203, '29.52%'),
      radio(204, '3.783 yr', 'β⁻ / ε'),
      stable(205, '70.48%'),
    ],
  },
  82: {
    knownIsotopesCount: 43,
    stableIsotopesCount: 4,
    notableIsotopes: [
      stable(204, '1.4%'),
      stable(206, '24.1%'),
      stable(207, '22.1%'),
      stable(208, '52.4%'),
      radio(210, '22.20 yr', 'β⁻', 'Trace'),
    ],
  },
  83: {
    knownIsotopesCount: 41,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(207, '31.55 yr', 'ε / β⁺'),
      radio(209, '2.01×10¹⁹ yr', 'α', '100%'),
      radio(210, '5.012 d', 'β⁻', 'Trace'),
      radio(213, '45.59 min', 'β⁻ / α'),
    ],
  },
  84: {
    knownIsotopesCount: 42,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(208, '2.898 yr', 'α'),
      radio(209, '125.2 yr', 'α'),
      radio(210, '138.38 d', 'α', 'Trace'),
    ],
  },
  85: {
    knownIsotopesCount: 39,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(209, '5.41 h', 'ε / α'),
      radio(210, '8.1 h', 'ε / α'),
      radio(211, '7.214 h', 'ε / α'),
    ],
  },
  86: {
    knownIsotopesCount: 39,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(211, '14.6 h', 'ε / α'),
      radio(220, '55.6 s', 'α', 'Trace'),
      radio(222, '3.8235 d', 'α', 'Trace'),
    ],
  },
  87: {
    knownIsotopesCount: 37,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(212, '20.0 min', 'ε / α'),
      radio(221, '4.80 min', 'α', 'Trace'),
      radio(223, '22.00 min', 'β⁻', 'Trace'),
    ],
  },
  88: {
    knownIsotopesCount: 34,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(223, '11.43 d', 'α', 'Trace'),
      radio(224, '3.632 d', 'α', 'Trace'),
      radio(226, '1,600 yr', 'α', 'Trace'),
      radio(228, '5.75 yr', 'β⁻', 'Trace'),
    ],
  },
  89: {
    knownIsotopesCount: 32,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(225, '9.92 d', 'α'),
      radio(227, '21.772 yr', 'β⁻ / α', 'Trace'),
    ],
  },
  90: {
    knownIsotopesCount: 31,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(228, '1.912 yr', 'α', 'Trace'),
      radio(229, '7,932 yr', 'α'),
      radio(230, '7.54×10⁴ yr', 'α', 'Trace'),
      radio(232, '1.405×10¹⁰ yr', 'α', '100%'),
    ],
  },
  91: {
    knownIsotopesCount: 29,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(230, '17.4 d', 'ε / β⁻'),
      radio(231, '3.276×10⁴ yr', 'α', 'Trace'),
      radio(233, '26.975 d', 'β⁻'),
    ],
  },
  92: {
    knownIsotopesCount: 28,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(233, '1.592×10⁵ yr', 'α'),
      radio(234, '2.455×10⁵ yr', 'α', '0.0054%'),
      radio(235, '7.04×10⁸ yr', 'α', '0.7204%'),
      radio(236, '2.342×10⁷ yr', 'α'),
      radio(238, '4.468×10⁹ yr', 'α', '99.2742%'),
    ],
  },
  93: {
    knownIsotopesCount: 24,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(235, '396.1 d', 'ε / α'),
      radio(236, '1.53×10⁵ yr', 'ε / β⁻'),
      radio(237, '2.144×10⁶ yr', 'α', 'Trace'),
    ],
  },
  94: {
    knownIsotopesCount: 21,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(238, '87.7 yr', 'α'),
      radio(239, '2.411×10⁴ yr', 'α', 'Trace'),
      radio(240, '6,561 yr', 'α'),
      radio(242, '3.75×10⁵ yr', 'α'),
      radio(244, '8.13×10⁷ yr', 'α', 'Trace'),
    ],
  },
  95: {
    knownIsotopesCount: 19,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(241, '432.6 yr', 'α'),
      radio(242, '16.02 h', 'β⁻ / ε'),
      radio(243, '7,364 yr', 'α'),
    ],
  },
  96: {
    knownIsotopesCount: 21,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(244, '18.11 yr', 'α'),
      radio(245, '8,423 yr', 'α'),
      radio(247, '1.56×10⁷ yr', 'α'),
      radio(248, '3.48×10⁵ yr', 'α / SF'),
    ],
  },
  97: {
    knownIsotopesCount: 16,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(247, '1,380 yr', 'α'),
      radio(248, '>9 yr', 'α / β⁻'),
      radio(249, '330 d', 'β⁻'),
    ],
  },
  98: {
    knownIsotopesCount: 20,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(249, '351 yr', 'α'),
      radio(250, '13.08 yr', 'α'),
      radio(251, '898 yr', 'α'),
      radio(252, '2.645 yr', 'α / SF'),
    ],
  },
  99: {
    knownIsotopesCount: 18,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(252, '471.7 d', 'α'),
      radio(253, '20.47 d', 'α'),
      radio(254, '275.7 d', 'α'),
    ],
  },
  100: {
    knownIsotopesCount: 19,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(252, '25.39 h', 'α'),
      radio(255, '20.07 h', 'α'),
      radio(257, '100.5 d', 'α / SF'),
    ],
  },
  101: {
    knownIsotopesCount: 17,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(256, '77 min', 'ε / α'),
      radio(258, '51.5 d', 'α'),
      radio(260, '31.8 d', 'SF / α'),
    ],
  },
  102: {
    knownIsotopesCount: 13,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(255, '3.52 min', 'α / ε'),
      radio(257, '24.5 s', 'α'),
      radio(259, '58 min', 'α / ε'),
    ],
  },
  103: {
    knownIsotopesCount: 14,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(261, '39 min', 'SF'),
      radio(262, '4 h', 'ε'),
      radio(266, '11 h', 'α'),
    ],
  },
  104: {
    knownIsotopesCount: 14,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(261, '68 s', 'α'),
      radio(265, '1.0 min', 'SF'),
      radio(267, '1.3 h', 'SF'),
    ],
  },
  105: {
    knownIsotopesCount: 13,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(262, '35 s', 'α / SF'),
      radio(268, '26 h', 'SF / ε'),
      radio(270, '1.0 h', 'SF / α'),
    ],
  },
  106: {
    knownIsotopesCount: 13,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(265, '8.5 s', 'α'),
      radio(269, '14 min', 'α'),
      radio(271, '1.6 min', 'α / SF'),
    ],
  },
  107: {
    knownIsotopesCount: 12,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(267, '17 s', 'α'),
      radio(270, '61 s', 'α'),
      radio(274, '40 s', 'α'),
    ],
  },
  108: {
    knownIsotopesCount: 13,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(269, '9.7 s', 'α'),
      radio(270, '9 s', 'α'),
      radio(277, '3.1 ms', 'SF'),
    ],
  },
  109: {
    knownIsotopesCount: 8,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(275, '9.7 ms', 'α'),
      radio(276, '0.45 s', 'α'),
      radio(278, '4.5 s', 'α'),
    ],
  },
  110: {
    knownIsotopesCount: 10,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(279, '0.20 s', 'SF / α'),
      radio(281, '14 s', 'SF / α'),
    ],
  },
  111: {
    knownIsotopesCount: 9,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(280, '4.6 s', 'α'),
      radio(281, '17 s', 'SF / α'),
      radio(282, '100 s', 'α'),
    ],
  },
  112: {
    knownIsotopesCount: 7,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(283, '4.2 s', 'α / SF'),
      radio(285, '30 s', 'α'),
    ],
  },
  113: {
    knownIsotopesCount: 6,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(284, '0.91 s', 'α'),
      radio(285, '4.2 s', 'α'),
      radio(286, '9.5 s', 'α'),
    ],
  },
  114: {
    knownIsotopesCount: 6,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(287, '0.48 s', 'α'),
      radio(288, '0.66 s', 'α'),
      radio(289, '1.9 s', 'α'),
    ],
  },
  115: {
    knownIsotopesCount: 4,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(288, '190 ms', 'α'),
      radio(289, '330 ms', 'α'),
      radio(290, '0.65 s', 'α'),
    ],
  },
  116: {
    knownIsotopesCount: 4,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(291, '19 ms', 'α'),
      radio(292, '18 ms', 'α'),
      radio(293, '57 ms', 'α'),
    ],
  },
  117: {
    knownIsotopesCount: 2,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(293, '22 ms', 'α'),
      radio(294, '51 ms', 'α'),
    ],
  },
  118: {
    knownIsotopesCount: 1,
    stableIsotopesCount: 0,
    notableIsotopes: [
      radio(294, '0.7 ms', 'α'),
    ],
  },
};
