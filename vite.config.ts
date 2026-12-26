import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, normalizePath } from "vite";

// Second checkouts of this project live in this folder, and their saves must not reload these pages.
// In small letters, because Windows spells one folder in more than one way.
const worktrees = `${normalizePath(import.meta.dirname)}/.claude/worktrees`.toLowerCase();

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // Every demo is a Demo.tsx, so its built file takes the name of the term's folder.
        chunkFileNames: ({ facadeModuleId }) => {
          const id = /\/src\/terms\/([^/]+)\/Demo\.tsx$/.exec(facadeModuleId ?? "")?.[1];
          return id ? `assets/${id}-demo-[hash].js` : "assets/[name]-[hash].js";
        },
      },
    },
  },
  server: {
    host: "127.0.0.1",
    port: 4173,
    // Not a pattern such as **/.claude/worktrees/**: inside a second checkout that is every file.
    watch: { ignored: [(file: string) => `${file.toLowerCase()}/`.startsWith(`${worktrees}/`)] },
  },
});
