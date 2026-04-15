import { MatUtils } from "./matUtils";

export class ProcessImage {
  public readonly title: string;
  public readonly base64: string;

  constructor({ title, base64, mat }: { title: string, base64?: string, mat?: any }) {
    this.title = title;
    this.base64 = base64 || MatUtils.mat2url(mat);
  }
}