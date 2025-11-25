#!/bin/bash

echo "🚀 Déploiement ODJ Connect avec Nginx..."

# Arrêt des services
echo "🛑 Arrêt des services..."
sudo systemctl stop nginx
pkill -f "node.*server.js"

# Vérifier si on est à la racine du projet
if [ ! -d "backend" ] || [ ! -d "frontend" ]; then
    echo "❌ Erreur: Lancez le script depuis la racine du projet"
    exit 1
fi

# Backup
echo "📦 Sauvegarde..."
sudo cp -r /var/www/html/odj-connect /var/www/html/odj-connect-backup-$(date +%Y%m%d-%H%M%S) 2>/dev/null || true

# Installation backend
echo "📥 Installation backend..."
cd backend
npm install

# Build frontend
echo "🏗️ Build frontend..."
cd ../frontend
npm install
npm run build

# Déploiement frontend
echo "📁 Déploiement frontend..."
sudo mkdir -p /var/www/html/odj-connect
sudo cp -r build/* /var/www/html/odj-connect/

# Configuration Nginx
echo "🔧 Configuration Nginx..."
sudo mkdir -p /etc/nginx/sites-available
sudo cp backend/config/nginx.conf /etc/nginx/sites-available/odj-connect

# Activer le site Nginx
sudo ln -sf /etc/nginx/sites-available/odj-connect /etc/nginx/sites-enabled/

# Test Nginx
echo "🧪 Test configuration Nginx..."
sudo nginx -t

# Démarrage services
echo "🔄 Démarrage services..."
sudo systemctl start nginx
sudo systemctl enable nginx

# Démarrage backend
echo "🔙 Démarrage backend..."
cd ../backend
npm start &

echo "✅ Déploiement terminé!"
echo ""
echo "🌐 URLs d'accès:"
echo "   http://localhost/odj-connect"
echo "   http://172.19.0.23/odj-connect" 
echo "   http://127.15.25.123/odj-connect"
echo "   http://10.3.55.125/odj-connect"
echo "   http://10.2.49.216/odj-connect"
echo ""
echo "🔧 Backend API: http://localhost:9843"
echo "📱 Frontend Dev: http://localhost:3000"
echo ""
echo "📊 Statut Nginx:"
sudo systemctl status nginx --no-pager