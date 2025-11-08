#!/bin/bash

# 技能管家应用启动脚本

echo "🎯 技能管家 - Skill Tracker"
echo "============================"

# 检查Node.js是否安装
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 未检测到Node.js"
    echo "请先安装Node.js (https://nodejs.org/)"
    exit 1
fi

# 检查npm是否安装
if ! command -v npm &> /dev/null; then
    echo "❌ 错误: 未检测到npm"
    echo "请先安装npm"
    exit 1
fi

# 显示当前版本
echo "📋 Node.js版本: $(node --version)"
echo "📋 npm版本: $(npm --version)"
echo ""

# 检查是否已安装依赖
if [ ! -d "node_modules" ]; then
    echo "📦 正在安装依赖..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ 依赖安装失败"
        exit 1
    fi
    echo "✅ 依赖安装完成"
    echo ""
fi

# 启动应用
echo "🚀 启动技能管家应用..."
echo ""
echo "💡 使用说明:"
echo "   - 按 Ctrl+C 退出应用"
echo "   - 应用将在新窗口中打开"
echo ""

# 启动Electron应用
npm start

echo ""
echo "👋 感谢使用技能管家！"