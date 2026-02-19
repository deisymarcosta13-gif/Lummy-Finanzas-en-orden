const express = require("express");
const cors = require("cors");
const db = require("./db");

db.query("SELECT 1", (err) => {
  if (err) {
    console.error("Error probando conexión:", err);
  } else {
    console.log("Prueba de conexión a MySQL OK");
  }
});

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// --------------------
// Datos en memoria
// --------------------

let gastos = [];
let deudores = [];
let ingresos = [];

// IDs únicos
let nextGastoId = 1;
let nextDeudorId = 1;
let nextIngresoId = 1;

const session = require("express-session");

app.use(session({
  secret: "lummy-secreto",
  resave: false,
  saveUninitialized: false
}));


// Ruta de prueba
app.get("/", (req, res) => res.send("Servidor funcionando correctamente"));

// REGISTRO USUARIOS
app.post("/register", (req, res) => {
  const { nombre, correo, contrasena, confirmarContrasena } = req.body;

  if (!nombre || !correo || !contrasena || !confirmarContrasena) {
    return res.status(400).json({ mensaje: "Todos los campos son obligatorios" });
  }

  if (contrasena !== confirmarContrasena) {
    return res.status(400).json({ mensaje: "Las contraseñas no coinciden" });
  }

  // Verificar si el correo ya existe
  const sqlBuscar = "SELECT * FROM usuarios WHERE Correo = ?";

  db.query(sqlBuscar, [correo], (err, resultados) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: "Error del servidor" });
    }

    if (resultados.length > 0) {
      return res.status(400).json({ mensaje: "El correo ya está registrado" });
    }

    // Insertar usuario
    const sqlInsertar = `
      INSERT INTO usuarios (Nombre, Correo, Contrasena, Fecha_registro)
      VALUES (?, ?, ?, CURDATE())
      `;


    db.query(sqlInsertar, [nombre, correo, contrasena], (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ mensaje: "Error al registrar usuario" });
      }

      res.status(201).json({ mensaje: "Usuario registrado exitosamente" });
    });
  });
});

//LOGIN 

app.post("/login", (req, res) => {
  const { correo, contrasena } = req.body;

  const sql = "SELECT * FROM usuarios WHERE Correo = ? AND Contrasena = ?";

  db.query(sql, [correo, contrasena], (err, resultados) => {
    if (err) return res.status(500).json({ mensaje: "Error del servidor" });
    if (resultados.length === 0)
      return res.status(401).json({ mensaje: "Correo o contraseña incorrectos" });

    //GUARDA LA SESIÓN
    req.session.usuario = {
      id: resultados[0].ID_usuarios,
      nombre: resultados[0].Nombre,
      correo: resultados[0].Correo
    };

    res.json({ mensaje: "Login exitoso" });
  });
});

//CATEGORIAS
app.get("/categorias", (req, res) => {
  const { tipo } = req.query;
  const idUsuario = 1; // luego lo cambiamos cuando tengas login real

  const sql = `
    SELECT c.ID_categoria, c.Nombre_categoria
    FROM categorias c
    JOIN tipo_categoria t ON c.ID_tipo_categoria = t.ID_tipo_categoria
    WHERE t.Nombre = ?
      AND (c.ID_usuarios IS NULL OR c.ID_usuarios = ?)
    ORDER BY c.Nombre_categoria
  `;

  db.query(sql, [tipo, idUsuario], (err, resultados) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: "Error al obtener categorías" });
    }

    res.json(resultados);
  });
});

// Crear nueva categoria 
// CREAR CATEGORIA
app.post("/categorias", (req, res) => {
  const { nombre, tipo } = req.body;
  const idUsuario = 1; // luego será dinámico

  if (!nombre || !tipo) {
    return res.status(400).json({ mensaje: "Faltan datos" });
  }

  // 1. Buscar el ID del tipo (gasto / ingreso)
  const sqlTipo = `
    SELECT ID_tipo_categoria 
    FROM tipo_categoria 
    WHERE Nombre = ?
  `;

  db.query(sqlTipo, [tipo], (err, resultadoTipo) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: "Error buscando tipo" });
    }

    if (resultadoTipo.length === 0) {
      return res.status(400).json({ mensaje: "Tipo no válido" });
    }

    const idTipo = resultadoTipo[0].ID_tipo_categoria;

    // 2. Insertar categoría
    const sqlInsert = `
      INSERT INTO categorias (Nombre_categoria, ID_tipo_categoria, ID_usuarios)
      VALUES (?, ?, ?)
    `;

    db.query(sqlInsert, [nombre, idTipo, idUsuario], (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ mensaje: "Error al guardar categoría" });
      }

      res.json({ mensaje: "Categoría creada correctamente" });
    });
  });
});


