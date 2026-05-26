'use client';

import { useState, useRef, useCallback, useMemo } from 'react';
import {
  BarState,
  ALGORITHM_INFO,
  SortFunction,
  AlgorithmId,
  SORTING_ALGORITHMS,
  SEARCHING_ALGORITHMS,
} from '@/lib/types';
import { buildMergeSortTreeRows } from '@/lib/mergeSortDC';
import { bubbleSort } from '@/lib/bubbleSort';
import { selectionSort } from '@/lib/selectionSort';
import { insertionSort } from '@/lib/insertionSort';
import { quickSort } from '@/lib/quickSort';
import { runMergeSortDC, MergeSortDCState } from '@/lib/mergeSortDC';
import { runLinearSearch, LinearSearchState } from '@/lib/linearSearch';
import { runBinarySearch, BinarySearchState } from '@/lib/binarySearch';
import MergeSortTreeView from '@/components/MergeSortTreeView';
import SearchView from '@/components/SearchView';
import AlgorithmPseudocode from '@/components/AlgorithmPseudocode';

const SORT_FNS: Record<string, SortFunction> = {
  bubbleSort,
  selectionSort,
  insertionSort,
  quickSort,
};

const MIN_ARRAY_SIZE = 10;
const MAX_ARRAY_SIZE = 120;
const MERGE_SORT_SIZES = [8, 16];
const SEARCH_MIN_SIZE = 8;
const SEARCH_MAX_SIZE = 24;

function isSearchingAlgo(id: string): boolean {
  return id === 'linearSearch' || id === 'binarySearch';
}

