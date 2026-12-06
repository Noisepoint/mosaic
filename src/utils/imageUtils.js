/**
 * 图像处理工具函数
 * 实现马赛克和模糊效果算法
 */

/**
 * 应用马赛克效果
 * @param {ImageData} imageData - 图像数据
 * @param {number} x - 起始x坐标
 * @param {number} y - 起始y坐标
 * @param {number} width - 区域宽度
 * @param {number} height - 区域高度
 * @param {number} mosaicSize - 马赛克块大小
 * @returns {ImageData} 处理后的图像数据
 */
export const applyMosaic = (imageData, x, y, width, height, mosaicSize) => {
  const data = imageData.data;
  const imgWidth = imageData.width;

  // 确保坐标在有效范围内
  const startX = Math.max(0, Math.floor(x));
  const startY = Math.max(0, Math.floor(y));
  const endX = Math.min(imgWidth, Math.floor(x + width));
  const endY = Math.min(imageData.height, Math.floor(y + height));

  // 遍历每个马赛克块
  for (let py = startY; py < endY; py += mosaicSize) {
    for (let px = startX; px < endX; px += mosaicSize) {
      // 计算当前块的实际边界
      const blockWidth = Math.min(mosaicSize, endX - px);
      const blockHeight = Math.min(mosaicSize, endY - py);

      // 计算块内平均颜色
      let r = 0, g = 0, b = 0, a = 0;
      let pixelCount = 0;

      for (let by = py; by < py + blockHeight; by++) {
        for (let bx = px; bx < px + blockWidth; bx++) {
          const index = (by * imgWidth + bx) * 4;
          r += data[index];
          g += data[index + 1];
          b += data[index + 2];
          a += data[index + 3];
          pixelCount++;
        }
      }

      // 计算平均值
      r = Math.round(r / pixelCount);
      g = Math.round(g / pixelCount);
      b = Math.round(b / pixelCount);
      a = Math.round(a / pixelCount);

      // 将平均颜色应用到整个块
      for (let by = py; by < py + blockHeight; by++) {
        for (let bx = px; bx < px + blockWidth; bx++) {
          const index = (by * imgWidth + bx) * 4;
          data[index] = r;
          data[index + 1] = g;
          data[index + 2] = b;
          data[index + 3] = a;
        }
      }
    }
  }

  return imageData;
};

/**
 * 应用模糊效果
 * @param {ImageData} imageData - 图像数据
 * @param {number} x - 起始x坐标
 * @param {number} y - 起始y坐标
 * @param {number} width - 区域宽度
 * @param {number} height - 区域高度
 * @param {number} radius - 模糊半径
 * @returns {ImageData} 处理后的图像数据
 */
/**
 * 计算近似标准差为 sigma 的 n 遍盒式滤波半径（Peter Kovesi 标准公式）
 */
function boxesForGauss(sigma, n) {
  const wIdeal = Math.sqrt((12 * sigma * sigma) / n + 1);
  let wl = Math.floor(wIdeal);
  if (wl % 2 === 0) wl--;
  const wu = wl + 2;
  const mIdeal = (12 * sigma * sigma - n * wl * wl - 4 * n * wl - 3 * n) / (-4 * wl - 4);
  const m = Math.round(mIdeal);
  const radii = [];
  for (let i = 0; i < n; i++) {
    const size = i < m ? wl : wu;
    radii.push(Math.max(1, Math.floor((size - 1) / 2)));
  }
  return radii;
}

/**
 * 一维水平盒式模糊（O(W*H) 滑动窗口，与半径无关）
 */
