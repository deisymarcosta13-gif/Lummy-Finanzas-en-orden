document.getElementById("formRegistroForm").addEventListener("submit", async (event) => {
    event.preventDefault(); // evita recarga

    const nombre = document.getElementById("nombre").value;
    const correo = document.getElementById("correo").value;
    const contrasena = document.getElementById("contrasena").value;
    const confirmarContrasena = document.getElementById("confirmarContrasena").value;
    const mensajeDiv = document.getElementById("mensaje");

    // Limpio LOS INPUTS
    mensajeDiv.textContent = "";
    mensajeDiv.className = "";

    // Valido que las contraseñas coincidan
    if (contrasena !== confirmarContrasena) {
        mensajeDiv.textContent = "Las contraseñas no coinciden";
        mensajeDiv.classList.add("mensaje-error");
        return;
    }

    try {
        //envio datos al servidor
        const respuesta = await fetch("http://localhost:3000/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nombre, correo, contrasena, confirmarContrasena })
        });

        const data = await respuesta.json();

        //VValido los datos
       if (respuesta.ok) {
            mensajeDiv.textContent = data.mensaje;
            mensajeDiv.classList.add("mensaje-exito");
            document.getElementById("formRegistroForm").reset();


            setTimeout(() => {
             window.location.href = "index.html";
            },      1500); 
        }else {
            mensajeDiv.textContent = data.mensaje;
            mensajeDiv.classList.add("mensaje-error");
            document.getElementById("formRegistroForm").reset();

        }


    } catch (error) {
        mensajeDiv.textContent = "Error al conectar con el servidor";
        mensajeDiv.classList.add("mensaje-error");
        console.error(error);
    }
});
