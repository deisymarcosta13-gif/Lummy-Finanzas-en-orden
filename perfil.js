document.addEventListener("DOMContentLoaded", () => {
    // Datos fijos (modo demo)
    const nombre = "Deisy Mariana Acosta Correa";
    const correo = "deisymarcosa13@gmail.com";

    document.getElementById("nombreUsuario").textContent = nombre;
    document.getElementById("correoUsuario").textContent = correo;

    // Botones PDF
    document.getElementById("btnManual").addEventListener("click", () => {
        descargarPDF("manual_usuario.pdf");
    });

    document.getElementById("btnConsejos").addEventListener("click", () => {
        descargarPDF("consejos_financieros.pdf");
    });

    document.getElementById("btnTerminos").addEventListener("click", () => {
        descargarPDF("terminos_condiciones.pdf");
    });

    // Cerrar sesión
    document.getElementById("btnCerrarSesion").addEventListener("click", () => {
        window.location.href = "index.html";
    });
});

// Función genérica para descargar PDFs
function descargarPDF(nombreArchivo) {
    const link = document.createElement("a");
    link.href = nombreArchivo;
    link.download = nombreArchivo;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
