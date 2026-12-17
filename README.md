Rasterex Web SDK Core release notes

Pro version 37.84


### Fixed CAD lines stored as single-line arrays not being drawn (for example, drawing borders and title block frames).
### Fixed annotations created with fixed scale turned off: line width was almost invisible on CAD drawings, both while drawing and after creation, and the callout frame was oversized when zoomed in.


Basic version 38.32

### Fixed CAD lines stored as single-line arrays not being drawn (for example, drawing borders and title block frames).
### Fixed annotations created with fixed scale turned off: line width was almost invisible on CAD drawings, both while drawing and after creation, and the callout frame was oversized when zoomed in.



Basic version 38.31

### Legacy (non-module) pdf.js is no longer supported. RxCore now only uses the ES module build of pdf.js (4.5.136), set with RxCore.setPDFLib(). RxCore.legacyPDFJS() and the PDFLib / PDFWorker entries in rxconfig.js have been removed.
### The Basic folder now includes the three.js and pdf.js loader files. See Basic/MODULES.md for how the viewer loads three.js (r151) and pdf.js as ES modules.
### The pdf.js 4.5.136 and three.js r151 library files are available from the Basic viewer repository https://github.com/Rasterex-Software/Rasterex-Web-Viewer-main-pdfjs: pdf.js in src/assets/vendors/pdfjs (build and web/cmaps), three.js and the loader files in src/assets/scripts.
### PDF links: hyperlinks and internal links in PDF files are now supported. The cursor changes when it is over a link, and a click goes to the link destination (page and position) or opens the URL in a new tab (http, https and mailto). Links use the same hyperlink structure and callbacks as CAD files (RxCore.GUI_HyperlinkHover, RxCore.GUI_Hyperlink). Use RxCore.autoHyperlink(false) to handle the click in the GUI instead.
### PDF bookmarks: the bookmark panel is now available for PDF files. RxCore.getPDFBookmarks() sends the bookmarks to RxCore.GUI_PDFBookmarks in the same structure as the Foxit version, and RxCore.navigateBookmark(bookmark) goes to the bookmark destination.
### Lower memory use for PDF files. The old fixed number of page objects has been replaced by a rotating canvas assignment, so the state of every page is now kept.
### New PDF snapping. Snap points are now taken directly from the PDF drawing data and support endpoint, midpoint and intersection snapping, including curves and rotated pages. Lines on hidden PDF layers are ignored. The snap data is built when snapping is switched on and released when it is switched off.
### Faster panning of CAD drawings with hatches. Hatches are hidden while panning and drawn again when the pan ends. This also applies when dragging the view in the bird's eye panel.
### Bird's eye view: fixed positioning by touch in the 3D floor plan panel.
### Dimension measurement: the preview is now shown for vertical lines too.
### Copying text to the clipboard requires https.
### Removed the debug method RxCore.drawPoints and debug output to the console.


### rxconfig.js changes for pdf.js
The pdf.js section of rxconfig.js must be updated with this version. Only the ES module entries are used.

Remove these lines (legacy pdf.js, no longer used):

```javascript
    var PDFLib = baseURL + "assets/vendors/pdfjs/build/pdf.js";
    var PDFWorker = baseURL + "assets/vendors/pdfjs/build/pdf.worker.js";

    // and in the returned object
        PDFLib : PDFLib,
        PDFWorker : PDFWorker,
```

Keep or add these lines:

```javascript
    /* PDFJS references*/
    var PDFcmap = baseURL + "assets/vendors/pdfjs/web/cmaps/";

    var PDFLibmodule = baseURLWeb + "assets/vendors/pdfjs/build/pdf.mjs";
    var PDFWorkermodule = baseURLWeb + "assets/vendors/pdfjs/build/pdf.worker.mjs";
    /* PDFJS references*/

    // and in the returned object
        PDFcmap : PDFcmap,
        PDFLibmodule : PDFLibmodule,
        PDFWorkermodule : PDFWorkermodule,
```

