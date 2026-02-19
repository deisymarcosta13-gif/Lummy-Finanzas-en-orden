const btnGastos = document.getElementById("btn-gastos");
const btnIngresos = document.getElementById("btn-ingresos");
const btnDeudores = document.getElementById("btn-deudores");
const btnAgregar = document.getElementById("btn-agregar");

const botonesNavegacion = [btnGastos, btnIngresos, btnDeudores];
const contenido = document.getElementById("contenido");

let seccionActual = "gastos"; // sección inicial

// Vistas y formularios
const vistas = {
  gastos: `<h2>Lista de Gastos</h2><div id="lista-gastos" class="lista"></div>`,
  ingresos: `<h2>Lista de Ingresos</h2><div id="lista-ingresos" class="lista"></div>`,
  deudores: `<h2>Lista de Deudores</h2><div id="lista-deudores" class="lista"></div>`
};

const formularios = {
  gastos: `
    <div class="formulario-container">
      <span class="cerrar-formulario">&times;</span>
      <h2>Agregar Gasto</h2>
      <form>
        <input type="number" placeholder="Monto del gasto" required>
        <input type="text" placeholder="Descripción" required>
        <div class="campo-categoria">
          <input type="text" placeholder="Categoría" readonly required data-id="">
          <button type="button" class="btn-agregar-cat">+</button>
        </div>
        <input type="date" required>
        <button type="submit">Guardar</button>
      </form>
    </div>
  `,
  ingresos: `
    <div class="formulario-container">
      <span class="cerrar-formulario">&times;</span>
      <h2>Agregar Ingreso</h2>
      <form>
        <input type="number" placeholder="Monto del ingreso" required>
        <input type="text" placeholder="Descripción" required>
        <div class="campo-categoria">
          <input type="text" placeholder="Categoría" readonly required data-id="">
          <button type="button" class="btn-agregar-cat">+</button>
        </div>
        <input type="date" required>
        <button type="submit">Guardar</button>
      </form>
    </div>
  `,
  deudores: `
    <div class="formulario-container">
      <span class="cerrar-formulario">&times;</span>
      <h2>Agregar Deudor</h2>
      <form>
        <input type="text" placeholder="Nombre del deudor" required>
        <input type="number" placeholder="Monto de deuda" required>
        <button type="submit">Guardar</button>
      </form>
    </div>
  `
};

// Navegación
btnGastos.addEventListener("click", () => mostrarVista("gastos"));
btnIngresos.addEventListener("click", () => mostrarVista("ingresos"));
btnDeudores.addEventListener("click", () => mostrarVista("deudores"));
btnAgregar.addEventListener("click", () => mostrarFormulario());


// Funciones principales

async function mostrarVista(tipo) {
  seccionActual = tipo;
  contenido.innerHTML = vistas[tipo];
  actualizarBotones(tipo);

  if (tipo === "gastos") mostrarLista(await obtenerGastos(), "gastos");
  if (tipo === "ingresos") mostrarLista(await obtenerIngresos(), "ingresos");
  if (tipo === "deudores") mostrarLista(await obtenerDeudores(), "deudores");
}

function mostrarFormulario(item = null) {
  
  contenido.innerHTML = formularios[seccionActual];

  const cerrarBtn = document.querySelector(".cerrar-formulario");
  cerrarBtn.addEventListener("click", () => mostrarVista(seccionActual));

  const btnAgregarCat = document.querySelector(".btn-agregar-cat");
  if (btnAgregarCat) btnAgregarCat.addEventListener("click", mostrarSelectorDeCategoria);

  const form = contenido.querySelector("form");


  // Si es edición, llenar campos
  if (item) {
    if (seccionActual === "gastos" || seccionActual === "ingresos") {
      form.querySelector('input[type="number"]').value = item.monto;
      form.querySelector('input[placeholder="Descripción"]').value = item.descripcion;
      form.querySelector('input[placeholder="Categoría"]').value = item.categoria;
      form.querySelector('input[type="date"]').value = item.fecha;

    } else if (seccionActual === "deudores") {
      form.querySelector('input[placeholder="Nombre del deudor"]').value = item.nombre;
      form.querySelector('input[type="number"]').value = item.monto;
    }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();


    if (seccionActual === "gastos") {
      const inputCategoria = form.querySelector('input[placeholder="Categoría"]');


      const gasto = {
        monto: Number(form.querySelector('input[type="number"]').value),
        descripcion: form.querySelector('input[placeholder="Descripción"]').value,
        categoria: form.querySelector('input[placeholder="Categoría"]').value,
        fecha: form.querySelector('input[type="date"]').value
      };


      if (item) await editarGasto(item.id, gasto);
      else await agregarGasto(gasto);
    }

    if (seccionActual === "ingresos") {
      const inputCategoria = form.querySelector('input[placeholder="Categoría"]');

     const ingreso = {
      monto: Number(form.querySelector('input[type="number"]').value),
      descripcion: form.querySelector('input[placeholder="Descripción"]').value,
      categoria: form.querySelector('input[placeholder="Categoría"]').value,
      fecha: form.querySelector('input[type="date"]').value
    };

    if (item) await editarIngreso(item.id, ingreso);
    else await agregarIngreso(ingreso);


    }

    if (seccionActual === "deudores") {
      const deudor = {
        nombre: form.querySelector('input[placeholder="Nombre del deudor"]').value,
        monto: Number(form.querySelector('input[type="number"]').value)
      };
      if (item) await editarDeudor(item.id, deudor);
      else await agregarDeudores(deudor);
    }

    alert(item ? "Registro actualizado" : "Registro agregado");
    await mostrarVista(seccionActual);
  });
}


