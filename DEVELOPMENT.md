# DOCX Tools - 开发文档

## 🛠️ 开发环境

### 环境要求
- Node.js v20.19.5 或更高版本
- npm 10.8.2 或更高版本
- VSCode 1.74.0 或更高版本
- TypeScript 4.9.5 或更高版本
- vsce 2.15.0 (VSCode Extension Manager)

### 安装依赖
```bash
npm install
```

### 安装开发工具
```bash
# 安装VSCode扩展打包工具
npm install -g vsce

# 或使用新版本
npm install -g @vscode/vsce
```

## 🚀 开发流程

### 开发模式运行
```bash
# 在VSCode中打开项目
# 按 F5 键启动扩展开发主机
# 在新窗口中测试插件功能
```

### 编译代码
```bash
npm run compile
```

### 监听模式编译
```bash
npm run watch
```

### 打包插件
```bash
# 使用提供的打包脚本（推荐）
./build.sh

# 或手动打包
vsce package --allow-missing-repository
```

## 📁 项目结构

```
docx-tools/
├── src/
│   └── extension.ts       # 主要插件逻辑
├── out/                   # 编译输出目录
├── .vscode/              # VSCode配置
│   ├── launch.json       # 调试配置
│   └── tasks.json        # 任务配置
├── package.json          # 插件配置和依赖
├── tsconfig.json         # TypeScript配置
├── build.sh             # 打包脚本
├── README.md            # 用户文档
├── DEVELOPMENT.md       # 开发文档（本文件）
└── LICENSE              # 许可证
```

## 🔧 技术实现

### 核心技术栈
- **TypeScript**: 主要开发语言
- **VSCode API**: 插件开发框架
- **yauzl**: ZIP文件解压库
- **yazl**: ZIP文件压缩库

### 主要功能模块

#### 1. 解压功能 (`extractDocx`)
- 使用 `yauzl` 库解压DOCX文件
- 递归创建目录结构
- 处理文件流和错误

#### 2. 压缩功能 (`compressToDocx`)
- 使用 `yazl` 库压缩文件夹
- 递归添加所有文件
- 保持原始文件结构

#### 3. 重名处理 (`getUniquePath`)
- 检测文件/文件夹是否存在
- 自动添加数字后缀
- 支持递增编号

### 插件配置

#### package.json 关键配置
```json
{
  "activationEvents": [
    "onCommand:docx-tools.extractDocx",
    "onCommand:docx-tools.compressDocx"
  ],
  "contributes": {
    "commands": [...],
    "menus": {
      "explorer/context": [...]
    }
  }
}
```

#### 右键菜单配置
- `.docx` 文件显示"解压DOCX"选项
- `.docx-extracted` 文件夹显示"压缩成DOCX"选项

## 🧪 测试

### 功能测试
1. 创建测试DOCX文件
2. 测试解压功能
3. 测试压缩功能
4. 测试重名文件处理
5. 验证生成的文件可以正常打开

### 测试脚本
```bash
# 运行打包脚本（包含编译和打包）
./build.sh

# 检查生成的文件
ls -la *.vsix
```

## 📦 发布流程

### 1. 更新版本号
```bash
# 更新package.json中的版本号
# 或使用vsce自动更新
vsce publish patch  # 1.0.0 -> 1.0.1
vsce publish minor  # 1.0.0 -> 1.1.0
vsce publish major  # 1.0.0 -> 2.0.0
```

### 2. 本地测试
```bash
# 打包插件
./build.sh

# 安装测试
code --install-extension docx-tools-1.0.0.vsix

# 测试功能
# 卸载旧版本
code --uninstall-extension docx-tools.docx-tools
```

### 3. 发布到市场（可选）
```bash
# 创建发布者账户
vsce create-publisher your-publisher-name

# 登录
vsce login your-publisher-name

# 发布
vsce publish
```

## 🐛 调试

### 调试配置
- 使用 `.vscode/launch.json` 配置调试
- 按 F5 启动调试模式
- 在扩展开发主机中测试

### 日志输出
- 使用 `console.log` 输出调试信息
- 在VSCode的输出面板中查看日志
- 使用 `vscode.window.showInformationMessage` 显示用户消息

## 📝 代码规范

### TypeScript配置
- 使用严格模式
- 启用所有类型检查
- 生成source map用于调试

### 错误处理
- 使用Promise处理异步操作
- 提供详细的错误信息
- 用户友好的错误提示

## 🔄 更新日志

### v1.0.0
- 初始版本
- 支持DOCX文件解压和压缩
- 智能重名文件处理
- 右键菜单集成

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

## 📞 支持

如有问题，请提交Issue或联系开发者。
