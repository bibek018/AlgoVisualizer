'use client';

import { AlgorithmId } from '@/lib/types';
import { ALGORITHM_PSEUDOCODE } from '@/lib/algorithmPseudocode';

interface AlgorithmPseudocodeProps {
  algorithmId: AlgorithmId;
}

export default function AlgorithmPseudocode({
  algorithmId,
}: AlgorithmPseudocodeProps) {
  const { language, code, note } = ALGORITHM_PSEUDOCODE[algorithmId];

  return (
    <div className="mt-6 border-t border-slate-800 pt-6">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wide">
          {language}
        </h3>
        <span className="text-xs text-slate-500 font-normal normal-case">
          Updates with selected algorithm
        </span>
      </div>
      <pre className="overflow-x-auto rounded-lg bg-slate-950 border border-slate-800 p-4 text-sm leading-relaxed text-slate-300 whitespace-pre">
        {code}
      </pre>
      {note && (
        <p className="mt-3 text-xs text-slate-500 leading-relaxed">{note}</p>
      )}
    </div>
  );
}
