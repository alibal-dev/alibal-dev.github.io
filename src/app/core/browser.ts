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

/** DOM değişikliğini destekleniyorsa View Transition ile yapar. */
export function withTransition(change: () => void): Promise<void> {
  if (typeof document === 'undefined' || !document.startViewTransition || reducedMotion()) {
    change();
    return Promise.resolve();
  }
  const transition = document.startViewTransition(change);
  // Sekme arka plana geçerse animasyon iptal olur; değişikliğin kendisi yine uygulanır.
  transition.ready.catch(() => undefined);
  return transition.finished.catch(() => undefined);
}

export const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
