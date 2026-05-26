# AlgoVisualizer

An interactive web app for learning classic **sorting** and **searching** algorithms through step-by-step animation. Built with **Next.js**, **React**, and **TypeScript**.

## Features

- **Sorting visualizations** — Bar charts with color-coded states (comparing, swapping, pivot, sorted)
- **Merge sort tree view** — Divide-and-conquer splits and merges shown level by level
- **Search visualizations** — Linear search (any array) and binary search (sorted array with low/mid/high pointers)
- **Adjustable controls** — Array size, animation speed, target value (search), step counter
- **Algorithm reference** — Time/space complexity, stability, short descriptions, and pseudocode per algorithm
- **Cancel anytime** — Stop a running visualization mid-run

---

## Algorithms

| Category  | Algorithm       | Visualization                            |
|-----------|-----------------|-------------------------------------------|
| Sorting   | Bubble Sort     | Adjacent bar comparisons & swaps          |
| Sorting   | Selection Sort  | Minimum selection & swap into place       |
| Sorting   | Insertion Sort  | Sorted prefix + shifting inserts          |
| Sorting   | Merge Sort      | Recursive divide & merge tree             |
| Sorting   | Quick Sort      | Lomuto partition around pivot             |
| Searching | Linear Search   | Left-to-right index scan                  |
| Searching | Binary Search   | Halving search range on sorted data       |

---

## Tech Stack

- [Next.js 16](https://nextjs.org/) (App Router)
- [React 18](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/) (UI primitives)

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ (20+ recommended)
- npm

### Install & Run

```bash
git clone <your-repo-url>
cd AlgoVisualizer
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Available Scripts

| Command               | Description                         |
|----------------------|-------------------------------------|
| `npm run dev`        | Start development server            |
| `npm run build`      | Create production build             |
| `npm run start`      | Run production server               |
| `npm run lint`       | Run ESLint                          |
| `npm run typecheck`  | Run TypeScript type checking        |

---

## Usage

1. Choose **Sorting** or **Searching**
2. Select an algorithm from the dropdown
3. Generate an array
4. Adjust speed and array size
5. Enter a target value for searching
6. Start visualization
7. View complexity analysis and pseudocode below

---

## Project Structure

```text
├── app/
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── AlgoVisualizer.tsx
│   ├── MergeSortTreeView.tsx
│   ├── SearchView.tsx
│   └── AlgorithmPseudocode.tsx
│
├── lib/
│   ├── bubbleSort.ts
│   ├── selectionSort.ts
│   ├── insertionSort.ts
│   ├── quickSort.ts
│   ├── mergeSortDC.ts
│   ├── linearSearch.ts
│   ├── binarySearch.ts
│   ├── algorithmPseudocode.ts
│   └── types.ts
│
└── ...
```

---

## Supported Algorithms

### Sorting Algorithms
- Bubble Sort
- Selection Sort
- Insertion Sort
- Merge Sort
- Quick Sort

### Searching Algorithms
- Linear Search
- Binary Search

---

## License

This project is open source and available under the MIT License.
