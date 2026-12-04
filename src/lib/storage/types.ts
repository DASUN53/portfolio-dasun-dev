export interface PutObjectInput {
  key: string;
  body: Buffer;
  contentType: string;
}

export interface StorageObject {
  body: Buffer;
  contentType: string;
}

export interface StorageProvider {
  putObject(input: PutObjectInput): Promise<void>;
  getObject(key: string): Promise<StorageObject | null>;
  deleteObject(key: string): Promise<void>;
  getPublicUrl(key: string): string;
}
