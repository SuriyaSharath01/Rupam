const MAX_IMAGE_DIMENSION = 512;
const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;
const VTRACER_MODULE_PATH = '/wasm/vtracer/vtracer_web.js';
const SVG_TITLE = 'Rupam offline photo symbol';

export interface VectorisePhotoOptions {
  detail?: number;
  preferWasm?: boolean;
}

export interface VectorisePhotoResult {
  svg: string;
  backend: 'canvas' | 'vtracer-wasm';
}

type PaletteColour = 'white' | 'ink' | 'accent';

interface PixelGrid {
  width: number;
  height: number;
  colours: PaletteColour[];
  rgba: Uint8Array;
}

interface VTracerModule {
  convert: (
    rgba: Uint8Array,
    width: number,
    height: number,
    configJson: string
  ) => string | Promise<string>;
  init?: (wasmUrl?: URL) => void | Promise<void>;
  default?: (wasmUrl?: URL) => void | Promise<void>;
}

let vtracerModulePromise: Promise<VTracerModule | null> | undefined;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isFunction(value: unknown): value is (...args: never[]) => unknown {
  return typeof value === 'function';
}

async function loadVTracerModule(): Promise<VTracerModule | null> {
  if (typeof window === 'undefined') return null;
  if (!vtracerModulePromise) {
    vtracerModulePromise = (async () => {
      const moduleUrl = new URL(VTRACER_MODULE_PATH, window.location.origin);
      if (moduleUrl.origin !== window.location.origin) {
        throw new Error('The VTracer module must be hosted on this site.');
      }

      let loaded: unknown;
      try {
        loaded = await import(/* @vite-ignore */ moduleUrl.href);
      } catch (error) {
        if (error instanceof TypeError) return null;
        throw new Error('The local VTracer module could not be loaded.', { cause: error });
      }

      if (!isRecord(loaded) || !isFunction(loaded.convert)) {
        throw new Error('The local VTracer module does not expose the v1.1.0 convert API.');
      }

      const initialiseCandidate = isFunction(loaded.init)
        ? loaded.init
        : isFunction(loaded.default)
          ? loaded.default
          : undefined;
      if (initialiseCandidate) {
        const wasmUrl = new URL('/wasm/vtracer/vtracer_web_bg.wasm', window.location.origin);
        if (wasmUrl.origin !== window.location.origin) {
          throw new Error('The VTracer WebAssembly file must be hosted on this site.');
        }
        const initialise = initialiseCandidate as (url?: URL) => unknown;
        await initialise(wasmUrl);
      }

      return loaded as unknown as VTracerModule;
    })();
  }
  return vtracerModulePromise;
}

function imageFromLocalFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('This local image could not be decoded.'));
    };
    image.src = objectUrl;
  });
}

function resizedDimensions(width: number, height: number): { width: number; height: number } {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) {
    throw new Error('The image has invalid dimensions.');
  }
  const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function isImageBitmap(source: ImageBitmap | HTMLImageElement): source is ImageBitmap {
  return typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap;
}

async function getResizedImageData(input: File | ImageData): Promise<ImageData> {
  if (input instanceof ImageData) {
    const dimensions = resizedDimensions(input.width, input.height);
    if (dimensions.width === input.width && dimensions.height === input.height) return input;
    const canvas = document.createElement('canvas');
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('Canvas 2D context is unavailable.');
    const resized = context.createImageData(dimensions.width, dimensions.height);
    for (let y = 0; y < dimensions.height; y += 1) {
      const sourceY = Math.min(input.height - 1, Math.floor(((y + 0.5) * input.height) / dimensions.height));
      for (let x = 0; x < dimensions.width; x += 1) {
        const sourceX = Math.min(input.width - 1, Math.floor(((x + 0.5) * input.width) / dimensions.width));
        const sourceIndex = (sourceY * input.width + sourceX) * 4;
        const targetIndex = (y * dimensions.width + x) * 4;
        resized.data[targetIndex] = input.data[sourceIndex];
        resized.data[targetIndex + 1] = input.data[sourceIndex + 1];
        resized.data[targetIndex + 2] = input.data[sourceIndex + 2];
        resized.data[targetIndex + 3] = input.data[sourceIndex + 3];
      }
    }
    return resized;
  }

  if (input.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('Choose a local image smaller than 20 MB.');
  }
  if (!/^image\/(png|jpeg|webp|bmp|gif)$/i.test(input.type)) {
    throw new Error('Choose a PNG, JPEG, WebP, BMP or GIF image.');
  }

  const source = typeof createImageBitmap === 'function'
    ? await createImageBitmap(input)
    : await imageFromLocalFile(input);
  const isBitmap = isImageBitmap(source);
  const sourceWidth = isBitmap ? source.width : source.naturalWidth;
  const sourceHeight = isBitmap ? source.height : source.naturalHeight;
  const dimensions = resizedDimensions(sourceWidth, sourceHeight);
  const canvas = document.createElement('canvas');
  canvas.width = dimensions.width;
  canvas.height = dimensions.height;
  const context = canvas.getContext('2d', { willReadFrequently: true });

  try {
    if (!context) throw new Error('Canvas 2D context is unavailable.');
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, dimensions.width, dimensions.height);
    context.drawImage(source, 0, 0, dimensions.width, dimensions.height);
    return context.getImageData(0, 0, dimensions.width, dimensions.height);
  } finally {
    if (isBitmap) source.close();
  }
}

function classifyPixel(red: number, green: number, blue: number, detail: number): PaletteColour {
  if (
    red > 95 &&
    red - green > 24 &&
    red - blue > 24 &&
    red > green * 1.2 &&
    red > blue * 1.2
  ) {
    return 'accent';
  }
  const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
  return luminance < 0.58 + detail * 0.01 ? 'ink' : 'white';
}

