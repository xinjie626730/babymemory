# 部署到腾讯云 COS(手机随时可访问)

> 为什么换:Vercel 在中国大陆被墙,手机打不开。腾讯云 COS 国内极快、免费额度足够(50GB/月)。

## 准备物

- 构建产物:`F:\claude生成文件\新生儿记录App\app-web\dist\`(已构建好,共 9 个文件)
- 或打包版:`app-web\dist-deploy.zip`(解压后就是上面那些文件)

## 步骤 1:注册/登录腾讯云

1. 打开 https://cloud.tencent.com/ 注册(微信/QQ 扫码最快)
2. 完成**实名认证**(个人:身份证 + 人脸)。没实名无法创建存储桶

## 步骤 2:创建存储桶(对象存储 COS)

1. 打开 https://console.cloud.tencent.com/cos/bucket
2. 点「创建存储桶」,填:
   - **名称**:任意,如 `babyapp`(系统会自动加 `-125xxxxxxx` 后缀)
   - **所属地域**:选离你近的,如 **广州 ap-guangzhou**
   - **访问权限**:**公有读私有写** ← 必须,否则手机打不开
   - 其余保持默认
3. 点「创建」

创建完记下:
- **存储桶名称**(完整,如 `babyapp-1250000000`)
- **地域**(如 `ap-guangzhou`)

## 步骤 3:上传文件

1. 进入刚创建的存储桶 → 点「上传文件」
2. 把 `dist\` 文件夹里的**全部内容**拖进去:
   ```
   index.html
   manifest.webmanifest
   sw.js
   registerSW.js
   workbox-9c191d2f.js
   icon-192.png
   icon-512.png
   assets\  ← 整个文件夹(里面 3 个文件)
   ```
   ⚠️ 注意:`assets` 要作为**文件夹**上传(里面的文件要保留 `assets/` 路径)
3. 上传完成后,确认列表里能看到 `index.html` 和 `assets/` 目录

## 步骤 4:开启静态网站

1. 存储桶左侧菜单 →「基础配置」→ 找到「静态网站」→ 点「配置」
2. 打开「静态网站」开关
3. 填:
   - **索引文档**:`index.html`
   - **错误文档**:`index.html`(SPA 路由回退用)
4. 保存后,页面会给你一个**静态网站访问地址**,形如:
   ```
   https://babyapp-1250000000.cos-website.ap-guangzhou.myqcloud.com
   ```

## 步骤 5:手机安装

手机浏览器打开上面那个链接:
- **安卓 Chrome** → 菜单 ⋮ →「安装应用」/「添加到主屏幕」
- **iOS Safari** → 分享 📤 →「添加到主屏幕」

桌面出现「宝宝屋」图标,点开全屏运行,数据存手机本地。

## 常见问题

| 现象 | 解决 |
|---|---|
| 手机打开是 XML 报错页 | 静态网站没开,或访问的是 `cos.ap-...` 而非 `cos-website.ap-...` |
| 打开显示下载而非网页 | 文件 `Content-Type` 不对;重新上传时确保 html 识别为 text/html |
| 刷新后 404 | 静态网站「错误文档」要设成 `index.html` |
| 图标不显示/无法安装 | 必须走 https 的 `cos-website` 域名;确认 icon-192.png、icon-512.png 在根目录 |

## 以后更新版本

1. 在 `app-web` 里 `npm run build`
2. 重新上传 `dist` 里变化的文件(主要是 `assets/` 里的新 hash 文件和 `sw.js`)
