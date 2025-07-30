# Деплой Leka Beauty на сервер

## Требования на сервере

- Ubuntu 20.04+ / CentOS 8+
- Docker и Docker Compose
- Nginx
- Домен, привязанный к серверу

## 1. Подготовка сервера

```bash
# Обновляем систему
sudo apt update && sudo apt upgrade -y

# Устанавливаем Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Устанавливаем Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Устанавливаем Nginx
sudo apt install nginx -y
```

## 2. Клонирование и настройка проекта

```bash
# Клонируем репозиторий
git clone <your-repo-url> leka-beauty
cd leka-beauty

# Копируем файл переменных окружения
cp .env.production.example .env.production

# Редактируем переменные окружения
nano .env.production
```

## 3. Настройка Nginx

```bash
# Копируем конфигурацию
sudo cp nginx.conf /etc/nginx/sites-available/your-domain.com

# Редактируем домен в конфигурации
sudo nano /etc/nginx/sites-available/your-domain.com

# Активируем сайт
sudo ln -s /etc/nginx/sites-available/your-domain.com /etc/nginx/sites-enabled/

# Проверяем конфигурацию
sudo nginx -t

# Перезапускаем Nginx
sudo systemctl restart nginx
```

## 4. Запуск приложения

```bash
# Делаем скрипт исполняемым
chmod +x deploy.sh

# Запускаем деплой
./deploy.sh
```

## 5. Настройка SSL (Let's Encrypt)

```bash
# Устанавливаем Certbot
sudo apt install certbot python3-certbot-nginx -y

# Получаем SSL сертификат
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Проверяем автообновление
sudo certbot renew --dry-run
```

## 6. Мониторинг

```bash
# Просмотр логов
docker-compose logs -f

# Статус контейнеров
docker-compose ps

# Перезапуск
docker-compose restart
```

## Обновление проекта

```bash
# Получаем обновления
git pull origin main

# Перезапускаем
./deploy.sh
```
