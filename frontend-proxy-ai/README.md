# Proxy AI Frontend

Frontend Vite + React + TypeScript para el taller del patrón Proxy.

## Requisitos
- Node.js 20+ recomendado

## Instalación
```bash
npm install
```

## Ejecutar en local
```bash
npm run dev
```

## Variables de entorno
Crea un archivo `.env` o `.env.local`:

```bash
VITE_API_BASE_URL=http://localhost:8080
```

## Usuarios demo sugeridos
- `demo-free`
- `demo-pro`
- `demo-enterprise`

## Despliegue en Vercel
1. Sube este proyecto a un repositorio aparte.
2. Crea el proyecto en Vercel.
3. Agrega la variable:
   - `VITE_API_BASE_URL=https://TU-BACKEND.up.railway.app`
4. Despliega.
