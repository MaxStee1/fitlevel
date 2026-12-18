'use client';

import { useEffect, useState } from 'react';

export function WakeNotice({ after = 4000 }: { after?: number }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShow(true), after);
    return () => clearTimeout(t);
  }, [after]);

  if (!show) return null;
  return (
    <p role="status" className="mt-3 text-center text-sm text-amber-300">
      Despertando el servidor… la primera visita tras un rato de inactividad puede tardar
      hasta un minuto.
    </p>
  );
}