function boxBlurH(src, dst, w, h, r) {
  const iarr = 1 / (r + r + 1);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let ti = row * 4;
    let li = row * 4;
    let ri = (row + Math.min(r, w - 1)) * 4;

    const fvR = src[ti], fvG = src[ti + 1], fvB = src[ti + 2], fvA = src[ti + 3];
    const lastIdx = (row + w - 1) * 4;
    const lvR = src[lastIdx], lvG = src[lastIdx + 1], lvB = src[lastIdx + 2], lvA = src[lastIdx + 3];

    let valR = (r + 1) * fvR;
    let valG = (r + 1) * fvG;
    let valB = (r + 1) * fvB;
    let valA = (r + 1) * fvA;

    for (let j = 0; j < r; j++) {
      const idx = (row + Math.min(j, w - 1)) * 4;
      valR += src[idx];
      valG += src[idx + 1];
      valB += src[idx + 2];
      valA += src[idx + 3];
    }

    for (let x = 0; x < w; x++) {
      const rIdx = (row + Math.min(x + r, w - 1)) * 4;
      const lIdx = x - r - 1 < 0 ? -1 : (row + x - r - 1) * 4;

      if (x > 0) {
        valR += src[rIdx] - (lIdx < 0 ? fvR : src[lIdx]);
        valG += src[rIdx + 1] - (lIdx < 0 ? fvG : src[lIdx + 1]);
        valB += src[rIdx + 2] - (lIdx < 0 ? fvB : src[lIdx + 2]);
        valA += src[rIdx + 3] - (lIdx < 0 ? fvA : src[lIdx + 3]);
      }

      dst[ti] = valR * iarr;
      dst[ti + 1] = valG * iarr;
      dst[ti + 2] = valB * iarr;
      dst[ti + 3] = valA * iarr;
      ti += 4;
    }

    // 避免未使用变量警告
    void li;
    void ri;
    void lvR;
    void lvG;
    void lvB;
    void lvA;
  }
}

/**
 * 一维垂直盒式模糊（O(W*H) 滑动窗口，与半径无关）
 */
function boxBlurV(src, dst, w, h, r) {
  const iarr = 1 / (r + r + 1);
  for (let x = 0; x < w; x++) {
    const firstIdx = x * 4;
    const fvR = src[firstIdx], fvG = src[firstIdx + 1], fvB = src[firstIdx + 2], fvA = src[firstIdx + 3];

    let valR = (r + 1) * fvR;
    let valG = (r + 1) * fvG;
    let valB = (r + 1) * fvB;
    let valA = (r + 1) * fvA;

    for (let j = 0; j < r; j++) {
      const idx = (Math.min(j, h - 1) * w + x) * 4;
      valR += src[idx];
      valG += src[idx + 1];
      valB += src[idx + 2];
      valA += src[idx + 3];
    }

    for (let y = 0; y < h; y++) {
      const bIdx = (Math.min(y + r, h - 1) * w + x) * 4;
      const tIdx = y - r - 1 < 0 ? -1 : ((y - r - 1) * w + x) * 4;

      if (y > 0) {
        valR += src[bIdx] - (tIdx < 0 ? fvR : src[tIdx]);
        valG += src[bIdx + 1] - (tIdx < 0 ? fvG : src[tIdx + 1]);
        valB += src[bIdx + 2] - (tIdx < 0 ? fvB : src[tIdx + 2]);
        valA += src[bIdx + 3] - (tIdx < 0 ? fvA : src[tIdx + 3]);
      }

      const outIdx = (y * w + x) * 4;
      dst[outIdx] = valR * iarr;
      dst[outIdx + 1] = valG * iarr;
      dst[outIdx + 2] = valB * iarr;
      dst[outIdx + 3] = valA * iarr;
    }
  }
}