- PDFWorkermodule is the pdf.js worker. It is set by pdfjs-loader.mjs. If the path is wrong, PDF files will not open.
- PDFcmap is the folder with the pdf.js character maps. If the path is wrong, text in PDF files that rely on external character maps (for example CJK fonts) is shown incorrectly.
- PDFLibmodule is kept for reference only. pdfjs-loader.mjs imports pdf.js with a path relative to its own location.
- Adjust the paths to the folder the viewer is deployed to on your server. rxconfig.js is plain JavaScript, so if a variable is declared twice the last declaration is used. Comment out any localhost lines used for development before deploying.

Pro version 37.82

### iPad and mobile devices: large CAD drawings
- Fixed the browser crashing on iPad when zooming in on large CAD drawings. The vector bitmap is now reallocated only when its size changes, it is released when it is not in use, and the area limit for mobile devices is lowered to 8 MP.
- Faster zoom and pan in the middle zoom range on mobile devices. CAD pages are now drawn as a set of tiles, and only the tiles in view are rendered and kept. Panning moves the rendered tiles instead of redrawing the drawing, and direct drawing is only used at high zoom levels. Not used for compare or print.
- New iPadOS detection: Safari on iPad reports itself as a desktop Mac and was not recognized as a mobile device.

### Touch fixes
- Pinch zoom on PDF and CAD pages now zooms around the point between the two fingers, whichever finger is placed first.
- 3D: pinch zoom now zooms toward the point between the fingers, and moving two fingers pans the model. One-finger rotate and three-finger pan are unchanged.
- Bird's eye view: dragging the view rectangle now works on touch devices.

### Diagnostics (optional, off by default)
- On-screen diagnostics overlay for troubleshooting rendering on mobile devices: device detection, render mode, memory use and draw time.
- Switch on with ?rxdiag=1 on the viewer URL, or for mobile devices with diagnosticsMobile : true in rxconfig.js. ?rxdiag=0 switches it off again.
- Optional reporting to a diagnostics receiver: set diagnosticsURL in rxconfig.js. Without it the diagnostics only show the overlay.


Pro version 37.81

### IFC: support for the new IFC content creation (RxCacheProc 22.0.0.311+) with backward compatibility for existing IFC content. The type is detected automatically per document from data.xml (Filter RxFilterIFC_ODA = new) and the GLB generator. Existing (legacy) IFC content is rendered and handled exactly as before.
- New methods RXCore.setIFCPipeline('auto' | 'legacy' | 'new') and RXCore.getIFCPipeline() to override the detection if needed.
- New IFC content: correct up-axis, colors (fixes models rendering black), lighting and model tree (navigator) handling.
### 3D thumbnails: for 3D documents where the server only created a placeholder thumbnail (IFC, Revit), the viewer now renders the opening view and uploads it to the cache folder, so the thumbnail matches the view in the viewer. Shown in the Pages panel right away.
- Requires RxCSISAPI build 310 or later and a new rxconfig.js entry: var CacheThumbnailPut = baseURLBin + "RxCSISAPI.dll?CacheThumbnailPut"; and CacheThumbnailPut : CacheThumbnailPut in the returned object. Adjust the path to your own server setup. Without the entry nothing is uploaded.
- New method RXCore.setCacheThumbnailUpload(onoff, width) to switch it off or change the width (default 400 px).
- Fixed outdated (cached) thumbnails showing after the thumbnail was updated on the server.
### Inventor: assemblies from the new Inventor filter (RxFilterInventor) are now shown upright.
### Text and Callout: new Continuous Mode toggle next to Text/Callout. When on, the tool restarts after each text box or callout is completed.


Pro version 37.8

### Inventor assemblies (.iam) converted with the new Inventor filter are now shown with the correct up axis.
### IFC models converted with the new IFC pipeline (publisher version 22.0.0.300 or later): hiding a floor or other node in the navigation tree now hides all of its elements. Elements made of several meshes are now handled as one element.
### IFC navigation tree: nodes without geometry or ID (virtual elements, annotations, unnamed spaces) are no longer listed for models from the new IFC pipeline. Models from the older IFC pipeline are not affected.
### 3D navigation: right mouse button pan now also works after walking through the model has brought the camera close to the rotation point.
### Text boxes and callouts can be added continuously from the GUI: when RxCore.markupAddMulti is on, restart the text or callout tool when its text is finished (RxCore.GUI_TextInput with operation.save, or RxCore.GUI_MarkupUnselect for the new markup).



