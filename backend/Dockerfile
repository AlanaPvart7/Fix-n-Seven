# ============================================================
# Fix n' Seven · API (.NET 10) — Dockerfile multi-stage
#   Etapa 1 (build):   SDK completo de .NET para restaurar y compilar
#   Etapa 2 (runtime): solo el ASP.NET Runtime sobre Alpine (imagen ligera)
# Construir desde la carpeta backend:  docker build -t fixnseven-api .
# ============================================================

# ---------- Etapa 1: compilar ----------
FROM mcr.microsoft.com/dotnet/sdk:10.0-alpine AS build
WORKDIR /src

# Primero solo los .csproj: si no cambian, Docker reutiliza la capa del restore (cache)
COPY global.json FixnSeven.slnx ./
COPY FixnSeven.Domain/FixnSeven.Domain.csproj               FixnSeven.Domain/
COPY FixnSeven.Application/FixnSeven.Application.csproj     FixnSeven.Application/
COPY FixnSeven.Infrastructure/FixnSeven.Infrastructure.csproj FixnSeven.Infrastructure/
COPY FixnSeven.API/FixnSeven.API.csproj                     FixnSeven.API/
RUN dotnet restore FixnSeven.API/FixnSeven.API.csproj

# Despues el codigo fuente y la publicacion en Release
COPY . .
RUN dotnet publish FixnSeven.API/FixnSeven.API.csproj -c Release -o /app/publish --no-restore /p:UseAppHost=false

# ---------- Etapa 2: ejecutar ----------
FROM mcr.microsoft.com/dotnet/aspnet:10.0-alpine AS runtime

# icu-libs + icu-data-full: cultura es-HN (fechas y dinero del PDF)
# tzdata: zona horaria America/Tegucigalpa
RUN apk add --no-cache icu-libs icu-data-full tzdata
ENV DOTNET_SYSTEM_GLOBALIZATION_INVARIANT=false \
    TZ=America/Tegucigalpa \
    ASPNETCORE_HTTP_PORTS=8080 \
    Storage__Path=/app/storage

WORKDIR /app
COPY --from=build /app/publish .

# Carpeta de archivos subidos (pruebas de reportes, fotos de equipos). Se monta como volumen.
# La imagen trae el usuario sin privilegios "app": no corremos como root.
RUN mkdir -p /app/storage && chown -R app:app /app/storage
USER app

EXPOSE 8080
ENTRYPOINT ["dotnet", "FixnSeven.API.dll"]
