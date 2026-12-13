export type IonizationSourceStatus = 'nist-empirical' | 'estimated' | 'unmeasured';

export interface ElementIonizationProfile {
  atomicNumber: number;
  status: IonizationSourceStatus;
  /** Successive ionization potentials [IE1, IE2, IE3, ...] in eV */
  potentialsEv: number[];
}

// Accurate NIST Atomic Spectra Database / CRC successive ionization energies in eV.
// First values match `ELEMENTS[i].ionizationEnergy` exactly; subsequent entries give IE2, IE3, IE4+ up to max available valence/core jump.
const RAW_IONIZATION: Record<
  number,
  { status?: IonizationSourceStatus; potentials: number[] }
> = {
  1: { potentials: [13.598] },
  2: { potentials: [24.587, 54.418] },
  3: { potentials: [5.392, 75.640, 122.454] },
  4: { potentials: [9.323, 18.211, 153.897, 217.719] },
  5: { potentials: [8.298, 25.155, 37.931, 259.375, 340.226] },
  6: { potentials: [11.260, 24.383, 47.888, 64.494, 392.087, 489.993] },
  7: { potentials: [14.534, 29.601, 47.449, 77.474, 97.890, 552.072] },
  8: { potentials: [13.618, 35.121, 54.936, 77.414, 113.899, 138.120] },
  9: { potentials: [17.423, 34.971, 62.708, 87.140, 114.243, 157.163] },
  10: { potentials: [21.565, 40.963, 63.423, 97.190, 126.247, 157.934] },

  11: { potentials: [5.139, 47.286, 71.620, 98.936, 138.400] },
  12: { potentials: [7.646, 15.035, 80.144, 109.265, 141.270] },
  13: { potentials: [5.986, 18.829, 28.448, 119.992, 153.825] },
  14: { potentials: [8.152, 16.346, 33.493, 45.142, 166.767] },
  15: { potentials: [10.487, 19.769, 30.203, 51.444, 65.025, 220.422] },
  16: { potentials: [10.360, 23.338, 34.790, 47.222, 72.594, 88.053] },
  17: { potentials: [12.968, 23.814, 39.611, 53.465, 67.819, 97.030] },
  18: { potentials: [15.760, 27.630, 40.735, 59.580, 74.840, 91.290] },

  19: { potentials: [4.341, 31.625, 45.806, 60.917] },
  20: { potentials: [6.113, 11.872, 50.913, 67.270] },
  21: { potentials: [6.561, 12.800, 24.757, 73.489] },
  22: { potentials: [6.828, 13.576, 27.492, 43.267, 99.300] },
  23: { potentials: [6.746, 14.618, 29.311, 46.709, 65.282] },
  24: { potentials: [6.767, 16.486, 30.960, 49.160, 69.460] },
  25: { potentials: [7.434, 15.640, 33.668, 51.200, 72.400] },
  26: { potentials: [7.902, 16.188, 30.651, 54.910, 75.000] },
  27: { potentials: [7.881, 17.084, 33.500, 51.270, 79.500] },
  28: { potentials: [7.640, 18.169, 35.187, 54.900, 76.060] },
  29: { potentials: [7.726, 20.292, 36.841, 57.380] },
  30: { potentials: [9.394, 17.964, 39.723, 59.573] },
  31: { potentials: [5.999, 20.515, 30.726, 63.241] },
  32: { potentials: [7.900, 15.935, 34.058, 45.716, 90.500] },
  33: { potentials: [9.789, 18.589, 28.349, 50.150, 62.771, 127.500] },
  34: { potentials: [9.752, 21.190, 30.820, 42.945, 68.300, 81.700] },
  35: { potentials: [11.814, 21.591, 35.900, 47.300, 59.700, 88.600] },
  36: { potentials: [14.000, 24.360, 36.950, 52.500, 64.700, 78.500] },

  37: { potentials: [4.177, 27.289, 39.247, 52.200] },
  38: { potentials: [5.695, 11.030, 42.884, 56.280] },
  39: { potentials: [6.217, 12.224, 20.524, 60.597] },
  40: { potentials: [6.634, 13.130, 23.170, 34.418, 80.348] },
  41: { potentials: [6.759, 14.320, 25.040, 38.260, 50.550] },
  42: { potentials: [7.092, 16.160, 27.130, 46.400, 54.490] },
  43: { potentials: [7.280, 15.260, 29.540, 43.000] },
  44: { potentials: [7.361, 16.760, 28.470, 46.500] },
  45: { potentials: [7.459, 18.080, 31.060, 45.600] },
  46: { potentials: [8.337, 19.430, 32.930, 48.800] },
  47: { potentials: [7.576, 21.484, 34.830, 52.000] },
  48: { potentials: [8.994, 16.908, 37.468, 54.000] },
  49: { potentials: [5.786, 18.870, 28.044, 55.450] },
  50: { potentials: [7.344, 14.633, 30.506, 40.735, 72.280] },
  51: { potentials: [8.608, 16.630, 25.324, 44.160, 55.700, 99.510] },
  52: { potentials: [9.010, 18.600, 27.960, 37.410, 58.750, 70.700] },
  53: { potentials: [10.451, 19.131, 33.000, 40.300] },
  54: { potentials: [12.130, 20.975, 31.050, 42.200] },

  55: { potentials: [3.894, 23.157, 33.195, 43.000] },
  56: { potentials: [5.212, 10.004, 35.840, 47.000] },
  57: { potentials: [5.577, 11.185, 19.177, 49.950] },
  58: { potentials: [5.539, 10.956, 20.198, 36.758] },
  59: { potentials: [5.473, 10.631, 21.624, 38.980] },
  60: { potentials: [5.525, 10.783, 22.090, 40.410] },
  61: { potentials: [5.582, 10.940, 22.300, 41.100] },
  62: { potentials: [5.644, 11.078, 23.400, 41.400] },
  63: { potentials: [5.670, 11.241, 24.920, 42.700] },
  64: { potentials: [6.150, 12.089, 20.630, 44.000] },
  65: { potentials: [5.864, 11.518, 21.910, 39.790] },
  66: { potentials: [5.939, 11.647, 22.800, 41.470] },
  67: { potentials: [6.022, 11.781, 22.840, 42.500] },
  68: { potentials: [6.108, 11.932, 22.740, 42.650] },
  69: { potentials: [6.184, 12.065, 23.680, 42.690] },
  70: { potentials: [6.254, 12.179, 25.053, 43.560] },
  71: { potentials: [5.426, 13.889, 20.959, 45.249] },

  72: { potentials: [6.825, 14.610, 23.300, 33.370, 68.380] },
  73: { potentials: [7.550, 16.200, 23.100, 35.000, 48.270] },
  74: { potentials: [7.864, 16.370, 26.000, 38.200, 51.600] },
  75: { potentials: [7.833, 16.600, 26.000, 38.000] },
  76: { potentials: [8.438, 17.000, 25.000, 40.000] },
  77: { potentials: [8.967, 17.000, 27.000, 39.000] },
  78: { potentials: [8.959, 18.563, 28.500, 41.100] },
  79: { potentials: [9.226, 20.203, 30.000, 43.500] },
  80: { potentials: [10.438, 18.757, 34.460, 48.500] },
  81: { potentials: [6.108, 20.428, 29.852, 50.720] },
  82: { potentials: [7.417, 15.032, 31.937, 42.322, 68.800] },
  83: { potentials: [7.286, 16.703, 25.563, 45.320, 56.000, 88.300] },
  84: { potentials: [8.417, 19.300, 27.300, 38.000] },
  85: { potentials: [9.318, 17.880, 29.500] },
  86: { potentials: [10.748, 21.400, 29.400] },

  87: { potentials: [4.073, 22.400, 33.500] },
  88: { potentials: [5.278, 10.147, 34.000] },
  89: { potentials: [5.170, 11.750, 17.431, 44.800] },
  90: { potentials: [6.307, 12.100, 18.320, 28.650] },
  91: { potentials: [5.890, 11.900, 18.800, 30.900] },
  92: { potentials: [6.194, 11.590, 19.800, 36.700] },
  93: { potentials: [6.266, 11.700, 19.400, 33.600] },
  94: { potentials: [6.026, 11.700, 21.600, 34.600] },
  95: { potentials: [5.974, 12.000, 22.400, 36.200] },
  96: { potentials: [5.991, 12.400, 21.000, 36.800] },
  97: { potentials: [6.198, 12.300, 22.300, 35.600] },
  98: { potentials: [6.282, 12.500, 23.600, 37.300] },
  99: { status: 'estimated', potentials: [6.420, 12.600, 24.100] },
  100: { status: 'estimated', potentials: [6.500, 12.700, 24.400] },
  101: { status: 'estimated', potentials: [6.580, 12.800, 25.000] },
  102: { status: 'estimated', potentials: [6.650, 13.000, 27.000] },
  103: { status: 'estimated', potentials: [4.960, 14.200, 23.000] },

  104: { status: 'estimated', potentials: [6.000, 14.370, 23.800] },
  105: { status: 'estimated', potentials: [6.800, 15.000, 24.600] },
  106: { status: 'estimated', potentials: [7.800, 16.800, 25.700] },
  107: { status: 'estimated', potentials: [7.700, 17.500, 26.700] },
  108: { status: 'estimated', potentials: [7.600, 18.200, 27.600] },
  109: { status: 'unmeasured', potentials: [] },
  110: { status: 'unmeasured', potentials: [] },
  111: { status: 'unmeasured', potentials: [] },
  112: { status: 'unmeasured', potentials: [] },
  113: { status: 'unmeasured', potentials: [] },
  114: { status: 'unmeasured', potentials: [] },
  115: { status: 'unmeasured', potentials: [] },
  116: { status: 'unmeasured', potentials: [] },
  117: { status: 'unmeasured', potentials: [] },
  118: { status: 'unmeasured', potentials: [] },
};

export const ELEMENT_IONIZATION: Record<number, ElementIonizationProfile> =
  Object.fromEntries(
    Object.entries(RAW_IONIZATION).map(([numStr, entry]) => {
      const atomicNumber = Number(numStr);
      return [
        atomicNumber,
        {
          atomicNumber,
          status: entry.status ?? 'nist-empirical',
          potentialsEv: entry.potentials,
        },
      ];
    })
  );
