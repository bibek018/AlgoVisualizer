'use client';

import {
  MergeSortDCState,
  MergeSortCell,
  MergeCellColor,
} from '@/lib/mergeSortDC';

const CELL_COLORS: Record<MergeCellColor, string> = {
  default: 'bg-cyan-600 border-cyan-500',
  dividing: 'bg-amber-500 border-amber-400 ring-2 ring-amber-300',
  'left-half': 'bg-sky-600 border-sky-400',
  'right-half': 'bg-violet-600 border-violet-400',
  comparing: 'bg-red-500 border-red-400 scale-110',
  merging: 'bg-orange-500 border-orange-400',
  sorted: 'bg-emerald-500 border-emerald-400',
};

function Cell({ cell }: { cell: MergeSortCell }) {
  return (
    <div
      className={`flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-md border-2 text-sm font-bold transition-all duration-200 ${CELL_COLORS[cell.color]}`}
    >
      {cell.value}
    </div>
  );
}

interface MergeSortTreeViewProps {
  state: MergeSortDCState | null;
  isEmpty: boolean;
}

export default function MergeSortTreeView({ state, isEmpty }: MergeSortTreeViewProps) {
  if (isEmpty || !state) {
    return (
      <div className="flex items-center justify-center h-full min-h-[360px] text-slate-600 text-center px-4">
        Generate an array (power of 2 size: 8 or 16) to see divide &amp; conquer merge sort
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-[360px] gap-4">
      <div className="flex-shrink-0 px-2 py-3 rounded-lg bg-slate-800/80 border border-slate-700">
        <p className="text-sm text-slate-300 leading-relaxed">{state.message}</p>
        <p className="text-xs text-slate-500 mt-1 capitalize">
          Phase: {state.phase}
          {state.activeDepth !== undefined && ` · depth ${state.activeDepth}`}
        </p>
      </div>

      <div className="flex-1 overflow-auto flex flex-col items-center gap-6 py-4">
        {state.rows.map((row, depth) => (
          <div key={depth} className="flex flex-col items-center gap-2 w-full">
            <span className="text-xs text-slate-500 uppercase tracking-wider">
              {depth === 0
                ? 'Whole array'
                : depth === state.rows.length - 1
                ? 'Base case (size 1)'
                : `Split level ${depth}`}
            </span>
            <div className="flex flex-wrap justify-center gap-3">
              {row.map((segment, segIdx) => (
                <div
                  key={segIdx}
                  className={`flex gap-1 p-2 rounded-lg border-2 transition-all duration-300 ${
                    state.activeDepth === depth
                      ? 'border-amber-500/60 bg-amber-500/5'
                      : 'border-slate-700/50 bg-slate-800/30'
                  }`}
                >
                  {segment.cells.map((cell, cellIdx) => (
                    <Cell key={cellIdx} cell={cell} />
                  ))}
                </div>
              ))}
            </div>
            {depth < state.rows.length - 1 && (
              <div className="text-slate-600 text-lg leading-none">↓ divide</div>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 text-xs justify-center pt-2 border-t border-slate-800">
        <Legend color="bg-amber-500" label="Dividing" />
        <Legend color="bg-sky-600" label="Left half" />
        <Legend color="bg-violet-600" label="Right half" />
        <Legend color="bg-red-500" label="Comparing" />
        <Legend color="bg-orange-500" label="Merging" />
        <Legend color="bg-emerald-500" label="Sorted" />
      </div>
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