// Lista
function mostrarLista(data, tipo) {
  const divLista = document.getElementById(`lista-${tipo}`);

  let html = `<table class="tabla-movimientos"><thead>`;

  // ENCABEZADOS
  if (tipo === "deudores") {
    html += `
      <tr>
        <th>Pagado</th>
        <th>Nombre</th>
        <th>Monto</th>
        <th>Acciones</th>
      </tr>
    `;
  } else {
    html += `
      <tr>
        <th>Monto</th>
        <th>Descripción</th>
        <th>Categoría</th>
        <th>Fecha</th>
        <th>Acciones</th>
      </tr>
    `;
  }

  html += `</thead><tbody>`;

  // CUERPO
  if (data && data.length > 0) {
    data.forEach(item => {

      // DEUDORES 
      if (tipo === "deudores") {
        html += `
          <tr>
            <td>
              <input 
                type="checkbox"
                class="chk-pagado"
                data-id="${item.id}"
                ${item.pagado ? "checked" : ""}
              >
            </td>
            <td>${item.nombre}</td>
            <td>$${item.monto}</td>
            <td>
              <button type="submit" class="btn-editar" data-id="${item.id}">🖉 Editar</button>
              <button type="submit" class="btn-eliminar" data-id="${item.id}">🗑 Eliminar</button>
            </td>
          </tr>
        `;
      }

      // INGRESOS 
      else if (tipo === "ingresos") {
        html += `
          <tr>
            <td>$${item.monto}</td>
            <td>${item.descripcion}</td>
            <td>${item.categoria}</td>
            <td>${item.fecha}</td>
            <td>
              <button class="btn-editar" data-id="${item.id}">🖉 Editar</button>
              <button class="btn-eliminar" data-id="${item.id}">🗑 Eliminar</button>
            </td>
          </tr>
        `;
      }


      //GASTOS 
      else if (tipo === "gastos") {
        html += `
          <tr>
            <td>$${item.monto}</td>
            <td>${item.descripcion}</td>
            <td>${item.categoria}</td>
            <td>${item.fecha}</td>
            <td>
              <button class="btn-editar" data-id="${item.id}">🖉 Editar</button>
              <button class="btn-eliminar" data-id="${item.id}">🗑 Eliminar</button>
            </td>
          </tr>
        `;
      }

    });
  } else {
    html += `
      <tr>
        <td colspan="${tipo === "deudores" ? 4 : 5}">
          No hay ${tipo} registrados.
        </td>
      </tr>
    `;
  }

  html += `</tbody></table>`;
  divLista.innerHTML = html;

  // EVENTOS EDITAR 
  divLista.querySelectorAll(".btn-editar").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const elemento = data.find(i => i.id === id);
      mostrarFormulario(elemento);
    });
  });


  // EVENTOS ELIMINAR 
  divLista.querySelectorAll(".btn-eliminar").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = Number(btn.dataset.id);
      if (!confirm("¿Seguro que deseas eliminar este registro?")) return;

      if (tipo === "gastos") await eliminarGasto(id);
      if (tipo === "ingresos") await eliminarIngreso(id);
      if (tipo === "deudores") await eliminarDeudor(id);

      await mostrarVista(tipo);
    });
  });

    // EVENTO MARCAR DEUDOR COMO PAGADO
  if (tipo === "deudores") {
    divLista.querySelectorAll(".chk-pagado").forEach(chk => {
      chk.addEventListener("change", async () => {
        const id = Number(chk.dataset.id);
        const pagado = chk.checked;

        const deudores = await obtenerDeudores();
        const item = deudores.find(d => d.id === id);

        if (item) {
          await editarDeudor(id, { ...item, pagado });
        }
      });
    });
  }
}


