# EasyRAG Docker 部署指南

本指南将帮助您使用 Docker Compose 在 Linux 云服务器上部署 EasyRAG 项目。

## 系统要求

- Linux 服务器（Ubuntu 20.04+、CentOS 7+ 或其他主流发行版）
- Docker 20.10+
- Docker Compose 2.0+
- 至少 4GB RAM
- 至少 20GB 磁盘空间

## 一、安装 Docker 和 Docker Compose

### Ubuntu/Debian

```bash
# 更新包索引
sudo apt-get update

# 安装依赖
sudo apt-get install -y ca-certificates curl gnupg lsb-release

# 添加 Docker 官方 GPG 密钥
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# 设置 Docker 仓库
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# 安装 Docker Engine
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# 启动 Docker
sudo systemctl start docker
sudo systemctl enable docker

# 验证安装
docker --version
docker compose version
```

### CentOS/RHEL

```bash
# 安装依赖
sudo yum install -y yum-utils

# 添加 Docker 仓库
sudo yum-config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo

# 安装 Docker Engine
sudo yum install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# 启动 Docker
sudo systemctl start docker
sudo systemctl enable docker

# 验证安装
docker --version
docker compose version
```

### 配置 Docker 权限（可选）

```bash
# 将当前用户添加到 docker 组，避免每次都需要 sudo
sudo usermod -aG docker $USER

# 退出并重新登录以使更改生效
newgrp docker
```

## 二、准备项目文件

### 1. 克隆或上传项目

**方法一：使用 Git（推荐）**

```bash
# 克隆项目
git clone https://github.com/thehotwaterzero/easyRAG.git
cd easyRAG
```

**方法二：手动上传**

```bash
# 在本地打包项目
tar -czf easyRAG.tar.gz easyRAG/

# 上传到服务器（使用 scp 或 sftp）
scp easyRAG.tar.gz user@your-server:/path/to/destination/

# 在服务器上解压
ssh user@your-server
cd /path/to/destination/
tar -xzf easyRAG.tar.gz
cd easyRAG
```

### 2. 配置环境变量

```bash
# 复制环境变量模板
cp .env.example backend/.env

# 编辑环境变量文件
nano backend/.env
# 或使用 vim
vim backend/.env
```

**必须配置的环境变量：**

```env
# DeepSeek API 配置（必填）
DEEPSEEK_API_KEY=sk-your-actual-api-key-here
DEEPSEEK_API_BASE_URL=https://api.deepseek.com

# Milvus 数据库配置（默认值通常无需修改）
MILVUS_HOST=milvus
MILVUS_PORT=19530
MILVUS_DB_NAME=rag_db
```

