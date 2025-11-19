#!/bin/bash

# EasyRAG 快速部署脚本
# 用法: ./deploy.sh [start|stop|restart|logs|status|update]

set -e

COLOR_GREEN='\033[0;32m'
COLOR_RED='\033[0;31m'
COLOR_YELLOW='\033[1;33m'
COLOR_NC='\033[0m' # No Color

# 打印带颜色的消息
log_info() {
    echo -e "${COLOR_GREEN}[INFO]${COLOR_NC} $1"
}

log_error() {
    echo -e "${COLOR_RED}[ERROR]${COLOR_NC} $1"
}

log_warn() {
    echo -e "${COLOR_YELLOW}[WARN]${COLOR_NC} $1"
}

# 检查 Docker 是否安装
check_docker() {
    if ! command -v docker &> /dev/null; then
        log_error "Docker 未安装，请先安装 Docker"
        exit 1
    fi
    
    if ! command -v docker compose &> /dev/null; then
        log_error "Docker Compose 未安装，请先安装 Docker Compose"
        exit 1
    fi
    
    log_info "Docker 和 Docker Compose 已就绪"
}

# 检查环境变量文件
check_env() {
    if [ ! -f "backend/.env" ]; then
        log_warn "未找到环境变量文件 backend/.env"
        if [ -f ".env.example" ]; then
            log_info "从模板创建环境变量文件..."
            cp .env.example backend/.env
            log_warn "请编辑 backend/.env 文件，填入正确的 API Key"
            log_warn "然后重新运行此脚本"
            exit 1
        else
            log_error "未找到 .env.example 模板文件"
            exit 1
        fi
    fi
    
    # 检查是否配置了 API Key
    if grep -q "your_deepseek_api_key_here" backend/.env; then
        log_error "请先在 backend/.env 中配置正确的 DEEPSEEK_API_KEY"
        exit 1
    fi
    
    log_info "环境变量配置已就绪"
}

# 启动服务
start_services() {
    log_info "正在启动 EasyRAG 服务..."
    
    # 启动基础服务
    docker compose up -d
    
    log_info "服务启动中，请稍候..."
    sleep 5
    
    # 显示服务状态
    docker compose ps
    
    log_info "服务已启动！"
    log_info "前端访问地址: http://localhost:3000"
    log_info "后端 API: http://localhost:8000"
    log_info "API 文档: http://localhost:8000/docs"
}

# 停止服务
stop_services() {
    log_info "正在停止 EasyRAG 服务..."
    docker compose down
    log_info "服务已停止"
}

# 重启服务
restart_services() {
    log_info "正在重启 EasyRAG 服务..."
    docker compose restart
    log_info "服务已重启"
}

# 查看日志
view_logs() {
    log_info "显示服务日志 (按 Ctrl+C 退出)"
    docker compose logs -f
}

# 查看服务状态
check_status() {
    log_info "服务状态:"
    docker compose ps
    
    echo ""
    log_info "资源使用情况:"
    docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}" $(docker compose ps -q)
}

# 更新应用
update_app() {
    log_info "正在更新 EasyRAG..."
    
    # 拉取最新代码
    if [ -d ".git" ]; then
        log_info "拉取最新代码..."
        git pull
    else
        log_warn "当前目录不是 Git 仓库，跳过代码更新"
    fi
    
    # 重新构建并启动
    log_info "重新构建镜像..."
    docker compose up -d --build
    
    log_info "更新完成！"
}

# 清理未使用的资源
cleanup() {
    log_info "清理未使用的 Docker 资源..."
    docker system prune -f
    log_info "清理完成"
}

# 主菜单
show_menu() {
    echo ""
    echo "========================================"
    echo "       EasyRAG 部署管理脚本"
    echo "========================================"
    echo "1. 启动服务 (start)"
    echo "2. 停止服务 (stop)"
    echo "3. 重启服务 (restart)"
    echo "4. 查看日志 (logs)"
    echo "5. 查看状态 (status)"
    echo "6. 更新应用 (update)"
    echo "7. 清理资源 (cleanup)"
    echo "8. 退出"
    echo "========================================"
    read -p "请选择操作 [1-8]: " choice
    
    case $choice in
        1) start_services ;;
        2) stop_services ;;
        3) restart_services ;;
        4) view_logs ;;
        5) check_status ;;
        6) update_app ;;
        7) cleanup ;;
        8) exit 0 ;;
        *) log_error "无效的选择" ;;
    esac
}

# 主函数
main() {
    # 切换到脚本所在目录
    cd "$(dirname "$0")"
    
    # 检查依赖
    check_docker
    check_env
    
    # 如果提供了参数，直接执行对应操作
    if [ $# -gt 0 ]; then
        case $1 in
            start) start_services ;;
            stop) stop_services ;;
            restart) restart_services ;;
            logs) view_logs ;;
            status) check_status ;;
            update) update_app ;;
            cleanup) cleanup ;;
            *)
                log_error "未知命令: $1"
                echo "用法: $0 [start|stop|restart|logs|status|update|cleanup]"
                exit 1
                ;;
        esac
    else
        # 交互式菜单
        while true; do
            show_menu
            echo ""
            read -p "按 Enter 继续..." dummy
        done
    fi
}

# 运行主函数
main "$@"
