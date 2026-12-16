import * as pdfjsLib from '../vendors/pdfjs/build/pdf.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc = RxConfig.PDFWorkermodule;//'./pdfjsdist/build/pdf.worker.mjs';

RxCore.setPDFLib(pdfjsLib);
