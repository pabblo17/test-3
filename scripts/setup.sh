#!/bin/bash

# Script de configuración para Fifty Flowers
# Uso: ./scripts/setup.sh
# Requiere que exista un archivo .env en el directorio fifty-flowers-app con:
# DATABASE_URL=postgresql://...
# USE_DATABASE=true/false

set -e

# Cambiar al directorio del proyecto
cd fifty-flowers-app

# Cargar variables de entorno desde .env si existe
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
else
    echo "Error: No se encontró archivo .env en fifty-flowers-app"
    exit 1
fi

echo "Configurando Fifty Flowers para Vercel..."
echo "DATABASE_URL: ${DATABASE_URL:0:20}..."
echo "USE_DATABASE: $USE_DATABASE"

# Instalar dependencias
echo "Instalando dependencias..."
npm install

# Ejecutar migraciones (LOCALMENTE)
echo "Ejecutando migraciones localmente..."
DATABASE_URL="$DATABASE_URL" npm run db:push

# Cargar datos iniciales (LOCALMENTE)
echo "Cargando datos iniciales localmente..."
DATABASE_URL="$DATABASE_URL" USE_DATABASE="$USE_DATABASE" npx tsx data/pg_data.ts

echo "Base de datos configurada localmente."

# Configurar Vercel (creará nuevo proyecto)
echo "Configurando Vercel..."
vercel login

# Crear nuevo proyecto en Vercel
echo "Creando nuevo proyecto en Vercel..."
vercel --yes

# Agregar variables de entorno a Vercel
echo "Agregando variables de entorno a Vercel..."
vercel env add DATABASE_URL production --value "$DATABASE_URL"
vercel env add USE_DATABASE production --value "$USE_DATABASE"

# Desplegar a Vercel producción
echo "Desplegando a Vercel producción..."
vercel --prod

echo "Configuración completada!"
echo "URL de producción: https://fifty-flowers-app.vercel.app"
