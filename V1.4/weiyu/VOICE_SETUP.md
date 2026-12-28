# 未语 V1.4 远程对话与角色语音配置

未语使用云端 Qwen 生成对话，角色语音使用远程语音服务。浏览器只访问未语自己的 `/api/chat/completions` 和 `/api/voice`，不会看到或保存任何供应商密钥，也不需要启动本机模型或本机语音服务。

## 填写位置

复制 `.dev.vars.example` 为 `.dev.vars`，填写：

```dotenv
QWEN_API_KEY=你的Qwen服务密钥
QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
QWEN_MODEL=qwen-flash-character
QWEN_ASR_URL=
QWEN_ASR_MODEL=qwen3-asr-flash
WEIYU_DOUBAO_API_KEY=你的角色语音服务密钥
```

`QWEN_BASE_URL` 和 `QWEN_MODEL` 可以按你实际开通的 Qwen 兼容接口修改。密钥只放在 `.dev.vars`，不要提交到 GitHub。

## 角色声线

`voice.defaults.json` 保存四种语言和四位角色的默认声线，共 16 组。角色语音会根据日常、安慰、开心和晚安四种场景自动调整语速与演绎方向：

- 凪保持温润慢热，保留自然停顿。
- 莲保持沉静成熟，语句短而稳。
- 律保持明快直率，安慰时会主动放慢。
- 叙真保持醇厚松弛，情绪低落时收起玩笑。

## 启动和检查

在 `V1.4/weiyu` 目录执行：

```powershell
pnpm install
node start-local.mjs
```

打开 `http://127.0.0.1:5273/` 后，进入角色页和声音设置。配置正确时，四种语言会显示可用角色声线，试听请求走未语自己的服务端接口。

如果提示“语音服务暂未连接”，先检查 `.dev.vars` 是否存在、密钥是否有效，再重启 `node start-local.mjs`。页面不会显示具体供应商名称。