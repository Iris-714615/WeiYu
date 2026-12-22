# 未语 WeiYu

面向日韩及国际用户的 AI 情感陪伴产品。

## 当前版本 V1.3

- [完整源码](V1.3/weiyu)，基于 A7s Builder。
- 日语、韩语、中文、英语四语界面和四位差异化角色。
- Qwen4 本地对话、可选择保存的记忆、关系成长、晚安信和语音输入。
- 豆包云语音，四个角色均支持日常、安慰、开心和晚安试听。

## 本地体验

进入 `V1.3/weiyu`，使用 Node.js 24+ 和 pnpm 10.34.5 安装依赖：

```powershell
pnpm install
node start-local.mjs
```

启动脚本会检查 `127.0.0.1:8080` 的 Qwen4 服务，并在本地配置满足时启动语音和听写服务。若模型尚未启动，需要先准备 llama.cpp、Qwen4 GGUF 文件，并根据 `start-local.mjs` 中的路径调整本机配置。语音与听写服务依赖本机 Python 环境及模型目录，参见 `speech.py`、`listen.py` 和 [豆包语音配置](V1.3/weiyu/VOICE_SETUP.md)。

本地访问 `http://127.0.0.1:5273/`。仓库提供 `voice.config.example.json` 配置示例，使用者自行准备 `voice.secrets.json`。模型权重、密钥、日志及依赖安装目录由本机管理。

历史版本和原始项目保留在原目录。
