# HENGBOT Sirius 网站预览

[在线浏览](https://perry-dzip.github.io/hengbot-sirius-site-preview/) · [下载本版 ZIP](https://github.com/Perry-Dzip/hengbot-sirius-site-preview/archive/refs/tags/v2026.12.21.zip)

## 体验 Sirius

- [选择表情](https://perry-dzip.github.io/hengbot-sirius-site-preview/sirius.html#screen)　左右拖动表情卡片，或点箭头在 34 个表情间循环切换。
- [查看头部芯片](https://perry-dzip.github.io/hengbot-sirius-site-preview/sirius.html#chip)　先向上滚动回到全身视角，再向下滚动查看头部透视示意。
- [编辑动作](https://perry-dzip.github.io/hengbot-sirius-site-preview/sirius.html#joints)　在彩色网格上拖动头、身体或腿部，用下方滑杆微调。按「＋」保存姿势，添加至少两帧后按播放。点击帧编号可单独编辑这一帧。
- [比较套装](https://perry-dzip.github.io/hengbot-sirius-site-preview/pre-order.html) · [Newsroom](https://perry-dzip.github.io/hengbot-sirius-site-preview/newsroom.html) · [Support Center](https://perry-dzip.github.io/hengbot-sirius-site-preview/support.html)

此站用于预览。预售尚未开放，页面不接受订单或付款。网页中的动作编辑只作用于屏幕模型。

## 在本机预览下载版

解压 ZIP，进入包含 `index.html` 的目录，在终端运行下方命令。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 [本机首页](http://127.0.0.1:8000/)。请使用支持 WebGL 的浏览器。直接双击 HTML 文件可能导致三维模型加载失败。

部署到其他静态服务器时请保留所有 HTML 文件及 `.nojekyll`、`theme-assets/`、`story-assets/` 和 `blogs/` 的相对位置。
