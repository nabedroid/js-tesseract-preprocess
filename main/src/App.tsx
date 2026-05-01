import React, { useState, useEffect } from 'react'
import { createWorker, PSM } from 'tesseract.js';
import { MatManager } from './matManager';
import { ProcessImage } from './processImage';
import { MatUtils } from './matUtils';
import { preprocesses } from './preprocesses/preprocesses';
import { PreprocessResult } from './preprocesses/preprocessResult';
import './App.css';

declare const cv: any;

// ─────────────────────────────────────────────
// 小コンポーネント
// ─────────────────────────────────────────────
const ImageCard: React.FC<{ image?: ProcessImage; large?: boolean }> = ({ image, large }) => (
  <div className="card">
    <div className="card-title">{image?.title ?? '読み込み中...'}</div>
    {image && (
      <img
        src={image.base64}
        alt={image.title}
        className={large ? 'img-large' : 'img'}
      />
    )}
  </div>
);

const PreprocessCard: React.FC<{ result: PreprocessResult }> = ({ result }) => (
  <div className="preprocess-card">
    <div className="preprocess-title">{result.name}</div>
    {result.images.map((image) => (
      <div key={image.title} className="step-block">
        <div className="step-label">{image.title}</div>
        <img src={image.base64} alt={image.title} className="img" />
      </div>
    ))}
    <div>
      <div className="ocr-label">OCR 結果</div>
      <div className="ocr-badge">{result.ocrResult ?? '—'}</div>
    </div>
  </div>
);

// ─────────────────────────────────────────────
// メインアプリ
// ─────────────────────────────────────────────
function App() {
  const [srcImage, setSrcImage] = useState<ProcessImage>();
  const [iconImage, setIconImage] = useState<ProcessImage>();
  const [numberImage, setNumberImage] = useState<ProcessImage>();
  const [preprocessResults, setPreprocessResults] = useState<PreprocessResult[]>([]);

  const createTesseractWorker = async () => {
    const worker = await createWorker('eng');
    await worker.setParameters({
      tessedit_char_whitelist: '0123456789',
      tessedit_pageseg_mode: PSM.SINGLE_LINE,
    });
    return worker;
  }

  useEffect(() => {
    const fetch = async () => {
      const matManager = new MatManager();

      const worker = await createTesseractWorker();

      const imageMat = matManager.add(await MatUtils.fromUrl('/screenshot.png'));
      setSrcImage(new ProcessImage({ title: '元の画像', mat: imageMat }));

      const iconMat = matManager.add(MatUtils.crop(imageMat, 1211, 425, 104, 111));
      setIconImage(new ProcessImage({ title: 'アイコン部分', mat: iconMat }));

      const numberMat = matManager.add(MatUtils.crop(iconMat, 0, iconMat.rows * 0.7, iconMat.cols, iconMat.rows * 0.3));
      setNumberImage(new ProcessImage({ title: '数字部分', mat: numberMat }));

      const results: PreprocessResult[] = [];
      for (const preprocess of preprocesses) {
        const result = preprocess.process(numberMat);
        result.ocrResult = (await worker.recognize(result.ocrUrl)).data.text;
        results.push(result);
      }
      setPreprocessResults(results);

      matManager.clear();
      await worker.terminate();
    }

    fetch();
  }, []);

  return (
    <div className="app-root">
      <div className="app-h1">OCR デバッグビュー</div>

      {/* ── 固定ステップ（元画像 → アイコン → 数字） ── */}
      <div className="section-label">入力パイプライン</div>
      <div className="pipeline-row">
        <ImageCard image={srcImage} large />
        <div className="arrow">▶</div>
        <ImageCard image={iconImage} />
        <div className="arrow">▶</div>
        <ImageCard image={numberImage} />
      </div>

      {/* ── 前処理カラム ── */}
      {preprocessResults.length > 0 && (
        <>
          <div className="section-label">前処理 × OCR 結果</div>
          <div className="preprocess-row">
            {preprocessResults.map((result) => (
              <PreprocessCard key={result.name} result={result} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default App
