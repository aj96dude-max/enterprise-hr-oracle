# Enterprise Employee HR System - Dependencies Report

This document details the dependencies and technologies utilized in building the **Enterprise Employee HR System (`enterprise-hr-oracle`)**.

---

## 📦 1. Runtime Dependencies (`dependencies`)

These packages are bundled into the production JavaScript application and run directly in the user's browser.

| Package | Version | Description & Role in App |
| :--- | :--- | :--- |
| **[`react`](https://react.dev/)** | `^19.2.7` | **Core UI Library:** Powers the functional component architecture, reactive state management (`useState`, `useEffect`, `useMemo`), and declarative rendering hierarchy. |
| **[`react-dom`](https://react.dev/)** | `^19.2.7` | **DOM Renderer:** Bridges React components to the web browser's DOM, enabling rendering via `createRoot` (`src/main.tsx`). |
| **[`lucide-react`](https://lucide.dev/)** | `^1.24.0` | **Iconography System:** Provides modern, responsive SVG icons across all views including employee cards, navigation headers, metrics summaries, and search/filter controls. |
| **[`papaparse`](https://www.papaparse.com/)** | `^5.5.4` | **CSV & Data Processing Engine:** Handles fast client-side CSV parsing and generation for bulk employee data imports, spreadsheet uploads, and tabular data exports. |
| **[`@types/papaparse`](https://www.npmjs.com/package/@types/papaparse)** | `^5.5.2` | **Type Definitions:** Provides strict TypeScript interfaces and types for PapaParse functions, ensuring compile-time safety during CSV ingestion and error handling. |

---

## 🛠️ 2. Development Dependencies (`devDependencies`)

These tools are utilized exclusively during local development, type checking, code linting, and bundling production assets.

| Package | Version | Description & Role in App |
| :--- | :--- | :--- |
| **[`vite`](https://vitejs.dev/)** | `^8.1.1` | **Next-Generation Build Tool & Dev Server:** Provides lightning-fast local development with instant Hot Module Replacement (HMR) and bundles production assets with optimized code splitting. |
| **[`@vitejs/plugin-react`](https://github.com/vitejs/vite-plugin-react)** | `^6.0.3` | **Vite React Plugin:** Enables Fast Refresh and JSX/TSX syntax transformation using ultra-fast compiler optimizations. |
| **[`typescript`](https://www.typescriptlang.org/)** | `~6.0.2` | **Static Type System:** Enforces strict type checking across all data models (`src/types.ts`), components, and utility functions, preventing runtime errors before deployment. |
| **[`oxlint`](https://oxc.rs/docs/guide/usage/linter/rules)** | `^1.71.0` | **High-Performance Linter:** An ultra-fast linter powered by the Oxc Rust-based compiler that checks for React rules of hooks, code hygiene, and best practices. |
| **[`@types/node`](https://www.npmjs.com/package/@types/node)** | `^24.13.2` | **Node.js Type Definitions:** Type support for Node.js environment variables, filesystem operations, and build-time configuration files (`vite.config.ts`). |
| **[`@types/react`](https://www.npmjs.com/package/@types/react)** | `^19.2.17` | **React Type Definitions:** Precise TypeScript interfaces for React 19 JSX elements, component props, event handlers, and hooks. |
| **[`@types/react-dom`](https://www.npmjs.com/package/@types/react-dom)** | `^19.2.3` | **React DOM Type Definitions:** Type interfaces for DOM rendering roots, portals, and hydration utilities. |

---

## 💻 3. System Requirements & Compatibility

- **Runtime Environment:** Node.js v18.0+ (v20+ recommended for Vite 8 and React 19 builds)
- **Supported Browsers:** Modern browsers supporting ES Modules and ES2022+ features (Chrome 89+, Firefox 89+, Safari 15+, Edge 89+)
- **Build Commands:**
  - `npm run dev`: Start local development server with Vite HMR
  - `npm run build`: Run TypeScript compiler (`tsc -b`) and bundle optimized production assets (`vite build`)
  - `npm run lint`: Run high-speed `oxlint` diagnostics
