// Everything in 3D, in one file, so that three.js is loaded once.
// Build: npx esbuild src/3d.js --bundle --minify --format=esm --legal-comments=eof --outfile=lib/vo3d.js (needs three@0.180.0).
export { stage } from "./vo3d.js";
export { logos } from "./logos3d.js";
