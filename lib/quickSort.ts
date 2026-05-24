import { BarState, SortFunction } from './types';
import { sleep } from './sleep';

const partition = async (
  arr: BarState[],
  low: number,
  high: number,
  speed: number,
  update: (bars: BarState[]) => void,
  isCancelled: () => boolean
): Promise<number> => {
  const pivot = arr[high];
  arr[high].color = 'pivot';
  update([...arr]);
  await sleep(speed);

  let i = low - 1;

  for (let j = low; j < high; j++) {
    if (isCancelled()) return -1;

    arr[j].color = 'comparing';
    update([...arr]);
    await sleep(speed);

    if (arr[j].value < pivot.value) {
      i++;
      if (i !== j) {
        arr[i].color = 'swapping';
        arr[j].color = 'swapping';
        update([...arr]);
        await sleep(speed);

        const temp = arr[i];
        arr[i] = arr[j];
        arr[j] = temp;

        update([...arr]);
        await sleep(speed);
      }
    }
    arr[j].color = 'default';
    if (i >= low && i < j) {
      arr[i].color = 'default';
    }
    update([...arr]);
  }

  arr[high].color = 'swapping';
  arr[i + 1].color = 'swapping';
  update([...arr]);
  await sleep(speed);

  const temp = arr[i + 1];
  arr[i + 1] = arr[high];
  arr[high] = temp;

  update([...arr]);
  await sleep(speed);

  arr[i + 1].color = 'sorted';
  update([...arr]);

  return i + 1;
};

const quickSortHelper = async (
  arr: BarState[],
  low: number,
  high: number,
  speed: number,
  update: (bars: BarState[]) => void,
  isCancelled: () => boolean
): Promise<void> => {
  if (low < high) {
    const pi = await partition(arr, low, high, speed, update, isCancelled);
    if (pi === -1 || isCancelled()) return;

    await quickSortHelper(arr, low, pi - 1, speed, update, isCancelled);
    if (isCancelled()) return;

    await quickSortHelper(arr, pi + 1, high, speed, update, isCancelled);
  } else if (low === high) {
    arr[low].color = 'sorted';
    update([...arr]);
  }
};

export const quickSort: SortFunction = async (
  bars: BarState[],
  speed: number,
  update: (bars: BarState[]) => void,
  isCancelled: () => boolean
): Promise<void> => {
  const arr = [...bars];
  await quickSortHelper(arr, 0, arr.length - 1, speed, update, isCancelled);

  if (!isCancelled()) {
    for (let i = 0; i < arr.length; i++) {
      arr[i].color = 'sorted';
    }
    update([...arr]);
  }
};
