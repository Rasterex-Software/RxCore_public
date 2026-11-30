'use strict';

var _createClass = function () { function defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } } return function (Constructor, protoProps, staticProps) { if (protoProps) defineProperties(Constructor.prototype, protoProps); if (staticProps) defineProperties(Constructor, staticProps); return Constructor; }; }();

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

function _possibleConstructorReturn(self, call) { if (!self) { throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); } return call && (typeof call === "object" || typeof call === "function") ? call : self; }

function _inherits(subClass, superClass) { if (typeof superClass !== "function" && superClass !== null) { throw new TypeError("Super expression must either be null or a function, not " + typeof superClass); } subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } }); if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass; }

function round(value, decimals) {
    return Number(Math.round(value + 'e' + decimals) + 'e-' + decimals);
}

function loadFromParent() {
    window.parent.iframeload(addfoxitdoc());
    //window.parent.foxitopenFile();
}

function loadmessage(){
    //console.log("I have loaded");

    window.parent.newiframemessage(window.frameElement.id);
    console.log(window.parent.foxitgetOpenDocs());

    //console.log(window.frameElement.id);

    

}

var foxframeview = undefined;



var foxitdocs = [];

var foxitViewer = function foxitViewer(zsdivid, divnum, libpath) {
    var foxview = this;
    var PixelToPoint = 72 / 96; //0.75
    var PointToPixel = 96 / 72; //1.3333
        
    //window.onscroll = this.onScroll;

    var RxCore = undefined;

    window.$ = PDFViewCtrl.jQuery;

    //this.zoomfit = false;

    this.divnum = divnum;
    this.libpath = libpath;
    this.PDFViewer = PDFViewCtrl.PDFViewer;
    this.PDFPageRendering = PDFViewCtrl.PDFPageRendering;

    this.IViewMode = PDFViewCtrl.IViewMode;

    this.useblobfromurl = true;

    this.busePassword = false;
    this.password = '';

    this.createRxDoc = false;
    this.vBarOn = false;
    this.hBarOn = false;
    this.onVBar = false;
    this.onHBar = false;

    this.onVBarGrip = false;
    this.onHBarGrip = false;

    this.sBarWidth = 0;

    this.iframename = null;
    this.rxindex = 0;
    this.firstrendered = false;
    this.pdfViewer = null;
    this.numpages = 0;
    this.curpage = 0;
    this.divid = zsdivid;
    this.divelement = document.getElementById(zsdivid);
    this.filename = '';
    this.redraw = false;
    this.rendering = false;
    this.fileOpen = false;
    this.firstrender = true;
    this.scale = 1;

    this.originalrotation = 0;
    
    this.dummypageAdded = false;

    this.firstpagewidth = 300;
    this.firstpageheight = 300;
    this.pagestates = [];
    this.docrect = null;
    this.rxcorescrollpagenum = 0;
    this.curypos = 0;
    this.lastoperation = 0;
    this.gotopagepending = null;
    this.scrollWidthfactor = 1;
    this.scrollHeightfactor = 1;
    this.gotopageused = false;
    this.rxresize = false;
    this.snapinprogress = false;
    this.nMaxScale = 10;
    this.bNonContinuousScroll = false;
    this.enableNonContinuousCheck = false;
    // Foxit version (2026-11-27): one iframefoxit.js for Foxit 10 and Foxit 12.
    // v11.1+/12 lay pages out as a virtual list with Foxit's own CustomScrollWrap (scrolls its own host, own 8px
    // overlay scrollbars); v10 scrolls the iframe window. PDFViewCtrl.VIEW_MODE_NAMES is exported by v12, not by v10
    // (no version string is exported). PDFViewCtrl.full.js is loaded before this file (foxpage.html).
    this.fxVirtualList = !!(window.PDFViewCtrl && window.PDFViewCtrl.VIEW_MODE_NAMES);
    // true = window scrolling (v10 path). Auto: true on v10, false on v12.
    this.useNativeScrollWrap = !this.fxVirtualList;
    this.renderMode = 'offscreen'; // Foxit 12: 'transfer' or 'offscreen' (see init). Jump is not render-mode related; keep Foxit's Chrome default.
    // Foxit 12: hold the page rect from RxCore (setPDFdim) until the initial scale is applied.
    this.pageDimGate = true;
    this.pageDimReady = true;
    this.deferredPageHandoff = {};
    this.zoomSmoothFix = this.fxVirtualList; // Foxit 12 only: stretch stale canvas during zoom re-render (see fxZoomSmoothStart)

    this.curpagerender = null;


    const markSelectClassName = 'fv__mark-selection-blank';
    const markSelectSelector = '.' + markSelectClassName;



    let lastScrollPos = { left: 0, top: 0 };
    let lastMoveState = { x: true, y: true };

    // ===== Foxit diagnostics (Foxit 12 migration) =====
    // OFF by default in shipped builds: nothing is recorded, printed or exposed.
    // To enable (kept for later troubleshooting): in the browser console run
    //     localStorage.FOXIT_DIAG = '1'      and reload the page
    // This turns on event recording (fxlog), the console helpers on the page (foxitDiagDownload(), foxitPing(),
    // foxitViewModeInfo(), foxitLayoutDump(), ...). Add window.FOXIT_LOG_CONSOLE = true for verbose console output.
    // Disable again with: localStorage.removeItem('FOXIT_DIAG') and reload.
    function fxDiagEnabled() {
        try { if (window.FOXIT_DIAG === true || window.localStorage.getItem('FOXIT_DIAG') === '1') { return true; } } catch (e) {}
        try { return !!(window.parent && window.parent.FOXIT_DIAG === true); } catch (e) { return false; }
    }
    if (window.FOXIT_STARTUP_LOG === undefined) {
        window.FOXIT_STARTUP_LOG = fxDiagEnabled();
    }
    var fxlogState = { t0: performance.now(), entries: [], timer: null, lastProgress: -1, rxDocCreated: false, page0Ready: false, renderCount: 0, downloadPending: false };

    function fxlogReset(reason) {
        fxlogState.t0 = performance.now();
        fxlogState.entries = [];
        fxlogState.lastProgress = -1;
        fxlogState.rxDocCreated = false;
        fxlogState.page0Ready = false;
        fxlogState.renderCount = 0;
        fxlogState.scrollCalls = 0;
        fxlogState.sizeHandoffs = 0;
        fxlog('log.reset', { reason: reason });
    }

    function fxlog(event, data) {
        if (!window.FOXIT_STARTUP_LOG) {
            return;
        }
        var t = Math.round(performance.now() - fxlogState.t0);
        var entry = {
            t_ms: t,
            event: event,
            fileOpen: foxview.fileOpen,
            rxDocCreated: fxlogState.rxDocCreated,
            page0Ready: fxlogState.page0Ready,
            details: data ? JSON.stringify(data) : ''
        };
        fxlogState.entries.push(entry);
        // Quiet console (2026-11-27): everything is recorded for foxitDiagDownload(); the console only shows
        // problems and ping results. Full console output: window.FOXIT_LOG_CONSOLE = true (in this iframe or the parent).
        var verbose = fxLogConsoleVerbose();
        if (verbose || /error|stalled|released|rejection|ping|callback/i.test(event)) {
            console.log('%c[FoxitStartup +' + t + 'ms] ' + event, 'color:#0a7', data || '');
        }

        if (fxlogState.timer) {
            clearTimeout(fxlogState.timer);
        }
        if (verbose) {
            fxlogState.timer = setTimeout(fxlogDump, 3000);
        }
    }

    function fxLogConsoleVerbose() {
        if (window.FOXIT_LOG_CONSOLE === true) { return true; }
        try { return window.parent && window.parent.FOXIT_LOG_CONSOLE === true; } catch (e) { return false; }
    }

    function fxlogDump() {
        fxlogState.timer = null;
        if (!window.FOXIT_STARTUP_LOG || fxlogState.entries.length == 0) {
            return;
        }
        console.log('%c[FoxitStartup] event order summary (' + fxlogState.entries.length + ' events)', 'color:#0a7;font-weight:bold');
        console.table(fxlogState.entries);
        fxScrollTable();
        fxZoomTable();
    }

    // Zoom diagnostics: logs the call plus scroll position, content size, viewport and current page rect.
    function fxlogZoom(event, data) {
        if (!window.FOXIT_STARTUP_LOG) { return; }
        var d = data || {};
        try {
            var sc = foxview.fxGetScroll();
            var sz = foxview.fxGetScrollSize();
            var vp = foxview.fxGetViewportSize();
            d.scrollX = Math.round(sc.x); d.scrollY = Math.round(sc.y);
            d.contentW = sz.width; d.contentH = sz.height;
            d.viewW = vp.width; d.viewH = vp.height;
            d.curpage = foxview.curpage;
            var pr = foxview.getpageClientRect ? foxview.getpageClientRect(foxview.curpage) : null;
            if (pr) { d.pageRect = { x: Math.round(pr.left), y: Math.round(pr.top), w: Math.round(pr.width), h: Math.round(pr.height) }; }
        } catch (e) { d.diagError = e.message; }
        fxlog(event, d);

        // For zoom calls (not the success event), sample the layout every animation frame
        // to catch the temporary sideways "jump".
        if (event !== 'zoomToSuccess') {
            fxSampleFrames(event, 40);
        }
    }

    // Frame-by-frame layout sampler. Prints a table [FoxitJump] when done.
    function fxSampleFrames(label, frames) {
        if (fxlogState.sampling) { return; }
        fxlogState.sampling = true;
        var rows = [];
        var t0 = performance.now();
        var host = foxview.fxScrollHost();
        function sample(i) {
            var r = { f: i, t_ms: Math.round(performance.now() - t0) };
            try {
                var sc = foxview.fxGetScroll();
                r.scrollX = Math.round(sc.x); r.scrollY = Math.round(sc.y);
                if (host) { r.hostW = host.clientWidth; r.hostScrollW = host.scrollWidth; }
                var pc = document.querySelector('.fv__pdf-page-container');
                if (pc) {
                    var pr = pc.getBoundingClientRect(); r.pageX = Math.round(pr.left); r.pageY = Math.round(pr.top); r.pageW = Math.round(pr.width);
                    // Canvases inside the page: count, and for the largest one its bitmap size,
                    // CSS size, offset inside the page and any transform (the temporary content shift).
                    var cvs = pc.getElementsByTagName('canvas');
                    r.canvases = cvs.length;
                    var big = null, bigArea = -1;
                    for (var ci = 0; ci < cvs.length; ci++) {
                        var cr0 = cvs[ci].getBoundingClientRect();
                        if (cr0.width * cr0.height > bigArea) { bigArea = cr0.width * cr0.height; big = cvs[ci]; }
                    }
                    if (big) {
                        var cr = big.getBoundingClientRect();
                        r.cvBitmap = big.width + 'x' + big.height;
                        r.cvCss = Math.round(cr.width) + 'x' + Math.round(cr.height);
                        r.cvOffX = Math.round(cr.left - pr.left);
                        r.cvRightGap = Math.round(pr.right - cr.right);
                        var tf = getComputedStyle(big).transform;
                        r.cvTransform = (tf && tf !== 'none') ? tf : '';
                        var par = big.parentElement;
                        var ptf = par ? getComputedStyle(par).transform : 'none';
                        r.parentTransform = (ptf && ptf !== 'none') ? ptf : '';
                        r.parentClass = par ? String(par.className).slice(0, 40) : '';
                    }
                }
                var dc = document.querySelector('.fv__pdf-doc-container');
                if (dc) { r.docLeft = dc.style.left; r.docWidth = dc.style.width; var dr = dc.getBoundingClientRect(); r.docX = Math.round(dr.left); r.docW = Math.round(dr.width); }
                var vb = document.querySelector('.fv__virtual-list-scrollbar--vertical');
                r.vBarHidden = vb ? vb.classList.contains('fv__virtual-list-scrollbar--hidden') : 'n/a';
                var hb = document.querySelector('.fv__virtual-list-scrollbar--horizontal');
                r.hBarHidden = hb ? hb.classList.contains('fv__virtual-list-scrollbar--hidden') : 'n/a';
                r.iframeW = window.innerWidth;
            } catch (e) { r.err = e.message; }
            rows.push(r);
            if (i < frames) {
                requestAnimationFrame(function () { sample(i + 1); });
            } else {
                fxlogState.sampling = false;
                fxlogState.jumps = fxlogState.jumps || [];
                fxlogState.jumps.push({ label: label, t_ms: Math.round(performance.now() - fxlogState.t0), rows: rows });
                if (fxlogState.jumps.length > 20) { fxlogState.jumps.shift(); }
                if (window.FOXIT_STARTUP_LOG && fxLogConsoleVerbose()) { // quiet console: print only in verbose mode
                    console.log('%c[FoxitJump] ' + label + ': layout per frame (watch pageX / docX)', 'color:#c0392b;font-weight:bold');
                    console.table(rows);
                }
            }
        }
        sample(0);
    }

    function fxZoomTable() {
        var rows = [];
        var zoomEvents = { zoomtopointdirect: 1, zoomToPoint: 1, zoomdirect: 1, pantopoint: 1, zoomIn: 1, zoomOut: 1, zoomToSuccess: 1 };
        for (var i = 0; i < fxlogState.entries.length; i++) {
            var e = fxlogState.entries[i];
            if (!zoomEvents[e.event]) { continue; }
            var d = {};
            try { d = JSON.parse(e.details); } catch (err) {}
            rows.push({
                t_ms: e.t_ms, event: e.event,
                factor: d.factor !== undefined ? round(d.factor, 4) : (d.newScale !== undefined ? round(d.newScale, 4) : (d.scale !== undefined ? round(d.scale, 4) : '')),
                posX: d.position ? Math.round(d.position.x) : '', posY: d.position ? Math.round(d.position.y) : '',
                scrollX: d.scrollX, scrollY: d.scrollY,
                contentW: d.contentW, contentH: d.contentH, viewW: d.viewW, viewH: d.viewH,
                pageX: d.pageRect ? d.pageRect.x : '', pageY: d.pageRect ? d.pageRect.y : '',
                pageW: d.pageRect ? d.pageRect.w : '', pageH: d.pageRect ? d.pageRect.h : ''
            });
        }
        if (rows.length > 0) {
            console.log('%c[FoxitZoom] zoom calls (' + rows.length + ')', 'color:#a50;font-weight:bold');
            console.table(rows);
        }
    }

    // Compact table of scroll calls with the key numbers as separate columns.
    function fxScrollTable() {
        var rows = [];
        for (var i = 0; i < fxlogState.entries.length; i++) {
            var e = fxlogState.entries[i];
            if (e.event != 'scrolldeltaupdate') { continue; }
            var d = {};
            try { d = JSON.parse(e.details); } catch (err) {}
            rows.push({
                t_ms: e.t_ms, n: d.n,
                mx: d.mouse ? d.mouse.mx : '', my: d.mouse ? d.mouse.my : '',
                beforeX: d.beforeX, reqX: d.reqX, nextFrameX: d.nextFrameX,
                contentW: d.contentW, viewW: d.viewW,
                beforeY: d.beforeY, reqY: d.reqY, nextFrameY: d.nextFrameY,
                contentH: d.bodyScrollH, viewH: d.innerH
            });
        }
        if (rows.length > 0) {
            console.log('%c[FoxitScroll] scroll calls (' + rows.length + ')', 'color:#06c;font-weight:bold');
            console.table(rows);
        }
    }

    function fxlogListenerCount(eventName) {
        try {
            return foxview.pdfViewer.eventEmitter.listenerCount(eventName);
        } catch (e) {
            return 'n/a';
        }
    }

    // Layout snapshot: frame stacking in the parent, view mode, page containers and canvas tiles.
    function fxRect(el) {
        if (!el) { return null; }
        var r = el.getBoundingClientRect();
        return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
    }

    function foxitLayoutDump(reason) {
        try {
            console.log('%c[FoxitLayout] ' + (reason || 'manual') + ' (frame: ' + (window.frameElement ? window.frameElement.id : 'n/a') + ')', 'color:#a50;font-weight:bold');

            // 1. All iframes in the parent, to see which one is on top.
            var frames = [];
            try {
                var pframes = window.parent.document.getElementsByTagName('iframe');
                for (var fi = 0; fi < pframes.length; fi++) {
                    var pf = pframes[fi];
                    var cs = window.parent.getComputedStyle(pf);
                    var r = fxRect(pf);
                    frames.push({ id: pf.id, isThisFrame: pf === window.frameElement, src: (pf.getAttribute('src') || '').slice(-40), x: r.x, y: r.y, w: r.w, h: r.h, display: cs.display, visibility: cs.visibility, zIndex: cs.zIndex, position: cs.position, opacity: cs.opacity });
                }
            } catch (e) { frames.push({ error: e.message }); }
            console.log('[FoxitLayout] parent iframes:');
            console.table(frames);

            // 2. This frame's viewport and document.
            var viewModeName = 'n/a';
            try {
                var vm = foxview.pdfViewer.getViewModeManager();
                viewModeName = vm.getCurrentViewMode ? vm.getCurrentViewMode().getName() : (vm.currentViewMode ? vm.currentViewMode.getName() : 'unknown');
            } catch (e) { viewModeName = 'error: ' + e.message; }
            console.log('[FoxitLayout] viewport', { innerW: window.innerWidth, innerH: window.innerHeight, scrollW: document.body.scrollWidth, scrollH: document.body.scrollHeight, scrollX: window.scrollX, scrollY: window.scrollY, viewMode: viewModeName, nonContinuous: foxview.bNonContinuousScroll, viewerDiv: fxRect(document.getElementById(foxview.divid)) });

            // 3. Page containers and tiles.
            var pages = [];
            var pcs = document.getElementsByClassName('fv__pdf-page-container');
            for (var pi = 0; pi < pcs.length; pi++) {
                var pc = pcs[pi];
                var pr = fxRect(pc);
                var canv = pc.getElementsByTagName('canvas');
                var tiles = pc.getElementsByClassName('fv__tiles-canvas');
                var c0 = canv.length > 0 ? canv[0] : null;
                pages.push({
                    i: pi,
                    dataIndex: pc.getAttribute('data-index'),
                    x: pr.x, y: pr.y, w: pr.w, h: pr.h,
                    styleH: pc.style.height,
                    canvases: canv.length,
                    tileCanvases: tiles.length,
                    canvas0: c0 ? (c0.width + 'x' + c0.height + ' css ' + Math.round(c0.getBoundingClientRect().width) + 'x' + Math.round(c0.getBoundingClientRect().height)) : '',
                    contentContainers: pc.getElementsByClassName('fv__pdf-page-content-container').length,
                    classes: pc.className
                });
            }
            console.log('[FoxitLayout] page containers (' + pcs.length + '):');
            console.table(pages);
        } catch (e) {
            console.log('[FoxitLayout] failed', e);
        }
    }

    // ===== Foxit 12 scroll abstraction =====
    // Foxit 12 lays pages out as a virtual list and scrolls its own scroll host element
    // (default CustomScrollWrap -> parent element of the viewer UI), not the iframe window.
    // All scroll position/size access should go through these helpers.
    // foxview.useNativeScrollWrap = true restores the v10 window scrolling (does not work with v12 virtual list).

    foxview.fxScrollWrap = function () {
        try {
            return foxview.pdfViewer ? foxview.pdfViewer.getScrollWrap() : null;
        } catch (e) {
            return null;
        }
    };

    foxview.fxScrollHost = function () {
        var sw = foxview.fxScrollWrap();
        var host = null;
        try { host = sw ? sw.getScrollHost() : null; } catch (e) { host = null; }
        if (!host || host === window) {
            return null; // window scrolling
        }
        return host;
    };

    // Current scroll position { x, y }
    foxview.fxGetScroll = function () {
        var sw = foxview.fxScrollWrap();
        if (sw && !foxview.useNativeScrollWrap) {
            return { x: sw.getScrollLeft() || 0, y: sw.getScrollTop() || 0 };
        }
        return { x: window.scrollX || window.pageXOffset || 0, y: window.scrollY || window.pageYOffset || 0 };
    };

    // Total scrollable content size { width, height }
    // Foxit 12 virtual list: the scroll host's DOM scrollHeight only covers the pages currently rendered,
    // not the whole document (clamping to it threw a page-2 zoom back to page 1). Use the view mode's
    // own scroll size - the one Foxit's scrollbar uses - and fall back to the DOM value.
    foxview.fxViewMode = function () {
        // Foxit 12: the current view mode object (= docRender.pagesRender.viewMode) holds the virtual
        // layout size as plain properties: scrollHeight, scrollWidth (also scrollTop, contentPageHeights).
        // Found with foxitProbeViewMode() on 2026-11-26.
        var vm = null;
        try {
            var dr = foxview.pdfViewer ? foxview.pdfViewer.getPDFDocRender() : null;
            vm = dr && dr.getCurrentViewMode ? dr.getCurrentViewMode() : null;
        } catch (e) {
            vm = null;
        }
        var ok = !!(vm && isFinite(vm.scrollHeight) && isFinite(vm.scrollWidth) && vm.scrollHeight > 0);
        var src = ok ? 'docRender.getCurrentViewMode().scrollHeight' : 'none';
        if (foxview._fxViewModeSource !== src) {
            foxview._fxViewModeSource = src;
            var dom = foxview.fxScrollHost();
            fxlog('viewMode.scrollSize', { source: src, vmW: ok ? vm.scrollWidth : null, vmH: ok ? vm.scrollHeight : null, domW: dom ? dom.scrollWidth : null, domH: dom ? dom.scrollHeight : null });
        }
        return ok ? vm : null;
    };

    foxview.fxGetScrollSize = function () {
        if (!foxview.useNativeScrollWrap) {
            var vm = foxview.fxViewMode();
            if (vm) {
                return { width: vm.scrollWidth, height: vm.scrollHeight };
            }
        }
        var host = foxview.useNativeScrollWrap ? null : foxview.fxScrollHost();
        if (host) {
            return { width: host.scrollWidth, height: host.scrollHeight };
        }
        return { width: document.body.scrollWidth, height: document.body.scrollHeight };
    };

    // Visible viewport size { width, height }
    foxview.fxGetViewportSize = function () {
        var host = foxview.useNativeScrollWrap ? null : foxview.fxScrollHost();
        if (host) {
            return { width: host.clientWidth, height: host.clientHeight };
        }
        return { width: window.innerWidth, height: window.innerHeight };
    };

    foxview.fxScrollTo = function (x, y) {
        var sw = foxview.fxScrollWrap();
        if (sw && !foxview.useNativeScrollWrap) {
            sw.scrollTo(x, y);
        } else {
            window.scrollTo(x, y);
        }
    };

    foxview.fxScrollBy = function (dx, dy) {
        var sw = foxview.fxScrollWrap();
        if (sw && !foxview.useNativeScrollWrap) {
            sw.scrollBy(dx, dy);
        } else {
            window.scrollBy(dx, dy);
        }
    };

    // Foxit 12 startup page-dimension gate.
    // RxCore's PDFPageObject.setPDFdim locks the page geometry (dxpdf, page size) on the FIRST
    // setfoxitPageSize handoff that carries a page rect. Foxit 12 can render page 0 before our initial
    // (fit) scale is applied, so RxCore locked onto the wrong geometry (zoom window wrong after a fresh
    // load). Until the initial scale is applied, renders still hand over size/scale but without the
    // page rect; when the gate opens the held handoff is replayed with a fresh rect.
    foxview.fxReleasePageDimGate = function (reason) {
        if (foxview.pageDimReady) {
            return;
        }
        foxview.pageDimReady = true;
        clearTimeout(foxview._fxPageDimTimer);
        var held = foxview.deferredPageHandoff[foxview.curpage] || foxview.deferredPageHandoff[0];
        foxview.deferredPageHandoff = {};
        var rect = null;
        if (held) {
            try { rect = held.pageRender.getHandlerDOM().getBoundingClientRect(); } catch (e) { rect = null; }
        }
        fxlog('pageDim.release', {
            reason: reason,
            hasHeld: !!held,
            page: held ? held.foxitpage.pageindex : null,
            foxviewScale: round(foxview.scale, 4),
            renderScale: held ? (function () { try { return round(held.pageRender.getScale(), 4); } catch (e) { return 'n/a'; } })() : null,
            rect: rect ? { l: Math.round(rect.left), t: Math.round(rect.top), w: Math.round(rect.width), h: Math.round(rect.height) } : null
        });
        if (held && rect) {
            held.foxitpage.pagepos = rect;
            try { held.foxitpage.pagescale = held.pageRender.getScale(); } catch (e) {}
            RxCore.setfoxitPageSize(held.foxitpage);
            if (foxview.curpage == held.foxitpage.pageindex) {
                foxview.setmarkupPosition(foxview.curpage);
            }
        }
        foxview.fxRequestGeometrySync('gateRelease');
    };

    // Called from page0.info with RxCore's initial scale. The zoom itself is NOT done here:
    // zooming while Foxit is still opening the document stopped its first render (hang, 2026-11-26).
    // It is started from the first renderPageSuccess (fxStartInitialZoom), when the document is open.
    foxview.fxApplyInitialScale = function (initscale) {
        if (foxview.pageDimReady) {
            return;
        }
        foxview._fxPendingInitScale = initscale;
        // Safety net: never keep RxCore waiting for more than 3s.
        clearTimeout(foxview._fxPageDimTimer);
        foxview._fxPageDimTimer = setTimeout(function () { foxview.fxReleasePageDimGate('timeout'); }, 3000);
        fxlog('pageDim.applyInitialScale', { initscale: round(initscale, 4), heldRenders: Object.keys(foxview.deferredPageHandoff).length });
        // A render may already have arrived before page0.info.
        if (Object.keys(foxview.deferredPageHandoff).length > 0) {
            foxview.fxStartInitialZoom();
        }
    };

    foxview.fxStartInitialZoom = function () {
        if (foxview.pageDimReady || foxview._fxInitZoomStarted || foxview._fxPendingInitScale == null) {
            return;
        }
        foxview._fxInitZoomStarted = true;
        var initscale = foxview._fxPendingInitScale;
        var held = foxview.deferredPageHandoff[foxview.curpage] || foxview.deferredPageHandoff[0];
        var renderScale = NaN;
        try { renderScale = held ? held.pageRender.getScale() : NaN; } catch (e) {}

        var releaseAfterLayout = function (reason) {
            // Let Foxit finish the layout before measuring the page rect.
            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    foxview.fxReleasePageDimGate(reason);
                });
            });
        };

        if (!(isFinite(initscale) && initscale > 0) || Math.abs(renderScale - initscale) < 0.0005) {
            fxlog('pageDim.initialZoom', { initscale: round(initscale, 4), renderScale: round(renderScale, 4), zoom: false });
            releaseAfterLayout('alreadyAtInitialScale');
            return;
        }

        fxlog('pageDim.initialZoom', { initscale: round(initscale, 4), renderScale: round(renderScale, 4), zoom: true });
        var p;
        try { p = foxview.pdfViewer.zoomTo(initscale); } catch (e) { p = null; }
        Promise.resolve(p).catch(function (e) {
            fxlog('pageDim.initialZoom.error', { error: e && e.message ? e.message : String(e) });
        }).then(function () {
            releaseAfterLayout('initialScaleApplied');
        });
    };

    // Foxit 12 overlay scrollbars (.fv__virtual-list-scrollbar--vertical/--horizontal, fixed 8px,
    // class --hidden when the content fits). Returns { vBarOn, hBarOn, size }.
    foxview.fxScrollbarInfo = function () {
        var info = { vBarOn: false, hBarOn: false, size: 0 };
        var root = foxview.divelement || document;
        var vbar = root.querySelector('.fv__virtual-list-scrollbar--vertical');
        var hbar = root.querySelector('.fv__virtual-list-scrollbar--horizontal');
        var hiddenCls = 'fv__virtual-list-scrollbar--hidden';
        if (vbar) {
            info.vBarOn = !vbar.classList.contains(hiddenCls) && vbar.offsetWidth > 0;
            info.size = vbar.offsetWidth || info.size;
        }
        if (hbar) {
            info.hBarOn = !hbar.classList.contains(hiddenCls) && hbar.offsetHeight > 0;
            info.size = info.size || hbar.offsetHeight;
        }
        if (!info.size && (vbar || hbar)) {
            info.size = 8;
        }
        return info;
    };

    // Register our scroll handler on Foxit's scroll wrapper (replaces window.onscroll for v12).
    // Safe to call repeatedly; registers once per scroll wrapper instance.
    foxview.fxBindScrollListener = function (handler) {
        var sw = foxview.fxScrollWrap();
        if (!sw || foxview.useNativeScrollWrap || foxview._fxScrollListenerWrap === sw) {
            return;
        }
        try {
            sw.addScrollEventListener(handler);
            foxview._fxScrollListenerWrap = sw;
            fxlog('scrollListener.bound', { host: foxview.fxScrollHost() ? (foxview.fxScrollHost().id || foxview.fxScrollHost().className) : 'window' });
        } catch (e) {
            fxlog('scrollListener.error', { error: e.message });
        }
    };

    // Diagnostic: inspect the scroll wrapper and try a 300px scroll.
    function foxitScrollProbe() {
        var sw = foxview.fxScrollWrap();
        var host = foxview.fxScrollHost();
        var info = {
            useNativeScrollWrap: !!foxview.useNativeScrollWrap,
            wrapClass: sw && sw.constructor ? sw.constructor.name : 'none',
            host: host ? (host.tagName + '#' + host.id + '.' + (host.className || '').toString().split(' ').join('.')) : 'window',
            scroll: foxview.fxGetScroll(),
            scrollSize: foxview.fxGetScrollSize(),
            viewport: foxview.fxGetViewportSize()
        };
        try {
            var vm = foxview.pdfViewer.getViewModeManager();
            var cur = vm.getCurrentViewMode ? vm.getCurrentViewMode() : vm.currentViewMode;
            info.viewMode = cur && cur.getName ? cur.getName() : 'unknown';
        } catch (e) { info.viewMode = 'error: ' + e.message; }
        if (host) {
            var hcs = getComputedStyle(host);
            info.hostOverflow = hcs.overflow + ' / x:' + hcs.overflowX + ' y:' + hcs.overflowY;
            info.hostRect = fxRect(host);
        }
        console.log('%c[FoxitScrollProbe] before', 'color:#06c;font-weight:bold', JSON.stringify(info));

        // Foxit 12 custom scrollbar elements (virtual list scrollbar).
        var bars = [];
        var barEls = document.querySelectorAll('[class*="fv__virtual-list-scrollbar"]');
        for (var bi = 0; bi < barEls.length; bi++) {
            var be = barEls[bi];
            var bcs = getComputedStyle(be);
            var br = fxRect(be);
            bars.push({ classes: be.className, x: br.x, y: br.y, w: br.w, h: br.h, display: bcs.display, visibility: bcs.visibility, opacity: bcs.opacity, zIndex: bcs.zIndex, bg: bcs.backgroundColor });
        }
        console.log('%c[FoxitScrollProbe] scrollbar elements (' + bars.length + ')', 'color:#06c;font-weight:bold');
        if (bars.length > 0) {
            console.table(bars);
        }
        foxview.fxScrollBy(0, 300);
        requestAnimationFrame(function () {
            console.log('%c[FoxitScrollProbe] after scrollBy(0,300)', 'color:#06c;font-weight:bold', JSON.stringify({ scroll: foxview.fxGetScroll(), scrollSize: foxview.fxGetScrollSize(), viewport: foxview.fxGetViewportSize() }));

            // Horizontal test: native host scrollLeft vs Foxit's own view (docContainer left offset).
            var h = foxview.fxScrollHost();
            var beforeLeft = h ? h.scrollLeft : 'n/a';
            foxview.fxScrollBy(300, 0);
            requestAnimationFrame(function () {
                var dc = document.querySelector('.fv__pdf-doc-container') || document.querySelector('[class*="view-mode"]');
                console.log('%c[FoxitScrollProbe] after scrollBy(300,0)', 'color:#06c;font-weight:bold', JSON.stringify({
                    scroll: foxview.fxGetScroll(),
                    hostScrollLeftBefore: beforeLeft,
                    hostScrollLeftAfter: h ? h.scrollLeft : 'n/a',
                    hostScrollW: h ? h.scrollWidth : 'n/a',
                    hostClientW: h ? h.clientWidth : 'n/a',
                    docContainer: dc ? { classes: dc.className, styleLeft: dc.style.left, styleTop: dc.style.top, styleWidth: dc.style.width, rect: fxRect(dc) } : 'not found'
                }));
            });
        });
    }
    // ===== Foxit 12 zoom smoothing (fixes temporary sideways "jump" during zoom) =====
    // Foxit 12 resizes and re-centres the page container immediately on zoom, but keeps the old canvas bitmap
    // at its old CSS size (pinned top-left) until the new render arrives (~100-150 ms). That shows as the
    // drawing shifting left with a white strip on the right. While waiting, we scale each stale canvas with a
    // CSS transform by (new page width / page width when the canvas was rendered), correcting its offset.
    // foxview.zoomSmoothFix = false disables it.
    var fxSmooth = { base: new WeakMap(), until: 0, running: false };

    function fxSmoothRegisterAll() {
        var pcs = document.getElementsByClassName('fv__pdf-page-container');
        for (var p = 0; p < pcs.length; p++) {
            var pc = pcs[p];
            var pr = pc.getBoundingClientRect();
            var cvs = pc.getElementsByTagName('canvas');
            for (var c = 0; c < cvs.length; c++) {
                var cv = cvs[c];
                if (cv.dataset.fxSmooth) { cv.style.transform = ''; delete cv.dataset.fxSmooth; }
                var cr = cv.getBoundingClientRect();
                fxSmooth.base.set(cv, { cssW: cv.offsetWidth, pageW: pc.clientWidth, l0: cr.left - pr.left, t0: cr.top - pr.top });
            }
        }
    }

    function fxSmoothTick() {
        var pcs = document.getElementsByClassName('fv__pdf-page-container');
        for (var p = 0; p < pcs.length; p++) {
            var pc = pcs[p];
            var pageW = pc.clientWidth;
            var cvs = pc.getElementsByTagName('canvas');
            for (var c = 0; c < cvs.length; c++) {
                var cv = cvs[c];
                var rec = fxSmooth.base.get(cv);
                // New canvas, or Foxit has resized it (new bitmap in place): nothing to correct.
                if (!rec || rec.cssW !== cv.offsetWidth) {
                    if (cv.dataset.fxSmooth) { cv.style.transform = ''; delete cv.dataset.fxSmooth; }
                    continue;
                }
                if (!rec.pageW || pageW === rec.pageW) {
                    if (cv.dataset.fxSmooth) { cv.style.transform = ''; delete cv.dataset.fxSmooth; }
                    continue;
                }
                var k = pageW / rec.pageW;
                cv.style.transformOrigin = '0 0';
                cv.style.transform = 'translate(' + ((k - 1) * rec.l0) + 'px,' + ((k - 1) * rec.t0) + 'px) scale(' + k + ')';
                cv.dataset.fxSmooth = '1';
            }
        }
    }

    function fxSmoothLoop() {
        fxSmoothTick();
        if (performance.now() < fxSmooth.until) {
            requestAnimationFrame(fxSmoothLoop);
        } else {
            fxSmooth.running = false;
            // Clean up any transform still applied (should not normally happen).
            var marked = document.querySelectorAll('canvas[data-fx-smooth]');
            for (var i = 0; i < marked.length; i++) { marked[i].style.transform = ''; delete marked[i].dataset.fxSmooth; }
        }
    }

    foxview.fxZoomSmoothStart = function () {
        if (foxview.zoomSmoothFix === false) { return; }
        if (!fxSmooth.running) {
            fxSmoothRegisterAll();
        }
        fxSmooth.until = performance.now() + 1500;
        if (!fxSmooth.running) {
            fxSmooth.running = true;
            requestAnimationFrame(fxSmoothLoop);
        }
    };

    // Wrap the viewer's zoom methods once so every zoom (ours or Foxit-internal via the instance) is smoothed.
    foxview.fxInstallZoomSmoothing = function (pdfViewer) {
        if (!pdfViewer || pdfViewer.__fxSmoothInstalled) { return; }
        ['zoomTo', 'zoomAtPosition'].forEach(function (name) {
            var orig = pdfViewer[name];
            if (typeof orig !== 'function') { return; }
            pdfViewer[name] = function () {
                foxview.fxZoomSmoothStart();
                return orig.apply(this, arguments);
            };
        });
        pdfViewer.__fxSmoothInstalled = true;
    };
    // ===== end Foxit 12 zoom smoothing =====

    // Saves all collected diagnostics as a JSON file (browser download), so they can be shared without copying the console.
    function foxitDiagDownload() {
        var info = {};
        try {
            info = {
                savedAt: new Date().toISOString(),
                frame: window.frameElement ? window.frameElement.id : 'n/a',
                filename: foxview.filename,
                numpages: foxview.numpages,
                renderMode: foxview.pdfViewer && foxview.pdfViewer.config ? foxview.pdfViewer.config.renderMode : 'n/a',
                devicePixelRatio: window.devicePixelRatio,
                iframe: { w: window.innerWidth, h: window.innerHeight },
                scroll: foxview.fxGetScroll(),
                scrollSize: foxview.fxGetScrollSize(),
                viewport: foxview.fxGetViewportSize()
            };
        } catch (e) { info.error = e.message; }
        var data = { info: info, entries: fxlogState.entries, jumps: fxlogState.jumps || [] };
        // Align / snap accuracy data from all Foxit frames (background and overlay documents).
        try {
            var ad = fxSharedDiag();
            data.alignPoints = ad.alignPoints;
            data.magnifier = ad.magnifier || []; // RxCore magnifier event log (fxMagDiag)
            data.snapStats = Object.assign({}, foxview._fxSnapStats, { queued: !!foxview._fxSnapStats.queued });
            data.renderStats = { req: foxview._fxRenderStats.req, res: foxview._fxRenderStats.res, errors: foxview._fxRenderStats.errors, slow: foxview._fxRenderStats.slow, stalled: foxview._fxRenderStats.stalled, maxMs: foxview._fxRenderStats.maxMs, pending: Object.keys(foxview._fxRenderStats.pending).length };
            data.snaps = ad.snaps;
        } catch (e) { data.alignError = e.message; }
        try {
            var blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
            var a = document.createElement('a');
            var stamp = new Date().toISOString().replace(/[:.]/g, '-');
            a.href = URL.createObjectURL(blob);
            a.download = 'foxit-diag-' + stamp + '.json';
            document.body.appendChild(a);
            a.click();
            setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
            console.log('[FoxitDiag] saved ' + a.download + ' (' + data.entries.length + ' events, ' + data.jumps.length + ' jump samples, ' + (data.alignPoints ? data.alignPoints.length : 0) + ' align points, ' + (data.snaps ? data.snaps.length : 0) + ' snaps)');
        } catch (e) {
            console.log('[FoxitDiag] download failed', e);
        }
    }
    // ===== end Foxit 12 scroll abstraction =====

    if (fxDiagEnabled()) { // diagnostics off by default (see fxDiagEnabled)
    window.foxitLayoutDump = foxitLayoutDump;
    window.foxitStartupDump = fxlogDump;
    window.foxitScrollTable = fxScrollTable;
    window.foxitScrollProbe = foxitScrollProbe;
    window.foxitDiagDownload = foxitDiagDownload;
    // Foxit 12 diagnostics (2026-11-27): does this frame's Foxit worker still answer? (used by foxitPing)
    window.foxitPingSelf = function () {
        var t0 = performance.now();
        var res = { file: foxview.filename || null, open: !!foxview.fileOpen, pendingRenders: Object.keys(foxview._fxRenderStats.pending).length, snapBusy: !!foxview._fxSnapStats.busy };
        if (!foxview.pdfViewer || !foxview.pdfViewer.getCurrentPDFDoc()) {
            res.status = 'no document';
            return Promise.resolve(res);
        }
        var timeout = new Promise(function (resolve) { setTimeout(function () { resolve('timeout'); }, 3000); });
        var work = foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(0).then(function (page) {
            return page.render(0.05, 0, { x: 0, y: 0, width: 16, height: 16 }, ['page'], 'view').then(function () { return 'ok'; });
        }).catch(function (e) { return 'error: ' + (e && e.message ? e.message : String(e)); });
        return Promise.race([work, timeout]).then(function (status) {
            res.status = status;
            res.ms = Math.round(performance.now() - t0);
            fxlog('foxit.ping', res);
            return res;
        });
    };
    } // end diagnostics-only helpers
    // Also reachable from the parent ("top") console context. Registered when this frame opens a file,
    // so the helpers point at the frame showing the document (not the spare frame).
    // Foxit 12: lists what Foxit's view mode objects contain, to find the layout object that holds the
    // virtual document scroll height (what Foxit's own scrollbar reads). Result is logged and stored in the diagnostics.
    function foxitProbeViewMode() {
        var out = [];
        var describe = function (label, obj) {
            if (!obj || typeof obj !== 'object') {
                out.push({ path: label, type: obj === null ? 'null' : typeof obj });
                return;
            }
            var proto = Object.getPrototypeOf(obj);
            var methods = proto ? Object.getOwnPropertyNames(proto).filter(function (n) { return n !== 'constructor'; }) : [];
            var own = [];
            try { own = Object.getOwnPropertyNames(obj); } catch (e) {}
            out.push({
                path: label,
                ctor: proto && proto.constructor ? proto.constructor.name : '?',
                hasGetScrollHeight: typeof obj.getScrollHeight === 'function',
                scrollHeight: typeof obj.getScrollHeight === 'function' ? (function () { try { return obj.getScrollHeight(); } catch (e) { return 'err'; } })() : undefined,
                ownProps: own.slice(0, 60).join(','),
                methods: methods.slice(0, 60).join(',')
            });
        };
        var pv = foxview.pdfViewer;
        var mgr = null, dr = null, cvm = null;
        try { mgr = pv.getViewModeManager(); } catch (e) {}
        try { dr = pv.getPDFDocRender(); } catch (e) {}
        try { cvm = mgr && mgr.getCurrentViewMode ? mgr.getCurrentViewMode() : null; } catch (e) {}
        describe('viewModeManager', mgr);
        describe('viewModeManager.getCurrentViewMode()', cvm);
        if (cvm) { describe('...getCurrentViewMode().host', cvm.host); }
        describe('docRender', dr);
        if (dr) {
            try { describe('docRender.getCurrentViewMode()', dr.getCurrentViewMode ? dr.getCurrentViewMode() : null); } catch (e) {}
            describe('docRender.pagesRender', dr.pagesRender);
            if (dr.pagesRender) {
                describe('docRender.pagesRender.viewMode', dr.pagesRender.viewMode);
                if (dr.pagesRender.viewMode) { describe('docRender.pagesRender.viewMode.host', dr.pagesRender.viewMode.host); }
            }
        }
        describe('scrollWrap', foxview.fxScrollWrap());
        fxlog('viewMode.probe', { entries: out });
        console.log('%c[FoxitViewModeProbe]', 'color:#06c;font-weight:bold', out);
        return out;
    }

    // Foxit 12: shows what the bookmark tree (getBookmarksJson) and the 11.1+ async destination API
    // (BookmarkDataService.getBookmarkDestination) return, for the first few bookmarks.
    function foxitProbeBookmarks() {
        var doc = foxview.pdfViewer ? foxview.pdfViewer.getCurrentPDFDoc() : null;
        var svc = null;
        try { svc = foxview.pdfViewer.getBookmarkDataService(); } catch (e) {}
        var result = { hasService: !!svc };
        var strip = function (b) {
            var o = {};
            Object.keys(b || {}).forEach(function (k) { if (k !== 'children') { o[k] = b[k]; } });
            o.childCount = b && b.children ? b.children.length : 0;
            return o;
        };
        var p1 = doc ? doc.getBookmarksJson().then(function (tree) {
            var list = tree && tree.children ? tree.children : (Array.isArray(tree) ? tree : []);
            result.jsonRootKeys = tree ? Object.keys(tree) : null;
            result.jsonFirst = list.slice(0, 3).map(strip);
            return list;
        }).catch(function (e) { result.jsonError = String(e && e.message || e); return []; }) : Promise.resolve([]);
        var p2 = svc && svc.getFirstLevelBookmarks ? svc.getFirstLevelBookmarks().then(function (list) {
            result.svcFirst = (list || []).slice(0, 3).map(function (b) { return strip(b); });
            return list || [];
        }).catch(function (e) { result.svcError = String(e && e.message || e); return []; }) : Promise.resolve([]);
        return Promise.all([p1, p2]).then(function (lists) {
            var first = (lists[1] && lists[1][0]) || (lists[0] && lists[0][0]);
            var id = first ? (first.id !== undefined ? first.id : first.bookmarkId) : undefined;
            result.probeId = id;
            if (svc && svc.getBookmarkDestination && id !== undefined) {
                return svc.getBookmarkDestination(id).then(function (dest) {
                    result.destination = dest;
                }).catch(function (e) { result.destError = String(e && e.message || e); });
            }
        }).then(function () {
            fxlog('bookmarks.probe', result);
            console.log('%c[FoxitBookmarkProbe]', 'color:#06c;font-weight:bold', result);
            return result;
        });
    }

    function fxExposeToParent() {
        if (!fxDiagEnabled()) { return; } // diagnostics off: no console helpers on the page
        try {
            window.parent.foxitProbeBookmarks = foxitProbeBookmarks;
            window.parent.foxitProbeViewMode = foxitProbeViewMode;
            window.parent.foxitLayoutDump = foxitLayoutDump;
            window.parent.foxitStartupDump = fxlogDump;
            window.parent.foxitScrollTable = fxScrollTable;
            window.parent.foxitScrollProbe = foxitScrollProbe;
            window.parent.foxitZoomTable = fxZoomTable;
            window.parent.foxitDiagDownload = foxitDiagDownload;
            // Page-at-a-time detection check: Foxit view mode, page count and the resulting flag.
            window.parent.foxitViewModeInfo = function () {
                var noncont = foxview.fxDetectNonContinuous('console');
                var d = null;
                try { d = foxview.pdfViewer.getCurrentPDFDoc(); } catch (e) {}
                var info = { viewMode: foxview.fxGetViewModeName(), numpages: d ? d.getPageCount() : null, nonContinuous: noncont };
                console.log('[FoxitViewMode]', info);
                return info;
            };
            // Foxit worker health check for every Foxit frame: a tiny 16x16 render with a 3 s timeout.
            window.parent.foxitPing = function () {
                var frames = window.parent.document.querySelectorAll('iframe');
                var results = [];
                var jobs = [];
                frames.forEach(function (fr) {
                    var w = null;
                    try { w = fr.contentWindow; } catch (e) { w = null; }
                    if (!w || typeof w.foxitPingSelf !== 'function') { return; }
                    jobs.push(w.foxitPingSelf().then(function (r) { r.frame = fr.id; results.push(r); }));
                });
                return Promise.all(jobs).then(function () {
                    console.table(results);
                    return results;
                });
            };
            // Clears the shared align / snap data (both documents) before a new align test.
            window.parent.foxitAlignReset = function () {
                var ad = fxSharedDiag();
                ad.alignPoints.length = 0;
                ad.snaps.length = 0;
                if (ad.magnifier) { ad.magnifier.length = 0; }
                console.log('[FoxitAlign] align/snap data cleared');
            };
        } catch (e) {}
    }
    window.foxitStartupEntries = function () { return fxlogState.entries; };

    window.addEventListener('error', function (ev) {
        fxlog('window.error', { message: ev.message, source: ev.filename, line: ev.lineno, col: ev.colno });
    });
    window.addEventListener('unhandledrejection', function (ev) {
        var r = ev.reason;
        fxlog('unhandledrejection', { reason: (r && (r.message || r.error)) || String(r) });
    });
    // ===== end Foxit startup diagnostics =====

    		// === Load Open Sans via the FontFace API (no CSS @font-face needed) ===


    window.onscroll = function () {
        myScroll();
    };

    function myScroll() {

        //var scrollposy = window.scrollY || window.pageYOffset || 0;
        //var scrollposx = window.scrollX || window.pageXOffset || 0;

        //console.log(foxview.curpage);
        if (!foxview.rxresize) {
            //foxview.setmarkupPosition(foxview.curpage);
            var pagepos = foxview.getPagePos(foxview.curpage);
            //console.log(pagepos);

            RxCore.scrollBarCheck();
            RxCore.foxitonScrollupdate(pagepos, foxview.curpage);
            // Foxit 12: also sync the other visible pages (continuous mode) from Foxit.
            foxview.fxRequestGeometrySync('scroll');
        }
    }

    window.onresize = function () {
        myResize();
    };

    function myResize() {
        //console.log(foxview.curpage);
        if (!foxview.rxresize) {
            //foxview.setmarkupPosition(foxview.curpage);
            RxCore.scrollBarCheck();
        }
    }

    //Adds a marker to the selected range
    function appendSelectMark($parent, rectArray) {
        removeSelectMark($parent);
        if (!rectArray) {
            return;
        }
        let $frag = $(document.createDocumentFragment());
        for (let i = 0, j = rectArray.length; i < j; i++) {
            let rect = rectArray[i];
            let style = ['top:' + rect.top + 'px', 'left:' + rect.left + 'px', 'width:' + (rect.right - rect.left) + 'px', 'height:' + (rect.bottom - rect.top) + 'px'].join(';')
            $frag.append('<mark class="' + markSelectClassName + '" style="' + style + '"></mark>')
        }
        $parent.append($frag);
    }

    //Removes the selection range marker
    function removeSelectMark($parent) {
        $parent.find(markSelectSelector).remove();
    }

    //Converts PDF range rectangle to device range rectangle
    function transformRectArray(page, rectArray, pageRender) {
        let deviceRectArray = [];
        let scale = pageRender.scale;
        for (let i = rectArray.length; i--;) {
            let rect = rectArray[i];
            deviceRectArray[i] = page.getDeviceRect(rect, scale);
        }
        return deviceRectArray;
    }


    //operations
    //0 - none;
    //1 - scale;
    //2 - scroll;
    //3 - gotopage;


    var CustomPageRendering = function (_foxview$PDFPageRende) {
        _inherits(CustomPageRendering, _foxview$PDFPageRende);

        function CustomPageRendering() {
            _classCallCheck(this, CustomPageRendering);

            return _possibleConstructorReturn(this, (CustomPageRendering.__proto__ || Object.getPrototypeOf(CustomPageRendering)).apply(this, arguments));
        }

        _createClass(CustomPageRendering, [{
            key: 'rendered',

            /*constructor(docRender) {
                super(docRender)
            }*/

            value: function rendered() {

                if (foxview.firstrender) {

                    var foxitpage = {
                        docindex: 0,
                        pageindex: 0,
                        canvases: [],
                        hidden: [],
                        visible: [],
                        transScale: 1,
                        indexarray: [],
                        pagescale: 1,
                        width: foxview.firstpagewidth,
                        height: foxview.firstpageheight
                    };

                    foxitpage = foxview.getCanvases(foxitpage);
                    if (foxitpage.canvases.length > 0) {
                        //RxCore.quickPage(foxitpage);
                    }

                    foxview.firstrender = false;
                    foxview._fxViewModeLogged = null;
                    foxview.fxDetectNonContinuous('firstRender');

                    if (foxview.createRxDoc) {
                        RxCore.createFoxitDoc(foxview);
                        RxCore.hidedisplayCanvas(true);
                    }
                }
            }
        }, {
            key: 'rendering',
            value: function rendering() {}
        }]);

        return CustomPageRendering;
    }(foxview.PDFPageRendering);

    function init() {

        //offsetx = 0;
        //offsety = 0;
        RxCore = window.parent.RxCore;

        foxview.busePassword = false;
        foxview.password = '';

        foxview.createRxDoc = false;
        foxview.vBarOn = false;
        foxview.hBarOn = false;

        foxview.onVBar = false;
        foxview.onHBar = false;

        foxview.onVBarGrip = false;
        foxview.onHBarGrip = false;

        foxview.sBarWidth = 0;
        foxview.pdfViewer = null;
        foxview.rxindex = 0;
        foxview.firstrendered = false;
        foxview.numpages = 0;
        foxview.curpage = 0;
        foxview.filename = '';
        foxview.redraw = false;
        foxview.rendering = false;
        foxview.fileOpen = false;
        foxview.firstrender = true;
        foxview.scale = 1;
        foxview.dummypageAdded = false;
        foxview.firstpagewidth = 300;
        foxview.firstpageheight = 300;
        foxview.nMaxScale = 10;
        foxview.bNonContinuousScroll = false;

        foxview.pagestates = [];
        foxview.docrect = window.document.body.getBoundingClientRect();
        foxview.rxcorescrollpagenum = 0;
        foxview.curypos = 0;
        foxview.scrollWidthfactor = 1;
        foxview.scrollHeightfactor = 1;
        foxview.gotopageused = false;
        foxview.rxresize = false;


        // Foxit 11+/12 changed the default scroll wrapper to CustomScrollWrap (own scrollbars, native scrollTop forced to 0,
        // layout sized with height:100%). Our integration relies on native window scrolling inside this iframe
        // (window.scrollTo / window.onscroll / document.body.scrollHeight), which was the v10 default.
        // Native window scrolling does NOT work with the v12 virtual-list layout (document height collapses).
        // Default: use Foxit 12's own CustomScrollWrap; all scroll access goes through foxview.fxGetScroll()/fxScrollTo() etc.
        // foxview.useNativeScrollWrap = true selects the v10-style window ScrollWrap (kept for comparison only).
        var viewerCustoms = {};
        // On v10 the window ScrollWrap is already the default, so only force it on v12 (comparison mode).
        if (foxview.fxVirtualList && foxview.useNativeScrollWrap && PDFViewCtrl.ScrollWrap) {
            viewerCustoms.ScrollWrap = PDFViewCtrl.ScrollWrap;
        }

        // Foxit 12 renderMode: 'offscreen' (Chrome/Edge default: worker draws directly into the page canvas via
        // OffscreenCanvas; the canvas CSS size changes before the new bitmap arrives -> temporary white strip /
        // content shift during zoom) or 'transfer' (worker renders a bitmap and swaps it in when complete).
        // Test override without editing this file (run in the foxitframe console, then reload):
        //   localStorage.setItem('foxitRenderMode', 'offscreen' | 'transfer')   /  localStorage.removeItem('foxitRenderMode')
        var renderMode = foxview.renderMode;
        try {
            var lsRenderMode = window.localStorage.getItem('foxitRenderMode');
            if (lsRenderMode === 'offscreen' || lsRenderMode === 'transfer') {
                renderMode = lsRenderMode;
            }
        } catch (e) {}
        // Note: Foxit 12 reads renderMode from options.customs, not from the top-level options.
        if (renderMode) {
            viewerCustoms.renderMode = renderMode;
        }

        foxview.pdfViewer = new foxview.PDFViewer({
            //fontPath: './assets/fonts',
            //fontInfoPath: './assets/fontInfo.csv',   // Set the path for the font information file.
            libPath: foxview.libpath,
            noJSFrame: false,
            jr: {
                licenseSN: licenseSN,
                licenseKey: licenseKey
            },
            maxScale :foxview.nMaxScale,
            customs: viewerCustoms
        });

        var szdivhashid = '#' + zsdivid;

        foxview.pdfViewer.config.noJSFrame = true;
        if (foxview.zoomSmoothFix) {
            foxview.fxInstallZoomSmoothing(foxview.pdfViewer);
        }
        fxlog('viewer.init', { libPath: foxview.libpath, div: szdivhashid, fxVirtualList: foxview.fxVirtualList, useNativeScrollWrap: foxview.useNativeScrollWrap, nativeScrollWrap: !!viewerCustoms.ScrollWrap, renderMode: renderMode, effectiveRenderMode: (foxview.pdfViewer.config && foxview.pdfViewer.config.renderMode) });
        foxview.pdfViewer.init(szdivhashid);


        if (foxview.pdfViewer) {
            foxview.onLicenseSuccess(foxview.pdfViewer, PDFViewCtrl.Events);
        }

        /*foxview.pdfViewer.eventEmitter.on(ViewerEvents.jrLicenseSuccess, () => {
            
            console.log("foxit ready");
            //do something
        })*/


    }

    this.reset = function () {
        foxview.createRxDoc = false;

        foxview.busePassword = false;
        foxview.password = '';

        foxview.vBarOn = false;
        foxview.hBarOn = false;

        foxview.onVBar = false;
        foxview.onVBarGrip = false;
        foxview.onHBar = false;
        foxview.onHBarGrip = false;

        foxview.sBarWidth = 0;
        foxview.rxindex = 0;
        foxview.firstrendered = false;
        foxview.numpages = 0;
        foxview.curpage = 0;
        foxview.filename = '';
        foxview.redraw = false;
        foxview.rendering = false;
        foxview.fileOpen = false;
        foxview.firstrender = true;
        foxview.scale = 1;
        foxview.dummypageAdded = false;
        foxview.firstpagewidth = 300;
        foxview.firstpageheight = 300;
        foxview.pagestates = [];
        foxview.docrect = window.document.body.getBoundingClientRect();
        foxview.rxcorescrollpagenum = 0;
        foxview.curypos = 0;
        foxview.scrollWidthfactor = 1;
        foxview.scrollHeightfactor = 1;
        foxview.gotopageused = false;
        foxview.rxresize = false;
        foxview.nMaxScale = 10;
        foxview.bNonContinuousScroll = false;
    };

    this.onScroll = function () {};

    this.setIframeName = function (frameid) {
        foxview.iframename = frameid;
    };

    this.limitedClenup = function(){
        if (foxview.pdfViewer && !foxview.fileOpen) {
            //foxview.pdfViewer.webPDFJR.api.workerPromise.worker.terminate();
            //delete foxview.pdfViewer.webPDFJR.api.workerPromise.worker;
            //foxview.pdfViewer = undefined;
            foxview.pdfViewer = null;
        }

    };

    this.cleanUp = function () {
        if (foxview.pdfViewer && !foxview.fileOpen) {
            foxview.pdfViewer.webPDFJR.api.workerPromise.worker.terminate();
            delete foxview.pdfViewer.webPDFJR.api.workerPromise.worker;
            foxview.pdfViewer = null;
        }
    };

    this.closeFile = function () {
        fxlog('closeFile.call', { filename: foxview.filename });
        if (foxview.pdfViewer) {
            foxview.pdfViewer.close(function () {
                return true;
            }, function () {
                fxlog('closeFile.done');
                foxview.fileOpen = false;
                foxview.rxdoc = null; // Foxit 12: drop the back-reference to the RxCore document
                foxview.cleanUp();
                //foxview.limitedClenup();
                init();
                console.log('file closed');
            });
        }
    };

    this.openFDF = function (url) {

        if (foxview.pdfViewer) {}
    };


    this.onLicenseSuccess = function (pdfViewer, ViewerEvents){

        if (pdfViewer) {
            
            foxview.pdfViewer.eventEmitter.on(ViewerEvents.jrLicenseSuccess, () => {

                fxlog('jrLicenseSuccess', { rxCorePresent: !!RxCore, divnum: foxview.divnum });
                //do something
                if(RxCore){
                    //console.log("foxit ready");
                    RxCore.initFoxit(foxview.divnum);
                }
                
                
            })
    
        }

    };

    function getURLFile(s){
        var path = "";
        var sp = s.split('/');
        for (var i = 0; i < sp.length - 1; i++) {
            path += sp[i] + "/";
        }
        //var file = sp[sp.length-1];
        //alert(file);
        return sp[sp.length-1];

    }

    function getFileName(s) {
        var path = "";
        var file = "";
         if(s){
           if(s.indexOf('https://') > -1){
               file = getURLFile(s);
            }else if (s.indexOf('http://') > -1){
               file = getURLFile(s);
            }else{
               var sp = s.split('\\');
               for (var i = 0; i < sp.length - 1; i++) {
                       path += sp[i] + "\\";
                   }
               file = sp[sp.length - 1];
               //alert(file);
            }
         }
        return file;
   
    }

    function blobToFile(theBlob, fileName,contentType, sliceSize){

        //contentType='', sliceSize=512
        //var byteCharacters = atob(theBlob.replace(/^data:image\/(png|jpeg|jpg);base64,/, ''));
        var byteCharacters = atob(theBlob.replace(/^data:application\/pdf;base64,/, ''));

        
        //const byteCharacters = atob(theBlob);
        const byteArrays = [];

        for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
            const slice = byteCharacters.slice(offset, offset + sliceSize);

            const byteNumbers = new Array(slice.length);
            for (let i = 0; i < slice.length; i++) {
            byteNumbers[i] = slice.charCodeAt(i);
            }

            const byteArray = new Uint8Array(byteNumbers);
            byteArrays.push(byteArray);
        }

        const blob = new Blob(byteArrays, {type: contentType});



        //A Blob() is almost a File() - it's just missing the two properties below which we will add
        blob.lastModifiedDate = new Date();
        blob.name = fileName;
        return blob;
    }

    this.getBlobfromURL_old = function (url, filename){


        if(filename == undefined){
            filename = getFileName(url);
        }

        var request = new XMLHttpRequest();
        request.open('GET', url, true);
        request.responseType = 'blob';
        request.onload = function() {
            var reader = new FileReader();
            reader.readAsDataURL(request.response);
            reader.onload =  function(e){
                
                //function blobToFile(theBlob, fileName,contentType, sliceSize){
                //contentType='', sliceSize=512
                var file = blobToFile(e.target.result, filename, '', 512);

                foxview.openPDF(file, false);

                //console.log('DataURL:', e.target.result);
            };
        };
        request.send();
        
    };    

    this.getBlobfromURL = function (url, filename) {
        if (!filename) {
            filename = getFileName(url);
        }
    
        fxlogReset('getBlobfromURL');
        fxlogState.downloadPending = true;
        fxlog('download.start', { url: url, filename: filename });

        const request = new XMLHttpRequest();
        request.open('GET', url, true);
        request.responseType = 'blob';
        request.onerror = function () {
            fxlog('download.error', { status: request.status });
        };
        request.onload = function () {

            fxlog('download.done', { status: request.status, bytes: request.response ? request.response.size : 0 });
            RxCore.onPDFloadprogress(100);
            const file = new File([request.response], filename, {
                type: 'application/pdf',
                lastModified: Date.now()
            });
    
            foxview.openPDF(file, false);
        };
        request.onprogress = function (event) {
            if (event.lengthComputable) {
              const progress = Math.round((event.loaded / event.total) * 95);
              if (progress >= fxlogState.lastProgress + 25) {
                  fxlogState.lastProgress = progress;
                  fxlog('download.progress', { progress: progress });
              }
              RxCore.onPDFloadprogress(progress);
          
              /*window.parent.postMessage({
                type: 'PDF_LOAD_PROGRESS',
                progress
              }, '*');*/
            }
          };
        request.send();
    };

    this.openPDFURL = function (url, filename) {

        fxExposeToParent(); // console helpers also for documents opened by URL (server cache)

        if (foxview.useblobfromurl){
            foxview.getBlobfromURL(url, filename);
            return;
        }


        if (foxview.pdfViewer) {

            foxview.createRxDoc = false;
            foxview.onOpenURL(foxview.pdfViewer, PDFViewCtrl.Events);
            foxview.onRenderSuccess(foxview.pdfViewer, PDFViewCtrl.Events);
            foxview.onpageLayoutRedraw(foxview.pdfViewer, PDFViewCtrl.Events);
            foxview.onZoomToSuccess(foxview.pdfViewer, PDFViewCtrl.Events);
            foxview.onZoomToFailed(foxview.pdfViewer, PDFViewCtrl.Events);

            foxview.pdfViewer.openPDFByHttpRangeRequest({
                range: {
                    url: url
                    //chunkSize: 10 * 1024 * 1024
                }
            }).catch(function (error) {
                console.log(error);
            });
        }
    };

    this.setRxResize = function (onoff) {
        foxview.rxresize = onoff;
    };

    this.setPassword = function (password) {
        foxview.busePassword = true;
        foxview.password = password;
        //call reopen file.
    };

    //this.openPDF = function (file) {
    this.openPDF = function (file, createfile) {
    
        if (foxview.pdfViewer) {
            var pdf, fdf;
            var filename = file.name.toLowerCase();

            /*if (/\.pdf$/.test(filename)) {
                pdf = file;
            } else if (/\.(x)?fdf$/.test(filename)) {
                fdf = file;
            }*/

            if (/\.(x)?fdf$/.test(filename)) {
                fdf = file;
            }else if(/\.pdf$/.test(filename)){
                pdf = file;
            }else{
                pdf = file;
            }


            foxview.filename = filename;

            if(createfile == undefined){
                foxview.createRxDoc = true;
            }else{
                foxview.createRxDoc = createfile;
            }


            //foxview.createRxDoc = true;

            foxview.onOpen(foxview.pdfViewer, PDFViewCtrl.Events);
            foxview.onPageChange(foxview.pdfViewer, PDFViewCtrl.Events);
            foxview.onRenderSuccess(foxview.pdfViewer, PDFViewCtrl.Events);
            foxview.onpageLayoutRedraw(foxview.pdfViewer, PDFViewCtrl.Events);
            foxview.onZoomToSuccess(foxview.pdfViewer, PDFViewCtrl.Events);
            foxview.onZoomToFailed(foxview.pdfViewer, PDFViewCtrl.Events);

            if (!fxlogState.downloadPending) {
                fxlogReset('openPDF');
            }
            fxlogState.downloadPending = false;
            fxExposeToParent();
            fxlog('openPDF.call', {
                filename: filename,
                size: file.size,
                createRxDoc: foxview.createRxDoc,
                listeners_openFileSuccess: fxlogListenerCount(PDFViewCtrl.Events.openFileSuccess),
                listeners_renderPageSuccess: fxlogListenerCount(PDFViewCtrl.Events.renderPageSuccess)
            });

            foxview.pdfViewer.openPDFByFile(pdf, { password: '', fdf: { file: fdf } }).then(function () {
                fxlog('openPDFByFile.resolved');
            }).catch(function (error) {
                //console.log(error);
                fxlog('openPDFByFile.error', { error: error && (error.error !== undefined ? error.error : error.message) });

                let manager = foxview.pdfViewer.viewModeManager;
                manager.switchTo("continuous-view-mode");

                if (error.error == 3) {

                    console.log('invalid password');
                }
            });
        }
    };

    // Page-at-a-time ("locked page view") detection, 2026-11-30.
    // Replaces the old heuristic (page top exactly at 0 after a pan), which was unreliable. Foxit applies the
    // document's preferred page layout when it opens the PDF, so the view mode Foxit is actually in tells us
    // whether pages scroll continuously or change a whole page at a time. Works the same on Foxit 10 and 12.
    // single-page / facing (non-continuous) -> bNonContinuousScroll = true; continuous modes -> false.
    // A one-page document is always treated as continuous (Foxit 12 opens those in single-page mode).
    this.fxGetViewModeName = function () {
        try {
            var vm = foxview.pdfViewer.getViewModeManager ? foxview.pdfViewer.getViewModeManager() : foxview.pdfViewer.viewModeManager;
            var cur = vm && vm.getCurrentViewMode ? vm.getCurrentViewMode() : (vm ? vm.currentViewMode : null);
            return cur && cur.getName ? cur.getName() : null;
        } catch (e) { return null; }
    };
    this.fxDetectNonContinuous = function (reason) {
        if (!foxview.pdfViewer) { return foxview.bNonContinuousScroll; }
        var name = foxview.fxGetViewModeName();
        if (!name) { return foxview.bNonContinuousScroll; }
        var numpages = 0;
        try { var d = foxview.pdfViewer.getCurrentPDFDoc(); numpages = d ? d.getPageCount() : 0; } catch (e) {}
        var paged = name.indexOf('continuous') === -1 && (name.indexOf('single') !== -1 || name.indexOf('facing') !== -1);
        var noncont = paged && numpages > 1;
        if (noncont !== foxview.bNonContinuousScroll || foxview._fxViewModeLogged !== name) {
            foxview._fxViewModeLogged = name;
            fxlog('viewMode.detect', { reason: reason, viewMode: name, numpages: numpages, nonContinuous: noncont });
        }
        foxview.bNonContinuousScroll = noncont;
        return noncont;
    };

    this.switchViewmode = function (viewmode) {
        if (!foxview.pdfViewer) {
            return;
        }
        foxview._fxViewModeSource = null;
    
        const manager = foxview.pdfViewer.getViewModeManager
            ? foxview.pdfViewer.getViewModeManager()
            : foxview.pdfViewer.viewModeManager;
    
        if (!manager) {
            return;
        }
    
        manager.switchTo(viewmode);
        foxview.fxDetectNonContinuous('switchViewmode:' + viewmode);
    };
    this.getTextSearch = function (szkeyword, pageindex, returnmethod, casesens, wholeword) {
        let pdfDoc = undefined;

        if (foxview.pdfViewer) {

            pdfDoc = foxview.pdfViewer.getCurrentPDFDoc(); 

            if (pdfDoc) {
                let searchtext;
                let flag = casesens ? 1 : 0;
                flag = wholeword ? 2 | flag : flag;

                searchtext = pdfDoc.getTextSearch(szkeyword, flag);


                searchtext.setCurrentPageIndex(pageindex);
                if (searchtext && szkeyword != "") {
                    searchtext.findNexts().then(function (match) {
                        if (match) {
                            returnmethod(match, szkeyword, pageindex);
                        }
                    }).catch(function (error) {

                        console.log(error);
                    });
                }
            }
        }
    };


    /*this.getTextSearch = function (szkeyword, pageindex, returnmethod, casesens) {
        var pdfDoc = undefined;

        if (foxview.pdfViewer) {

            pdfDoc = foxview.pdfViewer.getCurrentPDFDoc(); //.getLayerNodesJson().then(function (layernodes){

            if (pdfDoc) {

                if(casesens){
                    var searchtext = pdfDoc.getTextSearch(szkeyword, 1);
                }else{
                    searchtext = pdfDoc.getTextSearch(szkeyword, 0);
                }
                

                searchtext.setCurrentPageIndex(pageindex);
                if(searchtext && szkeyword != ""){
                    searchtext.findNexts().then(function (match) {

                        if (match) {
                            returnmethod(match, szkeyword, pageindex);
                        }
    
                        
                    }).catch(function (error) {
                        console.log(error);
                    });
                }
            }
        }
    };*/

    this.getBookmarks = function () {
        if (foxview.pdfViewer) {
            foxview.pdfViewer.getCurrentPDFDoc().getBookmarksJson().then(function (bookmarks) {
                if (bookmarks) {

                    RxCore.setPDFBookmarks(bookmarks.children);
                    // Foxit 11.1+: the tree no longer carries page/left/top. Fill them in (in place, on the
                    // same objects the GUI holds) from BookmarkDataService.getBookmarkDestination(id).
                    foxview.fxFillBookmarkDestinations(bookmarks.children);
                }else{
                    RxCore.setPDFBookmarks(bookmarks);
                }
            }).catch(function (e) {
                fxlog('bookmarks.error', { error: e && e.message ? e.message : String(e) });
            });
        }
    };

    // Foxit 11.1+ async bookmark destinations -> the v10 fields RxCore uses (navigateBookmark/showBookmark):
    // page (0-based page index), left, top (PDF coordinates), plus zoomMode/zoomFactor.
    foxview.fxFillBookmarkDestinations = function (list) {
        var svc = null;
        try { svc = foxview.pdfViewer.getBookmarkDataService(); } catch (e) {}
        if (!svc || typeof svc.getBookmarkDestination !== 'function' || !list) {
            fxlog('bookmarks.destinations', { skipped: true, hasService: !!svc });
            return Promise.resolve();
        }
        var nodes = [];
        var collect = function (arr) {
            for (var i = 0; i < arr.length; i++) {
                var b = arr[i];
                if (!b) { continue; }
                if (b.id !== undefined && b.page === undefined) { nodes.push(b); }
                if (b.children && b.children.length) { collect(b.children); }
            }
        };
        collect(list);
        var filled = 0, failed = 0;
        var batch = 10;
        var runBatch = function (start) {
            if (start >= nodes.length) {
                fxlog('bookmarks.destinations', { total: nodes.length, filled: filled, failed: failed });
                return Promise.resolve();
            }
            var part = nodes.slice(start, start + batch);
            return Promise.all(part.map(function (b) {
                return svc.getBookmarkDestination(b.id).then(function (dest) {
                    if (dest && isFinite(dest.pageIndex) && dest.pageIndex >= 0) {
                        b.page = dest.pageIndex;
                        b.left = dest.left;
                        b.top = dest.top;
                        b.zoomMode = dest.zoomMode;
                        b.zoomFactor = dest.zoomFactor;
                        filled++;
                    } else {
                        failed++; // e.g. a URI / JavaScript bookmark without a page destination
                    }
                }).catch(function () { failed++; });
            })).then(function () {
                return runBatch(start + batch);
            });
        };
        return runBatch(0);
    };

    this.getLayerNodes = function () {
        if (foxview.pdfViewer) {
            foxview.pdfViewer.getCurrentPDFDoc().getLayerNodesJson().then(function (layernodes) {

                RxCore.setPDFLayers(layernodes.children);
            });
        }
    };

    this.getBitmapRect = function(pagenum, scale, rect, callback) {

        if (foxview.pdfViewer) {
            foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(pagenum).then(function (page) {
                var pgindex = page.info.index;

                //var scale = birdseye.scale;
                //var scale = 0.12;
                var pagescale = scale * PixelToPoint;
                var rotate = 0;

                
                var pwwidth = Math.round(foxview.pagestates[pgindex].width * scale);
                var pheight = Math.round(foxview.pagestates[pgindex].height * scale);

                //console.log(scale);

                var area = { x: rect.x, y: rect.y, width : rect.w, height : rect.h };

                var contentsFlags = ["page", "annot"];
                
                var usage = 'view';

                //foxview.pagestates[0].width = pwidth;
                //foxview.pagestates[0].height = pheight;


                var rs = foxview._fxRenderStats; // Foxit 12 diagnostics (2026-11-27): magnifier render timing
                var rid = ++rs.nextId; rs.req++; rs.pending[rid] = { t: performance.now(), page: pgindex, scale: scale };
                var rdone = function (ok) { var p = rs.pending[rid]; if (!p) { return; } delete rs.pending[rid]; var ms = Math.round(performance.now() - p.t); rs.res++; rs.lastMs = ms; if (ms > rs.maxMs) { rs.maxMs = ms; } if (!ok) { rs.errors++; } if (ms > 1000) { rs.slow++; fxlog('render.slow', { id: rid, ms: ms, ok: ok }); } };
                page.render(pagescale, rotate, area, contentsFlags, usage).then(function (bitmap) {
                    rdone(true);
                    pgindex = page.info.index;
                    //RxCore.setBirdsEyeFoxit(bitmap, pgindex);
                    //RxCore.setPageBitmap(bitmap, pgindex);
                    callback(bitmap);

                    //foxview.pagestates[pagenum].thumbadded = true;
                }).catch(function (error) {
                    rdone(false);
                    //console.log(error);
                    callback(error);
                    console.log(error);
                });
            });
        }

    };
    
    this.getBitmapPrint = function(pagenum, paperSize, callback){


        const inchtomm = 25.4;

        const paperwidth = (paperSize.width / inchtomm) * paperSize.DPI;
        const paperheight = (paperSize.height / inchtomm) * paperSize.DPI;




        //foxitpage.pdfwidth = page.info.width;
        //foxitpage.pdfheight = page.info.height;

        //foxitpage.width = page.getWidth();
        //foxitpage.height = page.getHeight();


        /*setPaperSize: function (width, height) {
            this.paperwidth = width;
            this.paperheight = height;
            this.paperimage.width = (width / this.inchtomm) * this.DPI;
            this.paperimage.height = (height / this.inchtomm) * this.DPI;
        },
        setDocSize: function (width, height) {
            this.docwidth = width;
            this.docheight = height;
        },
        setScale: function () {
            var xscale = this.paperimage.width / this.docwidth; //thispage.MainImageWidth;
            var yscale = this.paperimage.height / this.docheight; // thispage.MainImageHeight;
            this.pscale = Math.min(xscale, yscale);
            this.pdx = (this.paperimage.width - (this.docwidth * this.pscale)) / 2;
            this.pdy = (this.paperimage.height - (this.docheight * this.pscale)) / 2;
            this.scaleSet = true;
        },*/


        if (foxview.pdfViewer) {
            foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(pagenum).then(function (page) {
                var pgindex = page.info.index;

                
                //const DPI = 300;

                const docheight = page.getHeight();
                const docwidth = page.getWidth();

                const xscale = paperwidth / docwidth; //thispage.MainImageWidth;
                const yscale = paperheight / docheight; // thispage.MainImageHeight;
                const scale = Math.min(xscale, yscale);
        
                const pdx = (paperwidth - (docwidth * scale)) / 2;
                const pdy = (paperheight - (docheight * scale)) / 2;
    
                //var scale = birdseye.scale;
                //var scale = 0.12;
                var pagescale = scale * PixelToPoint;
                var rotate = 0;


                const pwwidth = Math.round(docwidth * scale);
                const pheight = Math.round(docheight * scale);

                var area = { x: 0, y: 0, width : pwwidth, height : pheight };

                var contentsFlags = ["page", "annot"];
                var usage = 'print';



                page.render(pagescale, rotate, area, contentsFlags, usage).then(function (bitmap) {
                    pgindex = page.info.index;
                    //RxCore.setBirdsEyeFoxit(bitmap, pgindex);
                    //RxCore.setPageBitmap(bitmap, pgindex);
                    //callback(bitmap, pgindex);

                    callback({
                        bitmap: bitmap,
                        pgindex: pgindex,
                        docwidth : docwidth,
                        docheight : docheight,
                        pdx: pdx,
                        pdy: pdy,
                        pscale: scale
                    });

                    //foxview.pagestates[pagenum].thumbadded = true;
                }).catch(function (error) {
                    //console.log(error);
                    callback({
                        error,
                        pgindex
                    });
                });
            });
        }


    }

    this.getBitmap = function (pagenum, scale, callback) {
        if (foxview.pdfViewer) {
            foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(pagenum).then(function (page) {
                var pgindex = page.info.index;

                //var scale = birdseye.scale;
                //var scale = 0.12;
                var pagescale = scale * PixelToPoint;
                var rotate = 0;


                var pwwidth = Math.round(foxview.pagestates[pgindex].width * scale);
                var pheight = Math.round(foxview.pagestates[pgindex].height * scale);

                var area = { x: 0, y: 0, width : pwwidth, height : pheight };

                //var area = { x: 0, y: 0, width: foxview.pagestates[pgindex].width * scale, height: foxview.pagestates[pgindex].height * scale };

                var contentsFlags = ["page", "annot"];
                var usage = 'print';


                //foxview.pagestates[0].width = pwidth;
                //foxview.pagestates[0].height = pheight;


                // Foxit 12 diagnostics (2026-11-27): full-page render size/timing (compare overlay, print).
                var rs = foxview._fxRenderStats;
                var rid = 'full' + (++rs.nextId);
                var mpx = Math.round(area.width * area.height / 1e5) / 10;
                rs.req++;
                rs.pending[rid] = { t: performance.now(), page: pgindex, scale: scale, kind: 'getBitmap', w: area.width, h: area.height, mpx: mpx };
                fxlog('getBitmap.request', { id: rid, page: pgindex, scale: round(scale, 4), w: area.width, h: area.height, megapixels: mpx, approxMB: Math.round(mpx * 4), usage: usage });
                var fdone = function (ok, info) {
                    var p = rs.pending[rid];
                    if (!p) { return; }
                    delete rs.pending[rid];
                    var ms = Math.round(performance.now() - p.t);
                    rs.res++;
                    if (ms > rs.maxMs) { rs.maxMs = ms; }
                    if (!ok) { rs.errors++; }
                    fxlog('getBitmap.result', Object.assign({ id: rid, ms: ms, ok: ok, megapixels: mpx }, info || {}));
                };

                page.render(pagescale, rotate, area, contentsFlags, usage).then(function (bitmap) {
                    fdone(!!bitmap, { bw: bitmap ? bitmap.width : null, bh: bitmap ? bitmap.height : null });
                    pgindex = page.info.index;
                    //RxCore.setBirdsEyeFoxit(bitmap, pgindex);
                    //RxCore.setPageBitmap(bitmap, pgindex);
                    callback(bitmap, pgindex);

                    //foxview.pagestates[pagenum].thumbadded = true;
                }).catch(function (error) {
                    fdone(false, { error: error && error.message ? error.message : String(error) });
                    //console.log(error);
                    callback(error);
                    console.log(error);
                });
            });
        }
    };

    //this.getBirdsEye = function (pagenum) {
    this.getBirdsEye = function (pagenum, rotation) {
        if (foxview.pdfViewer) {
            foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(pagenum).then(function (page) {
                var pgindex = page.info.index;



                console.log(page.info.mediaWidth);
                console.log(page.info.mediaHeight);

                var ph = foxview.pagestates[pgindex].height;
                var pw = foxview.pagestates[pgindex].width;
                //var birdseye = RxCore.getBirdseyeDim(pgindex, foxview.pagestates[pgindex].width, foxview.pagestates[pgindex].height);

                var birdseyeWidth = 350;
                var birdseyeHeight = 275;


                if (pw > ph) {

                    var wscale = birdseyeWidth / pw;
                    var hscale = birdseyeHeight / ph;
                } else {
                    wscale = birdseyeHeight / pw;
                    hscale = birdseyeWidth / ph;
                }

                var scale = Math.max(wscale, hscale);

                //var scale = birdseye.scale;
                //var scale = 0.12;
                var pagescale = scale * PixelToPoint;
                var rotate = 0;

                if(rotation == 270 || rotation == 90){
                    var area = { x: 0, y: 0, width: page.info.mediaHeight * scale, height: page.info.mediaWidth * scale };
                }else{
                    area = { x: 0, y: 0, width: page.info.mediaWidth * scale, height: page.info.mediaHeight * scale };
                }
                
                //var area = { x: 0, y: 0, width: foxview.pagestates[pgindex].width * scale, height: foxview.pagestates[pgindex].height * scale };

                var contentsFlags = ["page", "annot"];
                var usage = 'view';

                page.render(pagescale, rotate, area, contentsFlags, usage).then(function (bitmap) {
                    pgindex = page.info.index;
                    RxCore.setBirdsEyeFoxit(bitmap, pgindex);
                    //foxview.pagestates[pagenum].thumbadded = true;
                });
            });
        }
    };

    this.getThumbnailold = function (pagenum) {
        if (foxview.pdfViewer) {

            const checkPDFDoc = () => {

                const pdfDoc = foxview.pdfViewer.getCurrentPDFDoc();
                if(!pdfDoc){
                    setTimeout(checkPDFDoc, 500); // Try again in 500ms
                    return;
                }
    
                pdfDoc.getPageByIndex(pagenum).then(function (page) {
                    var pgindex = page.info.index;
                    page.getThumb(0, 1.5).then(function (thumbnail) {
                        pgindex = page.info.index;
                        RxCore.setThumbnailFoxit(thumbnail, pagenum);
                        foxview.pagestates[pagenum].thumbadded = false;
                    }).catch(function (error) {
                        console.log(error);
                    });
                });

            };

            checkPDFDoc();


            /*foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(pagenum).then(function (page) {
                var pgindex = page.info.index;
                page.getThumb(0, 1.5).then(function (thumbnail) {
                    pgindex = page.info.index;
                    RxCore.setThumbnailFoxit(thumbnail, pagenum);
                    foxview.pagestates[pagenum].thumbadded = false;
                });
            });*/
        }
    };


    
    // A map to track pending thumbnail requests
    //const thumbnailLocks = {};

    // Queue for sequential thumbnail rendering
    // Track a global thumbnail render state
    let isThumbnailBusy = false;
    let currentThumbnailPromise = null;

    this.getThumbnailcurrent = function (pagenum) {
        if (!foxview.pdfViewer) return;

        // If a render is already in progress, just return the current promise (or null)
        if (isThumbnailBusy) {
            //console.warn("Thumbnail generation already in progress – skipping", pagenum);
            return currentThumbnailPromise;
        }

        isThumbnailBusy = true;

        currentThumbnailPromise = new Promise((resolve, reject) => {
            const checkPDFDoc = () => {
                const pdfDoc = foxview.pdfViewer.getCurrentPDFDoc();
                if (!pdfDoc) {
                    setTimeout(checkPDFDoc, 300);
                    return;
                }

                pdfDoc.getPageByIndex(pagenum)
                    .then((page) => {
                        return page.getThumb(0, 1.5);
                    })
                    .then((thumbnail) => {
                        RxCore.setThumbnailFoxit(thumbnail, pagenum);
                        foxview.pagestates[pagenum].thumbadded = false;
                        resolve(thumbnail);
                    })
                    .catch((error) => {
                        console.error("Thumbnail generation error:", error);
                        reject(error);
                    })
                    .finally(() => {
                        isThumbnailBusy = false;
                        currentThumbnailPromise = null;
                    });
            };

            checkPDFDoc();
        });

        return currentThumbnailPromise;
    };


    this.getThumbnail = function (pagenum, successCallback, errorCallback) {
        if (!foxview.pdfViewer) {
            if (errorCallback) {
                errorCallback(new Error("Foxit PDF viewer is not available."));
            }
            return;
        }

        const checkPDFDoc = () => {
            const pdfDoc = foxview.pdfViewer.getCurrentPDFDoc();

            if (!pdfDoc) {
                setTimeout(checkPDFDoc, 300);
                return;
            }

            pdfDoc.getPageByIndex(pagenum)
                .then((page) => {
                    return page.getThumb(0, 1.5);
                })
                .then((thumbnail) => {
                    if (successCallback) {
                        successCallback(thumbnail);
                    }
                })
                .catch((error) => {
                    console.error("Thumbnail generation error for page " + pagenum, error);
                    if (errorCallback) {
                        errorCallback(error);
                    }
                });
        };

        checkPDFDoc();
    };

    /*function waitForPDFDoc() {
        return new Promise((resolve) => {
            const checkPDFDoc = () => {
                const pdfDoc = foxview.pdfViewer.getCurrentPDFDoc();
                if (pdfDoc) {
                    resolve(pdfDoc);
                } else {
                    setTimeout(checkPDFDoc, 300);
                }
            };

            checkPDFDoc();
        });
    }*/


    this.getNewThumbnail = async function (pagenum) {
        if (foxview.pdfViewer) {
            const page = await foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(pagenum);
            const thumbnail = await page.getThumb(0, 1.5);
            RxCore.setThumbnailFoxit(thumbnail, pagenum);
            foxview.pagestates[pagenum].thumbadded = false;
            return thumbnail;
        }
    };

    this.getFirstThumbnail = function () {
        if (foxview.pdfViewer) {
            const pdfDoc = foxview.pdfViewer.getCurrentPDFDoc();
            return pdfDoc.getPageByIndex(0).then(async (page) => {
                return await page.getThumb();
            }).catch(() => {
                return Promise.reject();
            });
        } else {
            return Promise.reject();
        }
    };

    this.pdfUploadonly = function (bcustom, endpoint) {
        if (foxview.pdfViewer) {
            const pdfDoc = foxview.pdfViewer.getCurrentPDFDoc();
      
            pdfDoc.extractPages([[0, pdfDoc.getPageCount() - 1]]).then((doc) => {
                

               const blob = new Blob(doc, { type: "application/pdf" });
               const uploadname = foxview.filename;
       

               if(bcustom){
                RxCore.uploadOnlyCustomPDF({filename : uploadname, binfile : blob}, bcustom, endpoint);
               }else{
                RxCore.uploadOnlyCustomPDF({filename : uploadname, binfile : blob});
               } 
                
            });
        }
    };

    this.exportPDFupload = function (bcustom, endpoint) {
        if (foxview.pdfViewer) {
            const pdfDoc = foxview.pdfViewer.getCurrentPDFDoc();
      
            pdfDoc.extractPages([[0, pdfDoc.getPageCount() - 1]]).then((doc) => {
                

               const blob = new Blob(doc, { type: "application/pdf" });
               const uploadname = foxview.filename;
       

               if(bcustom){
                RxCore.uploadCustomPDF({filename : uploadname, binfile : blob}, bcustom, endpoint);
               }else{
                RxCore.uploadCustomPDF({filename : uploadname, binfile : blob});
               } 
                
            });
        }
    };

    this.exportPDF1 = function () {
        if (foxview.pdfViewer) {
            const pdfDoc = foxview.pdfViewer.getCurrentPDFDoc();
            pdfDoc.extractPages([[0, pdfDoc.getPageCount() - 1]]).then((doc) => {
                this.exportCustomPDF(doc, foxview.filename);
            });
        }
    };

    this.exportCustomPDF = function (pdfDoc, pdfName) {
        const blob = new Blob(pdfDoc, { type: "application/pdf" });
        const link = document.createElement("a");
        link.href = window.URL.createObjectURL(blob);
        link.download = pdfName + ".pdf";
        link.click();
        link.remove();
    };

    this.rotateDocument = function (nrotation, callback){

        var nfoxrot = 0;

        if (nrotation == 0){nfoxrot = 0;}
        if (nrotation == 90){nfoxrot = 1;}
        if (nrotation == 180){nfoxrot = 2;}
        if (nrotation == 270){nfoxrot = 3;}

        if (foxview.pdfViewer) {
         
            foxview.pdfViewer.rotateTo(nrotation).then(function(){
                //foxview.pagestates[pagenum].rendered = false;

                if(callback ){

                    if (typeof callback === "function") {
                        callback(nrotation);
                    }

                }



            }).catch(function (error) {
                console.log(error);
            });
            
        }

    };

    this.rotatePage = function (pagenum, nrotation, callback){

        /*Enumerator
            rotation0 	0 degree rotation.
            rotation1 	90 degree rotation.
            rotation2 	180 degree rotation.
            rotation3 	270 degree rotation.*/

        var nfoxrot = 0;

        if (nrotation == 0){nfoxrot = 0;}
        if (nrotation == 90){nfoxrot = 1;}
        if (nrotation == 180){nfoxrot = 2;}
        if (nrotation == 270){nfoxrot = 3;}



        if (foxview.pdfViewer) {

            /*foxview.pdfViewer.rotateTo(nrotation).then(function(){
                foxview.pagestates[pagenum].rendered = false;
            }).catch(function (error) {
                console.log(error);
            });*/

                /*page.getThumb().then(function (thumbnail) {
                    pgindex = page.info.index;
                    RxCore.setThumbnailFoxit(thumbnail, pagenum);
                    foxview.pagestates[pagenum].thumbadded = false;
                });*/

            foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(pagenum).then(function (page) {
                //var pgindex = page.info.index;
                
                page.setRotation(nfoxrot).then(function () {
                        // rotation change success
                        //console.log("rotate success");
                        foxview.pagestates[pagenum].rendered = false;

                        if(callback ){

                            if (typeof callback === "function") {
                                callback(nrotation, pagenum);
                            }

                        }


                });
                
            });
        }


    };


    this.forceRedraw = function () {

        foxview.redraw = true;
        foxview.pdfViewer.redraw();
        //console.log('redraw');

    };

    this.savePDF = function () {

        var pdfDoc = undefined;

        if (foxview.pdfViewer) {

            pdfDoc = foxview.pdfViewer.getCurrentPDFDoc(); //.getLayerNodesJson().then(function (layernodes){

            if (pdfDoc) {
                var bufferArray = [];
                return pdfDoc.getStream(function (_ref) {
                    var arrayBuffer = _ref.arrayBuffer,
                        offset = _ref.offset,
                        size = _ref.size;

                    bufferArray.push(arrayBuffer);
                }).then(function (size) {
                    console.log('The total size of the stream', size);
                    return new Blob(bufferArray, { type: 'application/pdf' });
                });
            }
        }
    };

    this.importFDF = function (blob) {

        var pdfDoc = undefined;

        if (foxview.pdfViewer) {
            pdfDoc = foxview.pdfViewer.getCurrentPDFDoc(); //.getLayerNodesJson().then(function (layernodes){

            if (pdfDoc) {
                pdfDoc.importAnnotsFromFDF(blob, true).then(function () {

                    pdfDoc.getAnnots().then(function(annotarray){

                        const newAnnotList = [];
                        const annotarrayLength = annotarray.length;
                        for (let i = 0; i < annotarrayLength; ++i) {
                          const iLength = annotarray[i].length;
                          for (let j = 0; j < iLength; ++j) {
                            const type = annotarray[i][j].getType();
                            if (type === "popup" || type === "link" || type === "widget") continue;
                            newAnnotList.push(annotarray[i][j]);
                          }
                        }
                        RxCore.foxitAnnotlist(newAnnotList);

                    })
                    
                });
            }
        }
    };

    this.exportFDF = function (filetype) {

        if (foxview.pdfViewer) {
            var pdfDoc = foxview.pdfViewer.getCurrentPDFDoc(); //.getLayerNodesJson().then(function (layernodes){

            if (pdfDoc) {
                pdfDoc.exportAnnotsToFDF(filetype, null).then(function (blob) {

                    RxCore.exportFDF(blob);
                });
            }
        }
    };

    this.setLayerState = function (szID, state) {
        if (foxview.pdfViewer) {

            foxview.pdfViewer.getCurrentPDFDoc().setLayerNodeVisiable(szID, state);
            foxview.pdfViewer.redraw();
            foxview.redraw = true;
        }
    };

    this.renderScale = function (pagenum, factor) {

        if (foxview.pdfViewer && pagenum == foxview.curpage && foxview.firstrendered) {

            foxview.scale *= factor;
            foxview.pdfViewer.zoomTo(foxview.scale);
            foxview.setpagerender(false);
        }
    };

    this.getpagerender = function (pagenum) {
        return foxview.pagestates[pagenum].rendered;
    };

    this.setpagerender = function (state) {
        for (var pgsi = 0; pgsi < foxview.pagestates.length; pgsi++) {
            foxview.pagestates[pgsi].rendered = state;
        }
    };

    this.setpagscale = function (scale) {
        /*for(var pgsi = 0; pgsi < foxview.pagestates.length; pgsi++){
            foxview.pagestates[pgsi].scale = scale;
        }*/

    };

    this.zoomOut = function (pagenum, factor) {
        if (foxview.pagestates[foxview.curpage].doscroll || foxview.rendering) {
            return;
        }
        
        if (factor > foxview.nMaxScale){
            return;
        }


        if (foxview.pdfViewer && pagenum == foxview.curpage) {
            foxview.scale /= factor;
            fxlogZoom('zoomOut', { page: pagenum, factor: factor, scale: foxview.scale });
            foxview.pdfViewer.zoomTo(foxview.scale);
            foxview.pagestates[pagenum].rendered = false;
        }
    };

    this.zoomIn = function (pagenum, factor) {
        if (foxview.pagestates[foxview.curpage].doscroll || foxview.rendering) {
            return;
        }

        if (factor > foxview.nMaxScale){
            return;
        }


        if (foxview.pdfViewer && pagenum == foxview.curpage) {
            foxview.scale *= factor;

            fxlogZoom('zoomIn', { page: pagenum, factor: factor, scale: foxview.scale });
            foxview.pdfViewer.zoomTo(foxview.scale);
            foxview.pagestates[pagenum].rendered = false;
        }
    };


    this.removeTextSelect = function(tselectobj){

        if(tselectobj.$handler != null){
            removeSelectMark(tselectobj.$handler);
        }


    };

    function getRect(page, rect, pageRender) {
        
        let scale = pageRender.scale;
        var deviceRect = page.getDeviceRect(rect, scale);
        return deviceRect;

    };



    this.getDeviceRect = function(npagenum, rectobj, callback){

        if (foxview.pdfViewer && npagenum == foxview.curpage){

            foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(npagenum).then(function (page) {

                let dvrect = getRect(page, rectobj, foxview.curpagerender);

                callback(dvrect);
            }

        )};

    };

    this.getPageSizeAsync = function(pagenum) {
        return new Promise((resolve, reject) => {
            const pdfDoc = foxview.pdfViewer.getCurrentPDFDoc();
            if (!pdfDoc) return reject(new Error("No PDF loaded"));
    
            pdfDoc.getPageByIndex(pagenum)
                .then(page => {
                    resolve({
                        width: page.getWidth(),
                        height: page.getHeight(),
                        rotation: page.getRotationAngle()
                    });
                })
                .catch(err => reject(err));
        });
    };

    this.selectText = function(npagenum, tselectobj, callback){


        if(tselectobj.bstart){

            if(foxview.curpagerender != null){
                //pgscale = foxview.curpagerender.getScale();
                tselectobj.$handler = foxview.curpagerender.$handler;
            }
    
            if(tselectobj.$handler != null){
                removeSelectMark(tselectobj.$handler);
            }

            callback(tselectobj);
            
            return;
        }

        if(tselectobj.bend){


            if(tselectobj.$handler != null){
                removeSelectMark(tselectobj.$handler);
            }
            
            console.log('mouse up');
            callback(tselectobj);

            return;
            
        }


        

        if (foxview.pdfViewer && npagenum == foxview.curpage){

            foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(npagenum).then(function (page) {


                page.getTextContinuousRectsAtPoints(tselectobj.startpos, tselectobj.endpos, 8, tselectobj.start, tselectobj.end).then(function (rectarray) {
                    tselectobj.rectarray = rectarray;


                    if(foxview.curpagerender != null && tselectobj.$handler != null ){
                        var devrectarr = transformRectArray(page, tselectobj.rectarray, foxview.curpagerender);
                        appendSelectMark(tselectobj.$handler, devrectarr);
    
                    }
    
                    if(tselectobj.rectarray[0]){
                        var one = tselectobj.rectarray[0];
                        if (typeof one.text === 'string') {
                            tselectobj.start = one.start;
                            tselectobj.end = one.end;
                        }
                    }
                    

                    callback(tselectobj);
                    
                    
    
                });



            });

        }



    };

    this.getRenderStatus = function(){
        return foxview.rendering;
    };

    this.pantopoint = function(pagenum,newpos) {

        var position = {pageIndex : pagenum, x : newpos.x, y : newpos.y};

        fxlogZoom('pantopoint', { page: pagenum, scale: foxview.scale, position: position });
        foxview.pdfViewer.zoomTo(foxview.scale, position);

    };

    /*this.zoomtopointdirect = function(pagenum, factor, newpos){

        if(isNaN(factor)){
            return;
        }


        if (factor >= foxview.nMaxScale){
            return;
        }


        foxview.scale = factor;

        //{pageIndex : pagenum, x : newpos.x, y : newpos.y};
        var position = {pageIndex : pagenum, x : newpos.x, y : newpos.y};

        foxview.pagestates[pagenum].rendered = false;

        foxview.rendering = true;


        foxview.pdfViewer.zoomTo(foxview.scale, position);

    };*/ 


    this.zoomtopointdirect = function(pagenum, factor, newpos){

        if (
            isNaN(factor) ||
            factor <= 0 ||
            factor >= foxview.nMaxScale ||
            !foxview.pdfViewer
        ) return;
 
        //console.log("zoomtopointdirect");
        //|| pagenum !== foxview.curpage; //page check removed to allow zoom when between pages.
        
        foxview.scale = factor;
        foxview.pagestates[pagenum].rendered = false;
        foxview.rendering = true;
 
        // RxCore (zoom window, centre zoom) passes in newpos.x/y the PDF point (page coordinates,
        // rotation corrected) that should end up at the top-left of the view: rect centre minus half
        // the canvas. zoomTo(scale, {pageIndex, x, y}) places exactly that PDF point top-left.
        // zoomAtPosition(mx, my) instead keeps a *screen* point fixed, which left the zoom area
        // wherever it was drawn instead of centring it.
        if (isFinite(newpos.x) && isFinite(newpos.y)) {
            const position = {
                pageIndex: pagenum,
                x: newpos.x,
                y: newpos.y
            };
            fxlogZoom('zoomtopointdirect', { page: pagenum, factor: factor, position: position, mode: 'zoomTo(pdf top-left)' });
            var fxZoomP = foxview.pdfViewer.zoomTo(factor, position);
            // Foxit 12 diagnostics: where did the requested PDF point land? Expected: top-left of the view (0,0).
            Promise.resolve(fxZoomP).catch(function () {}).then(function () {
                requestAnimationFrame(function () {
                    requestAnimationFrame(function () {
                        var r = foxview.getPagePos(pagenum);
                        var ps = foxview.pagestates[pagenum] || {};
                        var pdfW = ps.width, pdfH = ps.height;
                        var host = foxview.fxScrollHost();
                        var hostRect = host ? host.getBoundingClientRect() : { left: 0, top: 0 };
                        var res = { page: pagenum, factor: round(factor, 4), reqPdf: { x: round(position.x, 1), y: round(position.y, 1) }, rotation: ps.rotation };
                        if (r && pdfW && pdfH) {
                            var pxPerPtX = r.width / pdfW, pxPerPtY = r.height / pdfH;
                            // rotation 0 only: PDF y is up from the page bottom.
                            var sx = r.left + position.x * pxPerPtX - hostRect.left;
                            var sy = r.top + (pdfH - position.y) * pxPerPtY - hostRect.top;
                            res.pageRect = { l: Math.round(r.left), t: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
                            res.pxPerPt = round(pxPerPtX, 4);
                            res.pointOnScreen = { x: Math.round(sx), y: Math.round(sy) };
                            res.errorPx = { x: Math.round(sx), y: Math.round(sy) };
                            res.errorPt = { x: round(sx / pxPerPtX, 1), y: round(sy / pxPerPtY, 1) };
                        }
                        var sc = foxview.fxGetScroll();
                        res.scroll = { x: Math.round(sc.x), y: Math.round(sc.y) };
                        res.view = foxview.fxGetViewportSize();
                        res.content = foxview.fxGetScrollSize();
                        fxlog('zoomtopointdirect.result', res);
                        if (fxLogConsoleVerbose()) console.log('%c[FoxitZoomArea]', 'color:#c60;font-weight:bold', res);
                    });
                });
            });
        } else {
            const position = {
                pageIndex: pagenum,
                x: newpos.mx,
                y: newpos.my
            };
            fxlogZoom('zoomtopointdirect', { page: pagenum, factor: factor, position: position, mode: 'zoomAtPosition(screen)' });
            foxview.pdfViewer.zoomAtPosition(factor, position);
        }

    };


    /*this.zoomToPoint = function (pagenum, factor, deltaf, mousepoint, offset, center, bIn ){

        //thispage.DocRef.foxitdoc.zoomToPoint(thispage.pagenumber, scalefactor, factor, point, bin);

        if(isNaN(factor)){
            return;
        }


        if (factor >= foxview.nMaxScale){
            return;
        }


        if (foxview.pdfViewer && pagenum == foxview.curpage && factor > 0) {
            
            //var curscale = foxview.scale;

            if(factor >= foxview.nMaxScale){
                return;
            }

            foxview.scale = factor;

            if(bIn){

                var mouseposdiffx = (((mousepoint.x - offset.x) * deltaf) -(mousepoint.x - offset.x));
                var mouseposdiffy = (((mousepoint.y - offset.y) * deltaf) -(mousepoint.y - offset.y));

            }else{
                
                mouseposdiffx = (((mousepoint.x - offset.x) / deltaf) -(mousepoint.x - offset.x));
                mouseposdiffy = (((mousepoint.y - offset.y) / deltaf) -(mousepoint.y - offset.y));

            }

            
            var newpos = {x : Math.round(offset.x + mouseposdiffx), y : Math.round(offset.y + mouseposdiffy)};


            var position = {pageIndex : pagenum, x : newpos.x, y : newpos.y};

            foxview.pagestates[pagenum].rendered = false;


            foxview.rendering = true;

            foxview.pdfViewer.zoomTo(foxview.scale, position);
        




        }


    };*/

    this.zoomToPoint = function (pagenum, factor, deltaf, mousepoint, offset, center, bIn) {
        
        
        if (
            isNaN(factor) ||
            factor <= 0 ||
            factor >= foxview.nMaxScale ||
            !foxview.pdfViewer ||
            pagenum !== foxview.curpage
        ) {
            foxview._fxCenterReq = null; // no zoom -> no centring
            return;
        }


        foxview.scale = factor;

        foxview.pagestates[pagenum].rendered = false;

        foxview.rendering = true;

        const position = {
            pageIndex: pagenum,
            x: mousepoint.mx,
            y: mousepoint.my
        };

        //console.log("zoomtopoint", position, factor);
        fxlogZoom('zoomToPoint', { page: pagenum, factor: factor, position: position, centerAfter: !!foxview._fxCenterReq });
        fxlog('zoomToPoint.rxState', { factor: round(factor, 4), deltaf: round(deltaf, 4), bIn: bIn, curFoxitScale: round(foxview.pdfViewer.getScale ? foxview.pdfViewer.getScale() : NaN, 4), rx: foxview.fxRxScaleState() });

        var fxZoomP = foxview.pdfViewer.zoomAtPosition(factor, position);

        // Foxit 12: zoom window (RxCore zoom_update) zooms around the rectangle centre and then asks
        // for that point to be centred (setCenterAfterZoom). Do it once the zoom has completed.
        if (foxview._fxCenterReq) {
            Promise.resolve(fxZoomP).catch(function () {}).then(function () {
                foxview.fxRunCenterAfterZoom();
            });
        }

    };

    // Foxit 12 (2026-11-26): called by RxCore zoom_update (zoom window) just before its zoom, with the
    // zoom rectangle centre as a PDF point { pageIndex, x, y } (PDF page coordinates, y up).
    this.setCenterAfterZoom = function (req) {
        foxview._fxCenterReq = req ? { pageIndex: req.pageIndex, x: req.x, y: req.y, t: performance.now() } : null;
        fxlog('centerAfterZoom.request', req ? { page: req.pageIndex, x: round(req.x, 1), y: round(req.y, 1) } : { cleared: true });
    };

    // Where is PDF point (x, y) of a page on screen, relative to Foxit's scroll host? (rotation 0 only)
    foxview.fxPdfPointToView = function (pageIndex, x, y) {
        var r = foxview.getPagePos(pageIndex);
        var ps = foxview.pagestates[pageIndex] || {};
        if (!r || !ps.width || !ps.height) {
            return null;
        }
        var host = foxview.fxScrollHost();
        var hostRect = host ? host.getBoundingClientRect() : { left: 0, top: 0 };
        return {
            x: r.left + x * (r.width / ps.width) - hostRect.left,
            y: r.top + (ps.height - y) * (r.height / ps.height) - hostRect.top
        };
    };

    foxview.fxRunCenterAfterZoom = function () {
        var req = foxview._fxCenterReq;
        foxview._fxCenterReq = null;
        if (!req || performance.now() - req.t > 5000) {
            return;
        }
        // Let Foxit finish the layout of the new scale before measuring.
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                var p = foxview.fxPdfPointToView(req.pageIndex, req.x, req.y);
                if (!p) {
                    fxlog('centerAfterZoom.skip', { reason: 'page not measurable', page: req.pageIndex });
                    return;
                }
                // Foxit's visible area: host client size minus its scrollbar gutter (right/bottom padding).
                var vp = foxview.fxGetViewportSize();
                var cx, cy;
                if (foxview.useNativeScrollWrap) {
                    // Foxit 10 / window scrolling: clientWidth/Height already exclude the native scrollbars.
                    cx = document.documentElement.clientWidth / 2;
                    cy = document.documentElement.clientHeight / 2;
                } else {
                    var gutter = foxview.fxScrollbarInfo().size || 0;
                    cx = (vp.width - gutter) / 2;
                    cy = (vp.height - gutter) / 2;
                }
                var dx = p.x - cx;
                var dy = p.y - cy;
                var before = foxview.fxGetScroll();
                fxlog('centerAfterZoom.pan', { page: req.pageIndex, pointInView: { x: Math.round(p.x), y: Math.round(p.y) }, viewCenter: { x: Math.round(cx), y: Math.round(cy) }, pan: { dx: Math.round(dx), dy: Math.round(dy) }, scrollBefore: { x: Math.round(before.x), y: Math.round(before.y) } });
                if (Math.abs(dx) < 1 && Math.abs(dy) < 1) {
                    return;
                }
                if (typeof RxCore.foxitPanCurrentPage === 'function') {
                    // Through RxCore's pan, so RxCore's page model and the Foxit view stay in sync.
                    RxCore.foxitPanCurrentPage(dx, dy);
                } else {
                    fxlog('centerAfterZoom.skip', { reason: 'RxCore.foxitPanCurrentPage missing (old rxcorefunctions.js)' });
                    return;
                }
                requestAnimationFrame(function () {
                    var after = foxview.fxPdfPointToView(req.pageIndex, req.x, req.y);
                    var sc = foxview.fxGetScroll();
                    var res = { pointInView: after ? { x: Math.round(after.x), y: Math.round(after.y) } : null, viewCenter: { x: Math.round(cx), y: Math.round(cy) }, scrollAfter: { x: Math.round(sc.x), y: Math.round(sc.y) } };
                    fxlog('centerAfterZoom.result', res);
                    if (fxLogConsoleVerbose()) console.log('%c[FoxitZoomArea]', 'color:#c60;font-weight:bold', res);
                });
            });
        });
    };

    // ===== Foxit 12 (2026-11-26): page geometry comes from Foxit =====
    // RxCore's dxpdf/dypdf must be what Foxit actually displays, not what RxCore computed. RxCore already
    // takes them from Foxit in ScrollBarCheck -> foxitonScrollupdate(pagepos), but that only ran on a
    // Foxit scroll event; when RxCore's own pan/zoom/fit wrote a computed value and Foxit did not scroll,
    // the computed value stayed (e.g. ~4 px gutter offset at fit). This runs the sync after every
    // RxCore pan/zoom and every render, once per frame, so Foxit's geometry always wins.
    foxview.fxRxDoc = function () {
        // Direct channel to this frame's own RxCore document (set by RxCore: foxitdoc.rxdoc).
        return foxview.rxdoc || null;
    };

    // RxCore page scale state (read through the rxdoc channel) for diagnostics.
    foxview.fxRxScaleState = function (rxpage) {
        if (!rxpage) {
            var d = foxview.fxRxDoc();
            rxpage = (d && d.pages) ? d.pages[foxview.curpage] : null;
        }
        if (!rxpage) {
            return null;
        }
        var s = {
            dscalepdf: round(rxpage.dscalepdf, 5),
            offscreenW: round(rxpage.offscreenwidth, 1),
            offscreenH: round(rxpage.offscreenheight, 1),
            pdfpageW: round(rxpage.pdfpagewidth, 1),
            curpagescale: round(rxpage.curpagescale, 5)
        };
        try { s.pageScale = round(rxpage.getPDFpageScale(), 5); } catch (e) {}
        return s;
    };

    foxview.fxRequestGeometrySync = function (reason) {
        if (foxview._fxSyncPending) {
            foxview._fxSyncReasons.push(reason);
            return;
        }
        foxview._fxSyncPending = true;
        foxview._fxSyncReasons = [reason];
        requestAnimationFrame(function () {
            foxview._fxSyncPending = false;
            var reasons = foxview._fxSyncReasons;
            foxview._fxSyncReasons = [];
            foxview.fxSyncGeometryNow(reasons);
        });
    };

    foxview.fxSyncGeometryNow = function (reasons) {
        if (!foxview.fileOpen || !foxview.pageDimReady || foxview.rxresize) {
            return;
        }
        var pagenum = foxview.curpage;
        var pagepos = foxview.getPagePos(pagenum);
        if (!pagepos) {
            return;
        }
        var rxdoc = foxview.fxRxDoc();
        var rxpage = (rxdoc && rxdoc.pages) ? rxdoc.pages[pagenum] : null;

        // Drift check: how far was RxCore's own value from Foxit's before the sync?
        var drift = null;
        if (rxpage && isFinite(rxpage.dxpdf) && isFinite(rxpage.dypdf)) {
            drift = { dx: round(rxpage.dxpdf - pagepos.left, 1), dy: round(rxpage.dypdf - pagepos.top, 1) };
            // Scale drift: RxCore's page width (offscreenwidth * dscalepdf) vs Foxit's actual page width.
            if (isFinite(rxpage.offscreenwidth) && isFinite(rxpage.dscalepdf) && pagepos.width > 0) {
                drift.wRatio = round((rxpage.offscreenwidth * rxpage.dscalepdf) / pagepos.width, 4);
            }
        }

        // Scale from Foxit too: RxCore's page width is offscreenwidth * dscalepdf. offscreenwidth is reset to
        // Foxit's width on each render, dscalepdf by RxCore's own zoom maths; between a Foxit zoom and the
        // next render the product could be off (2x seen after the initial fit), and a zoom window computed
        // in that window used the wrong scale. Make the product equal Foxit's displayed page width.
        var scaleFixed = false;
        if (rxpage && rxpage.offscreenwidth > 0 && pagepos.width > 0 && isFinite(rxpage.dscalepdf)) {
            var fxDscale = pagepos.width / rxpage.offscreenwidth;
            if (Math.abs(fxDscale / rxpage.dscalepdf - 1) > 0.002) {
                rxpage.dscalepdf = fxDscale;
                scaleFixed = true;
            }
        }

        // Continuous mode: RxCore also draws markup for the other visible pages, from their stored geometry.
        // Sync every page Foxit currently has in the DOM (virtual list = visible pages + small buffer), not
        // only the current one, so their markup stays attached to the page.
        var otherSynced = [];
        if (rxdoc && rxdoc.pages && typeof rxdoc.foxitonScrollupdate === 'function' && foxview.divelement) {
            var containers = foxview.divelement.getElementsByClassName('fv__pdf-page-container');
            for (var ci = 0; ci < containers.length; ci++) {
                var idx = parseInt(containers[ci].dataset.index);
                if (!isFinite(idx) || idx === pagenum || !rxdoc.pages[idx]) {
                    continue;
                }
                var orect = containers[ci].getBoundingClientRect();
                if (!(orect.width > 0)) {
                    continue;
                }
                var opage = rxdoc.pages[idx];
                if (opage.offscreenwidth > 0 && isFinite(opage.dscalepdf)) {
                    opage.dscalepdf = orect.width / opage.offscreenwidth;
                }
                try {
                    rxdoc.foxitonScrollupdate(orect, idx);
                    otherSynced.push(idx);
                } catch (e) {
                    fxlog('geometry.sync.error', { page: idx, error: e.message });
                }
            }
        }

        if (rxdoc && typeof rxdoc.ScrollBarCheck === 'function') {
            // This document's own ScrollBarCheck: scrollbar canvas size + foxitonScrollupdate(pagepos) + markup redraw.
            rxdoc.ScrollBarCheck();
        } else {
            RxCore.scrollBarCheck();
        }

        fxlogState.geomSyncs = (fxlogState.geomSyncs || 0) + 1;
        var big = drift && (Math.abs(drift.dx) > 0.5 || Math.abs(drift.dy) > 0.5 || (drift.wRatio && Math.abs(drift.wRatio - 1) > 0.002));
        if (big || fxlogState.geomSyncs <= 5) {
            fxlog('geometry.sync', {
                n: fxlogState.geomSyncs,
                reasons: reasons.join(','),
                page: pagenum,
                channel: rxdoc ? 'rxdoc' : 'global',
                foxit: { l: round(pagepos.left, 1), t: round(pagepos.top, 1), w: round(pagepos.width, 1), h: round(pagepos.height, 1) },
                rxDriftBefore: drift,
                rxAfter: rxpage ? { dx: round(rxpage.dxpdf, 1), dy: round(rxpage.dypdf, 1), scaleFixed: scaleFixed } : null,
                rxScale: foxview.fxRxScaleState(rxpage),
                otherPages: otherSynced
            });
        }
    };

    this.zoomdirect = function (pagenum, factor, scrolldata) {
        //foxview.zoomfit = true;

        return new Promise(async (resolve, reject) => {


            if (isNaN(factor)) {
                return;
            }

            if (factor >= foxview.nMaxScale) {
                return;
            }


            if (foxview.pdfViewer && pagenum == foxview.curpage && factor > 0) {
                foxview.scale = factor;
                //console.log(foxview.scale);

                if(foxview.fileOpen){
                    foxview.pagestates[pagenum].rendered = false;
                }
                

                foxview.rendering = true;
                fxlogZoom('zoomdirect', { page: pagenum, factor: factor, hasScrolldata: !!scrolldata });
                await foxview.pdfViewer.zoomTo(foxview.scale);

                if(foxview.fileOpen){
                    if (scrolldata) {
                        if (scrolldata.pagerect.w >= scrolldata.cw) {
    
                            foxview.pagestates[pagenum].doscroll = true;
                            foxview.pagestates[pagenum].scrollArr.push(scrolldata);
                        } else {
                            foxview.pagestates[pagenum].doscroll = false;
                            foxview.pagestates[pagenum].scrollArr = [];
                        }
                    } else {
                        foxview.pagestates[pagenum].doscroll = false;
                        foxview.pagestates[pagenum].scrollArr = [];
                    }
                }

            }
            resolve();
        })
    };


    this.zoomdirectold = function (pagenum, factor, scrolldata) {
        /*if(foxview.pagestates[foxview.curpage].doscroll || foxview.rendering){
            return;
        }*/

        /*if(foxview.pagestates[foxview.curpage].doscroll){
            return;
        }*/

        

        if(isNaN(factor)){
            return;
        }


        if (factor >= foxview.nMaxScale){
            return;
        }


        if (foxview.pdfViewer && pagenum == foxview.curpage && factor > 0) {
            foxview.scale = factor;
            //console.log(foxview.scale);

            foxview.pagestates[pagenum].rendered = false;

            foxview.rendering = true;
            foxview.pdfViewer.zoomTo(foxview.scale);

            


            if (scrolldata) {
                if (scrolldata.pagerect.w >= scrolldata.cw) {
                    foxview.pagestates[pagenum].doscroll = true;
                    foxview.pagestates[pagenum].scrollArr.push(scrolldata);
                } else {
                    foxview.pagestates[pagenum].doscroll = false;
                    foxview.pagestates[pagenum].scrollArr = [];
                }
            } else {
                foxview.pagestates[pagenum].doscroll = false;
                foxview.pagestates[pagenum].scrollArr = [];
            }
            //foxview.setpagerender(false);
            //foxview.pdfViewer.redraw();

        }
    };

    this.restorePage = function (num) {

        foxview.pagestates[num].rendered = false;
        foxview.gotoPage(num);
    };

    this.setnotrendered = function (num) {
        if (foxview.fileOpen && foxview.pdfViewer) {

            foxview.pagestates[num].rendered = false;
        }
    };

    this.setCurPage = function (num) {
        foxview.curpage = num;
    };

    this.pageScroll = function (pagepos, pagenum) {
        var fxPos = foxview.fxGetScroll();
        var scrollposy = fxPos.y;
        var scrollposx = fxPos.x;

        //foxitpage.scrolldata.width = window.document.body.scrollWidth;
        //foxitpage.scrolldata.height = window.document.body.scrollHeight;

        //console.log(document.body.scrollTop);
        //console.log(window.document.body.scrollTop);
        //console.log(window.pageYOffset);
        
        if (pagepos != undefined){
            scrollposy += pagepos.top;
        }
        
        

        //console.log(pagepos.top);
        

        var pagscalediff = foxview.scale / foxview.pagestates[pagenum].pagescale;

        //console.log(pagscalediff);     

        if (foxview.scale == foxview.pagestates[pagenum].pagescale) {
            //window.scrollTo(scrollposx,scrollposy);    
        }
        
        //test disabling scrollto
        foxview.fxScrollTo(scrollposx, scrollposy);

        //console.log("pageScroll");
        

    };

    this.gotoPage = function (num) {
        if (foxview.fileOpen && foxview.pdfViewer) {

            if (foxview.numpages == 1) {
                return;
            }

            var pagepos = foxview.getPagePos(num);
            var scrpos = foxview.getScrollPos(window.document.body);

            if (num == foxview.numpages - 1) {
                foxview.pdfViewer.goToPage(num);
            } else {

                if(num <= foxview.numpages - 1 && num >= 0 ){
                    foxview.pdfViewer.goToPage(num);    
                }
                //foxview.pdfViewer.goToPage(num);
                //var pagepos = foxview.getPagePos(num);
                //foxview.pageScroll(pagepos, num);
                
            }

            foxview.gotopageused = true;
            //foxview.pdfViewer.goToPage(num);
            //foxview.lastoperation = 3;
            //foxview.gotopagepending = num;

            if (foxview.docrect != null && pagepos != undefined) {
                var ypos = pagepos.top - foxview.docrect.top;
                ypos += scrpos.top;
            } else {
                if (pagepos != undefined) {
                    ypos = pagepos.top;
                } else {
                    ypos = 0;
                }
            }

            if (num == foxview.numpages - 1) {
                ypos = foxview.fxGetScrollSize().height;
            }
            fxlog('gotoPage', { num: num, from: foxview.curpage, numpages: foxview.numpages, hasPagePos: pagepos != undefined, scrollY: Math.round(foxview.fxGetScroll().y) });

            //RxCore.refreshThumbnails();
            //window.scrollTo(0,ypos);
            //setting previous page does not always work so go an extra page.    
            /*if(num < foxview.curpage){
                //foxview.pdfViewer.goToPage(num - 2);
                window.scrollTo(0,ypos);
            }else{
                foxview.pdfViewer.goToPage(num);
            }*/

            //var scrpos  = foxview.getScrollPos(window.document.body);
            //var pagewidth = foxview.pagestates[num].width * PointToPixel * foxview.scale;
            //var pageheight = foxview.pagestates[num].height * PointToPixel * foxview.scale;
            //left, top, right, bottom, x, y, width, height.
            /*x: 8
            y: 1356
            width: 2016
            height: 1440
            top: 1356
            right: 2024
            bottom: 2796
            left: 8*/

            foxview.setCurPage(num);


            /*if(num == 0){
                window.scrollTo(0,scrpos.top - pageheight);
            }*/

            foxview.pagestates[num].rendered = false;
            //foxview.rendering = true;


            /*if(foxview.pagestates[num].rendered && foxview.pagestates[num].foxitscale == foxview.scale){
                //no need to render page                
            }else {
                foxview.pdfViewer.goToPage(num);
                foxview.pagestates[num].rendered = false;
                console.log('page index', num);
            }*/
        }
    };

    this.onOpenURL = function (pdfViewer, ViewerEvents) {
        if (pdfViewer) {
            pdfViewer.eventEmitter.on(ViewerEvents.openFileSuccess, function (pdfDoc) {

                foxview.pagestates = [];
                var pnum = pdfDoc.getPageCount();
                foxview.numpages = pnum;

                RxCore.checkLargePDF(foxview.numpages);

                for (var pi = 0; pi < foxview.numpages; pi++) {


                    foxview.pagestates.push({ 
                        pageindex: pi, 
                        rendered: false, 
                        pagescale: null, 
                        width: 0, 
                        height: 0, 
                        rotation : 0, 
                        originalrotation : 0,
                        foxitscale: foxview.scale, 
                        thumbadded: false, 
                        doscroll: false, 
                        scrollComplete: false, 
                        scrollReset: true, 
                        scrollposx: 0, 
                        scrollposy: 0, 
                        rxscrollposx: 0, 
                        rxscrollposy: 0, 
                        scrollTop: 0, 
                        scrollupdate: false, 
                        scrollArr: [] });
                }

                pdfDoc.getPageByIndex(0).then(function (page) {

                    var pwidth = page.getWidth();
                    var pheight = page.getHeight();
                    var rotation = page.getRotationAngle();
                    foxview.originalrotation = rotation;

                    foxview.pagestates[0].width = pwidth;
                    foxview.pagestates[0].height = pheight;
                    foxview.pagestates[0].rotation = rotation;
                    foxview.pagestates[0].originalrotation = rotation;

                    foxview.firstpagewidth = pwidth;
                    foxview.firstpageheight = pheight;

                    var initscale = RxCore.getPDFintialScale(pwidth, pheight);
                    RxCore.hidedisplayCanvas(true);

                    if (foxview.iframename != null) {
                        RxCore.bringIframeToFront(foxview.iframename);
                    }

                    foxview.scale = initscale;

                    foxview.pdfViewer.config.defaultScale = initscale;

                    var stateobj = {
                        iscompare: false,
                        numOpenFiles: 1,
                        isPDF: true,
                        is3D: false,
                        is2D: false,
                        numpages: foxview.numpages,
                        currentpage: 0,
                        activefile: true,
                        disableMenu: false,
                        source: 'forcepagesState'
                    };

                    RxCore.forcepagesState(stateobj);
                    RxCore.scrollBarCheck();
                });

                //console.log('file open', pnum);
                foxview.fileOpen = true;
            });
        }
    };

    this.getAnnotCanvases = function (foxitpage) {
        var allannottiles = undefined;
        var annotobjs = [];

        /*var foxitpage = {
            docindex : foxview.rxindex,
            pageindex : pgindex,
            canvases : [],
            hidden : [],
            transScale : transcale,
            indexarray : [],
            pagescale : pgscale,
            width : pagewidth,
            height : pageheight
        };*/

        var viewmodecontainers = foxview.divelement.getElementsByClassName("fv__pdf-view-mode-item");
        if (viewmodecontainers.length == 0) {
            return foxitpage;
        }
        var annotcontainers = viewmodecontainers[foxitpage.pageindex].getElementsByClassName("fv__pdf-page-annot-container");

        var handlercontainers = viewmodecontainers[foxitpage.pageindex].getElementsByClassName("fv__pdf-page-annot-handler-container");

        for (var andc = 0; andc < annotcontainers.length; andc++) {

            if (annotcontainers[andc] != undefined) {
                var annotstyle = annotcontainers[andc].style;

                var annotpos = {
                    left: annotstyle.left,
                    top: annotstyle.top,
                    width: annotstyle.width,
                    height: annotstyle.height,
                    scale: annotstyle.transform
                };

                if (annotpos.scale != "" && annotpos.scale != "none") {
                    annotpos.scale = parseFloat(annotpos.scale.split('(')[1].split(')')[0]);
                } else {
                    annotpos.scale = 1.0;
                }
                if (annotpos.left != "") {
                    annotpos.left = parseFloat(annotpos.left.replace("px", ""));
                }

                if (annotpos.top != "") {
                    annotpos.top = parseFloat(annotpos.top.replace("px", ""));
                }

                if (annotpos.width != "") {
                    annotpos.width = parseFloat(annotpos.width.replace("px", ""));
                }

                if (annotpos.height != "") {
                    annotpos.height = parseFloat(annotpos.height.replace("px", ""));
                }

                allannottiles = annotcontainers[andc].getElementsByClassName("fv__tiles-canvas");
                if (allannottiles.length > 0) {
                    annotobjs.push({ pos: annotpos, tiles: allannottiles });
                }
            }
        }

        for (var handc = 0; handc < handlercontainers.length; handc++) {
            if (handlercontainers[handc] != undefined) {
                var annotstyle = handlercontainers[handc].style;

                var annotpos = {
                    left: annotstyle.left,
                    top: annotstyle.top,
                    width: annotstyle.width,
                    height: annotstyle.height,
                    scale: annotstyle.transform
                };

                if (annotpos.scale != "") {
                    annotpos.scale = parseFloat(annotpos.scale.split('(')[1].split(')')[0]);
                } else {
                    annotpos.scale = 1.0;
                }
                if (annotpos.left != "") {
                    annotpos.left = parseFloat(annotpos.left.replace("px", ""));
                }

                if (annotpos.top != "") {
                    annotpos.top = parseFloat(annotpos.top.replace("px", ""));
                }

                if (annotpos.width != "") {
                    annotpos.width = parseFloat(annotpos.width.replace("px", ""));
                }

                if (annotpos.height != "") {
                    annotpos.height = parseFloat(annotpos.height.replace("px", ""));
                }

                allannottiles = handlercontainers[handc].getElementsByClassName("fv__tiles-canvas");
                if (allannottiles.length > 0) {
                    annotobjs.push({ pos: annotpos, tiles: allannottiles });
                }
            }
        }

        if (annotobjs) {
            foxitpage.annots = annotobjs;
        }

        return foxitpage;
    };

    this.getPagePos = function (pagenum) {
        var pagepos = undefined;
        var pagecontainers = foxview.divelement.getElementsByClassName("fv__pdf-page-container");

        for (var pgdc = 0; pgdc < pagecontainers.length; pgdc++) {
            var divpageindx = parseInt(pagecontainers[pgdc].dataset.index);
            if (divpageindx == pagenum) {
                //pagepos = foxview.getScrollPos(pagecontainers[pgdc]);
                pagepos = pagecontainers[pgdc].getBoundingClientRect();
                break;
            }
        }

        if(pagepos == undefined){
            //get last known from rxcore
        }

        


        return pagepos;
    };

    this.getCanvases = function (foxitpage) {

        var allcanvastiles = [];
        var allcanvaselements = undefined;

        var containerlyt = undefined;
        var pagepositions = undefined;

        var transcale = 1.0;

        var pagecontainers = foxview.divelement.getElementsByClassName("fv__pdf-page-container");

        for (var pgdc = 0; pgdc < pagecontainers.length; pgdc++) {

            var divpageindx = parseInt(pagecontainers[pgdc].dataset.index);
            if (divpageindx == foxitpage.pageindex) {

                foxitpage.pagepos = pagecontainers[pgdc].getBoundingClientRect();

                containerlyt = pagecontainers[pgdc].getElementsByClassName("fv__tiles-container fv__pdf-page-content-container");
                //get style width and height


                if (containerlyt[0] != undefined) {

                    if (containerlyt[0]) {
                        foxitpage.divwidth = containerlyt[0].style.width;
                        foxitpage.divheight = containerlyt[0].style.height;

                        var sztransscale = containerlyt[0].style.transform;
                        if (sztransscale != "") {
                            transcale = parseFloat(sztransscale.split('(')[1].split(')')[0]);
                        } else {
                            transcale = 1.0;
                        }
                    } else {
                        transcale = 1.0;
                    }

                    allcanvaselements = containerlyt[0].getElementsByClassName("fv__tiles-canvas");

                    var columns = foxitpage.columns;
                    var rows = foxitpage.rows;

                    for (var elcs = 0; elcs < allcanvaselements.length; elcs++) {

                        var szdataset = allcanvaselements[elcs].dataset.index.split(',');
                        var tile = { row: parseInt(szdataset[0]), column: parseInt(szdataset[1]), ct: elcs };

                        if (allcanvaselements[elcs].parentNode.classList.contains('fv__hide')) {
                            foxitpage.hidden.push(tile);
                        } else {
                            foxitpage.indexarray.push(tile);
                            allcanvastiles.push(allcanvaselements[elcs]);

                            columns = tile.column;
                            rows = tile.row;
                        }
                    }

                    rows += 1;
                    columns += 1;
                }
            }
        }

        if (allcanvastiles) {

            foxitpage.rows = rows;
            foxitpage.columns = columns;

            foxitpage.transScale = transcale;
            foxitpage.canvases = allcanvastiles;
        }

        return foxitpage;
    };

    this.printDocument = function () {
        window.print();
    };

    
    this.onPageChange = function (pdfViewer, ViewerEvents){
        if (pdfViewer) {

            pdfViewer.eventEmitter.on(ViewerEvents.pageNumberChange, function (newPageNumber) {
                fxlog('pageNumberChange', { newPageNumber: newPageNumber, curpage: foxview.curpage, gotopageused: foxview.gotopageused });

                var bcurpagenotvisible = false;
                
                RxCore.foxitPageEvt(newPageNumber);

                var pagepos = foxview.getPagePos(foxview.curpage);
                var scrpos = foxview.getScrollPos(window.document.body);

                if(pagepos != undefined){
                    var midpage = pagepos.height / 2;
                    bcurpagenotvisible = (pagepos.bottom <= midpage);
                }


                if(foxview.gotopageused){
                    if(newPageNumber != foxview.curpage + 1 || bcurpagenotvisible){

                        if (foxview.docrect != null && pagepos != undefined) {
                            var ypos = pagepos.top - foxview.docrect.top;
                            ypos += scrpos.top;
                        } else {
                            if (pagepos != undefined) {
                                ypos = pagepos.top;
                            } else {
                                ypos = 0;
                            }
                        }
    
                        // Foxit 12: virtual list - page may not be in the DOM (pagepos undefined);
                        // then trust Foxit's own goToPage positioning instead of jumping to the top.
                        fxlog('pageNumberChange.correct', { newPageNumber: newPageNumber, curpage: foxview.curpage, hasPagePos: pagepos != undefined, ypos: Math.round(ypos), notVisible: bcurpagenotvisible });
                        if (pagepos != undefined) {
                            foxview.fxScrollTo(0, ypos);
                        }

                    }else{
                        foxview.setCurPage(newPageNumber - 1);
                    }
                    foxview.gotopageused = false;
                    //RxCore.foxitPageEvt(newPageNumber);
                    

                }else{
                    
                    if(newPageNumber === 1 && foxview.curpage > 1) {
                        foxview.setCurPage(foxview.curpage);
                        //RxCore.foxitPageEvt(foxview.curpage + 1);
                      } else {
                        foxview.setCurPage(newPageNumber - 1);
                        //RxCore.foxitPageEvt(newPageNumber);
                      }
                    
                }

           });
        }
    };


    this.onOpen = function (pdfViewer, ViewerEvents) {
        if (pdfViewer) {
            pdfViewer.eventEmitter.on(ViewerEvents.openFileSuccess, function (pdfDoc) {
                var pnum = pdfDoc.getPageCount();
                fxlog('openFileSuccess', { numpages: pnum, createRxDoc: foxview.createRxDoc, rendersBefore: fxlogState.renderCount });

                // Foxit 12: close the page-dimension gate until the initial scale is applied (see fxApplyInitialScale).
                foxview.deferredPageHandoff = {};
                foxview.pageDimReady = !foxview.pageDimGate;
                foxview._fxViewModeSource = null;
                foxview._fxPendingInitScale = null;
                foxview._fxInitZoomStarted = false;

                // Foxit 12: the window no longer scrolls; listen on Foxit's scroll wrapper instead of window.onscroll.
                foxview.fxBindScrollListener(function () {
                    myScroll();
                });

                //foxview.rxindex = RxCore.createFoxitDoc(foxview);
                //RxCore.hidedisplayCanvas(true);

                foxview.numpages = pnum;
                foxview.pagestates = [];

                RxCore.checkLargePDF(foxview.numpages);

                for (var pi = 0; pi < foxview.numpages; pi++) {

                    foxview.pagestates.push(
                        { 
                            pageindex: pi, 
                            rendered: false, 
                            pagescale: null, 
                            width: 0, 
                            height: 0,
                            rotation : 0, 
                            originalrotation : 0,
                            foxitscale: foxview.scale, 
                            thumbadded: false, 
                            doscroll: false, 
                            scrollComplete: false, 
                            scrollposx: 0, 
                            scrollposy: 0, 
                            rxscrollposx: 0, 
                            rxscrollposy: 0, 
                            scrollTop: 0, 
                            scrollupdate: false, 
                            scrollArr: [] 
                        }
                    );
                }

                pdfDoc.getPageByIndex(0).then(function (page) {

                    var pwidth = page.getWidth();
                    var pheight = page.getHeight();
                    var rotation = page.getRotationAngle();
                    //var rotation = page.getRotation();
                    foxview.originalrotation = rotation;


                    foxview.pagestates[0].width = pwidth;
                    foxview.pagestates[0].height = pheight;
                    foxview.pagestates[0].rotation = rotation;
                    foxview.pagestates[0].originalrotation = rotation;


                    foxview.firstpagewidth = pwidth;
                    foxview.firstpageheight = pheight;

                    var initscale = RxCore.getPDFintialScale(pwidth, pheight);
                    fxlogState.page0Ready = true;
                    fxlog('page0.info', { width: pwidth, height: pheight, rotation: rotation, initscale: initscale, rendersBefore: fxlogState.renderCount });
                    RxCore.hidedisplayCanvas(true);

                    if (foxview.iframename != null) {
                        RxCore.bringIframeToFront(foxview.iframename);
                    }

                    foxview.scale = initscale;

                    var stateobj = {
                        iscompare: false,
                        numOpenFiles: 1,
                        isPDF: true,
                        is3D: false,
                        is2D: false,
                        numpages: foxview.numpages,
                        currentpage: 0,
                        activefile: true,
                        disableMenu: false,
                        source: 'forcepagestate'
                    };

                    RxCore.forcepagesState(stateobj);
                    fxlog('forcepagesState.done');

                    RxCore.scrollBarCheck();

                    // Foxit 12: make Foxit display the scale RxCore assumes, then let RxCore take the page geometry.
                    foxview.fxApplyInitialScale(initscale);
                }).catch(function (err) {
                    fxlog('page0.error', { error: err && err.message ? err.message : String(err) });
                });

                if (foxview.createRxDoc) {

                    


                    RxCore.hidedisplayCanvas(true);
                    foxview.fileOpen = true;

                    fxlog('createFoxitDoc.call');
                    RxCore.createFoxitDoc(foxview);
                    fxlogState.rxDocCreated = true;
                    fxlog('createFoxitDoc.return', { rxindex: foxview.rxindex });



                }
                //console.log('file open', pnum);

                pdfDoc.getAnnots().then(function (annotarray) {
                    const newAnnotList = [];
                    const annotarrayLength = annotarray.length;
                    for (let i = 0; i < annotarrayLength; ++i) {
                      const iLength = annotarray[i].length;
                      for (let j = 0; j < iLength; ++j) {
                        const type = annotarray[i][j].getType();
                        if (type === "popup" || type === "link" || type === "widget") continue;
                        newAnnotList.push(annotarray[i][j]);
                      }
                    }
                    fxlog('annots.loaded', { count: newAnnotList.length });
                    RxCore.foxitAnnotlist(newAnnotList);
                }).catch(function (err) {
                    fxlog('annots.error', { error: err && err.message ? err.message : String(err) });
                });
        

                foxview.fileOpen = true;
                
            });
        }
    };

    this.setmarkupPosition = function (num) {

        var pagepos = foxview.getPagePos(num);
        RxCore.foxitcalibratepagemarkup(pagepos, num);
        


    };

    this.postzoomRefresh = function () {

        foxview.forceRedraw();
        

    };
    
    this.setmarkupPositionScale = function(num){

        var pagepos = foxview.getPagePos(num);

        if (foxview.pdfViewer){

            if(foxview.curpagerender != null){
                var pgscale = foxview.curpagerender.getScale();
                RxCore.foxitcalibratepagemarkupEx(pagepos, pgscale, num);
            }
        }

    };

    this.getViewport = async function(pdfPage){
        let rect = await pdfPage.getViewportRect();
        return rect;

    };


    this.getpageinfodim = function(npagenum, callback) {
        

        var foxitpage = {
            pagepos : null,
            pagescale : 1,
            rotation : 0,
            width : 0,
            height : 0,
            pdfwidth : 0,
            pdfheight : 0,
            foxscale : 1
        };



        foxitpage.pagepos = foxview.getPagePos(npagenum);

        
        if (foxview.pdfViewer){

            if(foxview.curpagerender != null){

                foxitpage.pagescale = foxview.curpagerender.getScale();
                
            }


            foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(npagenum).then(function (page) {
            
                    //bottom: 1931
                    //height: 2043
                    //left: 10.5
                    //right: 1455.5
                    //top: -112
                    //width: 1445
                    //x: 10.5
                    //y: -112


                //var prect = foxview.getViewport(page);
                //console.log(prect);

                //var prect = foxview.getViewport(page);

                //page.getDeviceRect()

                foxitpage.foxscale = foxview.scale;                

                //var rotation = page.getRotationAngle();
                foxitpage.rotation = page.getRotationAngle();

                foxitpage.pdfwidth = page.info.width;
                foxitpage.pdfheight = page.info.height;

                foxitpage.width = page.getWidth();
                foxitpage.height = page.getHeight();

                var devrect = {bottom : foxitpage.pdfheight, left : 0, right : foxitpage.pdfwidth, top : 0};
                var revrect = page.reverseDeviceRect(devrect, 1, foxitpage.rotation);



                if(foxitpage.pagepos == undefined){
                    foxitpage.pagepos = {
                        bottom : foxitpage.pdfheight,
                        height: foxitpage.pdfheight,
                        left : 0,
                        right : foxitpage.pdfwidth,
                        top : 0,
                        width :  foxitpage.pdfwidth,
                        x : 0,
                        y : 0
                    };
                }

                callback(foxitpage);                


            });
    

        }

        
        //foxview.setmarkupPositionScale(num);

        //return returnobj;
        

    };

    this.getpagedim = function(num){

        var pagepos = foxview.getPagePos(num);

        //foxview.pagestates[pgindex].width = pagewidth;
        //foxview.pagestates[pgindex].height = pageheight;


        return {pagedim : pagepos, pagenum : num, width : foxview.pagestates[num].width, height : foxview.pagestates[num].height};
        //RxCore.foxitcalibratepagemarkup(pagepos, num);

    }

    this.scrollupperleft = function (num) {

        var pagepos = foxview.getPagePos(num);

        //test disabling scrollto
        if (pagepos != undefined) {
            // getBoundingClientRect is viewport relative: add current scroll for the content position.
            foxview.fxScrollTo(0, foxview.fxGetScroll().y + pagepos.top);
        }

    };

    /*this.getScrollbarwidth = function(){
          return window.document.body.offsetWidth - window.document.body.clientWidth;
      };*/

    this.getScrollbarWidth = function () {
        if (!foxview.useNativeScrollWrap) {
            // Foxit 12: width of Foxit's own overlay scrollbar (8px), 0 if none is shown.
            var sb = foxview.fxScrollbarInfo();
            return (sb.vBarOn || sb.hBarOn) ? sb.size : 0;
        }
        return window.innerWidth - document.documentElement.clientWidth;
    };

    this.onScollHGrip = function (onOff) {

        foxview.onHBarGrip = onOff;
    };

    this.onScollVGrip = function (onOff) {

        foxview.onVBarGrip = onOff;
    };

    this.onScollV = function (onOff) {

        foxview.onVBar = onOff;
    };

    this.onScollH = function (onOff) {

        foxview.onHBar = onOff;
    };

    this.hasScrollbar = function () {
        // The Modern solution
        if (typeof window.innerWidth === 'number') return window.innerWidth > document.documentElement.clientWidth;

        // rootElem for quirksmode
        var rootElem = document.documentElement || document.body;

        // Check overflow style property on body for fauxscrollbars
        var overflowStyle;

        if (typeof rootElem.currentStyle !== 'undefined') overflowStyle = rootElem.currentStyle.overflow;

        overflowStyle = overflowStyle || window.getComputedStyle(rootElem, '').overflow;

        // Also need to check the Y axis overflow
        var overflowYStyle;

        if (typeof rootElem.currentStyle !== 'undefined') overflowYStyle = rootElem.currentStyle.overflowY;

        overflowYStyle = overflowYStyle || window.getComputedStyle(rootElem, '').overflowY;

        var contentOverflows = rootElem.scrollHeight > rootElem.clientHeight;

        var overflowShown = /^(visible|auto)$/.test(overflowStyle) || /^(visible|auto)$/.test(overflowYStyle);

        var alwaysShowScroll = overflowStyle === 'scroll' || overflowYStyle === 'scroll';

        return contentOverflows && overflowShown || alwaysShowScroll;
    };

    this.vscrollbarvisible = function () {

        //var ScrollHeight = window.document.body.scrollHeight;
        //var clientHeight = window.document.body.clientHeight;

        if (!foxview.useNativeScrollWrap) {
            return foxview.fxScrollbarInfo().vBarOn;
        }
        return window.innerWidth > document.documentElement.clientWidth;

        //return ScrollHeight > clientHeight;
    };

    this.hscrollbarvisible = function () {

        //var ScrollWidth = window.document.body.scrollWidth;
        //var clientWidth = window.document.body.clientWidth;

        if (!foxview.useNativeScrollWrap) {
            return foxview.fxScrollbarInfo().hBarOn;
        }
        return window.innerHeight > document.documentElement.clientHeight;

        //return ScrollWidth > clientWidth;
    };

    this.setScrollFactors = function (cw, ch) {

        var scrbarw = foxview.getScrollbarWidth();

        //assume button heights same as width
        //subtract from canvas ch and cw
        //each end
        var canvswidth = cw - scrbarw * 2;
        var canvsheight = ch - scrbarw * 2;

        var fxSize = foxview.fxGetScrollSize();
        foxview.scrollWidthfactor = fxSize.width / canvswidth;
        foxview.scrollHeightfactor = fxSize.height / canvsheight;
    };

    this.getScrollFactors = function (cw, ch) {

        var scrbarw = foxview.getScrollbarWidth();

        //assume button heights same as width
        //subtract from canvas ch and cw
        //each end
        var canvswidth = cw - scrbarw * 2;
        var canvsheight = ch - scrbarw * 2;

        var fxSize = foxview.fxGetScrollSize();
        var ScrollWidthfactor = fxSize.width / canvswidth;
        var ScrollHeightfactor = fxSize.height / canvsheight;

        return { ScrollWfactor: ScrollWidthfactor, ScrollHfactor: ScrollHeightfactor };
    };

    this.getScrollBarStatus = function () {

        //console.log(foxview.hasScrollbar());

        foxview.vBarOn = foxview.vscrollbarvisible();
        foxview.hBarOn = foxview.hscrollbarvisible();

        // Foxit 12 diagnostics: log only when the scrollbar state changes.
        var fxBarKey = foxview.vBarOn + '/' + foxview.hBarOn;
        if (foxview._fxLastBarKey !== fxBarKey) {
            foxview._fxLastBarKey = fxBarKey;
            fxlog('scrollbars', { vBarOn: foxview.vBarOn, hBarOn: foxview.hBarOn, width: foxview.getScrollbarWidth() });
        }

        return { vBarOn: foxview.vBarOn, hBarOn: foxview.hBarOn };
    };

    /*this.getScrollbarData = function(cw, ch){
          
        //foxview.vBarOn = false;
        //foxview.hBarOn = false;
          //foxview.onVBar = false;
        //foxview.onHBar = false;
          return {onVBar : foxview.onVBar, onHBar : foxview.onHBar, vBarOn : foxview.vBarOn, hBarOn : foxview.hBarOn};
          //{onVBar : foxview.onVBar, onHBar : foxview.onHBar, vBarOn : foxview.vBarOn, hBarOn : foxview.hBarOn, ScrollWfactor : ScrollWidthfactor, ScrollHfactor : ScrollHeightfactor};
          
    };*/

    this.getScrollGrip = function (w, h) {

        //assume button heights same as width
        var gripoffset = foxview.getScrollbarWidth();

        //var scrollposy = window.scrollY || document.body.scrollTop || 0;
        //var scrollposx = window.scrollX || document.body.scrollLeft || 0;

        var fxPos = foxview.fxGetScroll();
        var scrollposy = fxPos.y;
        var scrollposx = fxPos.x;

        scrollposy = scrollposy / foxview.scrollHeightfactor + gripoffset;
        scrollposx = scrollposx / foxview.scrollWidthfactor + gripoffset;

        var sizefactor = 1.5;
        //var gripsizeV = sizefactor * foxview.scrollHeightfactor;  
        //var gripsizeH = sizefactor * foxview.scrollWidthfactor;

        var gripsizeV = h / foxview.scrollHeightfactor;
        var gripsizeH = w / foxview.scrollWidthfactor;

        return { sizeH: gripsizeH, sizeV: gripsizeV, posy: scrollposy, posx: scrollposx };
    };

    this.updateScrollPosition = function (x, y) {

        //var scrollposy = window.scrollY || document.body.scrollTop || 0;
        //var scrollposx = window.scrollX || document.body.scrollLeft || 0;

        var fxPos = foxview.fxGetScroll();
        var scrollposy = fxPos.y;
        var scrollposx = fxPos.x;


        scrollposy += y;
        scrollposx += x;

        var fxSize = foxview.fxGetScrollSize();
        var ScrollWidth = fxSize.width;
        var ScrollHeight = fxSize.height;

        if (scrollposx < 0) {
            scrollposx = 0;
        }
        if (scrollposy < 0) {
            scrollposy = 0;
        }

        if (scrollposx > ScrollWidth) {
            scrollposx = ScrollWidth;
        }
        if (scrollposy > ScrollHeight) {
            scrollposy = ScrollHeight;
        }

        //test disabling scrollto
        foxview.fxScrollTo(scrollposx, scrollposy);




        //foxview.setmarkupPosition(pagenum);

    };

    this.onScrollVbuttonTop = function () {
        //move 40px up  when clicking scrollbar top button

        foxview.updateScrollPosition(0, -40);
        foxview.setmarkupPosition(foxview.curpage);
    };

    this.onScrollVbuttonBottom = function () {
        //move 40px down when clicking scrollbar bottom button

        foxview.updateScrollPosition(0, 40);
        foxview.setmarkupPosition(foxview.curpage);
    };

    this.onScrollHbuttonLeft = function () {
        //move 40px to the left when clicking scrollbar left button
        foxview.updateScrollPosition(-40, 0);
        foxview.setmarkupPosition(foxview.curpage);
    };

    this.onScrollHbuttonRight = function () {
        //move 40px to the right when clicking scrollbar right button
        foxview.updateScrollPosition(40, 0);
        foxview.setmarkupPosition(foxview.curpage);
    };

    this.onScrollHPageLeft = function (w, h) {
        //move w to the left when clicking outside grip to the left
        foxview.updateScrollPosition(-w, 0);
    };

    this.onScrollHPageRight = function (w, h) {
        //move w to the right when clicking outside grip to the right
        foxview.updateScrollPosition(w, 0);
    };

    this.onScrollVPageUp = function (w, h) {
        //move h up when clicking above grip
        foxview.updateScrollPosition(0, -h);
    };

    this.onScrollVPageDown = function (w, h) {
        //move h down when clicking below grip
        foxview.updateScrollPosition(0, h);
    };

    this.scrolldeltaupdate = function(mouse, pagenum) {
        if (!foxview.fileOpen) return;
    
        foxview.setCurPage(pagenum);
    
        // get current scroll positions (Foxit 12: from Foxit's scroll wrapper, not the window)
        var fxScrollStart = foxview.fxGetScroll();
        var scrollposy = fxScrollStart.y;
        var scrollposx = fxScrollStart.x;


        // adjust for mouse grip
        if (foxview.onVBarGrip && foxview.vBarOn) {
            scrollposy -= mouse.my * foxview.scrollHeightfactor;
        } else if (foxview.onHBarGrip && foxview.hBarOn) {
            scrollposx -= mouse.mx * foxview.scrollWidthfactor;
        } else {
            scrollposy += mouse.my;
            scrollposx += mouse.mx;
        }

        // clamp to document bounds
        var fxScrollSize = foxview.fxGetScrollSize();
        var ScrollWidth = fxScrollSize.width;
        var ScrollHeight = fxScrollSize.height;

        // Foxit 12 safety net: a reported size smaller than the position Foxit is already at is wrong
        // (virtual list DOM size). Do not clamp to it - Foxit's own scrollTo clamps to its real range.
        var fxVpNow = foxview.fxGetViewportSize();
        if (ScrollHeight < fxScrollStart.y + fxVpNow.height) {
            ScrollHeight = Infinity;
        }
        if (ScrollWidth < fxScrollStart.x + fxVpNow.width) {
            ScrollWidth = Infinity;
        }

        scrollposx = Math.max(0, Math.min(scrollposx, ScrollWidth));
        scrollposy = Math.max(0, Math.min(scrollposy, ScrollHeight));
    
        // calibration at edges
        if (scrollposx === 0) RxCore.foxitcalibratepagePosX(pagenum, false);
        if (scrollposx === ScrollWidth) RxCore.foxitcalibratepagePosX(pagenum, true);
    
        if (foxview.numpages > 1) {
            if (pagenum === 0 && scrollposy === 0) RxCore.foxitcalibratepagePosY(pagenum);
            if (pagenum === foxview.numpages - 1 && scrollposy === ScrollHeight)
                RxCore.foxitcalibratepagePosY(pagenum);
        }
    
        // store scroll position in page state
        if (!foxview.pagestates[pagenum]) foxview.pagestates[pagenum] = {};
        var lastScrollY = foxview.pagestates[pagenum].lastScrollY || 0;
        var deltaY = scrollposy - lastScrollY;
    
        foxview.pagestates[pagenum].rxscrollposy = scrollposy;
    
        // Only update annotations if the page actually moved
        if (deltaY !== 0) {
            foxview.setmarkupPosition(pagenum);
        }
    
        foxview.pagestates[pagenum].lastScrollY = scrollposy;
    
        // update viewport scroll (Foxit 12: through Foxit's scroll wrapper)
        var fxBeforeY = fxScrollStart.y;
        foxview.fxScrollTo(scrollposx, scrollposy);

        // Foxit 12: RxCore's pan_update has just written a computed dxpdf/dypdf. Re-sync from Foxit
        // even if Foxit did not scroll (no scroll event -> the computed value would otherwise stay).
        foxview.fxRequestGeometrySync('pan');

        // Foxit 12 diagnostics: first 10 calls, then every 50th. Shows requested vs actual scroll,
        // and whether something resets the position before the next frame.
        fxlogState.scrollCalls = (fxlogState.scrollCalls || 0) + 1;
        if (fxlogState.scrollCalls <= 10 || fxlogState.scrollCalls % 50 == 0) {
            var fxCall = fxlogState.scrollCalls;
            var fxAfterY = foxview.fxGetScroll().y;
            var fxReqX = Math.round(scrollposx), fxReqY = Math.round(scrollposy);
            requestAnimationFrame(function () {
                var fxNext = foxview.fxGetScroll();
                var fxSize = foxview.fxGetScrollSize();
                var fxVp = foxview.fxGetViewportSize();
                fxlog('scrolldeltaupdate', {
                    n: fxCall,
                    page: pagenum,
                    mouse: { mx: round(mouse.mx, 1), my: round(mouse.my, 1) },
                    reqX: fxReqX, reqY: fxReqY,
                    beforeY: Math.round(fxBeforeY),
                    afterY: Math.round(fxAfterY),
                    nextFrameY: Math.round(fxNext.y),
                    nextFrameX: Math.round(fxNext.x),
                    beforeX: Math.round(fxScrollStart.x),
                    contentW: fxSize.width,
                    viewW: fxVp.width,
                    bodyScrollH: fxSize.height,
                    docScrollH: fxSize.height,
                    innerH: fxVp.height,
                    vGrip: foxview.onVBarGrip, hGrip: foxview.onHBarGrip
                });
            });
        }

        // Keep the page-at-a-time flag in step with Foxit's view mode (cheap; replaces the old page-top heuristic).
        foxview.fxDetectNonContinuous('scroll');


    };

    this.scrolldeltaupdateold = function (mouse, pagenum) {


        if(!foxview.fileOpen){
            return;
        }

        foxview.setCurPage(pagenum);

        //var scrollposy = window.scrollY || document.body.scrollTop || 0;
        //var scrollposx = window.scrollX || document.body.scrollLeft || 0;

        var scrollposy = window.scrollY || window.pageYOffset || 0;
        var scrollposx = window.scrollX || window.pageXOffset || 0;


        if (foxview.onVBarGrip && foxview.vBarOn) {

            scrollposy -= mouse.my * foxview.scrollHeightfactor;
            //scrollposx -= mouse.mx * foxview.scrollWidthfactor;

            //console.log(foxview.getScrollGrip());
            //foxview.scrollWidthfactor = window.document.body.scrollWidth / cw;
            //foxview.scrollHeightfactor = window.document.body.scrollHeight / ch;
        } else if (foxview.onHBarGrip && foxview.hBarOn) {
            scrollposx -= mouse.mx * foxview.scrollWidthfactor;
            //scrollposy += mouse.my;  
            //scrollposx += mouse.mx;
        } else {
            scrollposy += mouse.my;
            scrollposx += mouse.mx;
        }

        var ScrollWidth = window.document.body.scrollWidth;
        var ScrollHeight = window.document.body.scrollHeight;

        if (scrollposx < 0) {
            scrollposx = 0;
        }
        if (scrollposy < 0) {
            scrollposy = 0;
        }

        if (scrollposx > ScrollWidth) {
            scrollposx = ScrollWidth;
        }
        if (scrollposy > ScrollHeight) {
            scrollposy = ScrollHeight;
        }

        if (scrollposx == 0) {
            RxCore.foxitcalibratepagePosX(pagenum, false);
        }

        if (scrollposx == ScrollWidth) {
            RxCore.foxitcalibratepagePosX(pagenum, true);
        }

        if (foxview.numpages > 1) {

            if (pagenum == 0 && scrollposy == 0) {
                RxCore.foxitcalibratepagePosY(pagenum);
            }

            if (pagenum == foxview.numpages - 1 && scrollposy == ScrollHeight) {
                RxCore.foxitcalibratepagePosY(pagenum);
            }
        }

        if(foxview.pagestates[pagenum] != undefined){
            foxview.pagestates[pagenum].rxscrollposy = scrollposy;
        }

        //test disabling scrollto
        window.scrollTo(scrollposx, scrollposy);

        //console.log(scrollposy);


        foxview.setmarkupPosition(pagenum);
    };

    this.scrollPageAdjust = function (pagepos) {

        //var scrollposy = window.scrollY || document.body.scrollTop || 0;
        //var scrollposx = window.scrollX || document.body.scrollLeft || 0;

        var fxPos = foxview.fxGetScroll();
        var scrollposy = fxPos.y;
        var scrollposx = fxPos.x;


        scrollposy += pagepos.top;
        scrollposx += pagepos.left;

        return { pagex: scrollposx, pagey: scrollposy };
    };

    this.scrollupdate = function (pagerect, cw, ch, pagenum, visiblechanged) {

        var pagepos = foxview.getPagePos(foxview.curpage);
        var pageoffsets = foxview.scrollPageAdjust(pagepos);

        var fxSize = foxview.fxGetScrollSize();
        var ScrollWidth = fxSize.width;
        var ScrollHeight = fxSize.height;

        var xpos = -pagerect.x;
        var ypos = -pagerect.y;

        ypos += pageoffsets.pagey;

        if (xpos < 0) {
            xpos = 0;
        }
        if (ypos < 0) {
            ypos = 0;
        }

        //var xposp = xpos / cw; 
        //var yposp = ypos / ch; 

        //var scrollwidthfactor = xpos / -(cw - (ScrollWidth));
        //var scrollheightfactor = ypos / -(ch - (ScrollHeight));


        if (xpos > ScrollWidth) {
            xpos = ScrollWidth;
        }
        if (ypos > ScrollHeight) {
            ypos = ScrollHeight;
        }

        //test disabling scrollto
        foxview.fxScrollTo(xpos, ypos);

        //console.log('position ', xpos, ypos,'page ', pagenum, 'pageoffset ',pageoffsets);


        if (visiblechanged) {
            foxview.redraw = true;
            foxview.pagestates[foxview.curpage].scrollupdate = true;
        }
    };

    this.getScrollPosEx = function(){

        if (!foxview.useNativeScrollWrap) {
            var fxPos = foxview.fxGetScroll();
            return { left: fxPos.x, top: fxPos.y };
        }

        let doc = window.document.body;

        var left = (window.pageXOffset || doc.scrollLeft) - (doc.clientLeft || 0);
        var top = (window.pageYOffset || doc.scrollTop) - (doc.clientTop || 0);

        return {
            left: left,
            top: top
        };

    };


    this.getEffectivePanDelta = function (panCallback) {
        const before = this.getScrollPosEx() || { left: 0, top: 0 };
        panCallback();
        const after = this.getScrollPosEx() || { left: 0, top: 0 };
        return {
            dx: (after.left ?? 0) - (before.left ?? 0),
            dy: (after.top ?? 0) - (before.top ?? 0)
        };
    };

    // Store last scroll position and last movement state

    this.shouldUpdateAlignPoint = function (panCallback) {
        const before = this.getScrollPosEx();
        panCallback();
        const after = this.getScrollPosEx();
    
        const dx = after.left - before.left;
        const dy = after.top - before.top;
    
        const threshold = 0.5; // tolerance for micro-scroll differences
    
        const movedX = Math.abs(dx) > threshold;
        const movedY = Math.abs(dy) > threshold;
    
        // Update individual axis states
        if (movedX) {
            lastScrollPos.left = after.left;
            lastMoveState.x = true;
        } else if (!movedX && lastMoveState.x) {
            lastMoveState.x = false;
        }
    
        if (movedY) {
            lastScrollPos.top = after.top;
            lastMoveState.y = true;
        } else if (!movedY && lastMoveState.y) {
            lastMoveState.y = false;
        }
    
        // Return independent movement booleans
        return { x: lastMoveState.x, y: lastMoveState.y };
    };


    


    this.getScrollPos = function (doc, offsettop) {

        if (!foxview.useNativeScrollWrap) {
            var fxPos = foxview.fxGetScroll();
            return { left: fxPos.x, top: fxPos.y, bzeropos: fxPos.x == 0 && fxPos.y == offsettop };
        }

        var left = (window.pageXOffset || doc.scrollLeft) - (doc.clientLeft || 0);
        var top = (window.pageYOffset || doc.scrollTop) - (doc.clientTop || 0);

        return {
            left: left,
            top: top,
            bzeropos: left == 0 && top == offsettop
        };
    };

    this.onZoomToSuccess = function (pdfViewer, ViewerEvents) {
        if (pdfViewer) {
            pdfViewer.eventEmitter.on(ViewerEvents.zoomToSuccess, function (newScale, oldScale) {
                fxlogZoom('zoomToSuccess', { newScale: newScale, oldScale: oldScale });
                foxview.fxRequestGeometrySync('zoomToSuccess');

                /*foxview.vBarOn = foxview.vscrollbarvisible();
                foxview.hBarOn = foxview.hscrollbarvisible();

                RxCore.scrollBarCheck();

                if (foxview.hBarOn) {
                    foxview.sBarWidth = 15;
                } else {
                    foxview.sBarWidth = 0;
                }*/

                
                var scalechanged = true;

                foxview.setpagerender(false);

                var pagepos = foxview.getPagePos(foxview.curpage);

                //foxview.pageScroll(pagepos, foxview.curpage);
                if (foxview.pagestates[foxview.curpage] != undefined) {
                    if (foxview.pagestates[foxview.curpage].doscroll) {

                        foxview.pagestates[foxview.curpage].doscroll = false;
    
                        //foxview.pagestates[foxview.curpage].pagescale  
    
                        var scrollpos = foxview.pagestates[foxview.curpage].scrollArr.pop();
    
                        var pagepos = foxview.getPagePos(foxview.curpage);
    
                        //foxview.scrollupdate(scrollpos.pagerect, scrollpos.cw, scrollpos.ch, scrollpos.pagenum, true);
                        
                    }
    
                }


                foxview.setmarkupPosition(foxview.curpage);

                
                //foxview.postzoomRefresh();
                //foxview.forceRedraw();

                //console.log('zoomsuccess');
            });
        }
    };


    this.flattenRanges = function (ranges) {
        let flatArray = [];
        ranges.forEach((range) => {
            if (range.length === 2) {
            for (let i = range[0]; i <= range[1]; i++) {
                flatArray.push(i);
            }
            } else {
                flatArray.push(range[0]);
            }
        });
        return flatArray;
    };

    this.removePage = function (pageRange) {
    
        const doc = foxview.pdfViewer.getCurrentPDFDoc();
        const newPageRange = pageRange.map((array) => {

            const newArray = [...array];
    
            if (array.length === 1) {
                return newArray;
            } else {
                newArray[newArray.length - 1] += 1;
                return newArray;
            }
        });

        return doc.removePages(newPageRange).then(() => {
            foxview.pagestates = this.removeItemsByIndices( foxview.pagestates, pageRange);

            foxview.pagestates = foxview.pagestates.map((item, id) => ({
                ...item,
                pageindex: id,
            }));

            foxview.numpages = doc.getPageCount();
            return Promise.resolve();
        });
    };

    this.movePageTo = function (pageRange, destIndex) {
        return foxview.pdfViewer.getCurrentPDFDoc().movePagesTo(pageRange, destIndex);
    };

    this.copyPage = function (pageRange) {
        return foxview.pdfViewer.getCurrentPDFDoc().extractPages(pageRange).then((pages) => {
            return new Blob(pages, { type: "application/pdf" });
        });
    };

    this.pastePage = function (copyRange, pasteId, blob) {
        const doc = foxview.pdfViewer.getCurrentPDFDoc();
        const count = this.countItemsInRanges(copyRange);
        return doc.insertPages({ destIndex: pasteId, file: blob, startIndex: 0,  endIndex: count - 1 }).then(async () => {
            foxview.numpages = doc.getPageCount();
            foxview.pagestates.splice( pasteId, 0, ...new Array(count).fill(foxview.pagestates[0]));
            foxview.pagestates = foxview.pagestates.map((item, id) => ({
            ...item,
            pageindex: id,
            }));
            
            return Promise.resolve();
        });
    };

    this.extractPage = function (pageRange) {
        if (foxview.pdfViewer) {
        const pdfDoc = foxview.pdfViewer.getCurrentPDFDoc();
        return pdfDoc.extractPages(pageRange).then((extractedDoc) => {
            this.exportCustomPDF(extractedDoc, pageRange[0][0]);
            return Promise.resolve();
        });
        }
    };

    /**
     * Extract a single page, wrap it as a File, and open it using the viewer’s
     * own document-opening pipeline (foxview.openPDF), ensuring Rasterex
     * document initialization occurs properly.
     *
     * @param {string} fileName - The display name for the new one-page document.
     * @param {number} pageNumber - 1-based index of the page to extract.
     */
    
    this.openExtractedPageInViewer = async function(fileName, pageNumber) {
        if (!foxview || !foxview.pdfViewer) {
            console.error("Foxit viewer not initialized.");
            return;
        }
    
        const pdfViewer = foxview.pdfViewer;
        const pdfDoc = pdfViewer.getCurrentPDFDoc();
    
        // Extract a single page
        const range = [[pageNumber, pageNumber]];
        
        const extractedData = await pdfDoc.extractPages(range);  // <-- returns PDF bytes, NOT PDFDoc
    
        // Wrap in Blob
        const blob = new Blob(extractedData, { type: "application/pdf" });

        //const blob = new Blob(pdfDoc, { type: "application/pdf" });
    
        // Wrap in File so Foxit's openPDF workflow can initialize Rasterex doc system
        const file = new File([blob], fileName, { type: "application/pdf" });
    
        // Open via your standard viewer pipeline

        RxCore.createNewPDFfromFile(file);
        //foxview.openPDF(file, true);
    };
    
    /*this.openExtractedPageInViewer = async function(fileName, pageNumber) {
        if (!foxview || !foxview.pdfViewer) {
            console.error("Foxit viewer not initialized.");
            return;
        }

        const pdfViewer = foxview.pdfViewer;
        const pdfDoc = pdfViewer.getCurrentPDFDoc();

        // Extract ONE page only:
        const range = [[pageNumber, pageNumber]];
        const extractedDoc = await pdfDoc.extractPages(range);

        // Export the extracted PDFDoc into ArrayBuffer
        const buffer = await extractedDoc.saveAsBuffer();

        // Create Blob
        const blob = new Blob([buffer], { type: "application/pdf" });

        // Wrap in File — required for your viewer pipeline
        const file = new File([blob], fileName, { type: "application/pdf" });

        // 🔥 Critical: open via your wrapper (NOT Foxit's openPDFDoc!)
        // This ensures createRxDoc, createFoxitDoc, RxCore setup, GUI update, etc.
        foxview.openPDF(file, true);

        return extractedDoc;
    };*/


    this.insertBlankPages = function (pageRange, count, width, height) {
        if (foxview.pdfViewer) {
        const pdfDoc = foxview.pdfViewer.getCurrentPDFDoc();
        const rangeCount = this.countItemsInRanges(pageRange);
        const flattenRange = this.flattenRanges(pageRange);

        for (let pi = 0; pi < rangeCount; pi++) {
            const pageState = {
            pageindex: pi,
            rendered: false,
            pagescale: null,
            width: width,
            height: height,
            rotation: 0,
            originalrotation: 0,
            foxitscale: foxview.scale,
            thumbadded: false,
            doscroll: false,
            scrollComplete: false,
            scrollposx: 0,
            scrollposy: 0,
            rxscrollposx: 0,
            rxscrollposy: 0,
            scrollTop: 0,
            scrollupdate: false,
            scrollArr: [],
            };
            foxview.pagestates.splice(flattenRange[pi],0,...Array(count).fill(pageState));
        }

        // Update pageindex for each pageState
        foxview.pagestates.forEach((item, id) => {
            item.pageindex = id;
        });

        // Update the total number of pages
        foxview.numpages += count * rangeCount;

        // Insert blank pages in the PDF document
        const array = [];
        flattenRange.forEach((item, id) => {
            array.push(...Array(count).fill([item]));
        });
        return pdfDoc.insertBlankPages(array, width, height);
        }
    };

    this.importPages = function ( file, pageRange, pageArray, isReplace, count, width, heigth ) {
        if (!document.getElementById("temp")) {
        const tempDiv = document.createElement("div");
        tempDiv.id = "temp";
        document.body.appendChild(tempDiv);
        }

        const newViewer = new foxview.PDFViewer({
        libPath: foxview.libpath,
        noJSFrame: false,
        jr: {
            licenseSN: licenseSN,
            licenseKey: licenseKey,
        },
        maxScale: foxview.nMaxScale,
        });
        
        newViewer.init("#temp");

        if (newViewer) {
            let pdf, fdf;
            let filename = file.name.toLowerCase();

            if (/\.(x)?fdf$/.test(filename)) {
                fdf = file;
            } else if (/\.pdf$/.test(filename)) {
                pdf = file;
            } else {
                pdf = file;
            }

            return newViewer
                .openPDFByFile(pdf, { 
                password: "",
                fdf: fdf ? { file: fdf } : undefined,
            })
            .then(async (pdfDoc) => {
            const pages = await pdfDoc.extractPages(pageArray);
            const blob = new Blob(pages, { type: "application/pdf" });
            const doc = foxview.pdfViewer.getCurrentPDFDoc();

            if (isReplace) {
                await this.removePage(pageRange);
            }

            await doc.insertPages({
                destIndex: pageRange[0][0],
                file: blob,
                startIndex: 0,
                endIndex: count - 1
            });

            const indexArray = new Array(count)
                .fill(0)
                .map((value) => value + pageRange[0][0]);
                
            foxview.pagestates.splice(
                pageRange[0][0],
                0,
                ...new Array(count).fill(foxview.pagestates[0])
            );
            foxview.pagestates = foxview.pagestates.map((item, id) => ({
                ...item,
                pageindex: id,
            }));
            indexArray.forEach((value) => {
                foxview.pagestates[value] = {
                ...foxview.pagestates[value],
                width: width,
                height: heigth,
                };
            });
            foxview.numpages = doc.getPageCount();
            newViewer.close();
            return Promise.resolve();
            });
        } else {
            return Promise.reject();
        }
    };

    function rangesToSet(indicesRanges) {
        const indicesToRemove = new Set();
        indicesRanges.forEach((range) => {
        if (range.length === 1) {
            indicesToRemove.add(range[0]);
        } else {
            for (let i = range[0]; i <= range[1]; i++) {
            indicesToRemove.add(i);
            }
        }
        });
        return indicesToRemove;
    }

    this.removeItemsByIndices = function (array, indicesRanges) {
        const indicesToRemove = rangesToSet(indicesRanges);
        return array.filter((item, index) => !indicesToRemove.has(index));
    };

    this.itemsInRange = function (array, indicesRanges) {
        const indicesToRemove = rangesToSet(indicesRanges);
        return array.filter((item, index) => indicesToRemove.has(index));
    };

    this.countItemsInRanges = function (indicesRanges) {
        return indicesRanges.reduce((count, range) => {
        return count + (range.length === 1 ? 1 : range[1] - range[0] + 1);
        }, 0);
    };

    this.getAllThumbnailsFromFile = function (file) {
        if (!document.getElementById("temp")) {
        const tempDiv = document.createElement("div");
        tempDiv.id = "temp";
        document.body.appendChild(tempDiv);
        }

        const newViewer = new foxview.PDFViewer({
        libPath: foxview.libpath,
        noJSFrame: false,
        jr: {
            licenseSN: licenseSN,
            licenseKey: licenseKey,
        },
        maxScale: foxview.nMaxScale,
        });
        newViewer.init("#temp");

        return new Promise(async (resolve, reject) => {
        try {
            let pdfDoc = null;
            let pdf, fdf;
            let filename = file.name.toLowerCase();

            if (/\.(x)?fdf$/.test(filename)) {
            fdf = file;
            } else if (/\.pdf$/.test(filename)) {
            pdf = file;
            } else {
            pdf = file;
            }

            pdfDoc = await newViewer.openPDFByFile(pdf, {
            password: "",
            fdf: fdf ? { file: fdf } : undefined,
            });
            const numPages = pdfDoc.getPageCount();
            const thumbnailPromises = [];

            for (let i = 0; i < numPages; i++) {
            thumbnailPromises.push(
                pdfDoc.getPageByIndex(i).then((page) => {
                return page.getThumb();
                })
            );
            }

            const thumbnails = (await Promise.all(thumbnailPromises)).map(
            (thumbnail) => {
                var tdv = new Uint8ClampedArray(thumbnail.buffer);
                const icanvas = document.createElement("canvas");
                const ictx = icanvas.getContext("2d");

                const cimageData = ictx.createImageData(
                thumbnail.width,
                thumbnail.height
                );
                cimageData.data.set(tdv);

                return cimageData;
            }
            );

            newViewer.close();
            file = null;
            resolve(thumbnails);
        } catch (e) {
            console.log(e);
            reject();
        }
        });
    };    



    this.onZoomToFailed = function (pdfViewer, ViewerEvents) {
        if (pdfViewer) {
            pdfViewer.eventEmitter.on(ViewerEvents.zoomToFailed, function (newScale, oldScale) {
                //var scalechanged = false;

                //foxview.setpagerender(false);
                //foxview.gotoPage(foxview.curpage);
                //foxview.redraw = true;
                foxview.rendering = false;

                //try again

                if (foxview.pagestates[foxview.curpage] != undefined) {
                    if (foxview.pagestates[foxview.curpage].doscroll) {
                        var scrollpos = foxview.pagestates[foxview.curpage].scrollArr.pop();
                        foxview.zoomdirect(foxview.curpage, newScale, scrollpos);
                    }
                }

            });
        }
    };

    this.getdisplaypagepos = function (pgindex) {

        var pagepos = foxview.getPagePos(pgindex);
        var csize = RxCore.getCanvasSize();

        //pagestart, pageend, curpagenum, lastpage

        var ty = csize.h * 0.5;

        var bBelowTop = false;
        var bBelowCenter = false;
        var bAboveBottom = false;
        var bAboveCenter = false;
        var bAllabove = false;
        var bAllbelow = false;

        bAllabove = pagepos.bottom < 0;
        bAllbelow = pagepos.top > csize.h;

        //page below top = prev page visible
        bBelowTop = pagepos.top > 10 && pgindex > 0;

        //page below center switch to previous page
        bBelowCenter = pagepos.top - 10 > ty && pgindex > 0;

        //page above bottom = next page visible
        bAboveBottom = pagepos.bottom < csize.h && pgindex < foxview.numpages - 1;

        //page above center switch to next page
        bAboveCenter = pagepos.bottom + 10 < ty && pgindex < foxview.numpages - 1;

        return { bt: bBelowTop, bc: bBelowCenter, ab: bAboveBottom, ac: bAboveCenter, aa: bAllabove, aab: bAllbelow };
    };

    this.checkpagecurrent = function (pgindex) {

        var curpage = pgindex;
        var pgepos = foxview.getdisplaypagepos(pgindex);

        if (!pgepos.aa && !pgepos.aab) {
            //within view

            if (pgepos.bc) {
                curpage = pgindex - 1;
            }
            if (pgepos.ac) {
                curpage = pgindex + 1;
            }

            if (foxview.curpage != curpage) {
                //console.log('curdisplay', curpage, foxview.curpage);

                //RxCore.gotoPage(curpage);
                //foxview.setCurPage(curpage);
                foxview.setmarkupPosition(foxview.curpage);
            }
        }
    };

    this.getpageClientRect = function(npagenum){
        var clientrect = undefined;
        
        if (foxview.pdfViewer){


            var pdfrender = foxview.pdfViewer.getPDFDocRender();
            if(pdfrender != null){
                var clientrects = pdfrender.getBoundingClientRects();
                for(var i = 0; i < clientrects.length; i++){
                    if(clientrects[i].index == npagenum){
                        clientrect = clientrects[i];
                    }
                }
                
            }

        }
        return clientrect;

    };

    this.getcurPageScale = function(){
        var pgscale = null;

        if(foxview.curpagerender != null){
            pgscale = foxview.curpagerender.getScale();
        }

        if(pgscale == null){
            var scale = foxview.scale;
        }else{
            scale = pgscale;
        }

        return scale;

    };





    this.getSnapPoint = function(npagenum, x, y, callback){

        var pointrd = {x : x, y : y};

        var point = {x : x, y : y};

        //console.log(point);

        var mode = [];
        var pgscale = null;
        var endPoint = PDFViewCtrl.constants.SNAP_MODE.EndPoint;
        var midPoint = PDFViewCtrl.constants.SNAP_MODE.MidPoint;
        var IntersectionPoint = PDFViewCtrl.constants.SNAP_MODE.IntersectionPoint;
        
        var nearestPoint = PDFViewCtrl.constants.SNAP_MODE.NearestPoint; 
        
        
        //var pdfrect = undefined;


        if (foxview.pdfViewer){

            if(foxview.curpagerender != null){
                pgscale = foxview.curpagerender.getScale();
            }
           
            
            foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(npagenum).then(function (page) {


                if(pgscale == null){
                    var scale = foxview.scale;
                }else{
                    scale = pgscale;
                }

                //var rotation = page.getRotationAngle();

                //var orgpointarray = [point.x, point.y];

                //foxview.pagestates[pgindex].rotation = pageRender.page.getRotationAngle();

                //var rotpoint = page.reverseDevicePoint(orgpointarray, 1, rotation);

                //console.log(rotpoint);
                
                //var pointrd = {x : point.x, y : point.y};

                //var pointrd = {x : rotpoint[0], y : rotpoint[1]};

                mode.push(endPoint);
                mode.push(midPoint);
                mode.push(IntersectionPoint);

                //mode.push(nearestPoint);

                
                //console.log(dvcpoint);
                if(foxview.snapinprogress){
                    return; 
                }

                page.getSnappedPoint( pointrd, mode ).then(function (fxsnapPoint){

                    foxview.snapinprogress = true;
                    if(fxsnapPoint){
                        if(fxsnapPoint.x != pointrd.x && fxsnapPoint.y != pointrd.y){
                        
                            var pointarray = [fxsnapPoint.x, fxsnapPoint.y];
                            var dvcpoint = page.getDevicePoint(pointarray, scale, 0);
                            var pointrt = {x : dvcpoint[0], y : dvcpoint[1]};
                            
    
                            callback({found: true, x: pointrt.x, y: pointrt.y, type: 1, scale : scale});
                            foxview.snapinprogress = false;
    
    
                        }else{
                            callback({found: false, x: fxsnapPoint.x, y: fxsnapPoint.y, type: 1, scale : scale});
                            foxview.snapinprogress = false;
                        } 
    
                    }

                }).catch(function (reason){
                    
                    foxview.snapinprogress = false;
                    console.log(reason, pointrd.x, pointrd.y);

                    /*if(fxsnapPoint){
                        callback({found: false, x: fxsnapPoint.x, y: fxsnapPoint.y, type: 1, scale : scale});  
                    }*/
                    callback({found: false, x: pointrd.x, y: pointrd.y, type: 1, scale : scale});

                })
                
                
            });
        }


    };

    this.getPDFpagecoordinates = function(pmousepos, npagenum, callback){

        var pgscale = null;
        var pagerotation = 0;

        if(foxview.curpagerender != null){
            pgscale = foxview.curpagerender.getScale();
            pagerotation = foxview.curpagerender.page.getRotationAngle();
        }

        if (foxview.pdfViewer){

            foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(npagenum).then(function (page) {

                if(pgscale == null){
                    var scale = foxview.scale;
                }else{
                    scale = pgscale;
                }
                
                var orgpointarray = [pmousepos.x, pmousepos.y];
                var pdfpoint = page.reverseDevicePoint(orgpointarray, scale, pagerotation);

                callback(pdfpoint);

            });
    
        }


    };

    this.deviceToPage = async function (x, y,  pageIndex = null) {
        if (!foxview.pdfViewer) {
            console.warn("Foxit viewer not initialized");
            return { x: 0, y: 0, pageIndex: pageIndex, scale: 1, rotation: 0 };
        }
    
        try {
            const coordInfo = await foxview.pdfViewer.convertClientCoordToPDFCoord({ clientX: x, clientY: y });
            if (!coordInfo) {
                console.warn("convertClientCoordToPDFCoord returned null");
                return { x: 0, y: 0, pageIndex: pageIndex, scale: 1, rotation: 0 };
            }
    
            return {
                x: coordInfo.left,
                y: coordInfo.top,
                pageIndex: coordInfo.index,
                scale: coordInfo.scale,
                rotation: coordInfo.rotation
            };
        } catch (err) {
            console.error("deviceToPage conversion failed:", err);
            return { x: 0, y: 0, pageIndex: pageIndex, scale: 1, rotation: 0 };
        }
    };
    


    this.getpageBox = function(npagenum){


        if (foxview.pdfViewer){

            foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(npagenum).then(function (page) {

                var pdfrect = page.getPageBox(0);
                console.log(pdfrect);
                //callback(pdfpoint);

            });
    
        }

        //getPageBox(0)
        //getDeviceRect()
    };

    this.getPDFAlignCoordinates = function(x,y, pointnum, callback){

        var point = {x: x, y: y};

        foxview.pdfViewer.convertClientCoordToPDFCoord({clientX: x, clientY: y}).then(function(coordInfo) {
            if (!coordInfo) {
                //console.error("Coordinate conversion failed");
                callback({found: false});
                return;

            }
            //console.log("Converted PDF coordinates:", coordInfo);

            
            
            var pdfX = coordInfo.left;
            var pdfY = coordInfo.top;
            var scale = coordInfo.scale;
            var rotation = coordInfo.rotation;

            callback({x: pdfX, y: pdfY, point : pointnum, rotation: rotation,scale: scale});

            
            }).catch(function(error) {
                console.error("Page loading error:", error);
                callback({found: false});
            });


    };

    // ===== Foxit 12 diagnostics (2026-11-27): align / snap accuracy =====
    // Keeps the last Foxit snap results (PDF point = ground truth) so align points can be compared with them.
    foxview._fxSnapHistory = [];
    // Shared store on the parent page: compare uses one Foxit iframe per document (background/overlay),
    // so align points and snaps from both frames end up in one diagnostics download.
    function fxSharedDiag() {
        var host = window;
        try { if (window.parent && window.parent !== window && window.parent.document) { host = window.parent; } } catch (e) { host = window; }
        if (!host.__fxAlignDiag) {
            host.__fxAlignDiag = { alignPoints: [], snaps: [] };
        }
        return host.__fxAlignDiag;
    }
    function fxFrameId() {
        try { return window.frameElement ? window.frameElement.id : 'n/a'; } catch (e) { return 'n/a'; }
    }
    foxview.fxRecordSnap = function (pageIndex, pdfPt, devPt, scale, rotation, mouse) {
        var rec = {
            t: Math.round(performance.now()), page: pageIndex,
            pdf: { x: pdfPt.x, y: pdfPt.y, type: pdfPt.type },
            dev: { x: devPt.x, y: devPt.y }, scale: scale, rotation: rotation, mouse: mouse
        };
        foxview._fxSnapHistory.push(rec);
        if (foxview._fxSnapHistory.length > 40) {
            foxview._fxSnapHistory.shift();
        }
        // Shared copy (bounded), tagged with frame and file. Diagnostics only.
        if (!fxDiagEnabled()) { return; }
        var shared = fxSharedDiag().snaps;
        shared.push(Object.assign({ at: new Date().toISOString(), frame: fxFrameId(), file: foxview.filename }, rec));
        if (shared.length > 300) {
            shared.shift();
        }
    };

    // Called from RxCore's align tool ('getoverlayscale') with a canvas-pixel point.
    // Reports the PDF coordinate (points, y up from page bottom, rotation 0) of that point three ways:
    //   rx   - RxCore's own maths (dxpdf/dypdf, offscreenwidth*dscalepdf/pdfpagewidth) = what align uses
    //   fx   - Foxit's live page rect (getPagePos) = where the page really is
    //   snap - the nearest recent Foxit snap result (PDF point Foxit snapped to)
    foxview.fxAlignProbe = function (label, devX, devY, rxpage, pixelRatio) {
        try {
            var r = pixelRatio || window.devicePixelRatio || 1;
            var css = { x: devX / r, y: devY / r };
            var res = { label: label, dev: { x: round(devX, 2), y: round(devY, 2) }, css: { x: round(css.x, 2), y: round(css.y, 2) }, ratio: r };
            var idx = rxpage ? rxpage.pagenumber : foxview.curpage;
            res.page = idx;
            if (rxpage) {
                var spw = rxpage.offscreenwidth * rxpage.dscalepdf;
                var cps = spw / rxpage.pdfpagewidth;
                res.rxState = { dxpdf: round(rxpage.dxpdf, 2), dypdf: round(rxpage.dypdf, 2), dscalepdf: round(rxpage.dscalepdf, 5), offscreenwidth: round(rxpage.offscreenwidth, 2), pdfW: round(rxpage.pdfpagewidth, 2), pdfH: round(rxpage.pdfpageheight, 2), cssPerPt: round(cps, 5) };
                res.rx = { x: round((css.x - rxpage.dxpdf) / cps, 2), y: round(rxpage.pdfpageheight - (css.y - rxpage.dypdf) / cps, 2) };
            }
            var pr = foxview.getPagePos(idx);
            var ps = foxview.pagestates[idx] || {};
            if (pr && ps.width && ps.height) {
                res.fxState = { left: round(pr.left, 2), top: round(pr.top, 2), width: round(pr.width, 2), height: round(pr.height, 2), pdfW: round(ps.width, 2), pdfH: round(ps.height, 2), cssPerPt: round(pr.width / ps.width, 5), rotation: ps.rotation };
                res.fx = { x: round((css.x - pr.left) * ps.width / pr.width, 2), y: round(ps.height - (css.y - pr.top) * ps.height / pr.height, 2) };
            }
            if (res.rx && res.fx) {
                res.rxMinusFx = { x: round(res.rx.x - res.fx.x, 2), y: round(res.rx.y - res.fx.y, 2) };
            }
            // Nearest snap result (by PDF distance to the Foxit-geometry point).
            var ref = res.fx || res.rx;
            if (ref) {
                var best = null, bestD = Infinity;
                for (var i = foxview._fxSnapHistory.length - 1; i >= 0; i--) {
                    var s = foxview._fxSnapHistory[i];
                    if (s.page !== idx) { continue; }
                    var d = Math.hypot(s.pdf.x - ref.x, s.pdf.y - ref.y);
                    if (d < bestD) { bestD = d; best = s; }
                }
                if (best && bestD < 20) {
                    res.snap = { x: round(best.pdf.x, 2), y: round(best.pdf.y, 2), type: best.pdf.type, ageMs: Math.round(performance.now() - best.t) };
                    if (res.fx) { res.fxMinusSnap = { x: round(res.fx.x - best.pdf.x, 2), y: round(res.fx.y - best.pdf.y, 2) }; }
                    if (res.rx) { res.rxMinusSnap = { x: round(res.rx.x - best.pdf.x, 2), y: round(res.rx.y - best.pdf.y, 2) }; }
                }
            }
            fxlog('align.point', res);
            fxSharedDiag().alignPoints.push(Object.assign({ at: new Date().toISOString(), frame: fxFrameId(), file: foxview.filename }, res));
            if (fxLogConsoleVerbose()) console.log('%c[FoxitAlign]', 'color:#06c;font-weight:bold', label, res);
            return res;
        } catch (e) {
            fxlog('align.point.error', { label: label, error: e.message });
            return null;
        }
    };

    // ===== Foxit 12 (2026-11-27): serialised snap requests + stall diagnostics =====
    // Before: a request arriving while one was in flight returned without calling back, so that RxCore
    // page never asked again (pdfsnapready stuck false). Now only one request runs; the newest waiting
    // request is queued and answered when the current one finishes (an older waiting one gets found:false).
    foxview._fxSnapStats = { req: 0, res: 0, superseded: 0, slow: 0, stalled: 0, released: 0, maxMs: 0, lastMs: 0, busy: false, curId: 0, t: 0, queued: null };
    foxview._fxRenderStats = { req: 0, res: 0, errors: 0, slow: 0, stalled: 0, maxMs: 0, lastMs: 0, pending: {}, nextId: 0 };
    this.getSnapPointRotate = function (npagenum, x, y, callback) {
        var st = foxview._fxSnapStats;
        st.req++;
        if (st.busy) {
            if (st.queued) {
                st.superseded++;
                try { st.queued.callback({ found: false }); } catch (e) {}
            }
            st.queued = { npagenum: npagenum, x: x, y: y, callback: callback };
            return;
        }
        fxStartSnap(npagenum, x, y, callback);
    };
    function fxStartSnap(npagenum, x, y, callback) {
        var st = foxview._fxSnapStats;
        var id = ++st.curId;
        st.busy = true;
        foxview.snapinprogress = true;
        st.t = performance.now();
        st.stalledLogged = false;
        st.cur = { page: npagenum, clientX: x, clientY: y, file: foxview.filename || null }; // request being processed (for snap.stalled)
        var done = false;
        fxRunSnap(npagenum, x, y, function (res) {
            if (done) { return; }
            done = true;
            var ms = Math.round(performance.now() - st.t);
            st.res++;
            st.lastMs = ms;
            if (ms > st.maxMs) { st.maxMs = ms; }
            if (ms > 1000) { st.slow++; fxlog('snap.slow', { ms: ms, id: id, found: !!(res && res.found) }); }
            if (id === st.curId) {
                st.busy = false;
                foxview.snapinprogress = false;
            } else {
                fxlog('snap.lateResult', { id: id, ms: ms });
            }
            try { callback(res); } catch (e) { fxlog('snap.callback.error', { error: e.message }); }
            if (!st.busy && st.queued) {
                var q = st.queued;
                st.queued = null;
                fxStartSnap(q.npagenum, q.x, q.y, q.callback);
            }
        });
    }
    // Watchdog: log Foxit calls that do not come back; release the snap queue after 5 s.
    setInterval(function () {
        var now = performance.now();
        var st = foxview._fxSnapStats;
        if (st.busy && now - st.t > 3000 && !st.stalledLogged) {
            st.stalledLogged = true;
            st.stalled++;
            fxlog('snap.stalled', { ms: Math.round(now - st.t), id: st.curId, request: st.cur, lastSnap: foxview._fxSnapHistory.length ? foxview._fxSnapHistory[foxview._fxSnapHistory.length - 1].pdf : null, req: st.req, res: st.res, pendingRenders: Object.keys(foxview._fxRenderStats.pending).length });
        }
        if (st.busy && now - st.t > 5000) {
            st.released++;
            fxlog('snap.released', { ms: Math.round(now - st.t), id: st.curId });
            st.busy = false;
            foxview.snapinprogress = false;
            st.curId++; // a late result from the stalled call no longer owns the queue
            if (st.queued) { var q = st.queued; st.queued = null; fxStartSnap(q.npagenum, q.x, q.y, q.callback); }
        }
        var rs = foxview._fxRenderStats;
        Object.keys(rs.pending).forEach(function (k) {
            var p = rs.pending[k];
            if (!p.logged && now - p.t > 3000) {
                p.logged = true;
                rs.stalled++;
                fxlog('render.stalled', { id: k, ms: Math.round(now - p.t), page: p.page, scale: p.scale, kind: p.kind || 'getBitmapRect', megapixels: p.mpx, snapBusy: st.busy });
            }
        });
    }, 1000);

    function fxRunSnap(npagenum, x, y, callback) {

        var point = {x: x, y: y};
        //console.log("Input device coordinates:", point);


        var mode = [];

        var endPoint = PDFViewCtrl.constants.SNAP_MODE.EndPoint;
        var midPoint = PDFViewCtrl.constants.SNAP_MODE.MidPoint;
        var IntersectionPoint = PDFViewCtrl.constants.SNAP_MODE.IntersectionPoint;
        
        if (foxview.pdfViewer) {
            // convert client coordinates to PDF coordinates 
            foxview.pdfViewer.convertClientCoordToPDFCoord({clientX: x, clientY: y}).then(function(coordInfo) {
                if (!coordInfo) {
                    //console.error("Coordinate conversion failed");
                    callback({found: false});
                    return;

                }
                //console.log("Converted PDF coordinates:", coordInfo);

                
                var actualPageIndex = coordInfo.index;
                var pdfX = coordInfo.left;
                var pdfY = coordInfo.top;
                var scale = coordInfo.scale;
                var rotation = coordInfo.rotation;

                foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(actualPageIndex).then(function(page) {
                    var pointrd = {x: pdfX, y: pdfY};

                    mode.push(endPoint);
                    mode.push(midPoint);
                    mode.push(IntersectionPoint);


                    page.getSnappedPoint(pointrd, mode).then(function(fxsnapPoint) {
                        if (fxsnapPoint) {
                            //console.log("Found snap point in PDF coordinates:", fxsnapPoint);
                            if (fxsnapPoint.x != pointrd.x || fxsnapPoint.y != pointrd.y) {
                                // Convert PDF coordinates to device coordinates
                                var pointarray = [fxsnapPoint.x, fxsnapPoint.y];
                                var dvcpoint = page.getDevicePoint(pointarray, scale, rotation);
                                var clientPoint = {x : dvcpoint[0], y : dvcpoint[1]};
                                foxview.fxRecordSnap(actualPageIndex, fxsnapPoint, clientPoint, scale, rotation, { x: x, y: y });
                                //console.log("Final client coordinates:", clientPoint);
                                callback({ found: true, x: clientPoint.x, y: clientPoint.y, type: 1, scale: scale, pageIndex: actualPageIndex});

                            } else {
                                callback({found: false, x: x, y: y, type: 1,scale: scale,pageIndex: actualPageIndex});

                            }
                        } else {
                            callback({found: false, x: x, y: y, type: 1, scale: scale,pageIndex: actualPageIndex});
                        }
                    }).catch(function(reason) {
                        console.error("Snap point error:", reason);
                        callback({found: false, x: x, y: y, type: 1, scale: scale,pageIndex: actualPageIndex
                        });

                    });
                }).catch(function(error) {
                    console.error("Page loading error:", error);
                    callback({found: false});
                });
            }).catch(function(error) {
                console.error("Coordinate conversion error:", error);
                callback({found: false});
            });
        } else {
            callback({found: false});
        }
    }


    /*this.getSnapPointRotate = function(npagenum, x, y, nrot, callback){

        var point = {x : x, y : y};

        //console.log(point);

        var mode = [];
        var pgscale = null;
        var endPoint = PDFViewCtrl.constants.SNAP_MODE.EndPoint;
        var midPoint = PDFViewCtrl.constants.SNAP_MODE.MidPoint;
        var IntersectionPoint = PDFViewCtrl.constants.SNAP_MODE.IntersectionPoint;
        
        var nearestPoint = PDFViewCtrl.constants.SNAP_MODE.NearestPoint; 
        
        
        var pdfrect = undefined;


        if (foxview.pdfViewer){

            if(foxview.curpagerender != null){
                pgscale = foxview.curpagerender.getScale();
                
            }
           
            
            foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(npagenum).then(function (page) {


                if(pgscale == null){
                    var scale = foxview.scale;
                }else{
                    scale = pgscale;
                }

                //var rotation = page.getRotationAngle();

                //var orgpointarray = [point.x, point.y];

                //foxview.pagestates[pgindex].rotation = pageRender.page.getRotationAngle();

                //var rotpoint = page.reverseDevicePoint(orgpointarray, 1, rotation);

                //console.log(rotpoint);
                
                var pointrd = {x : point.x, y : point.y};

                //var pointrd = {x : rotpoint[0], y : rotpoint[1]};

                mode.push(endPoint);
                mode.push(midPoint);
                mode.push(IntersectionPoint);

                //mode.push(nearestPoint);

                
                //console.log(dvcpoint);
                if(foxview.snapinprogress){
                    return; 
                }

                page.getSnappedPoint( pointrd, mode ).then(function (fxsnapPoint){

                    foxview.snapinprogress = true;
                    if(fxsnapPoint){
                        if(fxsnapPoint.x != pointrd.x && fxsnapPoint.y != pointrd.y){
                        
                            var pointarray = [fxsnapPoint.x, fxsnapPoint.y];
                            var dvcpoint = page.getDevicePoint(pointarray, scale, nrot);
                            var pointrt = {x : dvcpoint[0], y : dvcpoint[1]};
                            
    
                            callback({found: true, x: pointrt.x, y: pointrt.y, type: 1, scale : scale});
                            foxview.snapinprogress = false;
    
    
                        }else{
                            callback({found: false, x: fxsnapPoint.x, y: fxsnapPoint.y, type: 1, scale : scale});
                            foxview.snapinprogress = false;
                        } 
    
                    }

                }).catch(function (reason){
                    
                    foxview.snapinprogress = false;
                    console.log(reason, pointrd.x, pointrd.y);

                    callback({found: false, x: pointrd.x, y: pointrd.y, type: 1, scale : scale});

                })
                
                
            });
        }


    };*/        


    this.onpageLayoutRedraw = function (pdfViewer, ViewerEvents) {
        if (pdfViewer) {
            pdfViewer.eventEmitter.on(ViewerEvents.pageLayoutRedraw, function (pageRender) {
                //console.log('page layout changed');

                //console.log('redraw event');
            });
        }
    };

    this.onRenderSuccess = function (pdfViewer, ViewerEvents) {

        if (pdfViewer) {
            pdfViewer.eventEmitter.on(ViewerEvents.renderPageSuccess, function (pageRender) {

                fxlogState.renderCount++;
                // Log the first 20 renders after an open, then every 25th, to keep the table readable.
                if (fxlogState.renderCount <= 20 || fxlogState.renderCount % 25 == 0) {
                    var fxpgindex = (pageRender && pageRender.page && pageRender.page.info) ? pageRender.page.info.index : 'n/a';
                    var fxscale = 'n/a';
                    try { fxscale = round(pageRender.getScale(), 4); } catch (e) {}
                    fxlog('renderPageSuccess', {
                        n: fxlogState.renderCount,
                        page: fxpgindex,
                        scale: fxscale,
                        curpage: foxview.curpage,
                        pagestatesLen: foxview.pagestates.length,
                        createRxDoc: foxview.createRxDoc,
                        likelyDroppedByRxCore: foxview.createRxDoc && !fxlogState.rxDocCreated
                    });
                }
                if (fxlogState.renderCount == 1 && window.FOXIT_STARTUP_LOG && fxLogConsoleVerbose()) { // quiet console: auto layout dump only in verbose mode
                    setTimeout(function () { foxitLayoutDump('1s after first renderPageSuccess'); }, 1000);
                }

                foxview.curpagerender = pageRender;
                
                //console.log('redraw event success');

                //get page scale
                var pgscale = pageRender.getScale();
                
                
                var pdfrect = pageRender.getHandlerDOM().getBoundingClientRect();

                //console.log(pgscale);

                var pagewidth = pageRender.page.getWidth();
                var pageheight = pageRender.page.getHeight();

                foxview.vBarOn = foxview.vscrollbarvisible();
                foxview.hBarOn = foxview.hscrollbarvisible();

                RxCore.scrollBarCheck();

                if (foxview.hBarOn) {
                    foxview.sBarWidth = 15;
                } else {
                    foxview.sBarWidth = 0;
                }

                /*thispage.pdfpagewidth = foxitpage.width;
                thispage.pdfpageheight = foxitpage.height;
                thispage.originalwidth = foxitpage.width;
                thispage.originalheight = foxitpage.width;
                
                thispage.width = foxitpage.pagepos.width;
                thispage.height = foxitpage.pagepos.height;
                
                foxitpage.pagescale;*/

                //var pxwidth =  pageRender.page._pxWdith;
                //var pxheight =  pageRender.page._pxHeight;

                var tilesize = foxview.pdfViewer.config.tileSize;

                var pgindex = pageRender.page.info.index;
                
                var PDFpagewidth = pageRender.page.info.width;
                var PDFpageheight = pageRender.page.info.height;

                var pagerot = pageRender.page.getRotationAngle();

                if(foxview.fileOpen){
                    foxview.pagestates[pgindex].rotation = pagerot;
                }


                

                //foxview.setmarkupPositionScale(pgindex);
                /*if((foxview.zoomfit) || (!foxview.vBarOn && !foxview.hBarOn) || (foxview.vBarOn && foxview.hBarOn)) {
                    return;
                }*/
                
                foxview.setmarkupPositionScale(pgindex);


                var foxitpageEx = {width: pagewidth, height : pageheight, pagescale : pgscale, docindex: foxview.rxindex, pageindex : pgindex, pagepos : undefined};

                var pagerect = foxview.getpageClientRect(pgindex);
                if(pagerect != undefined){
                    foxitpageEx.pagepos = pagerect;
                }

                //var pagepos = foxview.getPagePos(pgindex);

                if(foxview.fileOpen){
                    if (!foxview.pagestates[foxview.curpage].doscroll && foxview.pagestates[pgindex].pagescale == pgscale) {
                        foxview.checkpagecurrent(pgindex);
                    }
                }



                //foxview.gotopageused = false;    

                if(foxview.fileOpen){
                    if (pgindex >= foxview.numpages) {
                        foxview.rendering = false;
                        return;
                    }
                }

                /*if(foxitpageEx.pagepos != undefined){
                    RxCore.setfoxitPageSizeEx(foxitpageEx);

                    if (foxview.curpage == pgindex) {
                        foxview.setmarkupPosition(foxview.curpage);
                    }

                }*/

                if(foxview.fileOpen){
                    if (foxview.pagestates[pgindex].rendered && !foxview.redraw) {
                        foxview.rendering = false;
                        return;
                    }
    
                }

                if(foxview.fileOpen){
                    if(foxview.pagestates[pgindex].originalrotation == undefined){
                        foxview.pagestates[pgindex].originalrotation == foxview.pagestates[pgindex].rotation;
                    }
                }


                var foxitpage = {
                    docindex: foxview.rxindex,
                    pageindex: pgindex,
                    pagepos: undefined,
                    canvases: [],
                    annots: [],
                    hidden: [],
                    visible: [],
                    nonvisible: [],
                    scrollArray: [],
                    readytoDraw: false,
                    scrolldata: { x: 0, y: 0, width: 0, height: 0, scrollsizex: 0, scrollsizey: 0 },
                    scrollComplete: false,
                    transScale: 1,
                    indexarray: [],
                    pagescale: 1,
                    width: pagewidth,
                    height: pageheight,
                    pdfwidth : PDFpagewidth,
                    pdfheight : PDFpageheight,
                    rotation : pagerot,
                    originalrotation : pagerot,
                    divwidth: 0,
                    divheight: 0,
                    rows: 1,
                    columns: 1,
                    tileSize: tilesize,
                    scaleupdate: false,
                    scrollupdate: false
                    //pxwidth : pageRender.page._pixelwidth;
                };                

                if(foxview.fileOpen){
                    if (foxview.pagestates[pgindex].pagescale == pgscale && foxview.pagestates[pgindex].scrollupdate) {
                        foxitpage.scrollupdate = true;
                        foxitpage.scaleupdate = false;
                    } else {
                        foxitpage.scrollupdate = false;
                        foxitpage.scaleupdate = true;
                    }
                }



                //console.log('page index render', pgindex);


                foxview.scale = pgscale;
                foxitpage.docindex = foxview.rxindex;
                foxitpage.pageindex = pgindex;
                foxitpage.indexarray = [];
                foxitpage.hidden = [];
                foxitpage.canvases = [];
                foxitpage.annots = [];
                foxitpage.visible = [];
                foxitpage.nonvisible = [];
                foxitpage.scrollArray = [];

                if(foxview.fileOpen){
                    foxitpage.scrolldata.x = foxview.pagestates[pgindex].scrollposx;
                    foxitpage.scrolldata.y = foxview.pagestates[pgindex].scrollposy;
    
                }


                var fxRenderScrollSize = foxview.fxGetScrollSize();
                foxitpage.scrolldata.width = fxRenderScrollSize.width;
                foxitpage.scrolldata.height = fxRenderScrollSize.height;

                if(foxview.fileOpen){
                    foxitpage.scrollComplete = foxview.pagestates[pgindex].scrollComplete;
                }
                    
                                        

                foxitpage.width = pagewidth;
                foxitpage.height = pageheight;
                foxitpage.pagescale = pgscale;

                /*foxitpage = {
                    docindex : foxview.rxindex,
                    pageindex : pgindex,
                    canvases : [],
                    hidden : [],
                    transScale : transcale,
                    indexarray : [],
                    pagescale : pgscale,
                    width : pagewidth,
                    height : pageheight
                };*/

                //foxitpage = foxview.getCanvases(foxitpage);

                foxitpage.pagepos = pdfrect;
                //foxitpage = foxview.getAnnotCanvases(foxitpage);
                if(foxitpage.pagepos){
                    if(foxview.fileOpen){
                        foxview.pagestates[pgindex].scrollTop = foxitpage.pagepos.top;
                    }                    
                }

                //add RxCore method to use with page event handling for print here.

                // Foxit 12: page-dimension gate closed (initial scale not applied yet) - hand over size/scale
                // but keep the page rect back so RxCore's setPDFdim does not lock onto this layout.
                if (!foxview.pageDimReady) {
                    foxview.deferredPageHandoff[pgindex] = { foxitpage: foxitpage, pageRender: pageRender };
                    foxitpage.pagepos = undefined;
                    // First render = document is open; now it is safe to apply the initial scale.
                    foxview.fxStartInitialZoom();
                }

                // Foxit 12 diagnostics: RxCore's setPDFdim takes the page offset only from the FIRST
                // handoff that has a pagepos (pdfdiminitset). Log the first 10 handoffs to see what it got.
                fxlogState.sizeHandoffs = (fxlogState.sizeHandoffs || 0) + 1;
                if (fxlogState.sizeHandoffs <= 10) {
                    var fxpp = foxitpage.pagepos;
                    var fxvp = foxview.fxGetViewportSize();
                    fxlog('setfoxitPageSize', {
                        n: fxlogState.sizeHandoffs,
                        page: pgindex,
                        pgscale: round(pgscale, 4),
                        foxviewScale: round(foxview.scale, 4),
                        pdfW: round(pagewidth, 1), pdfH: round(pageheight, 1),
                        rect: fxpp ? { l: Math.round(fxpp.left), t: Math.round(fxpp.top), w: Math.round(fxpp.width), h: Math.round(fxpp.height) } : null,
                        view: { w: fxvp.width, h: fxvp.height },
                        scroll: (function () { var s = foxview.fxGetScroll(); return { x: Math.round(s.x), y: Math.round(s.y) }; })(),
                        fileOpen: foxview.fileOpen
                    });
                }

                RxCore.setfoxitPageSize(foxitpage);

                RxCore.foxitPageRenderEvt(pgindex);

                // Foxit 12: after a render, make sure RxCore holds Foxit's actual page position.
                foxview.fxRequestGeometrySync('render');


                if (foxview.curpage == pgindex) {
                    foxview.setmarkupPosition(foxview.curpage);
                }

                //console.log('render success called');

                foxview.rendering = false;
                //console.log(foxview.rendering);
                foxview.redraw = false;

                if (pgindex == 0 && !foxview.firstrendered) {
                    foxview.firstrendered = true;
                }


                if (foxitpage.canvases.length > 0) {

                    if (foxitpage.canvases.length > 1) {
                        if (foxview.curpage == pgindex) {

                            //RxCore.createTempcanvArray(foxitpage);
                            /*foxitpage = RxCore.checkVisibleTiles(foxitpage);
                                    if (!foxitpage.readytoDraw && !foxview.pagestates[pgindex].doscroll){
                                foxview.updateScrollArrEx(foxitpage);    
                                
                                return;
                            }else if (foxview.pagestates[pgindex].doscroll){
                                foxview.doScroll(foxitpage);
                                return;
                            }*/

                        }
                    }

                    //foxitpage = foxview.getCanvases(foxitpage);
                    //foxitpage = foxview.getAnnotCanvases(foxitpage);

                    //RxCore.createPageTileArray(foxitpage);

                    

                    /*
                    RxCore.setfoxitPageSize(foxitpage);

                    if (foxview.curpage == pgindex) {
                        foxview.setmarkupPosition(foxview.curpage);
                    }

                    //console.log('render success called');

                    foxview.rendering = false;
                    //console.log(foxview.rendering);
                    foxview.redraw = false;

                    if (pgindex == 0 && !foxview.firstrendered) {
                        foxview.firstrendered = true;
                    } */
                }

                if(foxview.fileOpen){
                    foxview.pagestates[pgindex].pageindex = pgindex;
                    foxview.pagestates[pgindex].rendered = true;
                    foxview.pagestates[pgindex].pagescale = pgscale;
                    foxview.pagestates[pgindex].width = pagewidth;
                    foxview.pagestates[pgindex].height = pageheight;
                    foxview.pagestates[pgindex].foxitscale = foxview.scale;
                    foxview.pagestates[pgindex].scrollComplete = false;
                }

                foxitpage = {};

                /*var layout = {
                    width : 0,
                    height : 0
                }
                  
                if (pagelayout[0]){
                    var szcanvwidth = pagelayout[0].style.width;
                    var szcanheight = pagelayout[0].style.height;
                    layout.width = szcanvwidth.replace("px","");
                    layout.height = szcanheight.replace("px","");
                }*/
            });
        };
    };

    // Create watermark options object with default values
    this.createWatermarkOptions = function(text, settings = {}) {
        const defaultSettings = {
            position: "Center",
            offsetX: 0,
            offsetY: 0,
            scale: 1,
            rotation: 45,
            opacity: 100,
            useRelativeScale : true,
            font: 2,
            fontSize: 20,
            color: 0x000000,
            fontStyle: "normal",
            flags : undefined
        };

        if(settings.rotation == 0){
            settings.rotation = 360;
        }

        let watermarkflags = defaultSettings.flags;

        if(settings.flags != undefined){
            watermarkflags = settings.flags;
        }

        const watermarkSettings = {
            position: settings.position || defaultSettings.position,
            offsetX: settings.offsetX || defaultSettings.offsetX,
            offsetY: settings.offsetY || defaultSettings.offsetY,
            scale: settings.scale || defaultSettings.scale,
            rotation: settings.rotation || defaultSettings.rotation,
            opacity: settings.opacity || defaultSettings.opacity,
            flags : watermarkflags
        };

        

        const watermarkTextProperties = {
            font: settings.font || defaultSettings.font,
            fontSize: settings.fontSize || defaultSettings.fontSize,
            color: settings.color || defaultSettings.color,
            fontStyle: settings.fontStyle || defaultSettings.fontStyle
        };

        let useRelativeScale = defaultSettings.useRelativeScale;
        if(settings.useRelativeScale != undefined){
            useRelativeScale = settings.useRelativeScale;
        }
        
        return {
            type: "text",
            text: text,
            useRelativeScale : useRelativeScale,
            pageStart: 0,
            pageEnd: foxview.pdfViewer.getCurrentPDFDoc().getPageCount() - 1,
            watermarkSettings: watermarkSettings,
            watermarkTextProperties: watermarkTextProperties
        };
    };


    this.addWatermarkRender = async function(text, settings = {}) {
        const watermarkOptions = this.createWatermarkOptions(text, settings);
        const doc = await foxview.pdfViewer.getCurrentPDFDoc();
        const render = foxview.pdfViewer.getPDFDocRender();
        const viewer = foxview.pdfViewer;
        const pageCount = await doc.getPageCount();
    
        // === 1️⃣ Load font dynamically if requested ===
        if (settings.fontUrl && settings.fontName) {
            try {
                const customFont = new FontFace(settings.fontName, `url(${settings.fontUrl})`);
                const loadedFace = await customFont.load();
                document.fonts.add(loadedFace);
                if (document.fonts && document.fonts.ready) await document.fonts.ready;
    
                // Register with Foxit’s JR font engine
                const fontMaps = [{
                    nameMatches: [new RegExp(settings.fontName, 'i')],
                    glyphs: [{ flags: -1, url: settings.fontUrl }],
                    charsets: [0]
                }];
                //const pdfViewer = await viewer.getPDFViewer();
                viewer.setJRFontMap(fontMaps);
    
                console.log(`✅ Font '${settings.fontName}' loaded and registered.`);
            } catch (e) {
                console.warn('⚠️ Failed to load custom font. Falling back to default.', e);
            }
        }
    
        // === 2️⃣ Apply watermark to all pages ===
        const arrAllPages = Array.from({ length: pageCount }, (_, i) => i);
        const wmConfigs = arrAllPages.map(() => ({
            ...watermarkOptions,
            watermarkTextProperties: {
                ...watermarkOptions.watermarkTextProperties,
                font: settings.fontName || watermarkOptions.watermarkTextProperties.font
            },
            content: text
        }));
    
        render.setWatermarkConfig(wmConfigs);
        //const pdfViewer = await viewer.getPDFViewer();
        if (viewer.redraw) viewer.redraw(true);
    };
    

    this.addWatermarkRenderold = async function(text, settings = {}){
        
        const watermarkOptions = this.createWatermarkOptions(text, settings);
        const doc = await foxview.pdfViewer.getCurrentPDFDoc();
        const pageCount = await doc.getPageCount();
        const render = foxview.pdfViewer.getPDFDocRender();
        const arrallPages = [];

        watermarkOptions.content = text;

        for (let i = 0; i < pageCount; i++) {
            arrallPages.push(i);
		}

        const wmConfigs = arrallPages.map(idx => (watermarkOptions));
        
        render.setWatermarkConfig(wmConfigs);

    }

    this.addWatermarkToAllPages = function(text, settings = {}) {
        const watermarkOptions = this.createWatermarkOptions(text, settings);
        
        foxview.pdfViewer.getCurrentPDFDoc().addWatermark(watermarkOptions);
    };

    this.removeWatermarkFromAllPages = function() {
        foxview.pdfViewer.getCurrentPDFDoc().removeAllWatermarks();
    };    

    this.addWatermarkToPage = function(npagenum, text, settings = {}) {
        
        const watermarkOptions = this.createWatermarkOptions(text, settings);

        foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(npagenum).then(function (page) {

            page.getAllBoxes().then(function (cropBox){

                console.log(cropBox);

            })

            watermarkOptions.content = text;

            page.addWatermark(watermarkOptions);
                
        });

    };

    this.removeWatermarkFromPage = function(npagenum) {
        
        foxview.pdfViewer.getCurrentPDFDoc().getPageByIndex(npagenum).then(function (page) {
            page.removeAllWatermarks();
        });
        
        
    };


    init();
};

