"use client";

import { useMemo, useState } from "react";

const DEFAULT_QUERY = "Apple";

type Palette = {
  name: string;
  description: string;
  colors: string[];
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const hashStringToNumber = (input: string) => {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

const hslToHex = (hue: number, sat: number, light: number) => {
  const s = clamp(sat, 0, 100) / 100;
  const l = clamp(light, 0, 100) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (hue >= 0 && hue < 60) {
    r = c;
    g = x;
    b = 0;
  } else if (hue >= 60 && hue < 120) {
    r = x;
    g = c;
    b = 0;
  } else if (hue >= 120 && hue < 180) {
    r = 0;
    g = c;
    b = x;
  } else if (hue >= 180 && hue < 240) {
    r = 0;
    g = x;
    b = c;
  } else if (hue >= 240 && hue < 300) {
    r = x;
    g = 0;
    b = c;
  } else {
    r = c;
    g = 0;
    b = x;
  }

  const toHex = (value: number) =>
    Math.round((value + m) * 255)
      .toString(16)
      .padStart(2, "0");

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
};

const normalizeHue = (hue: number) => {
  const normalized = hue % 360;
  return normalized < 0 ? normalized + 360 : normalized;
};

const buildPalette = (
  baseHue: number,
  hueOffsets: number[],
  saturations: number[],
  lightness: number[]
) =>
  hueOffsets.map((offset, index) =>
    hslToHex(
      normalizeHue(baseHue + offset),
      saturations[index] ?? saturations[saturations.length - 1],
      lightness[index] ?? lightness[lightness.length - 1]
    )
  );

const generatePalettes = (seed: string): Palette[] => {
  const hash = hashStringToNumber(seed.trim().toLowerCase());
  const baseHue = hash % 360;
  const accent = (hash % 25) + 40;

  return [
    {
      name: "Monocroma",
      description: "Elegante y calmada",
      colors: buildPalette(
        baseHue,
        [0, 0, 0, 0, 0],
        [accent - 15, accent - 5, accent, accent + 5, accent + 15],
        [92, 82, 70, 54, 38]
      ),
    },
    {
      name: "Analogica",
      description: "Transiciones naturales",
      colors: buildPalette(
        baseHue,
        [-30, -15, 0, 15, 30],
        [accent + 10, accent + 8, accent + 6, accent + 4, accent + 2],
        [88, 74, 60, 48, 36]
      ),
    },
    {
      name: "Complementaria",
      description: "Contraste balanceado",
      colors: buildPalette(
        baseHue,
        [0, 0, 180, 180, 0],
        [accent + 15, accent - 5, accent + 10, accent - 5, accent - 10],
        [80, 62, 76, 56, 38]
      ),
    },
    {
      name: "Triada",
      description: "Energica y creativa",
      colors: buildPalette(
        baseHue,
        [0, 120, 240, 120, 0],
        [accent + 12, accent + 8, accent + 10, accent + 6, accent - 5],
        [84, 66, 76, 54, 40]
      ),
    },
    {
      name: "Pastel",
      description: "Suave y luminosa",
      colors: buildPalette(
        baseHue,
        [-20, -5, 10, 25, 40],
        [accent - 10, accent - 12, accent - 14, accent - 16, accent - 18],
        [92, 88, 84, 80, 76]
      ),
    },
    {
      name: "Vibrante",
      description: "Alta energia",
      colors: buildPalette(
        baseHue,
        [0, 30, 60, 90, 120],
        [accent + 20, accent + 18, accent + 16, accent + 14, accent + 12],
        [62, 56, 50, 46, 42]
      ),
    },
  ];
};

export default function Home() {
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState(DEFAULT_QUERY);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const palettes = useMemo(() => generatePalettes(activeQuery), [activeQuery]);

  const handleGenerate = () => {
    const trimmed = query.trim();
    setActiveQuery(trimmed.length ? trimmed : DEFAULT_QUERY);
  };

  const handleCopy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1400);
    } catch {
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1400);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 pb-20 pt-16">
        <header className="flex flex-col items-center gap-6 text-center">
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-black text-white">
              <span className="text-2xl font-semibold">C</span>
            </div>
            <div>
              <p className="text-3xl font-semibold text-black">ColorWave</p>
              <p className="text-xs uppercase tracking-[0.36em] text-zinc-500">
                Generador de paletas
              </p>
            </div>
          </div>

          <p className="max-w-2xl text-base leading-relaxed text-zinc-600">
            Convierte palabras, colores o frases en paletas armoniosas listas
            para usar en segundos.
          </p>

          <div className="w-full max-w-3xl rounded-3xl border border-black/10 bg-white p-6 shadow-[0_20px_60px_-40px_rgba(0,0,0,0.25)]">
            <p className="text-sm uppercase tracking-[0.2em] text-zinc-500">
              Ingreso
            </p>
            <div className="mt-4 flex w-full flex-col gap-3 sm:flex-row">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ej. Apple, arena, rojo miel"
                className="h-12 w-full flex-1 rounded-full border border-black/15 bg-white px-5 text-base text-black shadow-sm outline-none transition focus:border-black/50"
              />
              <button
                type="button"
                onClick={handleGenerate}
                className="h-12 w-full rounded-full bg-black px-7 text-sm font-semibold uppercase tracking-[0.2em] text-white transition hover:-translate-y-0.5 hover:bg-zinc-900 sm:w-auto"
              >
                Generar
              </button>
            </div>
            <p className="mt-4 text-sm text-zinc-500">
              Basado en: <span className="font-semibold">{activeQuery}</span>
            </p>
          </div>
        </header>

        <section className="flex flex-col gap-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold text-black">
                Paletas sugeridas
              </h2>
              <p className="text-sm text-zinc-500">
                Seis rutas cromaticas para elegir o combinar.
              </p>
            </div>
            {copiedHex ? (
              <span className="rounded-full border border-black/20 px-4 py-2 text-xs uppercase tracking-[0.2em] text-black">
                Copiado {copiedHex}
              </span>
            ) : null}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {palettes.map((palette) => (
              <div
                key={palette.name}
                className="rounded-3xl border border-black/10 bg-white p-6 shadow-[0_20px_50px_-40px_rgba(0,0,0,0.35)]"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-black">
                      {palette.name}
                    </h3>
                    <p className="text-sm text-zinc-500">
                      {palette.description}
                    </p>
                  </div>
                  <span className="rounded-full bg-black/5 px-3 py-1 text-xs uppercase tracking-[0.18em] text-zinc-700">
                    {palette.colors.length} colores
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-5">
                  {palette.colors.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => handleCopy(hex)}
                      className="group flex flex-col gap-2 rounded-2xl border border-black/10 bg-white p-3 text-left transition hover:-translate-y-1"
                    >
                      <div
                        className="h-20 w-full rounded-xl"
                        style={{ backgroundColor: hex }}
                      />
                      <span className="text-xs font-semibold tracking-[0.12em] text-zinc-800">
                        {hex}
                      </span>
                      <span className="text-[11px] uppercase tracking-[0.18em] text-zinc-500 opacity-0 transition group-hover:opacity-100">
                        Click para copiar
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
