import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        index: resolve(process.cwd(), "index.html"),
        syllabus: resolve(process.cwd(), "html/syllabus.html"),
        handbook: resolve(process.cwd(), "html/handbook.html"),
        timetable: resolve(process.cwd(), "html/timetable.html"),
        traffic: resolve(process.cwd(), "html/traffic.html"),
      },
    },
  },
});
