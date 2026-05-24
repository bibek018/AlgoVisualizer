import { BarState, SortFunction } from './types';
import { sleep } from './sleep';

export const insertionSort: SortFunction = async (
  bars: BarState[],
  speed: number,
  update: (bars: BarState[]) => void,
  isCancelled: () => boolean
): Promise<void> => {
  const n = bars.length;
  const arr = [...bars];

  arr[0].color = 'sorted';
  update([...arr]);

  for (let i = 1; i < n; i++) {
    if (isCancelled()) return;

    const key = arr[i];
    arr[i].color = 'comparing';
    update([...arr]);
    await sleep(speed);

    let j = i - 1;

    while (j >= 0 && arr[j].value > key.value) {
      if (isCancelled()) return;

      arr[j].color = 'swapping';
      arr[j + 1] = arr[j];
      update([...arr]);
      await sleep(speed);

      arr[j + 1].color = 'sorted';
      j--;
    }

    arr[j + 1] = key;
    arr[j + 1].color = 'sorted';
    update([...arr]);
    await sleep(speed);
  }

  for (let i = 0; i < n; i++) {
    arr[i].color = 'sorted';
  }
  update([...arr]);
};
