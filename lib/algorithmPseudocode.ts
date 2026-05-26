import { AlgorithmId } from './types';

export interface AlgorithmPseudocode {
  /** Short label shown above the block */
  language: string;
  /** Lines of pseudocode (indent with leading spaces) */
  code: string;
  /** Optional note tying pseudocode to this visualizer */
  note?: string;
}

export const ALGORITHM_PSEUDOCODE: Record<AlgorithmId, AlgorithmPseudocode> = {
  bubbleSort: {
    language: 'Pseudocode',
    code: `procedure BubbleSort(A, n)
  for i ← 0 to n - 2 do
    swapped ← false
    for j ← 0 to n - i - 2 do
      mark A[j], A[j+1] as comparing
      if A[j] > A[j+1] then
        swap A[j] and A[j+1]
        swapped ← true
      end if
      reset colors of A[j], A[j+1]
    end for
    mark A[n - i - 1] as sorted
    if swapped = false then
      break   // already sorted
    end if
  end for
  mark A[0] as sorted
end procedure`,
    note: 'Adjacent pairs are compared; the largest value “bubbles” to the end each pass.',
  },

  selectionSort: {
    language: 'Pseudocode',
    code: `procedure SelectionSort(A, n)
  for i ← 0 to n - 2 do
    minIdx ← i
    mark A[i] as comparing
    for j ← i + 1 to n - 1 do
      mark A[j] as comparing
      if A[j] < A[minIdx] then
        reset previous minimum highlight
        minIdx ← j
        mark A[minIdx] as minimum (pivot)
      else
        reset A[j]
      end if
    end for
    if minIdx ≠ i then
      swap A[i] and A[minIdx]
    end if
    mark A[i] as sorted
  end for
  mark A[n - 1] as sorted
end procedure`,
    note: 'Each pass finds the smallest unsorted element and swaps it into place at index i.',
  },

  insertionSort: {
    language: 'Pseudocode',
    code: `procedure InsertionSort(A, n)
  mark A[0] as sorted
  for i ← 1 to n - 1 do
    key ← A[i]
    mark A[i] as comparing
    j ← i - 1
    while j ≥ 0 and A[j] > key do
      shift A[j] right into A[j+1]
      j ← j - 1
    end while
    A[j+1] ← key
    mark A[j+1] as sorted
  end for
  mark all elements as sorted
end procedure`,
    note: 'The left portion stays sorted; each new element is slid into its correct position.',
  },

  mergeSort: {
    language: 'Pseudocode',
    code: `procedure MergeSort(A, left, right)
  if left ≥ right then return

  mid ← floor((left + right) / 2)
  // Divide: split [left..right] into two halves
  MergeSort(A, left, mid)          // sort left half
  MergeSort(A, mid + 1, right)     // sort right half
  Merge(A, left, mid, right)       // merge sorted halves
end procedure

procedure Merge(A, left, mid, right)
  L ← copy of A[left .. mid]
  R ← copy of A[mid+1 .. right]
  i ← 0, j ← 0, k ← left
  while i < |L| and j < |R| do
    compare L[i] with R[j]
    if L[i] ≤ R[j] then
      A[k] ← L[i];  i ← i + 1
    else
      A[k] ← R[j];  j ← j + 1
    end if
    k ← k + 1
  end while
  copy any remaining elements from L or R into A
end procedure`,
    note: 'Divide & conquer: split until sub-arrays have one element, then merge sorted halves (shown in the tree view).',
  },

  quickSort: {
    language: 'Pseudocode',
    code: `procedure QuickSort(A, low, high)
  if low < high then
    pi ← Partition(A, low, high)
    QuickSort(A, low, pi - 1)
    QuickSort(A, pi + 1, high)
  else if low = high then
    mark A[low] as sorted
  end if
end procedure

procedure Partition(A, low, high)
  pivot ← A[high]
  mark pivot
  i ← low - 1
  for j ← low to high - 1 do
    mark A[j] as comparing
    if A[j] < pivot then
      i ← i + 1
      swap A[i] and A[j] if needed
    end if
  end for
  swap A[i+1] and A[high]   // pivot to final place
  mark A[i+1] as sorted
  return i + 1
end procedure`,
    note: 'Last element is the pivot; elements smaller than pivot move to its left (Lomuto partition).',
  },

  linearSearch: {
    language: 'Pseudocode',
    code: `procedure LinearSearch(A, n, target)
  for i ← 0 to n - 1 do
    mark index i as checking
    mark indices < i as excluded (already checked)
    if A[i] = target then
      mark index i as found
      return i
    end if
  end for
  mark all as not found
  return -1   // target not in array
end procedure`,
    note: 'Works on any array (sorted or not); checks every element from left to right.',
  },

  binarySearch: {
    language: 'Pseudocode',
    code: `procedure BinarySearch(A, n, target)
  // Precondition: A is sorted in ascending order
  low ← 0
  high ← n - 1
  while low ≤ high do
    mid ← floor((low + high) / 2)
    mark mid as checking; mark outside [low..high] as excluded
    if A[mid] = target then
      mark mid as found
      return mid
    else if A[mid] < target then
      low ← mid + 1    // search right half
    else
      high ← mid - 1   // search left half
    end if
  end while
  return -1   // target not in array
end procedure`,
    note: 'Requires a sorted array; each step eliminates half of the remaining search range.',
  },
};