export default function AlgoVisualizer() {
  const [category, setCategory] = useState<'sorting' | 'searching'>('sorting');
  const [arraySize, setArraySize] = useState(50);
  const [mergeSize, setMergeSize] = useState(8);
  const [searchSize, setSearchSize] = useState(12);
  const [speed, setSpeed] = useState(20);
  const [bars, setBars] = useState<BarState[]>([]);
  const [searchValues, setSearchValues] = useState<number[]>([]);
  const [target, setTarget] = useState(42);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedAlgorithm, setSelectedAlgorithm] =
    useState<AlgorithmId>('bubbleSort');
  const [stepCount, setStepCount] = useState(0);
  const [mergeState, setMergeState] = useState<MergeSortDCState | null>(null);
  const [linearState, setLinearState] = useState<LinearSearchState | null>(null);
  const [binaryState, setBinaryState] = useState<BinarySearchState | null>(null);
  const cancelRef = useRef(false);

  const isMergeSort = selectedAlgorithm === 'mergeSort';
  const isSearch = isSearchingAlgo(selectedAlgorithm);

  const algorithmsInCategory = useMemo(
    () =>
      category === 'sorting' ? [...SORTING_ALGORITHMS] : [...SEARCHING_ALGORITHMS],
    [category]
  );

  const handleCategoryChange = (newCategory: 'sorting' | 'searching') => {
    if (isRunning) return;
    setCategory(newCategory);
    const first =
      newCategory === 'sorting' ? SORTING_ALGORITHMS[0] : SEARCHING_ALGORITHMS[0];
    setSelectedAlgorithm(first);
    setBars([]);
    setSearchValues([]);
    setMergeState(null);
    setLinearState(null);
    setBinaryState(null);
    setStepCount(0);
  };

  const generateSortingArray = useCallback(() => {
    const size = isMergeSort ? mergeSize : arraySize;
    const newBars: BarState[] = [];
    for (let i = 0; i < size; i++) {
      newBars.push({
        value: Math.floor(Math.random() * 90) + 10,
        color: 'default',
      });
    }
    setBars(newBars);
    if (isMergeSort) {
      setMergeState({
        rows: buildMergeSortTreeRows(newBars.map((b) => b.value)),
        message: 'Ready — press Start to watch divide & conquer merge sort',
        phase: 'divide',
      });
    } else {
      setMergeState(null);
    }
    setStepCount(0);
  }, [arraySize, mergeSize, isMergeSort]);

  const generateSearchArray = useCallback(() => {
    const values: number[] = [];
    const used = new Set<number>();
    while (values.length < searchSize) {
      const v = Math.floor(Math.random() * 90) + 10;
      if (!used.has(v)) {
        used.add(v);
        values.push(v);
      }
    }
    values.sort((a, b) => a - b);
    setSearchValues(values);
    setTarget(values[Math.floor(values.length / 2)]);
    const previewCells = values.map((value) => ({
      value,
      color: 'default' as const,
    }));
    const preview = {
      cells: previewCells,
      currentIndex: -1,
      target: values[Math.floor(values.length / 2)],
      message: 'Ready — set target and press Start Search',
      found: false,
      done: false,
    };
    setLinearState(selectedAlgorithm === 'linearSearch' ? preview : null);
    setBinaryState(
      selectedAlgorithm === 'binarySearch'
        ? {
            cells: previewCells,
            pointers: {
              low: 0,
              mid: Math.floor((values.length - 1) / 2),
              high: values.length - 1,
            },
            target: preview.target,
            message: 'Ready — sorted array generated for binary search',
            found: false,
            done: false,
            iteration: 0,
          }
        : null
    );
    setStepCount(0);
  }, [searchSize, selectedAlgorithm]);

  const generateArray = useCallback(() => {
    if (isSearch) generateSearchArray();
    else generateSortingArray();
  }, [isSearch, generateSearchArray, generateSortingArray]);

  const updateBars = useCallback((updatedBars: BarState[]) => {
    setBars([...updatedBars]);
    setStepCount((prev) => prev + 1);
  }, []);

  const isCancelled = useCallback(() => cancelRef.current, []);

  const handleRun = async () => {
    if (isSearch && searchValues.length === 0) {
      generateSearchArray();
      return;
    }
    if (!isSearch && !isMergeSort && bars.length === 0) {
      generateSortingArray();
      return;
    }
    if (isMergeSort && bars.length === 0) {
      generateSortingArray();
      return;
    }

    setIsRunning(true);
    cancelRef.current = false;
    setStepCount(0);

    if (isMergeSort) {
      const values = bars.map((b) => b.value);
      setMergeState({
        rows: [],
        message: 'Starting merge sort...',
        phase: 'divide',
      });
      await runMergeSortDC(
        values,
        speed,
        (state) => {
          setMergeState(state);
          setStepCount((p) => p + 1);
        },
        isCancelled
      );
    } else if (selectedAlgorithm === 'linearSearch') {
      await runLinearSearch(
        searchValues,
        target,
        speed,
        (state) => {
          setLinearState(state);
          setStepCount((p) => p + 1);
        },
        isCancelled
      );
    } else if (selectedAlgorithm === 'binarySearch') {
      await runBinarySearch(
        searchValues,
        target,
        speed,
        (state) => {
          setBinaryState(state);
          setStepCount((p) => p + 1);
        },
        isCancelled
      );
    } else {
      const barsCopy = bars.map((bar) => ({
        ...bar,
        color: 'default' as const,
      }));
      setBars(barsCopy);
      const sortFn = SORT_FNS[selectedAlgorithm];
      if (sortFn) {
        await sortFn(barsCopy, speed, updateBars, isCancelled);
      }
    }

    setIsRunning(false);
  };

  const handleCancel = () => {
    cancelRef.current = true;
    setIsRunning(false);
    if (!isSearch && !isMergeSort) {
      setBars(bars.map((bar) => ({ ...bar, color: 'default' as const })));
    }
  };

  const currentInfo = ALGORITHM_INFO[selectedAlgorithm];

  const visualizationEmpty =
    (isMergeSort && !mergeState && bars.length === 0) ||
    (isSearch && searchValues.length === 0) ||
    (!isMergeSort && !isSearch && bars.length === 0);

  return (
    <div className="min-h-screen bg-slate-950 text-white font-mono">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent mb-2">
            Algorithm Visualizer
          </h1>
          <p className="text-slate-400 text-sm">
            Sorting bars, merge sort divide &amp; conquer tree, and search
            visualizations
          </p>
        </header>

        <div className="flex justify-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => handleCategoryChange('sorting')}
            disabled={isRunning}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              category === 'sorting'
                ? 'bg-cyan-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            } disabled:opacity-50`}
          >
            Sorting
          </button>
          <button
            type="button"
            onClick={() => handleCategoryChange('searching')}
            disabled={isRunning}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              category === 'searching'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            } disabled:opacity-50`}
          >
            Searching
          </button>
        </div>

        <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {isMergeSort ? (
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  Array Size (power of 2): {mergeSize}
                </label>
                <select
                  value={mergeSize}
                  onChange={(e) => setMergeSize(Number(e.target.value))}
                  disabled={isRunning}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white disabled:opacity-50"
                >
                  {MERGE_SORT_SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s} elements
                    </option>
                  ))}
                </select>
                <p className="text-xs text-slate-500 mt-1">
                  Tree view needs power-of-2 for clean splits
                </p>
              </div>
            ) : isSearch ? (
              <>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">
                    Array Size: {searchSize}
                  </label>
                  <input
                    type="range"
                    min={SEARCH_MIN_SIZE}
                    max={SEARCH_MAX_SIZE}
                    value={searchSize}
                    onChange={(e) => setSearchSize(Number(e.target.value))}
                    disabled={isRunning}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500 disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">
                    Target Value
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={target}
                    onChange={(e) => setTarget(Number(e.target.value))}
                    disabled={isRunning}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white disabled:opacity-50 focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (searchValues.length > 0) {
                        setTarget(
                          searchValues[
                            Math.floor(Math.random() * searchValues.length)
                          ]
                        );
                      }
                    }}
                    disabled={isRunning || searchValues.length === 0}
                    className="mt-2 text-xs text-emerald-400 hover:text-emerald-300 disabled:opacity-50"
                  >
                    Pick random from array
                  </button>
                </div>
              </>
            ) : (
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  Array Size: {arraySize}
                </label>
                <input
                  type="range"
                  min={MIN_ARRAY_SIZE}
                  max={MAX_ARRAY_SIZE}
                  value={arraySize}
                  onChange={(e) => setArraySize(Number(e.target.value))}
                  disabled={isRunning}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500 disabled:opacity-50"
                />
              </div>
            )}

            <div>
              <label className="block text-sm text-slate-400 mb-2">
                Speed: {speed}ms
              </label>
              <input
                type="range"
                min="1"
                max="200"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                disabled={isRunning}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500 disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-2">
                Algorithm
              </label>
              <select
                value={selectedAlgorithm}
                onChange={(e) => {
                  const id = e.target.value as AlgorithmId;
                  setSelectedAlgorithm(id);
                  setBars([]);
                  setMergeState(null);
                  setLinearState(null);
                  setBinaryState(null);
                  setStepCount(0);
                  if (searchValues.length > 0 && isSearchingAlgo(id)) {
                    const previewCells = searchValues.map((value) => ({
                      value,
                      color: 'default' as const,
                    }));
                    if (id === 'linearSearch') {
                      setLinearState({
                        cells: previewCells,
                        currentIndex: -1,
                        target,
                        message: 'Ready — press Start Search',
                        found: false,
                        done: false,
                      });
                    } else {
                      setBinaryState({
                        cells: previewCells,
                        pointers: {
                          low: 0,
                          mid: Math.floor((searchValues.length - 1) / 2),
                          high: searchValues.length - 1,
                        },
                        target,
                        message: 'Ready — sorted array for binary search',
                        found: false,
                        done: false,
                        iteration: 0,
                      });
                    }
                  } else {
                    setSearchValues([]);
                  }
                }}
                disabled={isRunning}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              >
                {algorithmsInCategory.map((algo) => (
                  <option key={algo} value={algo}>
                    {ALGORITHM_INFO[algo].name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-2">Steps</label>
              <div className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-lg font-bold text-cyan-400">
                {stepCount.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={generateArray}
              disabled={isRunning}
              className="flex-1 min-w-[120px] bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-500 px-6 py-3 rounded-lg font-medium transition-all border border-slate-600"
            >
              {isSearch ? 'Generate Sorted Array' : 'Generate Array'}
            </button>
            <button
              type="button"
              onClick={handleRun}
              disabled={
                isRunning ||
                (isSearch
                  ? searchValues.length === 0
                  : isMergeSort
                  ? bars.length === 0
                  : bars.length === 0)
              }
              className="flex-1 min-w-[120px] bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-500 px-6 py-3 rounded-lg font-medium transition-all"
            >
              {isRunning
                ? 'Running...'
                : isSearch
                ? 'Start Search'
                : isMergeSort
                ? 'Start Merge Sort'
                : 'Start Sort'}
            </button>
            {isRunning && (
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 min-w-[120px] bg-red-600 hover:bg-red-500 px-6 py-3 rounded-lg font-medium transition-all"
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 mb-6 min-h-[440px]">
          {isMergeSort ? (
            <MergeSortTreeView
              state={mergeState}
              isEmpty={visualizationEmpty && !mergeState}
            />
          ) : isSearch ? (
            <SearchView
              mode={selectedAlgorithm as 'linearSearch' | 'binarySearch'}
              linearState={linearState}
              binaryState={binaryState}
              isEmpty={
                searchValues.length === 0 ||
                (selectedAlgorithm === 'linearSearch' && !linearState) ||
                (selectedAlgorithm === 'binarySearch' && !binaryState)
              }
            />
          ) : (
            <div className="flex items-end justify-center gap-[2px] h-[400px] bg-slate-950 rounded-lg p-4">
              {bars.length === 0 ? (
                <div className="text-slate-600 text-center w-full">
                  Click &quot;Generate Array&quot; to start
                </div>
              ) : (
                bars.map((bar, index) => {
                  const barWidth = Math.max(
                    2,
                    Math.floor(800 / bars.length) - 2
                  );
                  return (
                    <div
                      key={index}
                      className={`transition-all duration-75 rounded-t-[2px] ${
                        bar.color === 'default'
                          ? 'bg-cyan-500'
                          : bar.color === 'comparing'
                          ? 'bg-red-500'
                          : bar.color === 'swapping'
                          ? 'bg-amber-500'
                          : bar.color === 'pivot'
                          ? 'bg-fuchsia-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{
                        height: `${bar.value * 3.5}px`,
                        width: `${barWidth}px`,
                      }}
                    />
                  );
                })
              )}
            </div>
          )}
        </div>

        <div className="bg-slate-900 rounded-xl border border-slate-800 p-6">
          <h2 className="text-xl font-bold mb-2 text-emerald-400">
            {currentInfo.name}
          </h2>
          <p className="text-slate-400 text-sm mb-4">{currentInfo.description}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-400 mb-1">Best Case</div>
              <div className="text-lg font-bold text-cyan-400">
                {currentInfo.timeComplexityBest}
              </div>
            </div>
            <div className="bg-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-400 mb-1">Average Case</div>
              <div className="text-lg font-bold text-amber-400">
                {currentInfo.timeComplexityAverage}
              </div>
            </div>
            <div className="bg-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-400 mb-1">Worst Case</div>
              <div className="text-lg font-bold text-red-400">
                {currentInfo.timeComplexityWorst}
              </div>
            </div>
            <div className="bg-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-400 mb-1">Space</div>
              <div className="text-lg font-bold text-emerald-400">
                {currentInfo.spaceComplexity}
              </div>
            </div>
          </div>
          {!isSearch && (
            <div className="mt-4 flex items-center gap-2">
              <span className="text-slate-400">Stability:</span>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  currentInfo.stable
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-red-500/20 text-red-400'
                }`}
              >
                {currentInfo.stable ? 'Stable' : 'Unstable'}
              </span>
            </div>
          )}
          {!isMergeSort && !isSearch && (
            <div className="mt-6 flex flex-wrap gap-4 text-sm">
              <Legend color="bg-cyan-500" label="Default" />
              <Legend color="bg-red-500" label="Comparing" />
              <Legend color="bg-amber-500" label="Swapping" />
              <Legend color="bg-fuchsia-500" label="Pivot" />
              <Legend color="bg-emerald-500" label="Sorted" />
            </div>
          )}
          <AlgorithmPseudocode algorithmId={selectedAlgorithm} />
        </div>
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-4 h-4 rounded ${color}`} />
      <span className="text-slate-400">{label}</span>
    </div>
  );
}
