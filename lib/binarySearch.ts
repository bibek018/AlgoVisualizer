import { sleep } from './sleep';
import { SearchCell, SearchCellColor } from './linearSearch';

export interface BinarySearchPointers {
  low: number;
  mid: number;
  high: number;
}

export interface BinarySearchState {
  cells: SearchCell[];
  pointers: BinarySearchPointers;
  target: number;
  message: string;
  found: boolean;
  done: boolean;
  iteration: number;
}

export type BinarySearchCallback = (state: BinarySearchState) => void;

function applyRangeColors(
  cells: SearchCell[],
  low: number,
  high: number,
  mid: number
) {
  cells.forEach((cell, i) => {
    if (i === mid) cell.color = 'checking';
    else if (i >= low && i <= high) cell.color = 'default';
    else cell.color = 'excluded';
  });
}

export const runBinarySearch = async (
  sortedValues: number[],
  target: number,
  speed: number,
  onStep: BinarySearchCallback,
  isCancelled: () => boolean
): Promise<void> => {
  const cells: SearchCell[] = sortedValues.map((value) => ({
    value,
    color: 'default' as SearchCellColor,
  }));

  let low = 0;
  let high = cells.length - 1;
  let iteration = 0;

  onStep({
    cells: cells.map((c) => ({ ...c })),
    pointers: { low, mid: Math.floor((low + high) / 2), high },
    target,
    message: `Binary search on sorted array — find ${target} by halving the search range`,
    found: false,
    done: false,
    iteration,
  });
  await sleep(speed);

  while (low <= high) {
    if (isCancelled()) return;

    iteration++;
    const mid = Math.floor((low + high) / 2);
    applyRangeColors(cells, low, high, mid);

    onStep({
      cells: cells.map((c) => ({ ...c })),
      pointers: { low, mid, high },
      target,
      message: `Step ${iteration}: low=${low}, mid=${mid} (value ${cells[mid].value}), high=${high}`,
      found: false,
      done: false,
      iteration,
    });
    await sleep(speed);
    if (isCancelled()) return;

    if (cells[mid].value === target) {
      cells[mid].color = 'found';
      onStep({
        cells: cells.map((c) => ({ ...c })),
        pointers: { low, mid, high },
        target,
        message: `Found ${target} at index ${mid} in ${iteration} step(s)`,
        found: true,
        done: true,
        iteration,
      });
      return;
    }

    if (cells[mid].value < target) {
      low = mid + 1;
      onStep({
        cells: cells.map((c) => ({ ...c })),
        pointers: { low, mid, high },
        target,
        message: `${cells[mid].value} < ${target} → discard left half, search right`,
        found: false,
        done: false,
        iteration,
      });
    } else {
      high = mid - 1;
      onStep({
        cells: cells.map((c) => ({ ...c })),
        pointers: { low, mid, high },
        target,
        message: `${cells[mid].value} > ${target} → discard right half, search left`,
        found: false,
        done: false,
        iteration,
      });
    }
    await sleep(speed);
  }

  cells.forEach((c) => {
    c.color = 'not-found';
  });
  onStep({
    cells: cells.map((c) => ({ ...c })),
    pointers: { low, mid: -1, high },
    target,
    message: `${target} not in sorted array`,
    found: false,
    done: true,
    iteration,
  });
};
