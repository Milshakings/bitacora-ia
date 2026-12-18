"use client";

import { createWorker } from "tesseract.js";

export function preprocesarImagenParaOCR(base64Str, maxWidth = 1800) {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      let width = img.width;
      let height = img.height;

      if (width > 0 && width < 1200) {
        const factor = 1200 / width;
        width = Math.round(width * factor);
        height = Math.round(height * factor);
      } else if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, width, height);

      const imgData = ctx.getImageData(0, 0, width, height);
      const data = imgData.data;

      const contraste = 1.16;
      const brillo = 10;
      const factorContraste =
        (259 * (contraste * 100 + 255)) / (255 * (259 - contraste * 100));

      for (let i = 0; i < data.length; i += 4) {
        const gris = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        const ajustado = Math.max(
          0,
          Math.min(255, factorContraste * (gris - 128) + 128 + brillo)
        );
        data[i] = ajustado;
        data[i + 1] = ajustado;
        data[i + 2] = ajustado;
      }

      ctx.putImageData(imgData, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
  });
}

export function comprimirImagen(base64Str, maxWidth = 1200, quality = 0.85) {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
  });
}

const PALABRAS_CON_N_REAL = new Set([
  "año", "años", "español", "española", "españoles", "campaña", "campañas",
  "mañana", "pequeño", "pequeña", "pequeños", "pequeñas", "tamaño", "tamaños",
  "señal", "señales", "compañía", "compañías", "diseño", "diseños",
  "estrategia", "ingeniería", "compañero", "compañera", "enseñanza",
  "cañón", "daño", "daños", "sueño", "sueños", "niño", "niña", "niños", "niñas"
]);

function corregirAporOyLLporN(texto) {
  let salida = texto
    .replace(/\beña\b/gi, (m) => (m[0] === m[0].toUpperCase() ? "Ella" : "ella"))
    .replace(/\beñas\b/gi, (m) => (m[0] === m[0].toUpperCase() ? "Ellas" : "ellas"))
    .replace(/\beño\b/gi, (m) => (m[0] === m[0].toUpperCase() ? "Ello" : "ello"))
    .replace(/\beños\b/gi, (m) => (m[0] === m[0].toUpperCase() ? "Ellos" : "ellos"))
    .replace(/\bañí\b/gi, (m) => (m[0] === m[0].toUpperCase() ? "Allí" : "allí"))
    .replace(/\bañá\b/gi, (m) => (m[0] === m[0].toUpperCase() ? "Allá" : "allá"))
    .replace(/([a-záéíóú])ñ([a-záéíóú])/gi, (match, antes, despues, offset, str) => {
      const inicio = str.slice(0, offset + 1).search(/[a-záéíóúñ]+$/i);
      const finMatch = str.slice(offset + 1).match(/^[a-záéíóúñ]+/i);
      const palabraCompleta = (
        (inicio >= 0 ? str.slice(offset + 1 - (str.slice(0, offset + 1).length - inicio), offset + 1) : "") +
        "ñ" +
        (finMatch ? finMatch[0] : "")
      ).toLowerCase();

      if (PALABRAS_CON_N_REAL.has(palabraCompleta)) {
        return match;
      }
      if (palabraCompleta.endsWith("roño") || palabraCompleta.endsWith("roñlo")) {
        return antes + "ll" + despues;
      }
      return match;
    });

  const reemplazosPuntuales = [
    [/\bhisrico\b/gi, (m) => (m[0] === "H" ? "Hídrico" : "hídrico")],
    [/\bsobisetracci[oó]n\b/gi, (m) => (m[0] === "S" ? "Sobreextracción" : "sobreextracción")],
    [/\bsobreentracei[oó]n\b/gi, (m) => (m[0] === "S" ? "Sobreextracción" : "sobreextracción")],
    [/\bsobreextracei[oó]n\b/gi, (m) => (m[0] === "S" ? "Sobreextracción" : "sobreextracción")],
    [/\baguo\b/gi, (m) => (m[0] === "A" ? "Agua" : "agua")],
    [/\bequilbrio\b/gi, (m) => (m[0] === "E" ? "Equilibrio" : "equilibrio")],
    [/\bequiibrio\b/gi, (m) => (m[0] === "E" ? "Equilibrio" : "equilibrio")],
    [/\bhirogeol[oó]g[ci]?o\b/gi, (m) => (m[0] === "H" ? "Hidrogeológico" : "hidrogeológico")],
    [/\bevgo\s+formulado\b/gi, "Riesgo formulado"],
    [/\bmvlomenta\b/gi, "implementa"],
    [/\bsbap\b/gi, "SBAP"],
    [/\bporo\b/gi, "para"],
    [/\bpor\s+lo\s+monos\b/gi, "por lo menos"],
    [/\bdesorrollo\b/gi, (m) => (m[0] === "D" ? "Desarrollo" : "desarrollo")],
    [/\bdesorrollos\b/gi, (m) => (m[0] === "D" ? "Desarrollos" : "desarrollos")],
    [/\bimpocto\b/gi, (m) => (m[0] === "I" ? "Impacto" : "impacto")],
    [/\bmercodo\b/gi, (m) => (m[0] === "M" ? "Mercado" : "mercado")],
    [/\bplon\b/gi, (m) => (m[0] === "P" ? "Plan" : "plan")],
    [/\bdotos\b/gi, (m) => (m[0] === "D" ? "Datos" : "datos")],
    [/\bvolor\b/gi, (m) => (m[0] === "V" ? "Valor" : "valor")],
    [/\bmos\b/gi, (m) => (m[0] === "M" ? "Más" : "más")]
  ];

  for (const [patron, reemplazo] of reemplazosPuntuales) {
    salida = salida.replace(patron, reemplazo);
  }

  return salida;
}

