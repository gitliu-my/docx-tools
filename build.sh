#!/bin/bash

# DOCX Tools 插件打包脚本
# 使用方法: ./build.sh

echo "🚀 开始打包 DOCX Tools 插件..."

# 检查是否安装了 vsce
if ! command -v vsce &> /dev/null; then
    echo "❌ 错误: 未找到 vsce 命令"
    echo "请先安装 vsce: npm install -g vsce"
    exit 1
fi

# 检查是否安装了依赖
if [ ! -d "node_modules" ]; then
    echo "❌ 错误: 未找到 node_modules 目录"
    echo "请先安装依赖: npm install"
    exit 1
fi

# 清理之前的构建文件
echo "🧹 清理之前的构建文件..."
rm -f *.vsix
rm -rf out/

# 安装依赖
echo "📦 安装依赖..."
npm install

# 编译 TypeScript
echo "🔨 编译 TypeScript..."
npm run compile

if [ $? -ne 0 ]; then
    echo "❌ 编译失败"
    exit 1
fi

# 打包插件
echo "📦 打包插件..."
vsce package --allow-missing-repository

if [ $? -eq 0 ]; then
    echo "✅ 打包成功！"
    
    # 显示生成的文件信息
    if [ -f "*.vsix" ]; then
        vsix_file=$(ls *.vsix 2>/dev/null | head -1)
        if [ -n "$vsix_file" ]; then
            file_size=$(ls -lh "$vsix_file" | awk '{print $5}')
            echo "📁 生成文件: $vsix_file ($file_size)"
            echo ""
            echo "🎉 插件打包完成！"
            echo ""
            echo "安装方法:"
            echo "1. 命令行安装: code --install-extension $vsix_file"
            echo "2. VSCode界面安装:"
            echo "   - 按 Ctrl+Shift+P (Windows/Linux) 或 Cmd+Shift+P (Mac)"
            echo "   - 输入 'Extensions: Install from VSIX...'"
            echo "   - 选择 $vsix_file 文件"
        fi
    fi
else
    echo "❌ 打包失败"
    exit 1
fi
