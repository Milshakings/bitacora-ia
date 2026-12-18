"use client";

function construirHTMLEjecutivo(entrada) {
  const puntosHTML = (entrada.puntosClave || [])
    .map((p) => `<li style="margin-bottom:4px;">${p}</li>`)
    .join("");

  const metricasHTML = (entrada.datosMetricas || [])
    .map((m) => `<li style="margin-bottom:4px;">${m}</li>`)
    .join("");

  const tareasHTML = (entrada.tareas || [])
    .map((t) => `<li style="margin-bottom:4px;">☐ ${t}</li>`)
    .join("");

  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="utf-8" />
      <title>Minuta - ${entrada.titulo || "Bitácora IA"}</title>
      <style>
        body { font-family: Arial, sans-serif; color: #1e293b; max-width: 800px; margin: 0 auto; padding: 24px; line-height: 1.5; }
        h1 { color: #0f172a; font-size: 22px; margin-bottom: 4px; border-bottom: 2px solid #4f46e5; padding-bottom: 8px; }
        h2 { color: #334155; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 20px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; }
        .meta { background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px 16px; border-radius: 6px; font-size: 13px; margin-top: 12px; }
        .meta p { margin: 4px 0; }
        .resumen { background: #eef2ff; border-left: 4px solid #4f46e5; padding: 12px 16px; font-size: 14px; margin-top: 12px; }
        ul { margin: 8px 0 0 18px; padding: 0; font-size: 13px; }
        .footer { margin-top: 32px; font-size: 11px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 8px; text-align: center; }
        @media print { body { padding: 0; } }
      </style>
    </head>
    <body>
      <h1>📓 ${entrada.titulo || "Minuta de Evento"}</h1>
      <div class="meta">
        <p><strong>Expositor / Panelista:</strong> ${entrada.expositor || "No especificado"}</p>
        <p><strong>Organización:</strong> ${entrada.organizacion || "No especificada"}</p>
        <p><strong>Tipo / Área:</strong> ${entrada.tipo || "Seminario"} · ${entrada.area || "General"}</p>
        <p><strong>Fecha:</strong> ${entrada.fecha || new Date().toLocaleString("es-CL")}</p>
        <p><strong>Ubicación:</strong> ${entrada.ubicacion || "No registrada"}</p>
      </div>

      <h2>Resumen Ejecutivo</h2>
      <div class="resumen">${entrada.resumen || "Sin resumen generado."}</div>

      ${puntosHTML ? `<h2>Conceptos y Puntos Clave</h2><ul>${puntosHTML}</ul>` : ""}
      ${metricasHTML ? `<h2>Datos, Cifras y Umbrales</h2><ul>${metricasHTML}</ul>` : ""}
      ${tareasHTML ? `<h2>Acciones Sugeridas / Seguimiento</h2><ul>${tareasHTML}</ul>` : ""}

      <div class="footer">
        Generado localmente con Bitácora IA · Procesamiento 100% Offline &amp; Privacy-First (Zero Cloud Exposure)
      </div>
    </body>
    </html>
  `;
}

export function exportarMinutaWord(entrada) {
  const html = construirHTMLEjecutivo(entrada);
  const blob = new Blob(["\ufeff", html], {
    type: "application/msword;charset=utf-8"
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const nombreLimpio = (entrada.titulo || "minuta")
    .toLowerCase()
    .replace(/[^a-z0-9áéíóúñ]+/gi, "_")
    .slice(0, 40);
  a.href = url;
  a.download = `bitacora_${nombreLimpio}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportarMinutaPDF(entrada) {
  const html = construirHTMLEjecutivo(entrada);
  const ventana = window.open("", "_blank", "width=850,height=900");
  if (!ventana) {
    alert("Permite las ventanas emergentes para generar el PDF.");
    return;
  }
  ventana.document.open();
  ventana.document.write(html);
  ventana.document.close();
  ventana.focus();
  setTimeout(() => {
    ventana.print();
  }, 250);
}
