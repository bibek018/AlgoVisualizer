export type BarColor = 'default' | 'comparing' | 'swapping' | 'pivot' | 'sorted';

export interface BarState {
  value: number;
  color: BarColor;
}

export interface AlgorithmInfo {
  name: string;
  category: 'sorting' | 'searching';
  timeComplexityBest: string;
  timeComplexityAverage: string;
  timeComplexityWorst: string;
  spaceComplexity: string;
  stable: boolean;
  description: string;
}

export type SortFunction = (
  bars: BarState[],
  speed: number,
  update: (bars: BarState[]) => void,
  isCancelled: () => boolean
) => Promise<void>;

export const ALGORITHM_INFO: Record<string, AlgorithmInfo> = {
  bubbleSort: {
    name: 'Bubble Sort',
    category: 'sorting',
    timeComplexityBest: 'O(n)',
    timeComplexityAverage: 'O(n²)',
    timeComplexityWorst: 'O(n²)',
    spaceComplexity: 'O(1)',
    stable: true,
    description: 'Repeatedly swaps adjacent elements if they are in wrong order.',
  },
  selectionSort: {
    name: 'Selection Sort',
    category: 'sorting',
    timeComplexityBest: 'O(n²)',
    timeComplexityAverage: 'O(n²)',
    timeComplexityWorst: 'O(n²)',
    spaceComplexity: 'O(1)',
    stable: false,
    description: 'Selects the minimum element and places it at the current position.',
  },
  insertionSort: {
    name: 'Insertion Sort',
    category: 'sorting',
    timeComplexityBest: 'O(n)',
    timeComplexityAverage: 'O(n²)',
    timeComplexityWorst: 'O(n²)',
    spaceComplexity: 'O(1)',
    stable: true,
    description: 'Builds sorted portion by inserting each element into its correct place.',
  },
  mergeSort: {
    name: 'Merge Sort',
    category: 'sorting',
    timeComplexityBest: 'O(n log n)',
    timeComplexityAverage: 'O(n log n)',
    timeComplexityWorst: 'O(n log n)',
    spaceComplexity: 'O(n)',
    stable: true,
    description:
      'Divide & conquer: split in half recursively, then merge sorted sub-arrays.',
  },
  quickSort: {
    name: 'Quick Sort',
    category: 'sorting',
    timeComplexityBest: 'O(n log n)',
    timeComplexityAverage: 'O(n log n)',
    timeComplexityWorst: 'O(n²)',
    spaceComplexity: 'O(log n)',
    stable: false,
    description: 'Partitions around a pivot, then sorts left and right sub-arrays.',
  },
  linearSearch: {
    name: 'Linear Search',
    category: 'searching',
    timeComplexityBest: 'O(1)',
    timeComplexityAverage: 'O(n)',
    timeComplexityWorst: 'O(n)',
    spaceComplexity: 'O(1)',
    stable: true,
    description:
      'Sequentially checks each element until the target is found or the list ends.',
  },
  binarySearch: {
    name: 'Binary Search',
    category: 'searching',
    timeComplexityBest: 'O(1)',
    timeComplexityAverage: 'O(log n)',
    timeComplexityWorst: 'O(log n)',
    spaceComplexity: 'O(1)',
    stable: true,
    description:
      'On a sorted array, compares target with middle element and eliminates half the range.',
  },
};

export const SORTING_ALGORITHMS = [
  'bubbleSort',
  'selectionSort',
  'insertionSort',
  'mergeSort',
  'quickSort',
] as const;

export const SEARCHING_ALGORITHMS = ['linearSearch', 'binarySearch'] as const;

export const ALL_ALGORITHMS = [
  ...SORTING_ALGORITHMS,
  ...SEARCHING_ALGORITHMS,
] as const;

export type AlgorithmId = (typeof ALL_ALGORITHMS)[number];

export function isPowerOfTwo(n: number): boolean {
  return n > 0 && (n & (n - 1)) === 0;
}

export function nextPowerOfTwo(n: number): number {
  let p = 1;
  while (p < n) p <<= 1;
  return p;
}
