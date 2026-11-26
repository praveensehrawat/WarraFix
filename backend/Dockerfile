FROM eclipse-temurin:21-jdk-jammy AS build
WORKDIR /app
COPY pom.xml ./
COPY src ./src
RUN apt-get update && apt-get install -y --no-install-recommends maven && rm -rf /var/lib/apt/lists/* \
    && mvn clean package

FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/* \
    && useradd -m -u 1001 wfuser && mkdir -p /data/evidence && chown -R wfuser:wfuser /data/evidence
USER 1001
COPY --from=build --chown=wfuser:wfuser /app/target/*.jar app.jar
EXPOSE 8081
HEALTHCHECK --interval=30s --timeout=5s --start-period=25s --retries=3 \
  CMD curl -fsS http://localhost:8081/api/v1/health || exit 1
ENTRYPOINT ["java", "-jar", "app.jar"]
