import { MatManager } from "../matManager";
import { IPreprocess } from "./ipreprocess";
import { ProcessImage } from "../processImage";
import { MatUtils } from "../matUtils";
import { PreprocessResult } from "./preprocessResult";

declare const cv: any;

export const simpleBinaryProcess: IPreprocess = {
  name: '単純な二値化（現実装）',
  process(numberMat: any): PreprocessResult {
    const matManager = new MatManager();
    const images: ProcessImage[] = [];
    // グレースケールに変換
    const grayMat = matManager.add(new cv.Mat());
    cv.cvtColor(numberMat, grayMat, cv.COLOR_RGBA2GRAY);
    images.push(new ProcessImage({ title: 'グレースケール', mat: grayMat }));
    // 二値化
    const binaryMat = matManager.add(new cv.Mat());
    cv.threshold(grayMat, binaryMat, 0, 255, cv.THRESH_BINARY | cv.THRESH_OTSU);
    images.push(new ProcessImage({ title: '二値化', mat: binaryMat }));

    const url = MatUtils.mat2url(binaryMat);

    // メモリ解放
    matManager.clear();

    return new PreprocessResult(this.name, images, url, undefined);
  }
}

export const colorRangeProcess: IPreprocess = {
  name: '色域抽出',
  process(numberMat: any): PreprocessResult {
    const images: ProcessImage[] = [];
    // 数字の色 (#264278) を抽出
    const maskMat = MatUtils.colorMask(numberMat, [0, 10, 50, 0], [60, 80, 130, 255]);
    images.push(new ProcessImage({ title: 'マスク', mat: maskMat }));
    const invertedMat = MatUtils.invert(maskMat);
    images.push(new ProcessImage({ title: '反転', mat: invertedMat }));

    const url = MatUtils.mat2url(invertedMat);

    maskMat.delete();
    invertedMat.delete();

    return new PreprocessResult(this.name, images, url, undefined);
  }
}

export const contourProcess: IPreprocess = {
  name: '輪郭抽出',
  process(srcMat: any): PreprocessResult {
    const images: ProcessImage[] = [];
    const matManager = new MatManager();
    // 二値化する
    const grayMat = matManager.add(new cv.Mat());
    cv.cvtColor(srcMat, grayMat, cv.COLOR_RGBA2GRAY);
    images.push(new ProcessImage({ title: 'グレースケール', mat: grayMat }));
    const binaryMat = matManager.add(new cv.Mat());
    cv.threshold(grayMat, binaryMat, 0, 255, cv.THRESH_BINARY_INV | cv.THRESH_OTSU);
    images.push(new ProcessImage({ title: '二値化', mat: binaryMat }));
    // 輪郭検出
    const contoursMat = matManager.add(new cv.MatVector());
    const hierarchyMat = matManager.add(new cv.Mat());
    cv.findContours(binaryMat, contoursMat, hierarchyMat, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
    const contoursImage = matManager.add(new cv.Mat());
    cv.cvtColor(binaryMat, contoursImage, cv.COLOR_GRAY2RGBA);
    cv.drawContours(contoursImage, contoursMat, -1, new cv.Scalar(255, 0, 0, 255), 1);
    images.push(new ProcessImage({ title: '輪郭検出', mat: contoursImage }));
    // 輪郭から矩形を抽出
    const rects: cv.Rect[] = [];
    for (let i = 0; i < contoursMat.size(); i++) {
      const cnt = matManager.add(contoursMat.get(i));
      const rect = cv.boundingRect(cnt);
      // ノイズ除去
      if (rect.width > 2 && rect.height > srcMat.rows * 0.3) {
        rects.push(rect);
      }
    }
    // 基準となる下限の輪郭を特定
    const rightLimit = srcMat.cols * 0.8;
    const numberBottomY = rects
      .filter(r => r.x > rightLimit)
      .reduce((max, r) => Math.max(max, r.y + r.height), 0);
    // 下限に近い輪郭を抽出
    const yThreshold = srcMat.rows * 0.1;
    const targetRects = rects
      .filter(r => Math.abs(r.y + r.height - numberBottomY) <= yThreshold);
    // 全てのターゲットを内包する矩形を算出
    const minX = Math.min(...targetRects.map(r => r.x));
    const minY = Math.min(...targetRects.map(r => r.y));
    const maxX = Math.max(...targetRects.map(r => r.x + r.width));
    const maxY = Math.max(...targetRects.map(r => r.y + r.height));
    // 少し余裕をもって切り出す
    const paddingX = 2;
    const paddingY = 2;
    const numberMat = matManager.add(MatUtils.crop(
      binaryMat,
      Math.max(0, minX - paddingX),
      Math.max(0, minY - paddingY),
      Math.min(binaryMat.cols, maxX - minX + paddingX * 2),
      Math.min(binaryMat.rows, maxY - minY + paddingY * 2),
    ));
    images.push(new ProcessImage({ title: '数字部分', mat: numberMat }));
    // 反転
    const invertedMat = matManager.add(MatUtils.invert(numberMat));
    images.push(new ProcessImage({ title: '反転', mat: invertedMat }));

    const url = MatUtils.mat2url(invertedMat);

    matManager.clear();

    return new PreprocessResult(this.name, images, url, undefined);
  }
}

export const hsvColorRangeProcess: IPreprocess = {
  name: 'HSV色域抽出',
  process(numberMat: any): PreprocessResult {
    const images: ProcessImage[] = [];
    const matManager = new MatManager();

    const rgbMat = matManager.add(new cv.Mat());
    cv.cvtColor(numberMat, rgbMat, cv.COLOR_RGBA2RGB);
    images.push(new ProcessImage({ title: 'RGB', mat: rgbMat }));

    const hsvMat = matManager.add(new cv.Mat());
    cv.cvtColor(rgbMat, hsvMat, cv.COLOR_RGB2HSV);
    images.push(new ProcessImage({ title: 'HSV', mat: hsvMat }));

    const maskMat = matManager.add(MatUtils.colorMask(hsvMat, [100, 50, 0], [140, 255, 255]));
    images.push(new ProcessImage({ title: 'マスク', mat: maskMat }));
    const invertedMat = matManager.add(MatUtils.invert(maskMat));
    images.push(new ProcessImage({ title: '反転', mat: invertedMat }));

    const url = MatUtils.mat2url(invertedMat);

    matManager.clear();

    return new PreprocessResult(this.name, images, url, undefined);
  }
}

export const preprocesses: IPreprocess[] = [
  simpleBinaryProcess,
  colorRangeProcess,
  contourProcess,
  hsvColorRangeProcess,
];
