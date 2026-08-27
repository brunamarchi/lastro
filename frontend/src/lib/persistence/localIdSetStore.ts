/**
 * Armazenamento local de um conjunto de ids, encapsulado atrás de uma
 * interface síncrona-porém-observável (useSyncExternalStore-friendly). Só
 * este arquivo toca `localStorage` — repositórios e hooks acima dele não
 * sabem qual mecanismo de storage está por trás.
 *
 * Trocar para IndexedDB no futuro (ver README) significa reimplementar esta
 * classe; nada acima muda.
 */
// useSyncExternalStore exige que getServerSnapshot/getSnapshot devolvam a
// mesma referência quando nada mudou — um `new Set()` a cada chamada quebra
// esse contrato e causa "getServerSnapshot should be cached" (e possível
// loop) no React. Este Set vazio compartilhado é o snapshot estável usado
// no servidor e sempre que não há window (nunca é mutado).
const EMPTY_SET: ReadonlySet<string> = new Set();

export class LocalIdSetStore {
  private readonly storageKey: string;
  private readonly listeners = new Set<() => void>();
  private cache: ReadonlySet<string> | null = null;

  constructor(storageKey: string) {
    this.storageKey = storageKey;
    if (typeof window !== "undefined") {
      window.addEventListener("storage", (event) => {
        if (event.key === this.storageKey) {
          this.cache = null;
          this.emit();
        }
      });
    }
  }

  private read(): ReadonlySet<string> {
    if (typeof window === "undefined") return EMPTY_SET;
    if (this.cache) return this.cache;
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      const ids: unknown = raw ? JSON.parse(raw) : [];
      this.cache = new Set(Array.isArray(ids) ? ids.filter((id) => typeof id === "string") : []);
    } catch {
      this.cache = EMPTY_SET;
    }
    return this.cache;
  }

  private write(next: ReadonlySet<string>) {
    this.cache = next;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(this.storageKey, JSON.stringify([...next]));
      } catch {
        // Storage indisponível (modo privado, quota excedida) — falha
        // silenciosamente; "acompanhar" é uma conveniência local, não uma
        // garantia transacional.
      }
    }
    this.emit();
  }

  private emit() {
    for (const listener of this.listeners) listener();
  }

  getSnapshot = (): ReadonlySet<string> => this.read();

  getServerSnapshot = (): ReadonlySet<string> => EMPTY_SET;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  has(id: string): boolean {
    return this.read().has(id);
  }

  add(id: string): void {
    const current = this.read();
    if (current.has(id)) return;
    this.write(new Set([...current, id]));
  }

  remove(id: string): void {
    const current = this.read();
    if (!current.has(id)) return;
    const next = new Set(current);
    next.delete(id);
    this.write(next);
  }

  toggle(id: string): void {
    if (this.has(id)) this.remove(id);
    else this.add(id);
  }
}
