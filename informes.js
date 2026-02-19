document.getElementById('btn-generar').addEventListener('click', () => {
  const filtro = document.getElementById('filtro-tipo').value;

  if (filtro === 'diario') {
    //  datos de server
    Promise.all([fetch('http://localhost:3000/ingresos'), fetch('http://localhost:3000/gastos')])
      .then(responses => Promise.all(responses.map(r => r.json())))
      .then(([ingresos, gastos]) => {

        // Totales
        const totalIngresos = ingresos.reduce((sum, i) => sum + i.monto, 0);
        const totalGastos = gastos.reduce((sum, g) => sum + g.monto, 0);
        const balance = totalIngresos - totalGastos;

        // Mostrar balance
        const balanceUl = document.getElementById('balance-dia');
        balanceUl.innerHTML = `
          <li><span>Ingresos</span><span>$${totalIngresos}</span></li>
          <li><span>Gastos</span><span>$${totalGastos}</span></li>
          <li><span>Balance</span><span>$${balance}</span></li>
        `;

        // Mostrar movimientos
        const listaUl = document.getElementById('lista-movimientos');
        listaUl.innerHTML = ''; // limpiar
        ingresos.forEach(i => {
          listaUl.innerHTML += `<li><span>${i.descripcion}</span><span>$${i.monto}</span></li>`;
        });
        gastos.forEach(g => {
          listaUl.innerHTML += `<li><span>${g.descripcion}</span><span>$${g.monto}</span></li>`;
        });
      })
      .catch(err => console.error('Error cargando movimientos:', err));
  } else {
    alert('Solo está disponible el informe diario por ahora');
  }
});


