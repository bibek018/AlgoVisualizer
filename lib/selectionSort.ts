import { BarState, SortFunction } from './types';
import { sleep } from './sleep';

export const selectionSort: SortFunction = async (
  bars: BarState[],
  speed: number,
  update: (bars: BarState[]) => void,
  isCancelled: () => boolean
): Promise<void> => {
  const n = bars.length;
  const arr = [...bars];

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    arr[i].color = 'comparing';

    for (let j = i + 1; j < n; j++) {
      if (isCancelled()) return;

      arr[j].color = 'comparing';
      update([...arr]);
      await sleep(speed);

      if (arr[j].value < arr[minIdx].value) {
        if (minIdx !== i) {
          arr[minIdx].color = 'default';
        }
        minIdx = j;
        arr[minIdx].color = 'pivot';
      } else {
        arr[j].color = 'default';
      }
      update([...arr]);
    }

    if (minIdx !== i) {
      arr[i].color = 'swapping';
      arr[minIdx].color = 'swapping';
      update([...arr]);
      await sleep(speed);

      const temp = arr[i];
      arr[i] = arr[minIdx];
      arr[minIdx] = temp;

      update([...arr]);
      await sleep(speed);
    }

    arr[i].color = 'sorted';
    if (minIdx !== i) {
      arr[minIdx].color = 'default';
    }
    update([...arr]);
  }

  arr[n - 1].color = 'sorted';
  update([...arr]);
};
