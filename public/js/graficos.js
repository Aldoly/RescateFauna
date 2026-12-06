// Gráficos sencillos hechos con HTML y SVG (sin librerías)
const Graficos = {
  COLORES_ESTADO: {
    pendiente: '#B5462F',
    asignado: '#C08A2E',
    'en traslado': '#A47148',
    'en centro': '#7E9A5B',
    cerrado: '#2F6B3F'
  },
  MESES: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],

  // Tarjeta con ícono, número y texto
  kpi(nombreIcono, numero, texto, color = 'verde') {
    return `<div class="kpi">
      <span class="kpi-icono ${color}" aria-hidden="true">${icono(nombreIcono, 24)}</span>
      <div><strong class="kpi-numero">${Number(numero || 0).toLocaleString('es-CR')}</strong><span class="kpi-texto">${esc(texto)}</span></div>
    </div>`;
  },

  // Barras horizontales: [{ nombre, total }]
  barras(lista, clase = '') {
    if (!lista.length) return '<p class="vacio">Todavía no hay datos.</p>';
    const max = Math.max(1, ...lista.map((x) => x.total));
    return `<ul class="barras ${clase}">${lista.map((x) => `
      <li><div class="barra-etiqueta"><span>${esc(x.nombre || 'sin dato')}</span><strong>${x.total}</strong></div>
      <div class="barra-fondo"><div class="barra-relleno" style="width:${(x.total / max) * 100}%"></div></div></li>`).join('')}</ul>`;
  },

  // Gráfico de dona: [{ _id: estado, total }]
  dona(lista) {
    const total = lista.reduce((s, x) => s + x.total, 0);
    if (!total) return '<p class="vacio">Todavía no hay reportes.</p>';
    let acumulado = 0;
    const partes = lista.map((x) => {
      const color = this.COLORES_ESTADO[x._id] || '#8C9A86';
      const desde = (acumulado / total) * 100;
      acumulado += x.total;
      return `${color} ${desde}% ${(acumulado / total) * 100}%`;
    });
    return `<div class="dona-envoltura">
      <div class="dona" style="background:conic-gradient(${partes.join(',')})" role="img"
        aria-label="${esc(lista.map((x) => `${x._id}: ${x.total}`).join(', '))}">
        <div class="dona-centro"><strong>${total}</strong><span>reportes</span></div>
      </div>
      <ul class="leyenda-dona">${lista.map((x) => `
        <li><i style="background:${this.COLORES_ESTADO[x._id] || '#8C9A86'}"></i>${esc(x._id)}<strong>${Math.round((x.total / total) * 100)}%</strong></li>`).join('')}</ul>
    </div>`;
  },

  // Líneas por mes: [{ _id: { anio, mes }, total, cerrados }]
  lineas(porMes) {
    // Arma los últimos 6 meses aunque alguno no tenga reportes
    const meses = [];
    const hoy = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
      const dato = porMes.find((m) => m._id.anio === d.getFullYear() && m._id.mes === d.getMonth() + 1);
      meses.push({ etiqueta: this.MESES[d.getMonth()], total: dato?.total || 0, cerrados: dato?.cerrados || 0 });
    }
    const W = 600, H = 220, izq = 34, der = 16, arriba = 16, abajo = 30;
    const max = Math.max(4, ...meses.map((m) => m.total));
    const paso = (W - izq - der) / (meses.length - 1);
    const x = (i) => izq + i * paso;
    const y = (v) => arriba + (H - arriba - abajo) * (1 - v / max);
    const linea = (campo) => meses.map((m, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(m[campo]).toFixed(1)}`).join(' ');
    const area = `${linea('total')} L${x(meses.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;
    const guias = [0, 0.5, 1].map((f) => Math.round(max * f));

    return `<svg class="grafico-lineas" viewBox="0 0 ${W} ${H}" role="img"
      aria-label="Reportes por mes: ${meses.map((m) => `${m.etiqueta} ${m.total}`).join(', ')}">
      <defs><linearGradient id="relleno" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2F6B3F" stop-opacity=".28"/><stop offset="1" stop-color="#2F6B3F" stop-opacity="0"/>
      </linearGradient></defs>
      ${guias.map((g) => `<line x1="${izq}" x2="${W - der}" y1="${y(g)}" y2="${y(g)}" stroke="#DCE3D2"/>
        <text x="${izq - 8}" y="${y(g) + 4}" text-anchor="end" class="eje">${g}</text>`).join('')}
      <path d="${area}" fill="url(#relleno)"/>
      <path d="${linea('total')}" fill="none" stroke="#2F6B3F" stroke-width="3" stroke-linejoin="round"/>
      <path d="${linea('cerrados')}" fill="none" stroke="#A47148" stroke-width="2.5" stroke-dasharray="6 5"/>
      ${meses.map((m, i) => `<circle cx="${x(i)}" cy="${y(m.total)}" r="4.5" fill="#fff" stroke="#2F6B3F" stroke-width="2.5"><title>${m.etiqueta}: ${m.total} reportes</title></circle>
        <text x="${x(i)}" y="${H - 8}" text-anchor="middle" class="eje">${m.etiqueta}</text>`).join('')}
    </svg>
    <div class="leyenda"><span><i class="punto-leyenda" style="background:#2F6B3F"></i>Reportes</span>
      <span><i class="punto-leyenda" style="background:#A47148"></i>Cerrados</span></div>`;
  }
};
