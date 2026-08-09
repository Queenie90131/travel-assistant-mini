import type { DocumentService } from '../../ports/document-service';

export class MockDocumentService implements DocumentService {
  public readonly calls: string[] = [];
  public async open(path: string): Promise<{ ok: true }> {
    this.calls.push(`open:${path}`);
    return { ok: true };
  }
}
