
declare const cv: any;

export class MatUtils {

  private constructor() { }

  public static async fromUrl(url: string): Promise<any> {
    const image = new Image();
    image.src = url;
    await image.decode();
    return cv.imread(image);
  }

  public static mat2url(mat: any): string {
    const canvas = document.createElement('canvas');
    cv.imshow(canvas, mat);
    return canvas.toDataURL('image/png');
  }

  public static crop(mat: any, x: number, y: number, w: number, h: number): any {
    const rect = new cv.Rect(x, y, w, h);
    return mat.roi(rect);
  }

  public static colorMask(src: any, lowerRgba: number[], upperRgba: number[]): any {
    let lowerMat = new cv.matFromArray(1, lowerRgba.length, cv.CV_8UC1, lowerRgba);
    let upperMat = new cv.matFromArray(1, upperRgba.length, cv.CV_8UC1, upperRgba);
    const mask = new cv.Mat();
    cv.inRange(src, lowerMat, upperMat, mask);
    lowerMat.delete();
    upperMat.delete();
    return mask;
  }

  public static invert(src: any): any {
    const dst = new cv.Mat();
    cv.bitwise_not(src, dst);
    return dst;
  }
}