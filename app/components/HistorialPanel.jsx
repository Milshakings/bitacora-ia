"use client";

import React, { useState } from "react";
import { exportarMinutaWord, exportarMinutaPDF } from "../lib/exportar";

export default function HistorialPanel({
  perfilActivo,
  historial = [],
  onActualizarHistorial,
  onExportarWord,
  onExportarPDF
}) {
  const [filtro, setFiltro] = useState("");

  const handleWord = (item) => {
    if (typeof onExportarWord === "function") return onExportarWord(item);
    return exportarMinutaWord(item);
  };

  const handlePDF = (item) => {
    if (typeof onExportarPDF === "function") return onExportarPDF(item);
    return exportarMinutaPDF(item);
  };

  const eliminarEntrada = async (id) => {
    const filtrados = historial.filter((item) => item.id !== id);
    await onActualizarHistorial(filtrados);
  };

  const itemsFiltrados = historial.filter((item) => {
    if (!filtro.trim()) return true;
    const q = filtro.toLowerCase();
    return (
      (item.titulo || "").toLowerCase().includes(q) ||
      (item.expositor || "").toLowerCase().includes(q) ||
      (item.area || "").toLowerCase().includes(q)
    );
  });

  return (
    <aside className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4 h-fit">
      <div className="flex justify-between items-center border-b border-slate-100 pb-3">
        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <span>🗂️</span> Historial ({historial.length})
        </h2>
        <span className="text-[11px] font-semibold text-slate-400 uppercase">
          {perfilActivo === "principal" ? "Principal" : "Demo"}
        </span>
      </div>

      <input
        type="text"
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
        placeholder="Buscar por título, expositor o área..."
        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
      />

      {itemsFiltrados.length === 0 ? (
        <p className="text-xs text-slate-400 py-6 text-center">
          No hay bitácoras guardadas todavía.
        </p>
      ) : (
        <div className="space-y-3 max-h-[75vh] overflow-y-auto pr-1">
          {itemsFiltrados.map((item) => (
            <article
              key={item.id}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{item.titulo}</h3>
                  <p className="text-[11px] text-slate-500">
                    {item.fecha} · {item.area || "General"}
                  </p>
                  {item.expositor && item.expositor !== "No especificado" && (
                    <p className="text-[11px] text-slate-600">{item.expositor}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => eliminarEntrada(item.id)}
                  className="text-xs text-slate-400 hover:text-rose-600"
                  title="Eliminar registro"
                >
                  ✕
                </button>
              </div>

              {item.resumen && (
                <p className="text-xs text-slate-700 line-clamp-3">{item.resumen}</p>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleWord(item)}
                  className="text-[11px] bg-blue-50 hover:bg-blue-100 text-blue-700 px-2.5 py-1 rounded-lg font-semibold border border-blue-200 transition"
                >
                  📄 Word (.doc)
                </button>
                <button
                  type="button"
                  onClick={() => handlePDF(item)}
                  className="text-[11px] bg-rose-50 hover:bg-rose-100 text-rose-700 px-2.5 py-1 rounded-lg font-semibold border border-rose-200 transition"
                >
                  🖨️ PDF
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </aside>
  );
}