function foxitGetDoc() {

    //check if existing foxit object with fileOpen = false exist and reuse.

    var counter = 0;

    if (foxitdocs.length == 0) {
        //foxitdocs.push(new foxitViewer(divid, divnum, libpath));
        foxitdocs.push(document.getElementById('foxitframe').contentWindow.foxview);
    }

    while (foxitdocs[counter].fileOpen && counter < foxitdocs.length - 1) {
        counter++;
    }

    /*if(counter == foxitdocs.length - 1){
        //all free foxit objects used add a new one.
        addfoxitdoc();
    }*/

    return foxitdocs[counter];
}

function foxitgetOpenDocs() {

    var numOpen = 0;
    for (var dnum = 0; dnum < foxitdocs.length; dnum++) {
        if (foxitdocs[dnum].fileOpen) {
            numOpen++;
        }
    }
    return numOpen;
}

function foxitgetnumDocs() {

    return foxitdocs.length;
}

function addfoxitDiv(divid) {

    //var foxitdivWidth = document.getElementById('rxcontainer').offsetWidth;
    //var foxitdivHeight = document.getElementById('rxcontainer').offsetHeight;

    var foxnode = document.createElement("div");
    foxnode.setAttribute("id", divid);

    //foxnode.style.position = "fixed";
    //foxnode.style.left = "100px";
    //foxnode.style.top = "100px";
    //foxnode.style.border = "1px solid red";
    //foxnode.style.width = foxitdivWidth + "px";
    //foxnode.style.height = foxitdivHeight + "px";
    //foxnode.style.overflow = "auto";
    //foxnode.style.visibility = "hidden";    
    return foxnode;
}

function addfoxitdoc(libpath) {

    if (!libpath) {
        var libpath = './foxit/web/lib';

        //webnew
    }

    var maindiv = document.getElementById('foxitdocs');

    var divid = "pdf-viewer";

    //var count = maindiv.childElementCount;

    var divnum = foxitdocs.length;

    //how many open PDF documents are there in rxcore?
    var bdoAddDiv = false;
    var counter = 0;

    foxframeview = new foxitViewer(divid, divnum, libpath);

    /*if (foxitdocs.length > 0){
        while (foxitdocs[counter].fileOpen && counter < foxitdocs.length - 1){
            counter ++; 
        }
        
        if(counter == foxitdocs.length - 1){
            //all free foxit objects used add a new one.
            bdoAddDiv = true;
        }
    }*/

    /*if(foxitdocs.length == 0){
        foxitdocs.push(new foxitViewer(divid, divnum, libpath));
    }*/

    /*if(bdoAddDiv){
        divid = "pdf-viewer" + divnum;
        maindiv.appendChild(addfoxitDiv(divid));
        foxitdocs.push(new foxitViewer(divid, divnum, libpath));
    }*/
    return foxframeview;
}