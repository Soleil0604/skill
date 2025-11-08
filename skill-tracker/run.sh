#!/bin/bash

# 技能管家快速启动脚本
echo "🎯 技能管家 - Skill Tracker"
echo "==========================="

# 检查Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 未检测到Node.js"
    echo "请访问 https://nodejs.org/ 下载安装"
    exit 1
fi

# 检查npm
if ! command -v npm &> /dev/null; then
    echo "❌ 错误: 未检测到npm"
    echo "请先安装npm"
    exit 1
fi

echo "📋 Node.js版本: $(node --version)"
echo "📋 npm版本: $(npm --version)"
echo ""

# 安装依赖
if [ ! -d "node_modules" ]; then
    echo "📦 正在安装依赖..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ 依赖安装失败"
        exit 1
    fi
    echo "✅ 依赖安装完成"
fi

# 启动应用
echo "🚀 启动技能管家应用..."
echo "💡 按 Ctrl+C 退出应用"
echo ""

# 尝试多种启动方式
if command -v npx &> /dev/null; then
    echo "使用npx启动..."
    npx electron .
else
    echo "使用npm启动..."
    npm start
fi