Pro version 37.79

### Area zoom for PDF files now zooms to the selected area. The zoom level was too high in some cases unless it reached the maximum zoom.
### New pick measure methods: RxCore.createDimensionFromLine(onoff, type) creates a dimension from a picked line (CAD and PDF pages), RxCore.createAreaFromPath(onoff) creates an area measurement from a picked closed shape (CAD pages).
### Scale and display unit are now separated. A scale ratio always assumes the base unit, millimeter for metric and inch for imperial. The display unit only changes how values are shown.
### New scale helper methods RxCore.getScaleRatio, RxCore.unitToBase and RxCore.setElementScaleFromPage.
### The exact scale value from calibration is kept when the scale is saved, avoiding scaling drift.
### Corrected the metric nautical mile factor (1852 m).
### Diagnostic output removed.
### Make sure to use the latest iframefoxit.js with this version of RxCore.


Pro version 37.78

### New handling for pdf documents that has no continous page scroll.
### Fixed an issue with callouts in annotation multi add mode. Text annotations and callouts will no longer be added continously as they need multi-mouse input handling. 
### Area zoom problem for PDF files should now work.
### Improved accuracy when aligning documents for compare. The magnifier fine adjustment now works correctly on high resolution (scaled) displays, and snap points found in the magnifier are kept reliably.
### Clicking close to a snapped point in the magnifier now keeps the snapped point instead of replacing it with the mouse position.
### The magnifier zoom is now limited relative to the page zoom, and magnifier image requests are limited to one at a time. This avoids overloading the PDF renderer at high zoom.
### PDF snap requests are now handled one at a time, and a snap request that stops responding is released automatically.
### Annotations now stay correctly aligned with the PDF page after pan and zoom, including on multi page documents.
### New method RxCore.foxitPanCurrentPage(dx, dy) pans the current PDF page by a screen pixel distance.
### Make sure to use the latest iframefoxit.js with this new version of RxCore.



Basic version 38.2

### HTML text layer now removed. All text search and selection is done using canvas only. This apply to both CAD and PDF files.


Pro version 37.77

### Added special handling of rxml files derived from conversion of legacy xcm binary files.
### RxCore.openFile now support an extra property xcmfiles used to convcert legacy xcm binary files.
### Use of the new parameter require the rasterex back end rxcsisapi.dll to be updated to latest version.

```typescript
RxCore.openFile({
    filepath:"C:\\\\Rasterex\\\\upload\\\\ARKITEKT.DWG", 
    mime : null, 
    cacheid :"ARKITEKT", 
    displayname : "ARKITEKT.DWG",
    xcmfiles : ["C:\\\\Rasterex\\\\upload\\\\ARKITEKT.XCM"]
    });
```

Pro version 37.76

### Added methods for alternative annotation rendering and handling.
### Fixed a problem with 3D transparency reset.

Pro version 37.74

### Export methods have been modified to accept file name override. This will require a new version of RxCSISAPI.dll on the server.

```typescript
// new parameter supported to specify output file name.
RxCore.exportFile(consolidate, format, UPI, paperSize, markupFlag, outputFileName)

```

### Existing 3D methods have been updated to function with the new GLTF structure for Revit.

Pro version 37.73

### Text comments with backslash caused export to PDF to not include annotations. Backslashes are now handled on xml input output.

Pro version 37.72

### Added new method RxCore.setBaseURL(szBaseURL) that allow the system to dynamically change the back-end endpoints statically set in rxconfig.js


Pro version 37.71

### Refactor Three.js GLTF selection for nested scene hierarchies and shared materials. 
### This version or newer is required for Revit support.

Pro version 37.63

### Added DWF hyperlink support. This was earlier only partially implemented.

Pro version 37.62

### Corrected stability issues introduced by recent user-requested changes to the startup and markup loading sequences.


Pro version 37.61

### Doing a pan operation on CAD drawings will now supress the rendering of hatches while the pan operation is performed and restore the full view when complete.


Pro version 37.6

### Added new polygon close option. Now selecting the first point again will close the polygon.


Pro version 37.59