// Categorías en edición
async function mostrarSelectorDeCategoria() {
  const tipo = seccionActual === "gastos" ? "gasto" : "ingreso";
  const listaCategorias = await obtenerCategorias(tipo);

  let listaHTML = `
    <div class="selector-categorias">
      <h3>Selecciona una categoría (${seccionActual})</h3>
      <ul class="lista-categorias">
       ${listaCategorias.map(cat => `
        <li 
          class="opcion-categoria" 
          data-id="${cat.ID_categoria}">
          ${cat.Nombre_categoria}
        </li>`).join("")}
      </ul>
      <button class="btn-nueva-cat">+ Añadir nueva categoría</button>
      <button class="btn-cerrar-cat">Cerrar</button>
    </div>
  `;

  contenido.innerHTML = listaHTML;

  document.querySelectorAll(".opcion-categoria").forEach(item => {
  item.addEventListener("click", () => {

    mostrarFormulario();

    setTimeout(() => {
      const inputCategoria = document.querySelector('.campo-categoria input');

      inputCategoria.value = item.textContent.trim();   
      inputCategoria.dataset.id = item.dataset.id;         
    }, 50);

  });
});


  contenido.querySelector(".btn-nueva-cat")
    .addEventListener("click", mostrarFormularioCategoria);


  contenido.querySelector(".btn-cerrar-cat")
    .addEventListener("click", () => {
      mostrarFormulario();
  });


}

function mostrarFormularioCategoria() {
  const tipoTexto = seccionActual === "gastos" ? "Gasto" : "Ingreso";

  contenido.innerHTML = `
    <div class="formulario-container">
      <span class="cerrar-formulario">&times;</span>
      <h2>Nueva Categoría (${tipoTexto})</h2>

      <form id="form-nueva-categoria">
        <input 
          type="text" 
          placeholder="Nombre de la categoría" 
          required
        >

        <button type="submit">Guardar categoría</button>
      </form>
    </div>
  `;

  // cerrar formulario
  document.querySelector(".cerrar-formulario")
    .addEventListener("click", mostrarSelectorDeCategoria);

  document.getElementById("form-nueva-categoria")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const nombre = e.target.querySelector("input").value.trim();
    if (!nombre) {
      alert("El nombre es obligatorio");
      return;
    }

    const tipo = seccionActual === "gastos" ? "gasto" : "ingreso";

    try {
      const res = await fetch("http://localhost:3000/categorias", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ nombre, tipo })
      });

      const data = await res.json();

      alert("Categoría guardada correctamente ");

      // volver a mostrar selector con la nueva categoría
      mostrarSelectorDeCategoria();

    } catch (error) {
      console.error(error);
      alert("Error al guardar la categoría");
    }
  });

}




// Actualizar color botones
function actualizarBotones(tipoActivo) {
  botonesNavegacion.forEach(btn => btn.classList.remove("active"));
  document.getElementById(`btn-${tipoActivo}`).classList.add("active");
}


// Servidor fetchs

async function agregarGasto(gasto) { const res = await fetch("http://localhost:3000/gastos",{ method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(gasto)}); return await res.json(); }
async function obtenerGastos() { const res = await fetch("http://localhost:3000/gastos"); return await res.json(); }
async function editarGasto(id, gasto) { await fetch(`http://localhost:3000/gastos/${id}`, { method:"PUT", headers:{"Content-Type":"application/json"}, body:JSON.stringify(gasto) }); }
async function eliminarGasto(id) { await fetch(`http://localhost:3000/gastos/${id}`, { method:"DELETE" }); }

async function agregarIngreso(ingreso) {
  await fetch("http://localhost:3000/ingresos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(ingreso)
  });
}
async function obtenerIngresos() {
  const res = await fetch("http://localhost:3000/ingresos");
  return await res.json();
}


async function editarIngreso(id, ingreso) {
  await fetch(`http://localhost:3000/ingresos/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(ingreso)
  });
}
async function eliminarIngreso(id) {
  await fetch(`http://localhost:3000/ingresos/${id}`, {
    method: "DELETE"
  });
}

async function agregarDeudores(deudor) { const res = await fetch("http://localhost:3000/deudores",{ method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(deudor)}); return await res.json(); }
async function obtenerDeudores() { const res = await fetch("http://localhost:3000/deudores"); return await res.json(); }
async function editarDeudor(id, deudor) { await fetch(`http://localhost:3000/deudores/${id}`, { method:"PUT", headers:{"Content-Type":"application/json"}, body:JSON.stringify(deudor) }); }
async function eliminarDeudor(id) { await fetch(`http://localhost:3000/deudores/${id}`, { method:"DELETE" }); }

//CATEGORIAS
async function obtenerCategorias(tipo) {
  const res = await fetch(`http://localhost:3000/categorias?tipo=${tipo}`);
  return await res.json();
}


// Inicial
mostrarVista(seccionActual);
