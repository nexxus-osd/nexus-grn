#!/bin/bash
# start.sh

# Navegar al directorio del script
cd "$(dirname "$0")"

echo "🚀 Iniciando Nexus GRN..."

echo "📡 Iniciando Servidor Backend..."
# Iniciar backend (redirigiendo salida a un log, opcional)
node server/server.js > server.log 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > .backend_pid
echo "   ↳ Backend corriendo en PID: $BACKEND_PID"

echo "🎨 Iniciando Frontend..."
# Ejecutar npm run dev en segundo plano y abrir el navegador automáticamente
npm run dev -- --open &
FRONTEND_PID=$!
echo $FRONTEND_PID > .frontend_pid
echo "   ↳ Frontend corriendo en PID: $FRONTEND_PID"

echo "✅ Todo listo. Abriendo navegador..."
