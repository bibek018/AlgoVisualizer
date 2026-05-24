import { BarState, MergeLevel, BarColor, MergeSortFunction } from './types';
import { sleep } from './sleep';

const SEGMENT_COLORS: BarColor[] = ['comparing', 'swapping', 'pivot', 'default'];

const getSegmentColor = (segmentId: number): BarColor => {
  return SEGMENT_COLORS[segmentId % SEGMENT_COLORS.length];
};

export const mergeSort: MergeSortFunction = async (
  bars: BarState[],
  speed: number,
  update: (bars: BarState[], mergeLevels?: MergeLevel[]) => void,
  isCancelled: () => boolean
): Promise<void> => {
  const arr = bars.map((b) => ({ ...b }));
  const maxLevel = Math.min(Math.ceil(Math.log2(arr.length)), 4);
  const levels: MergeLevel[] = [];

  const initLevel = (level: number, start: number, end: number) => {
    levels.push({
      level,
      segmentIndex: levels.filter((l) => l.level === level).length,
      range: [start, end],
      bars: arr.slice(start, end + 1).map((b) => ({ ...b, color: 'default' })),
      isActive: false,
      isMerging: false,
    });
  };

  initLevel(0, 0, arr.length - 1);
  update([...arr], levels);

  const buildLevels = () => [...levels];

  const merge = async (
    left: number,
    mid: number,
    right: number,
    level: number
  ): Promise<void> => {
    const leftArr = arr.slice(left, mid + 1);
    const rightArr = arr.slice(mid + 1, right + 1);

    const levelData = levels.find(
      (l) => l.level === level && l.range[0] === left && l.range[1] === right
    );

    let i = 0,
      j = 0,
      k = left;

    while (i < leftArr.length && j < rightArr.length) {
      if (isCancelled()) return;

      const leftBarColor = getSegmentColor(0);
      const rightBarColor = getSegmentColor(1);

      arr[left + i].color = 'comparing';
      if (mid + 1 + j <= right) {
        arr[mid + 1 + j].color = 'swapping';
      }
      update([...arr], buildLevels());
      await sleep(speed);

      if (leftArr[i].value <= rightArr[j].value) {
        arr[k] = { ...leftArr[i], color: 'swapping' };
        i++;
      } else {
        arr[k] = { ...rightArr[j], color: 'swapping' };
        j++;
      }
      update([...arr], buildLevels());
      await sleep(speed);

      arr[k].color = 'sorted';
      k++;
    }

    while (i < leftArr.length) {
      if (isCancelled()) return;
      arr[k] = { ...leftArr[i], color: 'swapping' };
      update([...arr], buildLevels());
      await sleep(speed);
      arr[k].color = 'sorted';
      i++;
      k++;
    }

    while (j < rightArr.length) {
      if (isCancelled()) return;
      arr[k] = { ...rightArr[j], color: 'swapping' };
      update([...arr], buildLevels());
      await sleep(speed);
      arr[k].color = 'sorted';
      j++;
      k++;
    }

    if (levelData) {
      levelData.bars = arr.slice(left, right + 1).map((b) => ({ ...b }));
      levelData.isMerging = false;
    }

    for (let idx = left; idx <= right; idx++) {
      arr[idx].color = 'sorted';
    }
    update([...arr], buildLevels());
  };

  const sort = async (
    left: number,
    right: number,
    level: number,
    segmentIndex: number
  ): Promise<void> => {
    if (left >= right) {
      arr[left].color = 'sorted';
      update([...arr], buildLevels());
      return;
    }

    const mid = Math.floor((left + right) / 2);

    if (level < maxLevel) {
      initLevel(level + 1, left, mid);
      initLevel(level + 1, mid + 1, right);

      const segColor = getSegmentColor(segmentIndex);
      for (let i = left; i <= mid; i++) {
        arr[i].color = segColor;
      }
      for (let i = mid + 1; i <= right; i++) {
        arr[i].color = getSegmentColor(segmentIndex + 1);
      }
      update([...arr], buildLevels());
      await sleep(speed);
    }

    await sort(left, mid, level + 1, segmentIndex * 2);
    if (isCancelled()) return;

    await sort(mid + 1, right, level + 1, segmentIndex * 2 + 1);
    if (isCancelled()) return;

    await merge(left, mid, right, level);
  };

  await sort(0, arr.length - 1, 0, 0);

  if (!isCancelled()) {
    for (let i = 0; i < arr.length; i++) {
      arr[i].color = 'sorted';
    }
    update([...arr], buildLevels());
  }
};
