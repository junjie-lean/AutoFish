const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.join(__dirname, "..", "..", "..");
const dir = path.join(__dirname, "..", "dist");
const files = ["main.js", "main.css", "advsettings.js", "advsettings.css"];

const build = () => {
  execFileSync(process.execPath, [path.join(root, "build-ui.js")], {
    stdio: "inherit",
  });
};

if (process.argv.includes("--build")) build();

const missing = files.filter((file) => !fs.existsSync(path.join(dir, file)));

if (missing.length) {
  build();
}
