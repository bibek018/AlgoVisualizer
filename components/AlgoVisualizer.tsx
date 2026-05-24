'use client';

import { useState, useRef, useCallback } from 'react';
import { BarState, ALGORITHM_INFO, SortFunction } from '@/lib/types';
import { bubbleSort } from '@/lib/bubbleSort';
import { selectionSort } from '@/lib/selectionSort';
import { insertionSort } from '@/lib/insertionSort';
import { mergeSort } from '@/lib/mergeSort';
import { quickSort } from '@/lib/quickSort';

const ALGORITHMS: Record<string, SortFunction> = {
  bubbleSort,
  selectionSort,
  insertionSort,
  mergeSort,
  quickSort,
};

const MIN_ARRAY_SIZE = 10;
const MAX_ARRAY_SIZE = 120;

export default function AlgoVisualizer() {
  const [arraySize, setArraySize] = useState(50);
  const [speed, setSpeed] = useState(20);
  const [bars, setBars] = useState<BarState[]>([]);
  const [isSorting, setIsSorting] = useState(false);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('bubbleSort');
  const [comparisons, setComparisons] = useState(0);
  const cancelRef = useRef(false);

  const generateArray = useCallback(() => {
    const newBars: BarState[] = [];
    for (let i = 0; i < arraySize; i++) {
      newBars.push({
        value: Math.floor(Math.random() * 100) + 5,
        color: 'default',
      });
    }
    setBars(newBars);
    setComparisons(0);
  }, [arraySize]);

  const updateBars = useCallback((updatedBars: BarState[]) => {
    setBars([...updatedBars]);
    setComparisons((prev) => prev + 1);
  }, []);

  const isCancelled = useCallback(() => {
    return cancelRef.current;
  }, []);

  const handleSort = async () => {
    if (bars.length === 0) {
      generateArray();
      return;
    }

    setIsSorting(true);
    cancelRef.current = false;
    setComparisons(0);

    const sortFn = ALGORITHMS[selectedAlgorithm];
    const barsCopy = bars.map((bar) => ({ ...bar, color: 'default' as const }));
    setBars(barsCopy);

    await sortFn(barsCopy, speed, updateBars, isCancelled);

    setIsSorting(false);
  };

  const handleCancel = () => {
    cancelRef.current = true;
    setIsSorting(false);
    const resetBars = bars.map((bar) => ({ ...bar, color: 'default' as const }));
    setBars(resetBars);
  };

  const currentInfo = ALGORITHM_INFO[selectedAlgorithm];

  return (
    <div className="min-h-screen bg-slate-950 text-white font-mono">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent mb-2">
            Algorithm Visualizer
          </h1>
          <p className="text-slate-400 text-sm">
            Visualize sorting algorithms in real-time
          </p>
        </header>

        <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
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
                disabled={isSorting}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500 disabled:opacity-50"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>{MIN_ARRAY_SIZE}</span>
                <span>{MAX_ARRAY_SIZE}</span>
              </div>
            </div>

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
                disabled={isSorting}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500 disabled:opacity-50"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>Fast</span>
                <span>Slow</span>
              </div>
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-2">
                Algorithm
              </label>
              <select
                value={selectedAlgorithm}
                onChange={(e) => setSelectedAlgorithm(e.target.value)}
                disabled={isSorting}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              >
                {Object.keys(ALGORITHMS).map((algo) => (
                  <option key={algo} value={algo}>
                    {ALGORITHM_INFO[algo].name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-2">
                Comparisons
              </label>
              <div className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-lg font-bold text-cyan-400">
                {comparisons.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={generateArray}
              disabled={isSorting}
              className="flex-1 min-w-[120px] bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-500 px-6 py-3 rounded-lg font-medium transition-all duration-200 border border-slate-600"
            >
              Generate Array
            </button>
            <button
              onClick={handleSort}
              disabled={isSorting || bars.length === 0}
              className="flex-1 min-w-[120px] bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-500 px-6 py-3 rounded-lg font-medium transition-all duration-200"
            >
              {isSorting ? 'Sorting...' : 'Start Sort'}
            </button>
            {isSorting && (
              <button
                onClick={handleCancel}
                className="flex-1 min-w-[120px] bg-red-600 hover:bg-red-500 px-6 py-3 rounded-lg font-medium transition-all duration-200"
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 mb-6">
          <div className="flex items-end justify-center gap-[2px] h-[400px] bg-slate-950 rounded-lg p-4">
            {bars.length === 0 ? (
              <div className="text-slate-600 text-center w-full">
                Click &quot;Generate Array&quot; to start
              </div>
            ) : (
              bars.map((bar, index) => {
                const barWidth = Math.max(2, Math.floor(800 / bars.length) - 2);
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
        </div>

        <div className="bg-slate-900 rounded-xl border border-slate-800 p-6">
          <h2 className="text-xl font-bold mb-4 text-emerald-400">
            {currentInfo.name}
          </h2>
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
          <div className="mt-6 flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-cyan-500" />
              <span className="text-slate-400">Default</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-red-500" />
              <span className="text-slate-400">Comparing</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-amber-500" />
              <span className="text-slate-400">Swapping</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-fuchsia-500" />
              <span className="text-slate-400">Pivot</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-emerald-500" />
              <span className="text-slate-400">Sorted</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