// INGRESOS

//Agregar
app.post("/ingresos", (req, res) => {
  const nuevoIngreso = { id: nextIngresoId++, ...req.body };
  ingresos.push(nuevoIngreso);
  res.status(201).json({
    mensaje: "Ingreso agregado correctamente",
    data: nuevoIngreso
  });
});


//ver
app.get("/ingresos", (req, res) => {
  res.json(ingresos);
});

//editar 
app.put("/ingresos/:id", (req, res) => {
  const id = parseInt(req.params.id);
  let ingresoActualizado = null;

  ingresos = ingresos.map(i => {
    if (i.id === id) {
      ingresoActualizado = { ...i, ...req.body };
      return ingresoActualizado;
    }
    return i;
  });

  if (!ingresoActualizado)
    return res.status(404).json({ mensaje: "Ingreso no encontrado" });

  res.json({
    mensaje: "Ingreso actualizado correctamente",
    data: ingresoActualizado
  });
});

//borrar

app.delete("/ingresos/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = ingresos.findIndex(i => i.id === id);

  if (index >= 0) {
    ingresos.splice(index, 1);
    res.json({ mensaje: "Ingreso eliminado correctamente" });
  } else {
    res.status(404).json({ mensaje: "Ingreso no encontrado" });
  }
});


// GASTOS
app.post("/gastos", (req, res) => {
  const nuevoGasto = { id: nextGastoId++, ...req.body };
  gastos.push(nuevoGasto);
  res.status(201).json({ mensaje: "Gasto agregado correctamente", data: nuevoGasto });
});

app.get("/gastos", (req, res) => res.json(gastos));

app.put("/gastos/:id", (req, res) => {
  const id = parseInt(req.params.id);
  let gastoActualizado = null;

  gastos = gastos.map(g => {
    if (g.id === id) {
      gastoActualizado = { ...g, ...req.body };
      return gastoActualizado;
    }
    return g;
  });

  if (!gastoActualizado) return res.status(404).json({ mensaje: "Gasto no encontrado" });
  res.json({ mensaje: "Gasto actualizado correctamente", data: gastoActualizado });
});

app.delete("/gastos/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = gastos.findIndex(g => g.id === id);

  if (index >= 0) {
    gastos.splice(index, 1);
    res.json({ mensaje: "Gasto eliminado correctamente" });
  } else {
    res.status(404).json({ mensaje: "Gasto no encontrado" });
  }
});

// DEUDORES
app.post("/deudores", (req, res) => {
  const nuevoDeudor = { id: nextDeudorId++, ...req.body };
  deudores.push(nuevoDeudor);
  res.status(201).json({ mensaje: "Deudor agregado correctamente", data: nuevoDeudor });
});

app.get("/deudores", (req, res) => res.json(deudores));

app.put("/deudores/:id", (req, res) => {
  const id = parseInt(req.params.id);
  let deudorActualizado = null;

  deudores = deudores.map(d => {
    if (d.id === id) {
      deudorActualizado = { ...d, ...req.body };
      return deudorActualizado;
    }
    return d;
  });

  if (!deudorActualizado) return res.status(404).json({ mensaje: "Deudor no encontrado" });
  res.json({ mensaje: "Deudor actualizado correctamente", data: deudorActualizado });
});

app.delete("/deudores/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = deudores.findIndex(d => d.id === id);

  if (index >= 0) {
    deudores.splice(index, 1);
    res.json({ mensaje: "Deudor eliminado correctamente" });
  } else {
    res.status(404).json({ mensaje: "Deudor no encontrado" });
  }
});

//INFORMES
//traer movimientos de ingresos y gastos
app.get('/movimientos', (req, res) => {
  res.json({ ingresos, gastos }); // tus arreglos
});



// --------------------
// Iniciar servidor
// --------------------
app.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));
