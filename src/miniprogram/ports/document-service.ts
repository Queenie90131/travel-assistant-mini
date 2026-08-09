export interface DocumentService {
  open(path: string): Promise<{ ok: true } | { ok: false; reason: string }>;
}
