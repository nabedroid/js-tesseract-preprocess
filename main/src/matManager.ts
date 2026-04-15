
export class MatManager {
  private mats: any[] = [];

  add(mat: any): any {
    this.mats.push(mat);
    return mat;
  }

  clear(): void {
    this.mats.forEach((mat: any) => mat.delete());
    this.mats = [];
  }

  [Symbol.dispose]() {
    this.clear();
  }
}