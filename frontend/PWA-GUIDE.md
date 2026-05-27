# PWA（渐进式Web应用）指南

本指南将帮助你将校园活动集散平台构建为一个可以下载和运行的PWA（渐进式Web应用）。

## 什么是PWA？

PWA（Progressive Web App）是一种结合了Web和原生应用优点的应用形式，它具有以下特点：

- 可以像原生应用一样安装到设备上
- 可以离线访问
- 可以发送推送通知
- 具有原生应用的用户体验

## 如何构建PWA

### 步骤1：生成图标

PWA需要不同尺寸的图标文件。你可以使用以下方法生成图标：

1. **使用在线工具**：
   - 访问 https://favicon.io/favicon-generator/
   - 上传一个1024x1024的原始图标
   - 选择生成所有尺寸的图标
   - 下载生成的图标包
   - 将图标文件复制到 `public/icons/` 目录

2. **使用脚本生成**：
   ```bash
   # 安装依赖
   npm install canvas
   
   # 运行图标生成脚本
   node public/icons/generate-icons.js
   ```

### 步骤2：构建前端项目

```bash
# 进入前端目录
cd frontend

# 安装依赖
npm install

# 构建项目
npm run build
```

构建完成后，会在 `dist` 目录生成生产环境的代码。

### 步骤3：部署项目

将 `dist` 目录中的文件部署到任何静态网站托管服务，例如：

- GitHub Pages
- Vercel
- Netlify
- 自己的服务器

### 步骤4：安装PWA

当项目部署完成后，用户可以通过以下步骤将其安装为PWA：

#### 在Chrome浏览器中（桌面端）：

1. 访问部署后的网站
2. 点击地址栏右侧的 "安装" 按钮
3. 按照提示完成安装

#### 在Chrome浏览器中（移动端）：

1. 访问部署后的网站
2. 点击浏览器菜单按钮
3. 选择 "添加到主屏幕"
4. 按照提示完成安装

#### 在Safari浏览器中（iOS设备）：

1. 访问部署后的网站
2. 点击 "分享" 按钮
3. 选择 "添加到主屏幕"
4. 按照提示完成安装

## 测试PWA

### 本地测试

```bash
# 进入前端目录
cd frontend

# 启动预览服务器
npm run preview
```

然后在浏览器中访问预览服务器地址，测试PWA功能。

### 检查PWA状态

使用Chrome的开发者工具检查PWA状态：

1. 打开Chrome浏览器
2. 访问部署后的网站
3. 按 F12 打开开发者工具
4. 切换到 "Application" 标签页
5. 检查 "Service Workers" 和 "Manifest" 部分

## 故障排除

### 图标不显示
- 确保图标文件存在于 `public/icons/` 目录中
- 确保图标文件路径在 `manifest.json` 中正确配置

### 无法安装PWA
- 确保网站使用HTTPS协议
- 确保 `manifest.json` 和 `service-worker.js` 文件正确配置
- 确保网站可以正常访问

### 离线功能不工作
- 确保 `service-worker.js` 文件正确配置
- 确保需要缓存的资源在 `urlsToCache` 数组中正确配置

## 总结

通过以上步骤，你可以将校园活动集散平台构建为一个可以下载和运行的PWA，用户可以像使用原生应用一样使用它，享受更好的用户体验。