// In-memory session media store for temporary file previews (never stored in localStorage)

class SessionMediaStore {
  private urls = new Map<string, string>();

  registerFile(id: string, file: File): string {
    const existing = this.urls.get(id);
    if (existing) {
      URL.revokeObjectURL(existing);
    }
    const blobUrl = URL.createObjectURL(file);
    this.urls.set(id, blobUrl);
    return blobUrl;
  }

  getUrl(id?: string): string | null {
    if (!id) return null;
    return this.urls.get(id) || null;
  }

  revoke(id: string): void {
    const existing = this.urls.get(id);
    if (existing) {
      URL.revokeObjectURL(existing);
      this.urls.delete(id);
    }
  }

  clearAll(): void {
    this.urls.forEach((url) => URL.revokeObjectURL(url));
    this.urls.clear();
  }
}

export const sessionMedia = new SessionMediaStore();
export default sessionMedia;
