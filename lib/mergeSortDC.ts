import { sleep } from './sleep';

export type MergeCellColor =
  | 'default'
  | 'dividing'
  | 'left-half'
  | 'right-half'
  | 'comparing'
  | 'merging'
  | 'sorted';

export interface MergeSortCell {
  value: number;
  color: MergeCellColor;
}

export interface MergeSortSegment {
  start: number;
  end: number;
  cells: MergeSortCell[];
}

export interface MergeSortDCState {
  rows: MergeSortSegment[][];
  message: string;
  phase: 'divide' | 'merge' | 'compare' | 'complete';
  activeDepth?: number;
}

export function buildMergeSortTreeRows(values: number[]): MergeSortSegment[][] {
  const n = values.length;
  if (n === 0) return [];

  const depthCount = Math.floor(Math.log2(n)) + 1;
  const rows: MergeSortSegment[][] = [];

  for (let depth = 0; depth < depthCount; depth++) {
    const segmentSize = n / Math.pow(2, depth);
    const row: MergeSortSegment[] = [];

    for (let start = 0; start < n; start += segmentSize) {
      const end = Math.min(start + segmentSize - 1, n - 1);
      row.push({
        start,
        end,
        cells: values.slice(start, end + 1).map((value) => ({
          value,
          color: 'default',
        })),
      });
    }
    rows.push(row);
  }

  return rows;
}

function segIndexAtDepth(n: number, depth: number, position: number): number {
  const segmentSize = n / Math.pow(2, depth);
  return Math.floor(position / segmentSize);
}

function cloneRows(rows: MergeSortSegment[][]): MergeSortSegment[][] {
  return rows.map((row) =>
    row.map((seg) => ({
      ...seg,
      cells: seg.cells.map((c) => ({ ...c })),
    }))
  );
}

function setSegmentColors(
  rows: MergeSortSegment[][],
  depth: number,
  segIndex: number,
  color: MergeCellColor
) {
  if (!rows[depth]?.[segIndex]) return;
  rows[depth][segIndex].cells.forEach((c) => {
    c.color = color;
  });
}

function resetNonSorted(rows: MergeSortSegment[][]) {
  rows.forEach((row) =>
    row.forEach((seg) =>
      seg.cells.forEach((c) => {
        if (c.color !== 'sorted') c.color = 'default';
      })
    )
  );
}

function updateParentSegment(
  rows: MergeSortSegment[][],
  n: number,
  depth: number,
  left: number,
  arr: number[]
) {
  const segIdx = segIndexAtDepth(n, depth, left);
  const seg = rows[depth][segIdx];
  for (let i = 0; i < seg.cells.length; i++) {
    seg.cells[i].value = arr[seg.start + i];
  }
}

export type MergeSortDCCallback = (state: MergeSortDCState) => void;

const merge = async (
  arr: number[],
  n: number,
  left: number,
  right: number,
  mid: number,
  depth: number,
  rows: MergeSortSegment[][],
  speed: number,
  onStep: MergeSortDCCallback,
  isCancelled: () => boolean
): Promise<void> => {
  const leftArr = arr.slice(left, mid + 1);
  const rightArr = arr.slice(mid + 1, right + 1);
  const childDepth = depth + 1;
  const leftChildSeg = segIndexAtDepth(n, childDepth, left);
  const rightChildSeg = segIndexAtDepth(n, childDepth, mid + 1);
  const parentSeg = segIndexAtDepth(n, depth, left);

  resetNonSorted(rows);
  setSegmentColors(rows, childDepth, leftChildSeg, 'left-half');
  setSegmentColors(rows, childDepth, rightChildSeg, 'right-half');

  onStep({
    rows: cloneRows(rows),
    message: `Merge sorted halves [${left}..${mid}] and [${mid + 1}..${right}]`,
    phase: 'merge',
    activeDepth: depth,
  });
  await sleep(speed);
  if (isCancelled()) return;

  let i = 0;
  let j = 0;
  let k = left;

  while (i < leftArr.length && j < rightArr.length) {
    if (isCancelled()) return;

    resetNonSorted(rows);
    setSegmentColors(rows, childDepth, leftChildSeg, 'left-half');
    setSegmentColors(rows, childDepth, rightChildSeg, 'right-half');
    if (rows[childDepth][leftChildSeg].cells[i]) {
      rows[childDepth][leftChildSeg].cells[i].color = 'comparing';
    }
    if (rows[childDepth][rightChildSeg].cells[j]) {
      rows[childDepth][rightChildSeg].cells[j].color = 'comparing';
    }

    onStep({
      rows: cloneRows(rows),
      message: `Compare ${leftArr[i]} vs ${rightArr[j]} — pick smaller`,
      phase: 'compare',
      activeDepth: childDepth,
    });
    await sleep(speed);
    if (isCancelled()) return;

    if (leftArr[i] <= rightArr[j]) {
      arr[k] = leftArr[i];
      i++;
    } else {
      arr[k] = rightArr[j];
      j++;
    }

    updateParentSegment(rows, n, depth, left, arr);
    const parent = rows[depth][parentSeg];
    parent.cells.forEach((cell, idx) => {
      const globalIdx = parent.start + idx;
      if (globalIdx < k) cell.color = 'sorted';
      else if (globalIdx === k - 1) cell.color = 'merging';
      else cell.color = 'default';
    });

    onStep({
      rows: cloneRows(rows),
      message: `Place ${arr[k - 1]} into merged segment`,
      phase: 'merge',
      activeDepth: depth,
    });
    await sleep(speed);
    k++;
  }

  while (i < leftArr.length) {
    if (isCancelled()) return;
    arr[k] = leftArr[i];
    updateParentSegment(rows, n, depth, left, arr);
    i++;
    k++;
    onStep({
      rows: cloneRows(rows),
      message: 'Copy remaining element(s) from left half',
      phase: 'merge',
      activeDepth: depth,
    });
    await sleep(speed);
  }

  while (j < rightArr.length) {
    if (isCancelled()) return;
    arr[k] = rightArr[j];
    updateParentSegment(rows, n, depth, left, arr);
    j++;
    k++;
    onStep({
      rows: cloneRows(rows),
      message: 'Copy remaining element(s) from right half',
      phase: 'merge',
      activeDepth: depth,
    });
    await sleep(speed);
  }

  setSegmentColors(rows, depth, parentSeg, 'sorted');
  onStep({
    rows: cloneRows(rows),
    message: `Merged [${left}..${right}] — sub-array sorted`,
    phase: 'merge',
    activeDepth: depth,
  });
  await sleep(speed);
};