function removeSpeckles(grid: PixelGrid): PaletteColour[] {
  const result = [...grid.colours];
  for (let y = 0; y < grid.height; y += 1) {
    for (let x = 0; x < grid.width; x += 1) {
      const counts: Record<PaletteColour, number> = { white: 0, ink: 0, accent: 0 };
      for (let offsetY = -1; offsetY <= 1; offsetY += 1) {
        for (let offsetX = -1; offsetX <= 1; offsetX += 1) {
          const sampleX = x + offsetX;
          const sampleY = y + offsetY;
          if (sampleX < 0 || sampleY < 0 || sampleX >= grid.width || sampleY >= grid.height) continue;
          counts[grid.colours[sampleY * grid.width + sampleX]] += 1;
        }
      }
      const dominant = (Object.entries(counts) as [PaletteColour, number][]).sort(
        (left, right) => right[1] - left[1]
      )[0];
      if (dominant[1] >= 6) result[y * grid.width + x] = dominant[0];
    }
  }
  return result;
}

function makePaletteGrid(image: ImageData, detail: number): PixelGrid {
  const maximumGridDimension = 32 + detail * 10;
  const scale = maximumGridDimension / Math.max(image.width, image.height);
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const colours: PaletteColour[] = [];
  const rgba = new Uint8Array(width * height * 4);

  for (let y = 0; y < height; y += 1) {
    const sourceY = Math.min(image.height - 1, Math.floor(((y + 0.5) * image.height) / height));
    for (let x = 0; x < width; x += 1) {
      const sourceX = Math.min(image.width - 1, Math.floor(((x + 0.5) * image.width) / width));
      const sourceIndex = (sourceY * image.width + sourceX) * 4;
      const alpha = image.data[sourceIndex + 3] / 255;
      const red = Math.round(image.data[sourceIndex] * alpha + 255 * (1 - alpha));
      const green = Math.round(image.data[sourceIndex + 1] * alpha + 255 * (1 - alpha));
      const blue = Math.round(image.data[sourceIndex + 2] * alpha + 255 * (1 - alpha));
      const colour = classifyPixel(red, green, blue, detail);
      const index = y * width + x;
      colours.push(colour);
      rgba[index * 4] = colour === 'ink' ? 15 : colour === 'accent' ? 184 : 255;
      rgba[index * 4 + 1] = colour === 'ink' ? 23 : colour === 'accent' ? 71 : 255;
      rgba[index * 4 + 2] = colour === 'ink' ? 42 : colour === 'accent' ? 16 : 255;
      rgba[index * 4 + 3] = 255;
    }
  }

  const filteredColours = removeSpeckles({ width, height, colours, rgba });
  filteredColours.forEach((colour, index) => {
    rgba[index * 4] = colour === 'ink' ? 15 : colour === 'accent' ? 184 : 255;
    rgba[index * 4 + 1] = colour === 'ink' ? 23 : colour === 'accent' ? 71 : 255;
    rgba[index * 4 + 2] = colour === 'ink' ? 42 : colour === 'accent' ? 16 : 255;
  });
  return { width, height, colours: filteredColours, rgba };
}

function buildCanvasSvg(grid: PixelGrid): string {
  const paths: Record<'ink' | 'accent', string[]> = { ink: [], accent: [] };
  for (let y = 0; y < grid.height; y += 1) {
    let x = 0;
    while (x < grid.width) {
      const colour = grid.colours[y * grid.width + x];
      if (colour === 'white') {
        x += 1;
        continue;
      }
      const start = x;
      while (x < grid.width && grid.colours[y * grid.width + x] === colour) x += 1;
      paths[colour].push(`M${start} ${y}h${x - start}v1H${start}z`);
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="symbol-title" viewBox="0 0 ${grid.width} ${grid.height}" shape-rendering="crispEdges"><title id="symbol-title">${SVG_TITLE}</title><rect width="100%" height="100%" fill="#FFFFFF"/><path fill="#0F172A" d="${paths.ink.join('')}"/><path fill="#B84710" d="${paths.accent.join('')}"/></svg>`;
}

function addSafeTitle(svg: string): string {
  if (
    svg.length > 2_000_000 ||
    /<script\b|<foreignObject\b|<image\b|\b(?:href|src)\s*=|url\s*\(/i.test(svg)
  ) {
    throw new Error('The local VTracer output was not a safe, self-contained SVG.');
  }
  const root = svg.match(/<svg\b[^>]*>/i);
  if (!root) throw new Error('The local VTracer module returned invalid SVG.');
  const titledSvg = svg.replace(root[0], `${root[0]}<title>${SVG_TITLE}</title>`);
  return titledSvg;
}

export async function vectorisePhotoOffline(
  input: File | ImageData,
  options: VectorisePhotoOptions = {}
): Promise<VectorisePhotoResult> {
  const requestedDetail = options.detail ?? 6;
  const detail = Number.isFinite(requestedDetail)
    ? Math.max(1, Math.min(10, Math.round(requestedDetail)))
    : 6;
  const image = await getResizedImageData(input);
  const grid = makePaletteGrid(image, detail);

  if (options.preferWasm !== false) {
    const vtracer = await loadVTracerModule();
    if (vtracer) {
      const output = await vtracer.convert(grid.rgba, grid.width, grid.height, '{}');
      if (typeof output !== 'string') {
        throw new Error('The local VTracer module returned an invalid result.');
      }
      return { svg: addSafeTitle(output), backend: 'vtracer-wasm' };
    }
  }

  return { svg: buildCanvasSvg(grid), backend: 'canvas' };
}
