# ============================================================
# Fix n' Seven · Frontend (React + Vite) — Dockerfile multi-stage
#   Etapa 1 (build):      Node + pnpm compilan la SPA a archivos estaticos (dist/)
#   Etapa 2 (produccion): solo esos archivos servidos por Nginx (imagen ultraligera)
# Construir desde la carpeta frontend:  docker build -t fixnseven-web .
# ============================================================

# ---------- Etapa 1: compilar ----------
FROM node:22-alpine AS build
RUN npm install -g pnpm@10
WORKDIR /app

# Dependencias primero (cache de Docker mientras no cambie el lockfile)
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
# Vite "hornea" las variables VITE_* al compilar.
# Por defecto "/api": Nginx reenvia esas peticiones a la API (mismo origen, sin CORS).
ARG VITE_API_BASE_URL=/api
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN pnpm build

# ---------- Etapa 2: servir ----------
FROM nginx:1.27-alpine AS production
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