### getUnitlengthRemainder did not apply the measure object scale settings. This is now corrected. So that existing dimension lines using fractional notation will use its own internal precision setting. To change an existing measurmeent objects precision use RxCore.setElementFractionPrecision(val)


Pro version 37.58

### Added method RxCore.setElementDimPrecisionAll takes parameter number 1-4 and overrides the number of decimals shown for all measurements objects that uses decimal notation including square feet.

### Added method RxCore.setElementFractionPrecisionAll takes parameter number 4-32 and overrides the fraction precision for all measurements objects that uses fractional notation.


Pro version 37.57

### Asynchronous Image load for markup was preventing export to PDF immediately on GUI_MarkupLoadComplete. GUI_MarkupLoadComplete will now take image load completion into account.
### Made sure GUI_MarkupLoadComplete does not fail to trigger under some rare cases. 


Pro version 37.56

### Made changes to startup sequence so configuration is forced to load before license checkout.


Pro version 37.55

### Made some corrections to ensure roll over between feet and inches is consistent. 
### Added new method RxCore.setFractionPrecision.
### Added new method setFractionPrecisionForPage.  
### Added new method setElementFractionPrecision.  
### These methods are used to set the fraction precision using values like 32, 16, 8, 4 and 2. setFractionPrecisionForPage should now be used instead of setDimPrecisionForPage when using imperial measurment system.


Pro version 37.54

### Added new method RxCore.setCompareOpacity(value); This method can be used with a client overlay compare to fade the content of the background or overlay file respectively.

### Added new method RxCore.setCompareCommonLevel(level); This method can be used with a client overlay compare to control the grayscale level of common content.


Pro version 37.53

### Added new method RxCore.useAspectLock(true/false) This will determine if stamps are created with aspect lock on or not.


Pro version 37.52
### Minor modification of the export function to comply with PDF upload.


Pro version 37.51
### Added new properties in JSON structure for measureArc type. DimRadius and DimLength. entityJSONNode.Entity.DimRadius = markupobj.dimradius; entityJSONNode.Entity.DimLength = markupobj.dimlength; 
### Updated iframefoxit.js to be compatible with Foxit 11.

Pro version 37.51

### Added new properties in JSON structure for measureArc type. DimRadius and DimLength. entityJSONNode.Entity.DimRadius = markupobj.dimradius; entityJSONNode.Entity.DimLength = markupobj.dimlength;


Pro version 37.5

### Problems with switching from encodeURI to encodeURIComponent for all URLs caused problems with getting files from server. The internal URL properties now use the decoded string.


Pro version 37.49

### Switching between files will now reset the text selection and text search. So that text layers for CAD is not affected by scale and pan changes.

Pro version 37.45

### Added handling of text annotations outside page when doing export and markup save. Require new iframefoxit.js to work.


Pro version 37.44

### Added handling of PDF files that has non-continuous page scrolling. When this is detected, annotations not on current page is not rendered. Require new iframefoxit.js to work.


Pro version 37.43

### Updated iframefoxit.js to allow zoom in, out and zoom window on multi page PDF files previous version had a current page check that prevented this.


Pro version 37.43

### Further restructured the close cycle when using RxCore.closeDocumentEx. Added extra guards to prevent operation on orphaned page objects during closing.

Pro version 37.41

### Further restructured the close cycle when using RxCore.closeDocumentEx. We now check if a document is closed or closing when using legacy image based document rendering.

Pro version 37.4

### Restructured the close cycle when using RxCore.closeDocumentEx. The closing will now wait until the document load is complete.

Example of use.

```typescript

await RxCore.closeDocumentEx();
RxCore.openFile(fileobject);

```

Pro version 37.39

### Optimized rendering of dotsArray for hatches. Should now run quite a bit faster for this primitive type.
### Added new method RxCore.disableHatchRender(true/false). If set to true hatch fill will not be rendered for CAD files. This allow fast render for CAD files that has heavy use of hatch fills.

Pro version 37.38

### Added a filter to reading rxml files with disconnected hole tags to prevent the markup loading from breaking.


Pro version 37.36

### Added an alternative copy to clipboard handling using a callback RxCore.GUI_ClipBoardBlob. Call new method RxCore.useClipboardCallback(true) to use it.



