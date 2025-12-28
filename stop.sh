#!/bin/bash
# stop.sh

echo "🛑 Deteniendo Nexus GRN..."

# Intentar detener procesos de Vite (Frontend)
if pkill -f "vite"; then
    echo "✅ Frontend detenido."
else
    echo "⚠️ No se encontraron procesos de Frontend (vite) activos."
fi

# Intentar detener procesos del Backend (server/server.js)
if pkill -f "server/server.js"; then
    echo "✅ Backend detenido."
else
    echo "⚠️ No se encontraron procesos de Backend activos."
fi

# Limpiar archivos PID
rm -f .backend_pid .frontend_pid .server_pid

echo "👋 Aplicación detenida."
