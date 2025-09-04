/**
 * TomicaBitmap - ビットマップを使用したトミカコレクション管理
 * 20,000台まで対応（2,500バイト）
 */
export class TomicaBitmap {
  private static readonly MAX_TOMICA = 20_000;
  private static readonly BITMAP_SIZE = Math.ceil(TomicaBitmap.MAX_TOMICA / 8);
  private bitmap: Uint8Array;

  constructor(data?: Buffer | Uint8Array) {
    if (data) {
      if (data.length !== TomicaBitmap.BITMAP_SIZE) {
        throw new Error(
          `Invalid bitmap size. Expected ${TomicaBitmap.BITMAP_SIZE} bytes, got ${data.length}`
        );
      }
      this.bitmap = new Uint8Array(data);
    } else {
      this.bitmap = new Uint8Array(TomicaBitmap.BITMAP_SIZE);
    }
  }

  /**
   * 指定したトミカIDの保有状態を設定
   */
  set(tomicaId: number, value: boolean): void {
    if (tomicaId < 1 || tomicaId > TomicaBitmap.MAX_TOMICA) {
      throw new Error(`Invalid tomica ID: ${tomicaId}`);
    }

    const index = tomicaId - 1;
    const byteIndex = Math.floor(index / 8);
    const bitIndex = index % 8;

    if (value) {
      this.bitmap[byteIndex] |= 1 << bitIndex;
    } else {
      this.bitmap[byteIndex] &= ~(1 << bitIndex);
    }
  }

  /**
   * 指定したトミカIDの保有状態を取得
   */
  get(tomicaId: number): boolean {
    if (tomicaId < 1 || tomicaId > TomicaBitmap.MAX_TOMICA) {
      return false;
    }

    const index = tomicaId - 1;
    const byteIndex = Math.floor(index / 8);
    const bitIndex = index % 8;

    return (this.bitmap[byteIndex] & (1 << bitIndex)) !== 0;
  }

  /**
   * 指定したトミカIDの保有状態をトグル
   * @returns 新しい状態
   */
  toggle(tomicaId: number): boolean {
    const current = this.get(tomicaId);
    this.set(tomicaId, !current);
    return !current;
  }

  /**
   * 複数のトミカIDを一括設定
   */
  setMultiple(tomicaIds: number[], value: boolean): void {
    for (const id of tomicaIds) {
      this.set(id, value);
    }
  }

  /**
   * 保有しているトミカの総数を計算
   */
  count(): number {
    let count = 0;
    for (const byte of this.bitmap) {
      // Brian Kernighan's Algorithm
      let b = byte;
      while (b) {
        b &= b - 1;
        count++;
      }
    }
    return count;
  }

  /**
   * 保有しているトミカIDの配列を取得
   */
  toArray(): number[] {
    const result: number[] = [];
    for (let i = 1; i <= TomicaBitmap.MAX_TOMICA; i++) {
      if (this.get(i)) {
        result.push(i);
      }
    }
    return result;
  }

  /**
   * 指定範囲のトミカIDを取得
   */
  getRange(start: number, end: number): number[] {
    const result: number[] = [];
    const actualStart = Math.max(1, start);
    const actualEnd = Math.min(TomicaBitmap.MAX_TOMICA, end);

    for (let i = actualStart; i <= actualEnd; i++) {
      if (this.get(i)) {
        result.push(i);
      }
    }
    return result;
  }

  /**
   * ビットマップをBufferとして取得
   */
  toBuffer(): Buffer {
    return Buffer.from(this.bitmap);
  }

  /**
   * ビットマップを16進数文字列として取得（デバッグ用）
   */
  toHex(): string {
    return Buffer.from(this.bitmap).toString("hex");
  }

  /**
   * BufferからTomicaBitmapインスタンスを作成
   */
  static fromBuffer(buffer: Buffer): TomicaBitmap {
    return new TomicaBitmap(buffer);
  }

  /**
   * 16進数文字列からTomicaBitmapインスタンスを作成
   */
  static fromHex(hex: string): TomicaBitmap {
    return new TomicaBitmap(Buffer.from(hex, "hex"));
  }

  /**
   * 空のビットマップを作成
   */
  static empty(): TomicaBitmap {
    return new TomicaBitmap();
  }

  /**
   * 2つのビットマップの論理積（AND）を計算
   */
  and(other: TomicaBitmap): TomicaBitmap {
    const result = new TomicaBitmap();
    for (let i = 0; i < this.bitmap.length; i++) {
      result.bitmap[i] = this.bitmap[i] & other.bitmap[i];
    }
    return result;
  }

  /**
   * 2つのビットマップの論理和（OR）を計算
   */
  or(other: TomicaBitmap): TomicaBitmap {
    const result = new TomicaBitmap();
    for (let i = 0; i < this.bitmap.length; i++) {
      result.bitmap[i] = this.bitmap[i] | other.bitmap[i];
    }
    return result;
  }

  /**
   * 2つのビットマップの排他的論理和（XOR）を計算
   */
  xor(other: TomicaBitmap): TomicaBitmap {
    const result = new TomicaBitmap();
    for (let i = 0; i < this.bitmap.length; i++) {
      result.bitmap[i] = this.bitmap[i] ^ other.bitmap[i];
    }
    return result;
  }

  /**
   * ビットマップの否定（NOT）を計算
   */
  not(): TomicaBitmap {
    const result = new TomicaBitmap();
    for (let i = 0; i < this.bitmap.length; i++) {
      result.bitmap[i] = ~this.bitmap[i];
    }
    return result;
  }

  /**
   * ビットマップをクリア
   */
  clear(): void {
    this.bitmap.fill(0);
  }

  /**
   * ビットマップをクローン
   */
  clone(): TomicaBitmap {
    return new TomicaBitmap(Buffer.from(this.bitmap));
  }
}
