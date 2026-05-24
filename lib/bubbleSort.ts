import { BarState, SortFunction } from './types';
import { sleep } from './sleep';

export const bubbleSort: SortFunction = async (
  bars: BarState[],
  speed: number,
  update: (bars: BarState[]) => void,
  isCancelled: () => boolean
): Promise<void> => {
  const n = bars.length;
  const arr = [...bars];

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;

    for (let j = 0; j < n - i - 1; j++) {
      if (isCancelled()) return;

      arr[j].color = 'comparing';
      arr[j + 1].color = 'comparing';
      update([...arr]);
      await sleep(speed);

      if (arr[j].value > arr[j + 1].value) {
        arr[j].color = 'swapping';
        arr[j + 1].color = 'swapping';
        update([...arr]);
        await sleep(speed);

        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
        swapped = true;

        update([...arr]);
        await sleep(speed);
      }

      arr[j].color = 'default';
      arr[j + 1].color = 'default';
    }

    arr[n - i - 1].color = 'sorted';
    update([...arr]);

    if (!swapped) break;
  }

  arr[0].color = 'sorted';
  update([...arr]);
};
