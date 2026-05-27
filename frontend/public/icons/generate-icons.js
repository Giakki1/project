// 图标生成脚本
// 注意：此脚本需要安装node-canvas库才能运行
// 运行命令：npm install canvas

const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');

// 图标尺寸列表
const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

// 生成图标
async function generateIcons() {
  try {
    // 创建一个简单的图标
    for (const size of sizes) {
      const canvas = createCanvas(size, size);
      const ctx = canvas.getContext('2d');
      
      // 绘制背景
      ctx.fillStyle = '#4CAF50';
      ctx.fillRect(0, 0, size, size);
      
      // 绘制活动图标
      ctx.fillStyle = '#ffffff';
      ctx.font = `${size * 0.5}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🎉', size / 2, size / 2);
      
      // 保存图标
      const outputPath = path.join(__dirname, `icon-${size}x${size}.png`);
      const out = fs.createWriteStream(outputPath);
      const stream = canvas.createPNGStream();
      stream.pipe(out);
      out.on('finish', () => {
        console.log(`生成图标: icon-${size}x${size}.png`);
      });
    }
  } catch (error) {
    console.error('生成图标失败:', error);
  }
}

// 运行生成
if (require.main === module) {
  generateIcons();
}

module.exports = generateIcons;