function limpiarRuidoOCR(texto) {
  const base = texto
    .replace(/([a-záéíóúñ])\|([a-záéíóúñ])/gi, "$1l$2")
    .replace(/([a-záéíóúñ])\|/g, "$1l")
    .replace(/\|([a-záéíóúñ])/g, "l$1")
    .replace(/([a-záéíóúñ])1([a-záéíóúñ])/g, "$1l$2")
    .replace(/[©®™~`]/g, "")
    .replace(/[^\S\r\n]+/g, " ")
    .split("\n")
    .map((linea) => linea.trim())
    .filter((linea) => linea.length >= 3 || /^[A-Z0-9%$]$/.test(linea))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return corregirAporOyLLporN(base);
}

export async function ejecutarOCRLocal(imageSrc) {
  const imagenOptimizada = await preprocesarImagenParaOCR(imageSrc, 1800);
  const worker = await createWorker("spa");
  await worker.setParameters({
    tessedit_pageseg_mode: "3",
    preserve_interword_spaces: "1",
    user_defined_dpi: "300"
  });
  const ret = await worker.recognize(imagenOptimizada);
  const crudo = ret.data.text ? ret.data.text.trim() : "";
  const confianza = Math.round(ret.data.confidence || 0);
  await worker.terminate();

  const textoLimpio = limpiarRuidoOCR(crudo);
  if (confianza > 0 && confianza < 65) {
    return `⚠️ [Nitidez ${confianza}% — revisa o acerca la toma]\n${textoLimpio}`;
  }
  return textoLimpio;
}

export function sintetizarTextoAlgoritmico(textoOriginal, area = "General") {
  if (!textoOriginal || !textoOriginal.trim()) {
    return {
      resumen: `Registro de evento [${area}]: Sin notas adicionales.`,
      puntosClave: ["No se ingresaron notas textuales para analizar."],
      datosYMetricas: [],
      accionesSugeridas: ["Agregar notas o apuntes clave de la charla."]
    };
  }

  const textoPrecorregido = corregirAporOyLLporN(textoOriginal);

  const textoLimpio = textoPrecorregido
    .replace(/\*\*|__|\*|_|>\s*💡\s*/g, "")
    .replace(/-\s*\[\s*[xX ]?\s*\]/g, "");

  const stopwords = new Set([
    "de", "la", "que", "el", "en", "y", "a", "los", "del", "se", "las", "por", "un", "para", "con", "no", "una",
    "su", "al", "lo", "como", "más", "pero", "sus", "le", "ya", "o", "este", "sí", "porque", "esta", "entre"
  ]);

  const oraciones = textoLimpio
    .split(/[\n.]+|\b(?=[A-Z][a-z])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3);

  if (oraciones.length === 0) {
    return {
      resumen: textoLimpio.slice(0, 100) + "...",
      puntosClave: [textoLimpio],
      datosYMetricas: [],
      accionesSugeridas: []
    };
  }

  const palabras = textoLimpio.toLowerCase().match(/\b[a-záéíóúñ]{3,}\b/g) || [];
  const frecuencia = {};
  palabras.forEach((word) => {
    if (!stopwords.has(word)) frecuencia[word] = (frecuencia[word] || 0) + 1;
  });

  const oracionesPuntuadas = oraciones.map((oracion) => {
    const palabrasOracion = oracion.toLowerCase().match(/\b[a-záéíóúñ]{3,}\b/g) || [];
    let puntaje = 0;
    palabrasOracion.forEach((w) => {
      if (frecuencia[w]) puntaje += frecuencia[w];
    });
    return {
      texto: oracion,
      puntaje: palabrasOracion.length > 0 ? puntaje / palabrasOracion.length : 0
    };
  });

  oracionesPuntuadas.sort((a, b) => b.puntaje - a.puntaje);

  const patronAccion = /\b(hacer|contactar|revisar|llamar|pedir|enviar|comprar|implementar|cotizar|agendar|coordinar|validar|crear|desarrollar|evaluar|programar)\b/i;
  const patronPrioridadAlta = /\b(ps\s*:\s*muy\s+alta|ps\s*:\s*alta|prioridad\s+alta|urgente|cr[ií]tico)\b/i;
  const patronCifras = /(\d+[\d.,]*%?|\$\d+[\d.,]*|[a-zA-Z]+\s*[><=]\s*\d+|\b(19|20)\d{2}\b)/i;

  const acciones = [];
  const datosMetricas = [];
  const conceptosLimpios = [];

  oraciones.forEach((oracion) => {
    if (patronPrioridadAlta.test(oracion)) {
      acciones.push(`🚨 ${oracion}`);
    } else if (patronAccion.test(oracion)) {
      acciones.push(oracion);
    } else if (patronCifras.test(oracion)) {
      datosMetricas.push(oracion);
    } else {
      conceptosLimpios.push(oracion);
    }
  });

  const mejorOracion = oracionesPuntuadas[0]?.texto || oraciones[0];
  const segundaMejor =
    oracionesPuntuadas[1]?.texto && oracionesPuntuadas[1].texto !== mejorOracion
      ? " " + oracionesPuntuadas[1].texto
      : "";

  return {
    resumen: `[SÍNTESIS ${area.toUpperCase()}]: ${mejorOracion}.${segundaMejor}`,
    puntosClave: conceptosLimpios.slice(0, 4),
    datosYMetricas: datosMetricas,
    accionesSugeridas: acciones.length > 0 ? acciones : ["Revisar seguimiento de los temas abordados."]
  };
}
