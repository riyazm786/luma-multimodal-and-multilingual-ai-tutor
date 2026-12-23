const esbuild = require("esbuild");
const fs = require("fs");
const path = require("path");

async function build() {
  const buildDir = path.join(__dirname, "build");
  if (!fs.existsSync(buildDir)) {
    fs.mkdirSync(buildDir, { recursive: true });
  }

  // Copy static PWA and HTML assets from public/ to build/
  const publicFiles = ["index.html", "manifest.json", "sw.js", "icon.svg"];
  for (const file of publicFiles) {
    const srcPath = path.join(__dirname, "public", file);
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, path.join(buildDir, file));
    }
  }

  fs.cpSync(path.join(__dirname,"public/studio"),path.join(buildDir,"studio"),{recursive:true});
  const catalog = path.join(__dirname, "../data/ncert_manifest.json");
  if (fs.existsSync(catalog)) fs.copyFileSync(catalog, path.join(buildDir, "studio/ncert_manifest.json"));
  fs.copyFileSync(path.join(__dirname,"node_modules/@mediapipe/camera_utils/camera_utils.js"),path.join(buildDir,"camera_utils.js"));
  require("child_process").execFileSync(process.execPath,[require.resolve("tailwindcss/lib/cli.js"),"-i","src/utilities.css","--content","./src/**/*.{js,jsx},./public/index.html","-o","build/utilities.css","--minify"],{cwd:__dirname,stdio:"inherit"});
  console.log("Compiling React application with esbuild...");
  const start = Date.now();

  await esbuild.build({
    entryPoints: [path.join(__dirname, "src", "index.jsx")],
    bundle: true,
    outfile: path.join(buildDir, "bundle.js"),
    minify: true,
    sourcemap: false,
    loader: {
      ".js": "jsx",
      ".jsx": "jsx",
      ".css": "css"
    },
    define: {
      "process.env.NODE_ENV": '"production"'
    }
  });

  console.log(`React build completed in ${Date.now() - start}ms! Output: ${buildDir}`);
}

build().catch((err) => {
  console.error("Build failed:", err);
  process.exit(1);
});