export const applyBlur = (imageData, x, y, width, height, radius) => {
  const data = imageData.data;
  const imgWidth = imageData.width;
  const imgHeight = imageData.height;

  // 确保坐标在有效范围内
  const startX = Math.max(0, Math.floor(x));
  const startY = Math.max(0, Math.floor(y));
  const endX = Math.min(imgWidth, Math.floor(x + width));
  const endY = Math.min(imgHeight, Math.floor(y + height));

  const sigma = Math.max(1, Number(radius) || 1);
  if (startX >= endX || startY >= endY) return imageData;

  // 采样选区时向外扩边，避免边缘采样不足导致模糊变弱或出现生硬黑边
  const pad = Math.ceil(sigma * 2.5);
  const padStartX = Math.max(0, startX - pad);
  const padStartY = Math.max(0, startY - pad);
  const padEndX = Math.min(imgWidth, endX + pad);
  const padEndY = Math.min(imgHeight, endY + pad);
  const patchW = padEndX - padStartX;
  const patchH = padEndY - padStartY;

  let bufA = new Float32Array(patchW * patchH * 4);
  let bufB = new Float32Array(patchW * patchH * 4);

  for (let py = 0; py < patchH; py++) {
    const srcRow = (padStartY + py) * imgWidth + padStartX;
    const dstRow = py * patchW;
    for (let px = 0; px < patchW; px++) {
      const s = (srcRow + px) * 4;
      const d = (dstRow + px) * 4;
      bufA[d] = data[s];
      bufA[d + 1] = data[s + 1];
      bufA[d + 2] = data[s + 2];
      bufA[d + 3] = data[s + 3];
    }
  }

  // 三遍盒式模糊精准近似标准差 = sigma 的真实高斯模糊（大半径依然毫秒级完成）
  const radii = boxesForGauss(sigma, 3);
  for (const r of radii) {
    boxBlurH(bufA, bufB, patchW, patchH, r);
    boxBlurV(bufB, bufA, patchW, patchH, r);
  }

  // 仅写回选区内部像素
  const offsetX = startX - padStartX;
  const offsetY = startY - padStartY;
  const selW = endX - startX;
  const selH = endY - startY;

  for (let py = 0; py < selH; py++) {
    const srcRow = (offsetY + py) * patchW + offsetX;
    const dstRow = (startY + py) * imgWidth + startX;
    for (let px = 0; px < selW; px++) {
      const s = (srcRow + px) * 4;
      const d = (dstRow + px) * 4;
      data[d] = Math.round(bufA[s]);
      data[d + 1] = Math.round(bufA[s + 1]);
      data[d + 2] = Math.round(bufA[s + 2]);
      data[d + 3] = Math.round(bufA[s + 3]);
    }
  }

  return imageData;
};

/**
 * 应用效果到选区列表
 * @param {ImageData} imageData - 图像数据
 * @param {Array} selections - 选区列表
 * @param {string} effectType - 效果类型 ('mosaic' 或 'blur')
 * @param {number} effectParam - 效果参数（马赛克大小或模糊半径）
 * @returns {ImageData} 处理后的图像数据
 */
export const applyEffectsToSelections = (imageData, selections, effectType, effectParam) => {
  // 创建图像数据副本
  const processedData = new ImageData(
    new Uint8ClampedArray(imageData.data),
    imageData.width,
    imageData.height
  );

  // 对每个选区应用效果
  selections.forEach(selection => {
    if (selection.type === 'rectangle') {
      if (effectType === 'mosaic') {
        applyMosaic(processedData, selection.x, selection.y, selection.width, selection.height, effectParam);
      } else if (effectType === 'blur') {
        applyBlur(processedData, selection.x, selection.y, selection.width, selection.height, effectParam);
      }
    }
  });

  return processedData;
};

/**
 * 导出图片
 * @param {HTMLCanvasElement} canvas - 画布元素
 * @param {Object} options - 导出选项
 * @param {string} options.format - 导出格式 ('png' 或 'jpg')
 * @param {number} options.quality - 导出质量 (0-1, 仅对JPG有效)
 * @param {boolean} options.originalSize - 是否导出原始大小
 * @returns {string} 图片的data URL
 */
export const exportImage = (canvas, options = {}) => {
  const {
    format = 'png',
    quality = 0.9,
    originalSize = false
  } = options;

  let exportCanvas = canvas;
  let exportWidth = canvas.width;
  let exportHeight = canvas.height;

  // 如果需要原始大小，重新绘制到新画布
  if (originalSize && canvas.originalWidth && canvas.originalHeight) {
    exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvas.originalWidth;
    exportCanvas.height = canvas.originalHeight;

    const ctx = exportCanvas.getContext('2d');
    ctx.drawImage(canvas, 0, 0, canvas.originalWidth, canvas.originalHeight);

    exportWidth = canvas.originalWidth;
    exportHeight = canvas.originalHeight;
  }

  // 格式化MIME类型
  const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';

  return exportCanvas.toDataURL(mimeType, quality);
};

/**
 * 下载图片
 * @param {string} dataUrl - 图片的data URL
 * @param {string} filename - 文件名
 */
export const downloadImage = (dataUrl, filename) => {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};