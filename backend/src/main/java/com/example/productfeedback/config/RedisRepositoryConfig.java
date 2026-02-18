package com.example.productfeedback.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.repository.configuration.EnableRedisRepositories;

@Configuration
@EnableRedisRepositories(basePackages = "com.example.productfeedback.repository")
public class RedisRepositoryConfig {
}
