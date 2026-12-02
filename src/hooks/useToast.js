import { useCallback, useRef, useState } from 'react';

export function useToast(duration = 2600) {
  const [toast, setToast] = useState('');
  const timerRef = useRef(null);

  const notify = useCallback(
    message => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setToast(message);
      timerRef.current = setTimeout(() => setToast(''), duration);
    },
    [duration]
  );

  return { toast, notify };
}