Pro version 37.33

### Mew Thumbnail generation pipeline. Combining generation of multiple thumbnails for PDF documents that ensure the Foxit rendering is not compromized. 
### New method for getting thumbnails in Foxit wrapper class.
### UI for page thumbnails should now use IntersectionObserver to prevent flooding Foxit with thumbnail requests. 

Example of how to introduce use of IntersectionObserver can be found in the Rasterex web viewer project in github the file is src\app\components\side-nav-menu\pages\page-thumbnail.directive.ts.

Pro version 37.32

### Fixed multiple problems with page manipulation page state sync issues.
### Added new method in Foxit wrapper class switchViewmode that ensures that single page documents converted to multi-page by inserting pages sets the viewer in the correct view mode. Used by RxCore.

### Fixes to page manipulation UI
Currently the move-bottom method in the UI uses RXCore.movePageTo(pageRange, this.numpages - 1)
This should be changed to RXCore.movePageTo(pageRange, this.numpages).
The file src\app\components\side-nav-menu\pages\pages.component.ts should be changed.

Also the current page sizes for adding blank pages will not give the correct page size.
Use the following presets.

         switch (this.selectedPresets) {
            case '1': width = 595.28; height = 841.89; break; // A4
            case '2': width = 841.89; height = 1190.55; break; // A3
            case '3': width = 612; height = 792; break; // Letter
            case '4': width = 396; height = 612; break; // Half Letter
            case '5': width = 360; height = 576; break; // Junior Legal
        }

The file src\app\components\side-nav-menu\insert-modal\insert-modal.component.ts should be changed.


Pro version 37.28

### Fixed a problem with annotation fill style reading from RXML when using Hexadecimal colors.
### Fixed a problem with Arc measurement position when using RXML save and load.
### Added a new callback RxCore.GUI_Error that returns the error status and function name.


```javascript
RxCore.GUI_Error.connect(function (functionName, Error) {

    console.log("An error ", Error, " occured in ", functionName);
  
});
```

Pro version 37.27

### Fixed a problem with RxCore.setLineStyle where it affected the global line width.


Pro version 37.26
### New method RxCore.uploadOnlyPDF(), this uploads a PDF created in client to server. The method takes no parameters and uploads to the default upload folder.
### New method RxCore.uploadPDFOnlyCustom(endpoint), this uploads a PDF created in client to server using a custom endpoint.
### New callback RxCore.GUI_CacheCreated this returns 3 parameters OriginalURL, FileNameSRC and CacheURL. This callback is used in combination with new methods RxCore.uploadOnlyPDF and RxCore.uploadPDFOnlyCustom and will return the name of the file in the created cache folder and the url to the cache folder.

```javascript
    RXCore.onGuiCacheCreated((OriginalURL: string, FileNameSRC : string, CacheURL : string) => {
      console.log("cache created", FileNameSRC, OriginalURL, CacheURL );
    }); 
```

Pro version 37.25
### New method RxCore.openExtractedPageInViewer(fileName, pageNumber). This method can be used to create a new PDF  document in the viewer from a single page of a currently open PDF document. The new method takes two parameters, fileName and pageNumber. fileName is the name given to the new single page document, pageNumber is the 0 indexed page number from the original document that is to be used to create the new single page document. To use the new method the latest iframefoxit.js from this project is also needed.


Pro version 37.21

### Added check for when fixed scale value is set for a page before calculating annotaion dimensions.
### Added new magnifier object that can be used to create a panel in UI.
### Added option to use magnifier with overlay alignment.
### Added magnification support for PDF.
### Fixed, server side compare alignment values were not always correct depending on screen scaling.
### Fixed some issues with overlay compare alignment UI point stability.


Basic version 36.34

### No news.

Pro version 37.14
Basic version 36.34

### Undo - redo fix for text annotations.
### New watermark render fumction for unicode texts.



Pro version 37.12
Basic version 36.34

### Print update for PDF without visible paging.

Pro version 37.1
Basic version 36.34

### Added asynchronous page handling for printing PDF with Foxit.

Pro version 35.99
Basic version 36.34

### Fixed problem with drawing measurement and annoations on rotated PDF page.
### Added foxit iframe wrapper files

