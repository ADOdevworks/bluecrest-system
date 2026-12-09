'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

/** A scannable QR code for a URL, drawn as crisp SVG. */
export function QR({ value, size = 104, label }: { value: string; size?: number; label: string }) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    QRCode.toString(value, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0F1B3D', light: '#FFFFFF' } }).then(setSvg);
  }, [value]);
  return <div role="img" aria-label={label} style={{ width: size, height: size }} className="flex-none [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />;
}
