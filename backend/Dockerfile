FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /source
COPY pom.xml .
COPY src ./src
RUN mvn -B -DskipTests package

FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S featureflow && adduser -S -G featureflow featureflow
WORKDIR /app
COPY --from=build /source/target/product-feedback-backend-*.jar app.jar
USER featureflow
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
