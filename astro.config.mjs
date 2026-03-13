import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";

export default defineConfig({
  base: "/rlhf-book-tutorial",
  integrations: [mdx()],
  outDir: "./docs",
  site: "https://kiankyars.github.io"
});
