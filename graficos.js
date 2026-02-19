let ingresos = [];
let gastos = [];

// Traer datos del servidor fechs
async function cargarDatos() {
  const resIngresos = await fetch('http://localhost:3000/ingresos');
  ingresos = await resIngresos.json();

  const resGastos = await fetch('http://localhost:3000/gastos');
  gastos = await resGastos.json();

  generarGrafico(); // Generar gráfico apenas cargamos los datos
}

function filtrarDatos(periodo, tipo) {
  const hoy = new Date();
  let datos = tipo === 'ingresos' ? ingresos : gastos;

  return datos.filter(item => {
    const fecha = new Date(item.fecha);

    if (periodo === 'diario') {
      return fecha.toDateString() === hoy.toDateString();
    } else if (periodo === 'semanal') {
      const inicioSemana = new Date(hoy);
      inicioSemana.setDate(hoy.getDate() - hoy.getDay()); // domingo
      const finSemana = new Date(inicioSemana);
      finSemana.setDate(inicioSemana.getDate() + 6); // sábado
      return fecha >= inicioSemana && fecha <= finSemana;
    } else if (periodo === 'mensual') {
      return fecha.getMonth() === hoy.getMonth() && fecha.getFullYear() === hoy.getFullYear();
    }
    return false;
  });
}

function generarGrafico() {
  const periodo = document.getElementById('periodo').value;
  const tipo = document.getElementById('tipo').value;

  const datosFiltrados = filtrarDatos(periodo, tipo);

  // Agrupar por categorías
  const categorias = {};
  datosFiltrados.forEach(item => {
    if (!categorias[item.categoria]) categorias[item.categoria] = 0;
    categorias[item.categoria] += item.monto;
  });

  const labels = Object.keys(categorias);
  const valores = Object.values(categorias);

  // Resumen
  if (valores.length > 0) {
    const maxIndex = valores.indexOf(Math.max(...valores));
    const minIndex = valores.indexOf(Math.min(...valores));
    document.getElementById('resumenCategorias').innerText =
      `Categoría más usada: ${labels[maxIndex]} - ${valores[maxIndex]}$\n` +
      `Categoría menos usada: ${labels[minIndex]} - ${valores[minIndex]}$`;
  } else {
    document.getElementById('resumenCategorias').innerText = 'No hay datos para este período.';
  }

  // Crear gráfico
  const ctx = document.getElementById('graficoCategorias').getContext('2d');
  if (window.grafico) window.grafico.destroy();

  window.grafico = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: labels,
      datasets: [{
        data: valores,
        backgroundColor: [
           '#7F00FF','#00BFFF', '#3CB371','#20B2AA', '#9370DB' ]
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'bottom' } }
    }
  });
}

document.getElementById('periodo').addEventListener('change', generarGrafico);
document.getElementById('tipo').addEventListener('change', generarGrafico);

window.addEventListener('load', cargarDatos); // trae datos al cargar la página
