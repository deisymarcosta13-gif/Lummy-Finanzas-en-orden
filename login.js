document.getElementById("formLogin").addEventListener("submit", async (event) => {
    event.preventDefault(); // Evito que la página se recargue 

    const correo = document.getElementById("correo").value;
    const contrasena = document.getElementById("contrasena").value;
    const mensajeDiv = document.getElementById("mensaje");

    mensajeDiv.textContent = "";
    mensajeDiv.className = "";

    try {
        // hago petiicion al backend
        const respuesta = await fetch("http://localhost:3000/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ correo, contrasena })
        });

        const data = await respuesta.json();
        console.log("Respuesta del backend:", data);
        console.log("Usuario guardado:", data.usuario);

        if (respuesta.ok) {
            localStorage.setItem("usuario", JSON.stringify({
                nombre: data.nombre,
                correo: data.correo
            }));
            mensajeDiv.textContent = data.mensaje;
            mensajeDiv.classList.add("mensaje-exito");
            document.getElementById("formLogin").reset();

            setTimeout(() => { window.location.href = "movimientos.html"; },1000);
        } else {
            mensajeDiv.textContent = data.mensaje;
            mensajeDiv.classList.add("mensaje-error");
            document.getElementById("formLogin").reset();
        }

    } catch (error) {
        // Si falla la conexión con el servidor
        mensajeDiv.textContent = "Error al conectar con el servidor";
        mensajeDiv.classList.add("mensaje-error");
        console.error(error);
    }

    

});
