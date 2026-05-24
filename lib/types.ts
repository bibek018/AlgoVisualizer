export type BarColor = 'default' | 'comparing' | 'swapping' | 'pivot' | 'sorted';

export interface BarState {
  value: number;
  color: BarColor;
}

export interface MergeLevel {
  level: number;
  segmentIndex: number;
  range: [number, number];
  bars: BarState[];
  isActive: boolean;
  isMerging: boolean;
}

export interface AlgorithmInfo {
  name: string;
  timeComplexityBest: string;
  timeComplexityAverage: string;
  timeComplexityWorst: string;
  spaceComplexity: string;
  stable: boolean;
}

export type SortFunction = (
  bars: BarState[],
  speed: number,
  update: (bars: BarState[]) => void,
  isCancelled: () => boolean
) => Promise<void>;

export type MergeSortFunction = (
  bars: BarState[],
  speed: number,
  update: (bars: BarState[], mergeLevels?: MergeLevel[]) => void,
  isCancelled: () => boolean
) => Promise<void>;

export const ALGORITHM_INFO: Record<string, AlgorithmInfo> = {
  bubbleSort: {
    name: 'Bubble Sort',
    timeComplexityBest: 'O(n)',
    timeComplexityAverage: 'O(n^2)',
    timeComplexityWorst: 'O(n^2)',
    spaceComplexity: 'O(1)',
    stable: true,
  },
  selectionSort: {
    name: 'Selection Sort',
    timeComplexityBest: 'O(n^2)',
    timeComplexityAverage: 'O(n^2)',
    timeComplexityWorst: 'O(n^2)',
    spaceComplexity: 'O(1)',
    stable: false,
  },
  insertionSort: {
    name: 'Insertion Sort',
    timeComplexityBest: 'O(n)',
    timeComplexityAverage: 'O(n^2)',
    timeComplexityWorst: 'O(n^2)',
    spaceComplexity: 'O(1)',
    stable: true,
  },
  mergeSort: {
    name: 'Merge Sort',
    timeComplexityBest: 'O(n log n)',
    timeComplexityAverage: 'O(n log n)',
    timeComplexityWorst: 'O(n log n)',
    spaceComplexity: 'O(n)',
    stable: true,
  },
  quickSort: {
    name: 'Quick Sort',
    timeComplexityBest: 'O(n log n)',
    timeComplexityAverage: 'O(n log n)',
    timeComplexityWorst: 'O(n^2)',
    spaceComplexity: 'O(log n)',
    stable: false,
  },
};
