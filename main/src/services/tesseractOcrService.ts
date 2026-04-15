import { createWorker, PSM } from 'tesseract.js';
import { ImageUtils } from '../utils/imageUtils';
import type { OcrResult } from '../types';

/**
 * Tesseract.js を用いた OCR サービス実装
 */
export class TesseractOcrService {
  private worker: any = null;

  private constructor(worker: any) {
    this.worker = worker;
  }

  public static async getInstanceAsync(lang: string = 'eng', whitelist?: string): Promise<TesseractOcrService> {
    const worker = await createWorker(lang);

    if (whitelist) {
      await worker.setParameters({
        tessedit_char_whitelist: whitelist,
        // 画像を1単語として認識させる
        tessedit_pageseg_mode: PSM.SINGLE_LINE,
      });
    }

    return new TesseractOcrService(worker);
  }

  public async recognizeAsync(mat: any): Promise<OcrResult> {

    const imageData = ImageUtils.matToImageData(mat);
    const canvas = document.createElement('canvas');
    canvas.width = mat.cols;
    canvas.height = mat.rows;
    canvas.getContext('2d')?.putImageData(imageData, 0, 0);

    const { data: { text, confidence } } = await this.worker.recognize(canvas);

    return {
      text: text.trim(),
      confidence: confidence / 100,
    };
  }

  public async dispose(): Promise<void> {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
    }
  }
}
