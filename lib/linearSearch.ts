import { sleep } from './sleep';

export type SearchCellColor =
  | 'default'
  | 'checking'
  | 'found'
  | 'excluded'
  | 'not-found';

export interface SearchCell {
  value: number;
  color: SearchCellColor;
}

export interface LinearSearchState {
  cells: SearchCell[];
  currentIndex: number;
  target: number;
  message: string;
  found: boolean;
  done: boolean;
}

export type LinearSearchCallback = (state: LinearSearchState) => void;

export const runLinearSearch = async (
  values: number[],
  target: number,
  speed: number,
  onStep: LinearSearchCallback,
  isCancelled: () => boolean
): Promise<void> => {
  const cells: SearchCell[] = values.map((value) => ({
    value,
    color: 'default',
  }));

  onStep({
    cells: [...cells],
    currentIndex: -1,
    target,
    message: `Linear search: scan each element left-to-right for target ${target}`,
    found: false,
    done: false,
  });
  await sleep(speed);

  for (let i = 0; i < cells.length; i++) {
    if (isCancelled()) return;

    cells.forEach((c, idx) => {
      if (idx < i) c.color = 'excluded';
      else if (idx === i) c.color = 'checking';
      else c.color = 'default';
    });

    onStep({
      cells: cells.map((c) => ({ ...c })),
      currentIndex: i,
      target,
      message: `Check index ${i}: is ${cells[i].value} === ${target}?`,
      found: false,
      done: false,
    });
    await sleep(speed);
    if (isCancelled()) return;

    if (cells[i].value === target) {
      cells[i].color = 'found';
      onStep({
        cells: cells.map((c) => ({ ...c })),
        currentIndex: i,
        target,
        message: `Found ${target} at index ${i} after ${i + 1} comparison(s)`,
        found: true,
        done: true,
      });
      return;
    }
  }

  cells.forEach((c) => {
    c.color = 'not-found';
  });
  onStep({
    cells: cells.map((c) => ({ ...c })),
    currentIndex: -1,
    target,
    message: `${target} not found — checked all ${cells.length} elements`,
    found: false,
    done: true,
  });
};
