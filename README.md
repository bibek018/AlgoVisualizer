# AlgoVisualizer

An interactive web app for learning classic **sorting** and **searching** algorithms through step-by-step animation. Built with **Next.js**, **React**, and **TypeScript**.

## Features

- **Sorting visualizations** — Bar charts with color-coded states (comparing, swapping, pivot, sorted)
- **Merge sort tree view** — Divide-and-conquer splits and merges shown level by level
- **Search visualizations** — Linear search (any array) and binary search (sorted array with low/mid/high pointers)
- **Adjustable controls** — Array size, animation speed, target value (search), step counter
- **Algorithm reference** — Time/space complexity, stability, short descriptions, and **pseudocode** per algorithm
- **Cancel anytime** — Stop a running visualization mid-run

## Algorithms

| Category   | Algorithm      | Visualization                          |
| ---------- | -------------- | -------------------------------------- |
| Sorting    | Bubble Sort    | Adjacent bar comparisons & swaps       |
| Sorting    | Selection Sort | Minimum selection & swap into place      |
| Sorting    | Insertion Sort | Sorted prefix + shifting inserts       |
| Sorting    | Merge Sort     | Recursive divide & merge tree          |
| Sorting    | Quick Sort     | Lomuto partition around pivot          |
| Searching  | Linear Search  | Left-to-right index scan               |
| Searching  | Binary Search  | Halving search range on sorted data    |

## Tech Stack

- [Next.js 16](https://nextjs.org/) (App Router)
- [React 18](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/) (UI primitives)

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ (20+ recommended)
- npm

### Install & run

```bash
git clone <your-repo-url>
cd AlgoVisualizer
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Other scripts

| Command            | Description                    |
| ------------------ | ------------------------------ |
| `npm run dev`      | Start development server       |
| `npm run build`    | Production build               |
| `npm run start`    | Serve production build         |
| `npm run lint`     | Run ESLint on app source       |
| `npm run typecheck`| Type-check without emitting    |

## Usage

1. Choose **Sorting** or **Searching** at the top.
2. Pick an algorithm from the dropdown.
3. Click **Generate Array** (or **Generate Sorted Array** for search).
4. Adjust **speed** and array size as needed.
5. For search: set a **target** value, then click **Start Search**.
6. For sorting: click **Start Sort** (or **Start Merge Sort** for merge sort).
7. Scroll to the info panel for complexity stats and pseudocode.

## Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout & metadata
│   └── page.tsx            # Main page
├── components/
│   ├── AlgoVisualizer.tsx  # Main UI & orchestration
│   ├── MergeSortTreeView.tsx
│   ├── SearchView.tsx
│   └── AlgorithmPseudocode.tsx
├── lib/
│   ├── bubbleSort.ts
│   ├── selectionSort.ts
│   ├── insertionSort.ts
│   ├── quickSort.ts
│   ├── mergeSortDC.ts      # Merge sort (divide & conquer)
│   ├── linearSearch.ts
│   ├── binarySearch.ts
│   ├── algorithmPseudocode.ts
│   └── types.ts            # Algorithm metadata & types
└── ...
```