Pro version 35.95
Basic version 36.34

### Added possibility to use Legacy PDFJS tested with version 2.16.105

Pro version 35.95
Basic version 36.32

### Opening file on startup from defaultconfig.xml should now work again.

Pro version 35.95
Basic version 36.31

### Fixed problem with new moveable signature object.
### Fixed problem with area holes input output for XML and JSON.

Pro version 35.93
Basic version 36.3

### Synchronized PDFJS and Foxit versions with new methods.

Pro version 35.925
Basic version 36.3

### Support for new PDFJS module and new internal TextLayerbuilder.


Pro version 35.925
Basic version 36.24

### Added configuration option to disable markup rotation.


Pro version 35.925
Basic version 36.24

### Pro version - Fixed a problem related to opening large PDF from a URL
### Pro version - Disabled loading of PDF bookmarks automatically on file load to prevent problems with large number of Bookmarks.



Pro version 35.9
Basic version 36.22

### Basic version - Fixed a minor issue with continuous adding of notes where the size of the notes where resized when the adding of notes where terminated.

### Pro version - Fixed a problem related to touch events that caused a freeze on mobile devices.
### Pro version - Fixed a problem where the Foxit sub system called a function that caused a display problem for other open files of other formats.


Pro version 35.87
Basic version 36.21

### Fixed a minor issue with continuous adding of text that produced duplicates when clicking outside a created text without creating a new text annotation. Also fixed limitation when moving a free pen annotation.


Pro version 35.86
Basic version 36.2

### 1 Added support for continuous adding of text annotations using RxCore.markupAddMulti(true); This require use of new TextInputCtrl, new span based text input element in main.html template and AngularJS based UI.

Pro version 35.85
Basic version 36.12

### 1 Annotations should now be displayed on visible pages instead of earlier only on current page.


Pro version 35.82.
### 1 Latest version.

Basic version 36.1
### 1 Synchronized with Pro version. Some new features are not compatible.

Pro version 35.79

### 1. Added watermark functionality (addWatermarkToPage, addWatermarkToAllPages and removeWatermarkFromAllPages)

### 2. Add annotation storage service.
### 3. Store annotations to bakcend db.
### 4. Added new image sub types returned by markup.getMarkupType(), RxCore.getMarkupTypes() and RxCore.getMarkupType(type, subtype)
### 5. Fixed issues for machines using non 1:1 screen resolution
   ### - Drop of image or stamp on pdf page page extent calculation issue.
   ### - Scaling of annotation on pdf page page extent calculation issue.
### 6. Fixed a problem with annotations being selected when swithcing user allowed annotation to be moved by non owning user.
### 7. Selection of annotation with negative widht or height now works.
### 8. RxCore.GUI_2DEntityInfoScreen and RxCore.GUI_2DEntityInfo callbacks now return whole block object instead of only the name.





# RxCore
 Rasterex Web SDK Core

 Pro version 35.5

### 1 Added new method for controlling Annotation visibility on startup RxCore.markupDisplayOnload(onOff) onOff = boolean if true annotations are displayed when the file is loaded if false they are not displayed.

 Pro version 35

### 1 Added support for PDF annotation conversion to Rasterex markup.
### 2 New method for drawing revision polygon.
### 3 Fixed fill for measure rectangle.
### 4 New method to upload modified local PDF.


Pro version 33.993

### 1. Added new method RxCore.hideMarkupByMarkupNumbers(markupNumbers, onOff)
    Takes an array of markupnumbers and set the display property on or off.
    
### 2. Added new property on Markup object this.takeOffObject 
    Default value will be undefined.

 Pro version 33.992
 Basic version 36.00


## Updated in these versions.

Latest code merges and fixes and new methods as of October 30.

Pro

### 1. Thumbnails was not generated for all pages, fixed.
### 2. New method to set Markup user and display name.

    RxCore.setUser(szsign, szdisplayname);
    Require that defalutconfig.xml has value
        <CanChangeSignature>True</CanChangeSignature>

### 3. Configuration updated to support setting user name on startup.
### 4. Code merge for stamp support.
### 5. Code merge for new scaling support.

Basic

### 5. Code merge for new scaling support.





 
