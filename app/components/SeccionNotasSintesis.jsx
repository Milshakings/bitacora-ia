"use client";

import React from "react";

export default function SeccionNotasSintesis({
  notasCrudas,
  setNotasCrudas,
  estrellas,
  setEstrellas,
  valoracion,
  setValoracion,
  opinion,
  setOpinion,
  resultadoExperto,
  cargandoIA,
  onSintetizar,
  onGuardar,
  onExportarWord,
  onExportarPDF
}) {
  return (
    <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-5">
      <div className="flex justify-between items-center border-b border-slate-100 pb-3">
        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <span>✍️</span> Notas, Síntesis y Cierre
        </h2>
        <span className="text-[11px] text-slate-400">Edición local sin nube</span>
      </div>

      <div>
        <label
          htmlFor="textarea-notas"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
        >
          Apuntes en vivo / OCR
        </label>
        <textarea
          id="textarea-notas"
          rows={7}
          value={notasCrudas}
          onChange={(e) => setNotasCrudas(e.target.value)}
          placeholder="Escribe ideas, acuerdos, cifras o pega el texto extraído de las diapositivas..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Valoración rápida */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
        <div>
          <span className="block text-xs font-semibold text-slate-600 mb-1.5">Calificación</span>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setEstrellas(n)}
                className={`text-xl leading-none transition ${
                  n <= estrellas ? "text-amber-400" : "text-slate-300 hover:text-amber-200"
                }`}
                aria-label={`${n} estrellas`}
              >
                ★
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-slate-600 mb-1.5">Utilidad</span>
          <div className="flex gap-2">
            {["Alta", "Media", "Baja"].map((nivel) => (
              <button
                key={nivel}
                type="button"
                onClick={() => setValoracion(nivel)}
                className={`text-xs px-3 py-1 rounded-lg font-semibold border transition ${
                  valoracion === nivel
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-slate-600 border-slate-300 hover:bg-slate-100"
                }`}
              >
                {nivel}
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-2">
          <input
            type="text"
            value={opinion}
            onChange={(e) => setOpinion(e.target.value)}
            placeholder="Comentario breve o conclusión personal..."
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-800 bg-white focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Acciones principales */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onSintetizar}
          disabled={cargandoIA}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-bold transition"
        >
          {cargandoIA ? "⏳ Sintetizando..." : "⚡ Sintetizar"}
        </button>

        <button
          type="button"
          onClick={onGuardar}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition"
        >
          💾 Guardar en Historial
        </button>
      </div>

      {/* Resultado de síntesis + exportación */}
      {resultadoExperto && (
        <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap justify-between items-start gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                Síntesis Generada
              </span>
              <p className="text-sm font-semibold text-slate-900 mt-1">
                {resultadoExperto.resumen}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onExportarWord}
                className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg font-semibold transition"
              >
                📄 Descargar Word (.doc)
              </button>
              <button
                type="button"
                onClick={onExportarPDF}
                className="text-xs bg-rose-600 hover:bg-rose-500 text-white px-3 py-1.5 rounded-lg font-semibold transition"
              >
                🖨️ Exportar PDF
              </button>
            </div>
          </div>

          {resultadoExperto.puntosClave?.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-600 mb-1">Puntos clave</h4>
              <ul className="list-disc list-inside text-xs text-slate-700 space-y-1">
                {resultadoExperto.puntosClave.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {resultadoExperto.datosYMetricas?.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-600 mb-1">Datos y métricas</h4>
              <ul className="list-disc list-inside text-xs text-slate-700 space-y-1">
                {resultadoExperto.datosYMetricas.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {resultadoExperto.accionesSugeridas?.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-600 mb-1">Acciones sugeridas</h4>
              <ul className="list-disc list-inside text-xs text-slate-700 space-y-1">
                {resultadoExperto.accionesSugeridas.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
