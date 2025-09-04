#!/bin/bash

echo "🚀 启动 NestJS + TypeORM + PostgreSQL 项目"
echo "================================================"

# 检查是否存在 .env 文件
if [ ! -f .env ]; then
    echo "⚠️  未找到 .env 文件，正在从 .env.example 创建..."
    cp .env.example .env
    echo "✅ 已创建 .env 文件，请编辑其中的数据库配置"
    echo ""
    echo "请确保："
    echo "1. PostgreSQL 数据库已安装并运行"
    echo "2. 已创建数据库 'nestjs_db'"
    echo "3. 编辑 .env 文件中的数据库连接信息"
    echo ""
    read -p "配置完成后按 Enter 继续..."
fi

echo "📦 安装依赖..."
npm install

echo "🔨 编译项目..."
npm run build

echo "🚀 启动开发服务器..."
npm run start:dev
