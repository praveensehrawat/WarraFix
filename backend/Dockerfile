FROM eclipse-temurin:21-jdk-jammy AS build
WORKDIR /app
COPY pom.xml ./
COPY src ./src
# Install maven and package
RUN apt-get update && apt-get install -y maven && mvn clean package -DskipTests

FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
RUN useradd -m -u 1001 wruser && mkdir -p /data/evidence && chown -R wruser:wruser /data/evidence
USER 1001
COPY --from=build --chown=wruser:wruser /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
