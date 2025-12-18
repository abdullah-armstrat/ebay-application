import { useEffect, useRef } from "react";

export default function usePolling(fn, ms, enabled = true) {
  const ref = useRef(null);

  useEffect(() => {
    if (!enabled) return;
    fn?.();
    ref.current = setInterval(() => fn?.(), ms);
    return () => {
      if (ref.current) clearInterval(ref.current);
    };
  }, [fn, ms, enabled]);
}