> **获取 DeepSeek API Key：**
> 1. 访问 [DeepSeek 官网](https://platform.deepseek.com/)
> 2. 注册并登录账号
> 3. 进入 API Keys 页面创建新的 API Key
> 4. 复制 API Key 并填入 `.env` 文件

## 三、部署应用

### 1. 构建并启动所有服务

```bash
# 后台启动所有服务
docker compose up -d

# 查看启动日志
docker compose logs -f
```

### 2. 验证服务状态

```bash
# 查看所有容器状态
docker compose ps

# 应该看到以下容器都处于 running 状态：
# - easyrag-etcd
# - easyrag-minio
# - easyrag-milvus
# - easyrag-backend
# - easyrag-frontend
```

### 3. 访问应用

- **前端界面**: `http://your-server-ip:3000`
- **后端 API**: `http://your-server-ip:8000`
- **API 文档**: `http://your-server-ip:8000/docs`

### 4. 使用 Nginx 反向代理（生产环境推荐）

如果需要使用域名访问或统一 80 端口，可以启用 Nginx：

```bash
# 启动包含 Nginx 的完整配置
docker compose --profile production up -d

# 现在可以通过 80 端口访问：
# http://your-server-ip 或 http://your-domain.com
```

## 四、常用命令

### 服务管理

```bash
# 启动所有服务
docker compose up -d

# 停止所有服务
docker compose down

# 重启服务
docker compose restart

# 重启特定服务
docker compose restart backend
docker compose restart frontend

# 停止并删除所有容器、网络、卷
docker compose down -v
```

### 查看日志

```bash
# 查看所有服务日志
docker compose logs

# 实时跟踪日志
docker compose logs -f

# 查看特定服务日志
docker compose logs backend
docker compose logs frontend
docker compose logs milvus

# 查看最近 100 行日志
docker compose logs --tail=100 backend
```

### 更新应用

```bash
# 拉取最新代码
git pull

# 重新构建并启动
docker compose up -d --build

# 仅重新构建后端
docker compose up -d --build backend

# 仅重新构建前端
docker compose up -d --build frontend
```

### 数据备份

```bash
# 备份上传的文件
sudo tar -czf easyrag-files-backup-$(date +%Y%m%d).tar.gz backend/files/

# 备份 Milvus 数据（需要先停止服务）
docker compose stop milvus
sudo tar -czf milvus-backup-$(date +%Y%m%d).tar.gz /var/lib/docker/volumes/easyrag_milvus_data
docker compose start milvus

# 备份环境变量
cp backend/.env backend/.env.backup
```

### 数据恢复

```bash
# 恢复上传的文件
tar -xzf easyrag-files-backup-YYYYMMDD.tar.gz -C backend/

# 恢复 Milvus 数据
docker compose stop milvus
sudo tar -xzf milvus-backup-YYYYMMDD.tar.gz -C /var/lib/docker/volumes/
docker compose start milvus
```

## 五、性能优化

### 1. 调整 Docker 资源限制

编辑 `docker-compose.yml`，为服务添加资源限制：

```yaml
services:
  backend:
    # ... 其他配置
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 2G
        reservations:
          cpus: '0.5'
          memory: 512M
```

### 2. 配置日志轮转

编辑 `docker-compose.yml`，添加日志配置：

```yaml
services:
  backend:
    # ... 其他配置
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

### 3. 使用外部 Milvus（可选）

如果有独立的 Milvus 集群，可以修改后端环境变量：

```env
MILVUS_HOST=your-milvus-host.com
MILVUS_PORT=19530
```

然后从 `docker-compose.yml` 中移除 Milvus 相关服务。

## 六、安全配置

### 1. 配置防火墙

```bash
# Ubuntu/Debian (UFW)
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS（如果配置了 SSL）
sudo ufw enable

# CentOS/RHEL (firewalld)
sudo firewall-cmd --permanent --add-service=ssh
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
```

### 2. 配置 HTTPS（推荐）

使用 Let's Encrypt 免费 SSL 证书：

```bash
# 安装 Certbot
sudo apt-get install -y certbot python3-certbot-nginx
# 或
sudo yum install -y certbot python3-certbot-nginx

# 获取证书（需要先配置域名解析）
sudo certbot --nginx -d your-domain.com

# 自动续期测试
sudo certbot renew --dry-run
```

### 3. 限制对外暴露的端口

如果使用 Nginx 反向代理，可以修改 `docker-compose.yml`，移除后端和前端的端口映射：

```yaml
services:
  backend:
    # ports:  # 注释掉，只通过 Nginx 访问
    #   - "8000:8000"
    
  frontend:
    # ports:  # 注释掉，只通过 Nginx 访问
    #   - "3000:3000"
```

## 七、故障排查

### 服务无法启动

```bash
# 检查容器状态
docker compose ps

# 查看详细错误日志
docker compose logs backend
docker compose logs milvus

# 检查端口占用
sudo netstat -tulpn | grep -E ':(3000|8000|19530)'
```

### Milvus 连接失败

```bash
# 确认 Milvus 健康状态
docker compose exec milvus curl http://localhost:9091/healthz

# 重启 Milvus 服务
docker compose restart etcd minio milvus
```

### 内存不足

```bash
# 查看系统资源使用
free -h
docker stats

# 如果内存不足，考虑：
# 1. 升级服务器配置
# 2. 减少 Docker 容器的内存限制
# 3. 使用外部 Milvus 服务
```

### API Key 错误

```bash
# 检查环境变量是否正确加载
docker compose exec backend env | grep DEEPSEEK

# 如果没有输出或不正确，重新编辑 .env 并重启
nano backend/.env
docker compose restart backend
```

## 八、监控和维护

### 1. 设置监控

```bash
# 安装 Docker Stats 监控工具
watch -n 1 docker stats

# 或使用更专业的监控方案：
# - Prometheus + Grafana
# - Portainer
# - ctop
```

### 2. 定期清理

```bash
# 清理未使用的镜像
docker image prune -a

# 清理未使用的容器
docker container prune

# 清理未使用的卷
docker volume prune

# 清理未使用的网络
docker network prune

# 一键清理所有未使用资源
docker system prune -a --volumes
```

### 3. 日志监控

```bash
# 监控错误日志
docker compose logs -f backend | grep -i error
docker compose logs -f frontend | grep -i error

# 设置日志告警（使用 cron）
crontab -e
# 添加：
# */5 * * * * docker compose -f /path/to/easyRAG/docker-compose.yml logs --since 5m backend | grep -i error && echo "Backend errors detected" | mail -s "EasyRAG Alert" your@email.com
```

## 九、升级指南

### 升级到新版本

```bash
# 1. 备份数据
./scripts/backup.sh  # 如果有备份脚本

# 2. 停止服务
docker compose down

# 3. 拉取最新代码
git pull origin master

# 4. 重新构建并启动
docker compose up -d --build

# 5. 验证服务
docker compose ps
curl http://localhost:8000/api/health
```

## 十、技术支持

如遇到问题，请：

1. 查看本文档的「故障排查」部分
2. 检查项目 GitHub Issues: https://github.com/thehotwaterzero/easyRAG/issues
3. 查看日志获取详细错误信息
4. 联系项目维护者

---

## 附录：完整的 docker-compose.yml 配置说明

```yaml
version: '3.8'

services:
  # Milvus 向量数据库依赖服务
  etcd:          # Milvus 元数据存储
  minio:         # Milvus 对象存储
  milvus:        # 向量数据库主服务
  
  # 应用服务
  backend:       # FastAPI 后端 API (端口 8000)
  frontend:      # React 前端应用 (端口 3000)
  
  # 生产环境服务（可选）
  nginx:         # 反向代理 (端口 80)

networks:
  easyrag-network:  # 所有服务的内部网络

volumes:
  etcd_data:        # etcd 持久化数据
  minio_data:       # MinIO 持久化数据
  milvus_data:      # Milvus 持久化数据
```

---

**祝您部署顺利！** 🚀
