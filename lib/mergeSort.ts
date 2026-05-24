import { BarState, SortFunction } from './types';
import { sleep } from './sleep';

const merge = async (
  arr: BarState[],
  left: number,
  mid: number,
  right: number,
  speed: number,
  update: (bars: BarState[]) => void,
  isCancelled: () => boolean
): Promise<void> => {
  const leftArr = arr.slice(left, mid + 1);
  const rightArr = arr.slice(mid + 1, right + 1);

  let i = 0;
  let j = 0;
  let k = left;

  while (i < leftArr.length && j < rightArr.length) {
    if (isCancelled()) return;

    arr[left + i].color = 'comparing';
    arr[mid + 1 + j].color = 'comparing';
    update([...arr]);
    await sleep(speed);

    if (leftArr[i].value <= rightArr[j].value) {
      arr[k] = leftArr[i];
      arr[k].color = 'swapping';
      i++;
    } else {
      arr[k] = rightArr[j];
      arr[k].color = 'swapping';
      j++;
    }
    update([...arr]);
    await sleep(speed);

    arr[k].color = k <= right ? 'sorted' : 'default';
    k++;
  }

  while (i < leftArr.length) {
    if (isCancelled()) return;
    arr[k] = leftArr[i];
    arr[k].color = 'swapping';
    update([...arr]);
    await sleep(speed);
    arr[k].color = 'sorted';
    i++;
    k++;
  }

  while (j < rightArr.length) {
    if (isCancelled()) return;
    arr[k] = rightArr[j];
    arr[k].color = 'swapping';
    update([...arr]);
    await sleep(speed);
    arr[k].color = 'sorted';
    j++;
    k++;
  }

  for (let idx = left; idx <= right; idx++) {
    arr[idx].color = 'sorted';
  }
  update([...arr]);
};

const mergeSortHelper = async (
  arr: BarState[],
  left: number,
  right: number,
  speed: number,
  update: (bars: BarState[]) => void,
  isCancelled: () => boolean
): Promise<void> => {
  if (left < right) {
    const mid = Math.floor((left + right) / 2);

    await mergeSortHelper(arr, left, mid, speed, update, isCancelled);
    if (isCancelled()) return;

    await mergeSortHelper(arr, mid + 1, right, speed, update, isCancelled);
    if (isCancelled()) return;

    await merge(arr, left, mid, right, speed, update, isCancelled);
  }
};

export const mergeSort: SortFunction = async (
  bars: BarState[],
  speed: number,
  update: (bars: BarState[]) => void,
  isCancelled: () => boolean
): Promise<void> => {
  const arr = [...bars];
  await mergeSortHelper(arr, 0, arr.length - 1, speed, update, isCancelled);

  if (!isCancelled()) {
    for (let i = 0; i < arr.length; i++) {
      arr[i].color = 'sorted';
    }
    update([...arr]);
  }
};
