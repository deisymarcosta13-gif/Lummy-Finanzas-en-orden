document.querySelector('.boton-pdf').addEventListener('click', () => {
  const { jsPDF } = window.jspdf;

  // Creamos el PDF en orientación horizontal
  const doc = new jsPDF({
    orientation: 'landscape', // esto lo cambia a horizontal
    unit: 'mm',               // unidad en milímetros
    format: 'letter'          // tamaño carta
  });

  const reporte = document.querySelector('.contenido-reportes');

  html2canvas(reporte).then(canvas => {
    const imgData = canvas.toDataURL('image/png');

    // Propiedades de la imagen
    const imgProps = doc.getImageProperties(imgData);
    const pdfWidth = doc.internal.pageSize.getWidth() * 0.9; // 90% del ancho
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    // Márgenes para centrar
    const marginX = (doc.internal.pageSize.getWidth() - pdfWidth) / 2;
    const marginY = 10; // margen superior

    doc.addImage(imgData, 'PNG', marginX, marginY, pdfWidth, pdfHeight);
    doc.save('informe_diario.pdf');
  });
});
