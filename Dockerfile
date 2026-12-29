FROM node:22-bookworm-slim AS ui
WORKDIR /src/donor
COPY donor/package*.json ./
RUN npm ci --no-audit --no-fund
COPY donor/ ./
RUN npm run build

FROM maven:3.9-eclipse-temurin-21 AS server
WORKDIR /src/backend
COPY backend/pom.xml ./
COPY backend/src ./src
COPY --from=ui /src/donor/dist /src/donor/dist
RUN mvn -B -ntp package && jar tf target/registry-1.0.jar | grep -q '^BOOT-INF/classes/static/index.html$'

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=server /src/backend/target/registry-1.0.jar /app/registry.jar
COPY railway.properties /app/railway.properties
USER 10001:10001
ENTRYPOINT ["java","-XX:MaxRAMPercentage=65","-jar","/app/registry.jar","--spring.config.additional-location=file:/app/railway.properties"]