const mergeSortHelper = async (
  arr: number[],
  n: number,
  left: number,
  right: number,
  depth: number,
  rows: MergeSortSegment[][],
  speed: number,
  onStep: MergeSortDCCallback,
  isCancelled: () => boolean
): Promise<void> => {
  if (left >= right) return;

  const mid = Math.floor((left + right) / 2);
  const segIdx = segIndexAtDepth(n, depth, left);
  const childDepth = depth + 1;
  const leftChildSeg = segIndexAtDepth(n, childDepth, left);
  const rightChildSeg = segIndexAtDepth(n, childDepth, mid + 1);

  resetNonSorted(rows);
  setSegmentColors(rows, depth, segIdx, 'dividing');
  onStep({
    rows: cloneRows(rows),
    message: `Divide [${left}..${right}] → left [${left}..${mid}] + right [${mid + 1}..${right}]`,
    phase: 'divide',
    activeDepth: depth,
  });
  await sleep(speed);
  if (isCancelled()) return;

  resetNonSorted(rows);
  setSegmentColors(rows, childDepth, leftChildSeg, 'left-half');
  onStep({
    rows: cloneRows(rows),
    message: `Recursively sort left half [${left}..${mid}]`,
    phase: 'divide',
    activeDepth: childDepth,
  });
  await sleep(speed);
  if (isCancelled()) return;

  await mergeSortHelper(arr, n, left, mid, childDepth, rows, speed, onStep, isCancelled);
  if (isCancelled()) return;

  resetNonSorted(rows);
  setSegmentColors(rows, childDepth, leftChildSeg, 'sorted');
  setSegmentColors(rows, childDepth, rightChildSeg, 'right-half');
  onStep({
    rows: cloneRows(rows),
    message: `Recursively sort right half [${mid + 1}..${right}]`,
    phase: 'divide',
    activeDepth: childDepth,
  });
  await sleep(speed);
  if (isCancelled()) return;

  await mergeSortHelper(arr, n, mid + 1, right, childDepth, rows, speed, onStep, isCancelled);
  if (isCancelled()) return;

  await merge(arr, n, left, right, mid, depth, rows, speed, onStep, isCancelled);
};

export const runMergeSortDC = async (
  values: number[],
  speed: number,
  onStep: MergeSortDCCallback,
  isCancelled: () => boolean
): Promise<void> => {
  const arr = [...values];
  const n = values.length;
  const rows = buildMergeSortTreeRows(values);

  onStep({
    rows: cloneRows(rows),
    message: 'Divide & Conquer: repeatedly split until size 1, then merge sorted halves',
    phase: 'divide',
    activeDepth: 0,
  });
  await sleep(speed);
  if (isCancelled()) return;

  await mergeSortHelper(arr, n, 0, n - 1, 0, rows, speed, onStep, isCancelled);
  if (isCancelled()) return;

  rows.forEach((row, depth) =>
    row.forEach((_, segIdx) => setSegmentColors(rows, depth, segIdx, 'sorted'))
  );

  onStep({
    rows: cloneRows(rows),
    message: 'Done! Array fully sorted via recursive divide and merge',
    phase: 'complete',
    activeDepth: 0,
  });
};
