/** Tarayıcı yardımcıları. Statik üretimde ve testlerde güvenle çağrılabilir. */
export function reducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Öğe ilk kez göründüğünde çalışır. Geri dönen işlev izlemeyi bırakır. */
export function onceVisible(el: Element, run: () => void, threshold = 0.35): () => void {
  if (typeof IntersectionObserver === 'undefined') return () => {};
  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      run();
    },
    { threshold },
  );
  io.observe(el);
  return () => io.disconnect();
}

export const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
