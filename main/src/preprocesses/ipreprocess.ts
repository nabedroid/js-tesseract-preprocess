import { PreprocessResult } from "./preprocessResult";

export interface IPreprocess {
  // 名前
  readonly name: string;
  // 数字部分に前処理を行い、Data URL を返す
  process(numberMat: any): PreprocessResult;
}