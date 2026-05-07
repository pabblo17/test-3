#!/bin/bash

# Script para ejecutar únicamente los seeds de la base de datos
# Uso: ./scripts/seed-only.sh
# Requiere que exista un archivo .env en el directorio fifty-flowers-app con:
# DATABASE_URL=postgresql://...
# USE_DATABASE=true/false

# Cambiar al directorio del proyecto
cd fifty-flowers-app

# Cargar variables de entorno desde .env si existe
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
else
    echo "Error: No se encontró archivo .env en fifty-flowers-app"
    exit 1
fi

# Cargar datos iniciales (LOCALMENTE)
echo "Cargando datos iniciales localmente..."
DATABASE_URL="$DATABASE_URL" USE_DATABASE="$USE_DATABASE" npx tsx data/pg_data.ts

echo "Datos cargados exitosamente!"
