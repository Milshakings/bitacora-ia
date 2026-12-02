"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import "./globals.css";
import { leerClaveBD, guardarClaveBD } from "./lib/db";
import { sintetizarTextoAlgoritmico } from "./lib/nlp-ocr";
import HeaderMetricas from "./components/HeaderMetricas";
import SeccionEvento from "./components/SeccionEvento";
import SeccionMultimedia from "./components/SeccionMultimedia";
import SeccionNotasSintesis from "./components/SeccionNotasSintesis";
import HistorialPanel from "./components/HistorialPanel";

export default function BitacoraIA() {
  const [perfilActivo, setPerfilActivo] = useState("principal");
  const [borradorListo, setBorradorListo] = useState(false);
  const [estadoBorrador, setEstadoBorrador] = useState("");

  const [titulo, setTitulo] = useState("");
  const [expositor, setExpositor] = useState("");
  const [organizacion, setOrganizacion] = useState("");
  const [tipoEvento, setTipoEvento] = useState("Seminario");
  const [areaTematica, setAreaTematica] = useState("IA & Tecnología");
  const [areaPersonalizada, setAreaPersonalizada] = useState("");
  const [fechaEvento, setFechaEvento] = useState(() => new Date().toISOString().slice(0, 16));
  const [ubicacion, setUbicacion] = useState("");
  const [panelistas, setPanelistas] = useState([]);
  const [notasCrudas, setNotasCrudas] = useState("");

  const [fotos, setFotos] = useState([]);
  const [estrellas, setEstrellas] = useState(0);
  const [valoracion, setValoracion] = useState(null);
  const [opinion, setOpinion] = useState("");

  const [resultadoExperto, setResultadoExperto] = useState(null);
  const [cargandoIA, setCargandoIA] = useState(false);
  const [cargandoGPS, setCargandoGPS] = useState(false);

  const [historial, setHistorial] = useState([]);
  const [metricasValidacion, setMetricasValidacion] = useState({
    fotosProcesadasOCR: 0,
    busquedasLinkedin: 0,
    bitacorasCreadas: 0
  });

  const claves =
    perfilActivo === "principal"
      ? { historial: "historial", borrador: "borrador", metricas: "metricas_validacion" }
      : { historial: "historial_demo", borrador: "borrador_demo", metricas: "metricas_validacion_demo" };

  const estadoActualRef = useRef({});
  estadoActualRef.current = {
    claveBorrador: claves.borrador,
    datos: {
      titulo,
      expositor,
      organizacion,
      tipoEvento,
      areaTematica,
      areaPersonalizada,
      fechaEvento,
      ubicacion,
      panelistas,
      notasCrudas,
      fotos,
      estrellas,
      valoracion,
      opinion,
      actualizadoEn: Date.now()
    }
  };

  const persistirBorradorAhora = useCallback(async () => {
    const { claveBorrador, datos } = estadoActualRef.current;
    if (!claveBorrador) return;

    await guardarClaveBD(claveBorrador, datos);

    try {
      const { fotos: _ignorarFotos, ...soloTexto } = datos;
      localStorage.setItem(`respaldo_texto_${claveBorrador}`, JSON.stringify(soloTexto));
    } catch {
      // Ignorar si localStorage está restringido
    }

    setEstadoBorrador("💾 Borrador y fotos respaldados");
  }, []);

  useEffect(() => {
    let cancelado = false;
    setBorradorListo(false);

    async function cargarPerfil() {
      const hist = await leerClaveBD(claves.historial, []);
      const met = await leerClaveBD(claves.metricas, {
        fotosProcesadasOCR: 0,
        busquedasLinkedin: 0,
        bitacorasCreadas: 0
      });
      let draft = await leerClaveBD(claves.borrador, null);

      if (!draft) {
        try {
          const textoRespaldo = localStorage.getItem(`respaldo_texto_${claves.borrador}`);
          if (textoRespaldo) draft = JSON.parse(textoRespaldo);
        } catch {
          draft = null;
        }
      }

      if (cancelado) return;

      setHistorial(Array.isArray(hist) ? hist : []);
      setMetricasValidacion(
        met || { fotosProcesadasOCR: 0, busquedasLinkedin: 0, bitacorasCreadas: 0 }
      );

      setTitulo(draft?.titulo || "");
      setExpositor(draft?.expositor || "");
      setOrganizacion(draft?.organizacion || "");
      setTipoEvento(draft?.tipoEvento || "Seminario");
      setAreaTematica(draft?.areaTematica || "IA & Tecnología");
      setAreaPersonalizada(draft?.areaPersonalizada || "");
      setFechaEvento(draft?.fechaEvento || new Date().toISOString().slice(0, 16));
      setUbicacion(draft?.ubicacion || "");
      setPanelistas(Array.isArray(draft?.panelistas) ? draft.panelistas :
