# RxCore Basic: loading three.js and pdf.js as ES modules

This guide applies to RxCore Basic 38.31 and later. It shows how a web page loads three.js and pdf.js as ES modules and hands them to RxCore. The reference setup is the Rasterex Web Viewer for pdf.js:
https://github.com/Rasterex-Software/Rasterex-Web-Viewer-main-pdfjs

The file paths below are relative to `src/` in that repository.

This `Basic` folder contains the loader and three.js module files, so you can use them without the viewer repository:
`three.loader.js`, `pdfjs-loader.mjs`, `three.module.min.js`, `GLTFLoader.js`, `BufferGeometryUtils.js` and `ViewCube.js`.
The pdf.js build itself (`pdf.mjs`, `pdf.worker.mjs` and `web/cmaps/`) is not included here. Take it from the viewer repository or from the pdf.js 4.5.136 release. `pdfjs-loader.mjs` imports pdf.js from `../vendors/pdfjs/build/pdf.mjs`. If you place pdf.js somewhere else, change that path.

## Legacy pdf.js removed

From version 38.31, RxCore supports only the ES module build of pdf.js, loaded through `RxCore.setPDFLib()`. Support for the old non-module pdf.js (2.x `pdf.js` and `pdf.worker.js`) has been removed:

- `RxCore.legacyPDFJS()` has been removed. Remove any calls to it.
- The `PDFLib` and `PDFWorker` entries in `rxconfig.js` are no longer used and have been removed from the reference `rxconfig.js`.
- Remove any `<script src=".../pdf.js">` tag from your page and use `pdfjs-loader.mjs` as described below.

## Versions

| Library  | Version | Build used                                   |
|----------|---------|----------------------------------------------|
| three.js | r151    | `assets/scripts/three.module.min.js`         |
| pdf.js   | 4.5.136 | `assets/vendors/pdfjs/build/pdf.mjs` and `pdf.worker.mjs` |

Both libraries are included as plain files under `assets/`. They are not npm packages. The Angular build copies the whole `src/assets` folder to the output, so after deployment the files sit next to the viewer exactly as they do in the repository.

## Files

| File | Type | Purpose |
|------|------|---------|
| `assets/scripts/three.module.min.js` | ES module | three.js r151 |
| `assets/scripts/GLTFLoader.js` | ES module | glTF/GLB loader for 3D models (imports `three`) |
| `assets/scripts/BufferGeometryUtils.js` | ES module | Geometry helpers (imports `three`) |
| `assets/scripts/ViewCube.js` | ES module | 3D view cube (imports `three`) |
| `assets/scripts/three.loader.js` | ES module | Imports the modules above and makes them available to RxCore |
| `assets/scripts/Detector.js` | Classic script | WebGL detection helper (optional, not used by RxCore) |
| `assets/vendors/pdfjs/build/pdf.mjs` | ES module | pdf.js main library |
| `assets/vendors/pdfjs/build/pdf.worker.mjs` | ES module | pdf.js worker |
| `assets/vendors/pdfjs/web/cmaps/` | Data | Character maps for CJK and other non-embedded encodings |
| `assets/scripts/pdfjs-loader.mjs` | ES module | Imports pdf.js, sets the worker and hands the library to RxCore |
| `assets/scripts/rxconfig.js` | Classic script | Server and pdf.js paths (`RxConfig`) |
| `assets/scripts/rxcorefunctions.min.js` | Classic script | RxCore |

RxCore is a classic script, not a module. It expects three.js under the global `THREE` and receives pdf.js through `RxCore.setPDFLib()`. The two loader files connect the modules to RxCore.

## index.html

The relevant part of `index.html` is shown below. The order of the tags matters.

```html
<head>
  <base href="/">

  <!-- 1. Import map: tells the browser where the bare name "three" points -->
  <script type="importmap">
    {
      "imports": {
        "three": "./assets/scripts/three.module.min.js"
      }
    }
  </script>

  <!-- 2. three.js loader (module, runs after parsing) -->
  <script type="module" src="./assets/scripts/three.loader.js"></script>

  <!-- 3. Classic scripts (run during parsing) -->
  <script src="assets/scripts/Detector.js"></script>
  <script type="text/javascript" src="assets/scripts/rxconfig.js"></script>
  <script type="text/javascript" src="assets/config/UIConfig.js"></script>
  <script type="text/javascript" src="assets/scripts/rxconstants.js"></script>

  <!-- 4. RxCore (deferred) -->
  <script type="text/javascript" src="assets/scripts/rxcorefunctions.min.js" defer></script>

  <!-- 5. pdf.js loader (module, runs after RxCore) -->
  <script type="module" src="./assets/scripts/pdfjs-loader.mjs"></script>
</head>
```

### Why this order works

