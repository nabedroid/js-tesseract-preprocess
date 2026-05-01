
// const waitForImageLoad = () => {
//   const inputImageElement = document.getElementById("input");
//   if (inputImageElement.complete) {
//     main();
//   } else {
//     inputImageElement.onload = main;
//   }
// };

const recognize = async (mat) => {
  // worker
  const worker = await Tesseract.createWorker();
  // Mat を canvas に書き出す
  const canvas = document.createElement('canvas');
  canvas.width = mat.cols;
  canvas.height = mat.rows;
  cv.imshow(canvas, mat);
  // ocr 実行
  const ret = await worker.recognize(canvas, {}, {
    blocks: true,
    hocr: true,
    imageColor: true,
    imageGrey: true,
    imageBinary: true,
  });
  // メモリ解放
  await worker.terminate();
  return ret;
};

function decodePng(data) {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  console.log("シグネチャ", data.slice(0, 8).toHex());
  console.log("length", view.getInt32(8, false));
  console.log("type", String.fromCharCode(...data.slice(12, 16)));
  console.log("width", view.getInt32(16, false));
  console.log("height", view.getInt32(20, false));
  console.log("depth",view.getUint8(24));
  console.log("color type", view.getUint8(25));
  console.log("圧縮方式", view.getUint8(26));
  console.log("フィルター方式", view.getUint8(27));
  console.log("インターレース方式", view.getUint8(28));
}

const main = async () => {
  // Mat 読み込み
  const inputImageElement = document.getElementById("input");
  await inputImageElement.decode();
  const imageMat = cv.imread(inputImageElement);
  // 文字抽出
  const ret = await recognize(imageMat);
  document.getElementById("text").innerText = ret.data.text;
  document.getElementById("imageColor").src = ret.data.imageColor;
  document.getElementById("imageGrey").src = ret.data.imageGrey;
  document.getElementById("imageBinary").src = ret.data.imageBinary;

  const mat = cv.imread('./錆びた撃針.png');
  mat.delete();
  const decodeData = Uint8Array.fromBase64(ret.data.imageColor.split(',')[1]);
  decodePng(decodeData);

  console.log(ret);
  applyHocrOverlay(ret);
  imageMat.delete();
  
}

function applyHocrOverlay(ret) {
  const container = document.getElementById('hocr-overlay');
  container.innerHTML = ret.data.hocr;    
  const elements = Array.from(container.querySelectorAll('.ocr_page, .ocr_carea, .ocr_par, .ocr_line, .ocrx_word'));
  elements.forEach(el => {
    container.appendChild(el);
    elements.forEach(el => {
      // title属性から bbox 座標を抽出
      const match = el.title.match(/bbox (\d+) (\d+) (\d+) (\d+)/);
      if (match) {
        const [_, x1, y1, x2, y2] = match.map(Number);
        // スタイルの適用
        el.style.left = x1 + 'px';
        el.style.top = y1 + 'px';
        el.style.width = (x2 - x1) + 'px';
        el.style.height = (y2 - y1) + 'px';
        // el.style.boxSizing = 'border-box';
      }
    });
  });
}

