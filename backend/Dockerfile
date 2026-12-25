FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
# Restore separately, so this layer is reused until the packages change.
COPY GarageService.Api.csproj .
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release --no-restore -o /app

FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app .
COPY garage.db .
# SQLite writes the database and a temporary journal next to it, so the non-root user must own the directory.
RUN chown -R $APP_UID /app
USER $APP_UID
EXPOSE 8080
# The hosting service can choose the port with PORT.
CMD ["sh", "-c", "ASPNETCORE_HTTP_PORTS=${PORT:-8080} exec dotnet GarageService.Api.dll"]