- **The import map comes first.** The browser only accepts an import map placed before any module script. `GLTFLoader.js`, `BufferGeometryUtils.js`, `ViewCube.js` and `three.loader.js` all use `import ... from 'three'`, and the import map resolves that name to `three.module.min.js`.
- **Classic scripts without `defer` run during parsing.** That makes `RxConfig` available before any module code runs.
- **Deferred scripts and module scripts run after parsing, in the order they appear in the document.** The order is:
  1. `three.loader.js` runs and sets `window.THREE`.
  2. `rxcorefunctions.min.js` runs. `THREE` is already there and `RxCore` gets defined.
  3. `pdfjs-loader.mjs` runs. `RxCore` and `RxConfig` both exist, so it can hand pdf.js over.

  Keep `defer` on the RxCore script, and keep `pdfjs-loader.mjs` after it. If the pdf.js loader runs before RxCore exists, `RxCore.setPDFLib` fails.

## three.js: three.loader.js

```js
import * as THREE from "three";
import { GLTFLoader } from "./GLTFLoader.js";
import { ViewCube } from "./ViewCube.js";
import * as BufferGeometryUtils from './BufferGeometryUtils.js';

window.THREE = window.THREE || {};
Object.assign(window.THREE, THREE, { GLTFLoader, BufferGeometryUtils });
window.ViewCube = ViewCube;
```

RxCore uses these globals:

- `THREE.*`: core three.js classes (renderer, scene, cameras, materials and so on).
- `THREE.GLTFLoader`: loads the GLB/glTF files the server creates for 3D formats such as IFC, Revit and DWF 3D.
- `THREE.BufferGeometryUtils`: geometry merging and similar helpers.
- `ViewCube`: the 3D view cube. RxCore checks `typeof ViewCube !== 'undefined'` and skips the view cube if it is missing.

RxCore runs its own WebGL check before it sets up 3D. Without WebGL, 2D and PDF files still work and 3D is switched off. The reference viewer also loads `Detector.js`, but RxCore doesn't depend on it.

The old non-module `three.min.js` is no longer used, and neither is the separate classic `GLTFLoader.js`. Don't load them as well as the module version. If you do, two copies of three.js end up in the page.

## pdf.js: pdfjs-loader.mjs

```js
import * as pdfjsLib from '../vendors/pdfjs/build/pdf.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc = RxConfig.PDFWorkermodule;

RxCore.setPDFLib(pdfjsLib);
```

- The library is imported with a path relative to `pdfjs-loader.mjs`. `RxConfig.PDFLibmodule` is not used for the import. It is only kept as a setting.
- The worker URL comes from `RxConfig.PDFWorkermodule`.
- `RxCore.setPDFLib(pdfjsLib)` hands the library to RxCore, and RxCore uses it for every PDF operation after that. It also writes the pdf.js version to the console, which is a quick way to check that the right build is loaded.

RxCore passes `RxConfig.PDFcmap` as `cMapUrl` (with `cMapPacked: true`) when it opens a PDF.

## rxconfig.js settings

```js
/* PDFJS references */
var PDFcmap = baseURL + "assets/vendors/pdfjs/web/cmaps/";

var PDFLibmodule    = baseURLWeb + "assets/vendors/pdfjs/build/pdf.mjs";
var PDFWorkermodule = baseURLWeb + "assets/vendors/pdfjs/build/pdf.worker.mjs";
```

They are returned from `RxConfig` as `PDFcmap`, `PDFLibmodule` and `PDFWorkermodule`. Point them at the folder where the viewer is deployed on your own server.

Check these points:

- `PDFcmap` and `PDFWorkermodule` must point at the folder the viewer is actually served from. If `PDFWorkermodule` is wrong, no PDF opens. If `PDFcmap` is wrong, text in PDFs that rely on external character maps (for example CJK fonts) comes out wrong.
- `rxconfig.js` is plain JavaScript, so when a variable is declared twice the last line wins. If you keep a `localhost` line for development, comment it out before you deploy.
- The worker is best served from the same origin as the viewer.

## Serving the files

- The web server must send `.mjs` files with a JavaScript MIME type (`text/javascript` or `application/javascript`). Browsers refuse to run module scripts served as `application/octet-stream` or `text/plain`. On IIS, add a MIME map for `.mjs` if it is missing:

  ```xml
  <system.webServer>
    <staticContent>
      <remove fileExtension=".mjs" />
      <mimeMap fileExtension=".mjs" mimeType="text/javascript" />
    </staticContent>
  </system.webServer>
  ```

- Module scripts don't work from `file://`. The viewer has to be served over http or https.
- `<base href="/">` in `index.html` assumes the viewer is at the root of the site. If you deploy it in a subfolder, change the base href or build with `--base-href`. The relative paths in the import map and the module script tags resolve against it.

## Updating the libraries

- **pdf.js:** replace `pdf.mjs`, `pdf.worker.mjs` and the `web/cmaps` folder together, always from the same pdf.js release. A worker from another version is rejected by pdf.js. RxCore 38.31 is tested with pdf.js 4.5.136.
- **three.js:** replace `three.module.min.js`, and take `GLTFLoader.js` and `BufferGeometryUtils.js` from the same three.js release (`examples/jsm/`). RxCore 38.31 is tested with three.js r151.

## Checking the setup

Open the browser console after the viewer has loaded:

- `rxcorejs 38.31` shows that RxCore loaded.
- `pdfjs version 4.5.136` shows that pdf.js was loaded and handed to RxCore.
- `THREE.REVISION` typed in the console should return `"151"`.
- In the Network tab, `pdf.worker.mjs` should load with status 200 when the first PDF is opened.
