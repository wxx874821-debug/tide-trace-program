# 岛屿素材授权记录

最后核查与下载日期：2026-08-13

首批 Production Artwork 均由 Winslow Homer（1836–1910）的传统水彩作品处理而来。对应 Wikimedia Commons 文件页将作品及其二维忠实复制品标记为 Public Domain Mark 1.0 或 CC0；允许商业使用与修改，不要求署名。项目仍主动保留作者、标题、来源和处理记录。

统一处理：居中裁切为 4:3、缩放至 1200×900、饱和度 88%、对比度 94%、亮度 104%、叠加 3.5% 奶油纸色，导出 WebP quality 82。未使用生成式编辑。

| asset filename | original title | author | source page / original URL | license | commercial | modification | attribution | notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `stage-0/tide_default.webp` | *Shore and Surf, Nassau* (1899) | Winslow Homer | [source](https://commons.wikimedia.org/wiki/File:Winslow_Homer_-_Shore_and_Surf,_Nassau_(1899).jpg) / [original](https://commons.wikimedia.org/wiki/Special:Redirect/file/Winslow_Homer_-_Shore_and_Surf,_Nassau_(1899).jpg) | Public Domain Mark 1.0 / CC0 | Yes | Yes | No | 海、潮水、岩石；Stage 0 |
| `stage-1/trace_default.webp` | *Rocky Shore, Bermuda* (1900) | Winslow Homer | [source](https://commons.wikimedia.org/wiki/File:Winslow_Homer_-_Rocky_Shore,_Bermuda_-_Google_Art_Project.jpg) / [original](https://commons.wikimedia.org/wiki/Special:Redirect/file/Winslow_Homer_-_Rocky_Shore,_Bermuda_-_Google_Art_Project.jpg) | Public Domain Mark 1.0 | Yes | Yes | No | 岩岸与潮水通道；Stage 1 |
| `stage-2/shore_default.webp` | *Natural Bridge, Bermuda* (ca. 1901) | Winslow Homer | [source](https://commons.wikimedia.org/wiki/File:Winslow_Homer_-_Natural_Bridge,_Bermuda.jpg) / [original](https://commons.wikimedia.org/wiki/Special:Redirect/file/Winslow_Homer_-_Natural_Bridge,_Bermuda.jpg) | Public Domain Mark 1.0 | Yes | Yes | No | 开阔海面与完整岩岸；Stage 2 |
| `stage-3/balanced.webp` | *Bermuda* (1900) | Winslow Homer | [source](https://commons.wikimedia.org/wiki/File:Winslow_Homer_-_Bermuda_(1900).jpg) / [original](https://commons.wikimedia.org/wiki/Special:Redirect/file/Winslow_Homer_-_Bermuda_(1900).jpg) | Public Domain Mark 1.0 | Yes | Yes | No | 树木、海面、岩岸平衡；Stage 3 Balanced |
| `stage-3/quietness.webp` | *Road in Bermuda* (ca. 1899–1901) | Winslow Homer | [source](https://commons.wikimedia.org/wiki/File:Winslow_Homer_-_Road_in_Bermuda_(1899-1901).jpg) / [original](https://commons.wikimedia.org/wiki/Special:Redirect/file/Winslow_Homer_-_Road_in_Bermuda_(1899-1901).jpg) | Public Domain Mark 1.0 | Yes | Yes | No | 树荫、收拢道路、远处海面；Quietness |
| `stage-3/warmth.webp` | *Salt Kettle, Bermuda* (1899) | Winslow Homer | [source](https://commons.wikimedia.org/wiki/File:Winslow_Homer_-_Salt_Kettle,_Bermuda_(1899).jpg) / [original](https://commons.wikimedia.org/wiki/Special:Redirect/file/Winslow_Homer_-_Salt_Kettle,_Bermuda_(1899).jpg) | Public Domain Mark 1.0 | Yes | Yes | No | 水边住宅、柔和云层和倒影；Warmth |
| `stage-3/home.webp` | *Shore at Bermuda* (ca. 1899) | Winslow Homer | [source](https://commons.wikimedia.org/wiki/File:Winslow_Homer_-_Shore_at_Bermuda_(ca.1899).jpg) / [original](https://commons.wikimedia.org/wiki/Special:Redirect/file/Winslow_Homer_-_Shore_at_Bermuda_(ca.1899).jpg) | Public Domain Mark 1.0 | Yes | Yes | No | 面海住宅、草地与栖居感；Home |

生产路径均以 `miniprogram/assets/island/scenes/` 为根。原始下载件保存在 `docs/island-source-assets/` 供授权审计，不会被运行时代码引用。

## 未使用候选

- *Flower Garden and Bungalow, Bermuda*：来源页为 CC0，但下载件为黑白复制图，与正式彩色系列不一致。
- Pixabay *Island, Watercolor, Sea*：许可允许商用与修改，但未能取得可验证的原始下载文件。
- 其他摄影、AI-generated、3D、插画授权不清或语义不匹配素材均未下载进入正式目录。
