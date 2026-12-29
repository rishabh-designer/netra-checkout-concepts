import { PDFDocument as PDFLib } from "pdf-lib";

export async function loadPdfDocument(file) {
  return await file.arrayBuffer();
}

export async function embedSignaturesAndExport(
  pdfArrayBuffer,
  placedSignatures,
  pageHeights
) {
  const pdfDoc = await PDFLib.load(pdfArrayBuffer);
  const pages = pdfDoc.getPages();

  for (const signature of placedSignatures) {
    const pageIndex = signature.pageNumber - 1;
    if (pageIndex < 0 || pageIndex >= pages.length) continue;

    const page = pages[pageIndex];
    const pageHeight = pageHeights.get(signature.pageNumber) || page.getHeight();

    const base64Data = signature.signatureDataUrl.split(","
    )[1];
    const imageBytes = Uint8Array.from(atob(base64Data), (c) => c.charCodeAt(0));

    let image;
    if (signature.signatureDataUrl.includes("image/png")) {
      image = await pdfDoc.embedPng(imageBytes);
    } else {
      image = await pdfDoc.embedJpg(imageBytes);
    }

    const pdfPageHeight = page.getHeight();
    const pdfPageWidth = page.getWidth();

    const scaleX = pdfPageWidth / (pageHeight * (pdfPageWidth / pdfPageHeight));
    const scaleY = pdfPageHeight / pageHeight;

    const x = signature.position.x * scaleX;
    const y =
      pdfPageHeight -
      signature.position.y * scaleY -
      signature.size.height * scaleY;
    const width = signature.size.width * scaleX;
    const height = signature.size.height * scaleY;

    page.drawImage(image, {
      x,
      y,
      width,
      height,
    });
  }

  const pdfBytes = await pdfDoc.save();
  return new Blob([new Uint8Array(pdfBytes).buffer], {
    type: "application/pdf",
  });
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
