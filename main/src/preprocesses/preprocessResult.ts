import { ProcessImage } from "../processImage";

export class PreprocessResult {
  public readonly name: string;
  public readonly images: ProcessImage[];
  public readonly ocrUrl: string;
  public ocrResult?: string;

  constructor(name: string, images: ProcessImage[], ocrUrl: string, ocrResult?: string) {
    this.name = name;
    this.images = images;
    this.ocrUrl = ocrUrl;
    this.ocrResult = ocrResult;
  }
}