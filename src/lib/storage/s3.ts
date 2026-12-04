import { createHash, createHmac } from "crypto";
import type { PutObjectInput, StorageObject, StorageProvider } from "./types";

function sha256Hex(data: Buffer | string): string {
  return createHash("sha256").update(data).digest("hex");
}

function hmac(key: Buffer | string, data: string): Buffer {
  return createHmac("sha256", key).update(data).digest();
}

export class S3StorageProvider implements StorageProvider {
  private readonly endpoint: string;
  private readonly region: string;
  private readonly bucket: string;
  private readonly accessKeyId: string;
  private readonly secretAccessKey: string;
  private readonly publicUrl: string;

  constructor() {
    this.endpoint = (process.env.S3_ENDPOINT ?? "").replace(/\/+$/, "");
    this.region = process.env.S3_REGION ?? "auto";
    this.bucket = process.env.S3_BUCKET ?? "";
    this.accessKeyId = process.env.S3_ACCESS_KEY_ID ?? "";
    this.secretAccessKey = process.env.S3_SECRET_ACCESS_KEY ?? "";
    this.publicUrl = (process.env.S3_PUBLIC_URL ?? "").replace(/\/+$/, "");

    if (!this.endpoint || !this.bucket || !this.accessKeyId || !this.secretAccessKey) {
      throw new Error("Missing required S3 storage environment variables");
    }
  }

  private buildObjectUrl(key: string): URL {
    const cleanKey = key.replace(/^\/+/, "");
    return new URL(`${this.endpoint}/${this.bucket}/${cleanKey}`);
  }

  private signRequest(
    method: string,
    url: URL,
    payloadHash: string,
    extraHeaders: Record<string, string> = {}
  ): Record<string, string> {
    const now = new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
    const dateStamp = amzDate.slice(0, 8);

    const headers: Record<string, string> = {
      host: url.host,
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
      ...extraHeaders,
    };

    const sortedKeys = Object.keys(headers).sort();
    const canonicalHeaders = sortedKeys
      .map((k) => `${k.toLowerCase()}:${headers[k].trim()}\n`)
      .join("");
    const signedHeaders = sortedKeys.map((k) => k.toLowerCase()).join(";");

    const canonicalRequest = [
      method,
      url.pathname,
      url.searchParams.toString(),
      canonicalHeaders,
      signedHeaders,
      payloadHash,
    ].join("\n");

    const scope = `${dateStamp}/${this.region}/s3/aws4_request`;
    const stringToSign = [
      "AWS4-HMAC-SHA256",
      amzDate,
      scope,
      sha256Hex(canonicalRequest),
    ].join("\n");

    const kDate = hmac(`AWS4${this.secretAccessKey}`, dateStamp);
    const kRegion = hmac(kDate, this.region);
    const kService = hmac(kRegion, "s3");
    const kSigning = hmac(kService, "aws4_request");
    const signature = createHmac("sha256", kSigning)
      .update(stringToSign)
      .digest("hex");

    headers.Authorization = `AWS4-HMAC-SHA256 Credential=${this.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
    return headers;
  }

  async putObject({ key, body, contentType }: PutObjectInput): Promise<void> {
    const url = this.buildObjectUrl(key);
    const payloadHash = sha256Hex(body);
    const headers = this.signRequest("PUT", url, payloadHash, {
      "content-type": contentType,
    });

    const res = await fetch(url, {
      method: "PUT",
      headers,
      body: new Uint8Array(body),
    });

    if (!res.ok) {
      throw new Error(`S3 PUT failed with status ${res.status}`);
    }
  }

  async getObject(key: string): Promise<StorageObject | null> {
    const url = this.buildObjectUrl(key);
    const headers = this.signRequest("GET", url, sha256Hex(""));
    const res = await fetch(url, { method: "GET", headers });
    if (res.status === 404) return null;
    if (!res.ok) {
      throw new Error(`S3 GET failed with status ${res.status}`);
    }
    const arrayBuffer = await res.arrayBuffer();
    return {
      body: Buffer.from(arrayBuffer),
      contentType: res.headers.get("content-type") ?? "application/octet-stream",
    };
  }

  async deleteObject(key: string): Promise<void> {
    const url = this.buildObjectUrl(key);
    const headers = this.signRequest("DELETE", url, sha256Hex(""));
    const res = await fetch(url, { method: "DELETE", headers });
    if (!res.ok && res.status !== 404) {
      throw new Error(`S3 DELETE failed with status ${res.status}`);
    }
  }

  getPublicUrl(key: string): string {
    const clean = key.replace(/^\/+/, "");
    if (this.publicUrl) {
      return `${this.publicUrl}/${clean}`;
    }
    return `/media/${clean}`;
  }
}
