// ==========================================
// MÓDULO CANVAS: MOTOR DE TARJETAS, FLYERS Y QR KGB
// ==========================================
// Preparado para próximos parches (ej. Parche 1: Club de Cumpleaños VIP + QR descargable).

export const drawKgbCardCanvas = (canvas, { title = 'KGB STREAMING', subtitle = 'Catálogo Oficial', accent = '#00f2fe' } = {}) => {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const width = canvas.width || 1080;
  const height = canvas.height || 1080;

  // Fondo neón oscuro
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#040511');
  bg.addColorStop(0.5, '#0c102b');
  bg.addColorStop(1, '#1a0a2e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Marco neón
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // Título y subtítulo
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 56px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, width / 2, 160);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '32px Arial, sans-serif';
  ctx.fillText(subtitle, width / 2, 220);

  return canvas.toDataURL('image/png');
};
