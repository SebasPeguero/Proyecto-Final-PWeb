const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SOURCE_BYTES = 8 * 1024 * 1024;
const MAX_DIMENSION_PRIMARY = 1080;
const MAX_DIMENSION_FALLBACK = 820;
const MAX_DATA_URL_LENGTH = 520000;

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No se pudo leer el archivo de imagen seleccionado.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('El archivo seleccionado no es una imagen válida.'));
    img.src = src;
  });
}

function renderCompressedCanvas(image, maxDimension, quality) {
  let { width, height } = image;
  if (width > maxDimension || height > maxDimension) {
    const ratio = Math.min(maxDimension / width, maxDimension / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(image, 0, 0, width, height);

  let dataUrl = canvas.toDataURL('image/webp', quality);
  if (!dataUrl.startsWith('data:image/webp')) {
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }

  return { dataUrl, width, height };
}

export async function processPostImage(file) {
  if (!file) {
    throw new Error('Selecciona una imagen válida.');
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Formato no soportado. Usa imágenes JPG, PNG, WEBP o GIF.');
  }

  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error('La imagen supera el límite de 8 MB. Elige una foto más ligera.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const imgElement = await loadImageElement(rawDataUrl);

  let result = renderCompressedCanvas(imgElement, MAX_DIMENSION_PRIMARY, 0.82);

  if (result.dataUrl.length > MAX_DATA_URL_LENGTH) {
    result = renderCompressedCanvas(imgElement, MAX_DIMENSION_FALLBACK, 0.72);
  }

  if (result.dataUrl.length > 900000) {
    result = renderCompressedCanvas(imgElement, 640, 0.65);
  }

  const approxBytes = Math.round((result.dataUrl.length * 3) / 4);

  return {
    dataUrl: result.dataUrl,
    width: result.width,
    height: result.height,
    sizeKb: Math.max(1, Math.round(approxBytes / 1024)),
    fileName: file.name
  };
}
