import { defineConfig } from "vite";
import { compile } from "@riotjs/compiler";
export default defineConfig({
  base: "/moagem/",
  plugins: [
    {
      name: "riot-components",
      enforce: "pre",
      transform(source, id) {
        if (!id.endsWith(".riot")) return;
        const compiled = compile(source, { file: id });
        return { code: compiled.code, map: compiled.map };
      },
    },
  ],
});
