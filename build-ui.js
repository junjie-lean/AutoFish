const esbuild = require("esbuild");
const path = require("path");

const watch = process.argv.includes("--watch");

const options = {
  entryPoints: {
    main: path.join(__dirname, "app/ui/react/main.jsx"),
    advsettings: path.join(__dirname, "app/ui/react/advsettings.jsx"),
  },
  outdir: path.join(__dirname, "app/ui/dist"),
  bundle: true,
  platform: "browser",
  format: "iife",
  target: "chrome104",
  jsx: "transform",
  minify: !watch,
  sourcemap: watch,
  external: ["electron"],
  logLevel: "info",
};

if (watch) {
  esbuild.context(options).then((ctx) => ctx.watch());
} else {
  esbuild.buildSync(options);
}
