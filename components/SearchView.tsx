'use client';

import { LinearSearchState } from '@/lib/linearSearch';
import { BinarySearchState } from '@/lib/binarySearch';
import { SearchCellColor } from '@/lib/linearSearch';

const CELL_COLORS: Record<SearchCellColor, string> = {
  default: 'bg-cyan-600 border-cyan-500',
  checking: 'bg-amber-400 border-amber-300 ring-2 ring-amber-200 animate-pulse',
  found: 'bg-emerald-500 border-emerald-400 ring-2 ring-emerald-300',
  excluded: 'bg-slate-800 border-slate-700 opacity-40',
  'not-found': 'bg-slate-700 border-slate-600 opacity-60',
};

interface SearchViewProps {
  mode: 'linearSearch' | 'binarySearch';
  linearState: LinearSearchState | null;
  binaryState: BinarySearchState | null;
  isEmpty: boolean;
}

export default function SearchView({
  mode,
  linearState,
  binaryState,
  isEmpty,
}: SearchViewProps) {
  if (isEmpty) {
    return (
      <div className="flex items-center justify-center h-full min-h-[360px] text-slate-600 text-center px-4">
        Generate a sorted array and set a target value, then start search
      </div>
    );
  }

  if (mode === 'linearSearch' && linearState) {
    return <LinearView state={linearState} />;
  }

  if (mode === 'binarySearch' && binaryState) {
    return <BinaryView state={binaryState} />;
  }

  return (
    <div className="flex items-center justify-center h-full min-h-[360px] text-slate-600">
      Select an algorithm and generate array
    </div>
  );
}

function SearchCell({
  value,
  color,
  index,
}: {
  value: number;
  color: SearchCellColor;
  index: number;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={`flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-lg border-2 text-base font-bold transition-all duration-200 ${CELL_COLORS[color]}`}
      >
        {value}
      </div>
      <span className="text-[10px] text-slate-500">{index}</span>
    </div>
  );
}

function LinearView({ state }: { state: LinearSearchState }) {
  return (
    <div className="flex flex-col h-full min-h-[360px] gap-6">
      <div className="px-3 py-3 rounded-lg bg-slate-800/80 border border-slate-700">
        <p className="text-sm text-slate-300">{state.message}</p>
        <p className="text-xs text-slate-500 mt-1">
          Target: <span className="text-amber-400 font-bold">{state.target}</span>
          {state.currentIndex >= 0 && (
            <>
              {' '}
              · Scanning index{' '}
              <span className="text-cyan-400">{state.currentIndex}</span>
            </>
          )}
        </p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-8">
        <div className="flex items-center gap-1">
          <span className="text-xs text-slate-500 mr-2">start →</span>
          {state.cells.map((cell, i) => (
            <SearchCell key={i} value={cell.value} color={cell.color} index={i} />
          ))}
          <span className="text-xs text-slate-500 ml-2">→ end</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-400">
          <div className="w-8 h-1 bg-amber-400 rounded" />
          <span>Scanner moves one index at a time (O(n))</span>
        </div>
      </div>

      <SearchLegend showExcluded />
    </div>
  );
}

function BinaryView({ state }: { state: BinarySearchState }) {
  const { pointers } = state;
  const showPointers = !state.done || state.found;

  return (
    <div className="flex flex-col h-full min-h-[360px] gap-6">
      <div className="px-3 py-3 rounded-lg bg-slate-800/80 border border-slate-700">
        <p className="text-sm text-slate-300">{state.message}</p>
        <p className="text-xs text-slate-500 mt-1">
          Target: <span className="text-amber-400 font-bold">{state.target}</span>
          {state.iteration > 0 && (
            <> · Iteration {state.iteration}</>
          )}
        </p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        {showPointers && pointers.mid >= 0 && (
          <div
            className="relative flex justify-center gap-1 mb-2"
            style={{ minWidth: state.cells.length * 60 }}
          >
            {state.cells.map((_, i) => {
              let label = '';
              let color = 'transparent';
              if (i === pointers.low) {
                label = 'L';
                color = 'text-blue-400';
              } else if (i === pointers.mid) {
                label = 'M';
                color = 'text-fuchsia-400';
              } else if (i === pointers.high) {
                label = 'H';
                color = 'text-orange-400';
              }
              return (
                <div
                  key={i}
                  className="w-12 sm:w-14 flex justify-center"
                >
                  <span className={`text-xs font-bold ${color}`}>{label}</span>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex items-center gap-1 relative">
          {state.cells.map((cell, i) => (
            <SearchCell key={i} value={cell.value} color={cell.color} index={i} />
          ))}
        </div>

        {showPointers && pointers.mid >= 0 && (
          <div className="flex gap-6 text-xs mt-2">
            <span className="text-blue-400">Low = {pointers.low}</span>
            <span className="text-fuchsia-400">Mid = {pointers.mid}</span>
            <span className="text-orange-400">High = {pointers.high}</span>
          </div>
        )}

        <p className="text-sm text-slate-500 text-center max-w-md">
          Search space shrinks by half each step — requires a sorted array (O(log n))
        </p>
      </div>

      <SearchLegend showExcluded />
      <div className="flex flex-wrap gap-4 text-xs justify-center">
        <span className="text-blue-400">L = low bound</span>
        <span className="text-fuchsia-400">M = mid</span>
        <span className="text-orange-400">H = high bound</span>
      </div>
    </div>
  );
}

function SearchLegend({ showExcluded }: { showExcluded?: boolean }) {
  return (
    <div className="flex flex-wrap gap-3 text-xs justify-center pt-2 border-t border-slate-800">
      <Legend color="bg-cyan-600" label="In range" />
      <Legend color="bg-amber-400" label="Checking" />
      <Legend color="bg-emerald-500" label="Found" />
      {showExcluded && <Legend color="bg-slate-800" label="Excluded" />}
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-3 h-3 rounded ${color}`} />
      <span className="text-slate-400">{label}</span>
    </div>
  );
}
