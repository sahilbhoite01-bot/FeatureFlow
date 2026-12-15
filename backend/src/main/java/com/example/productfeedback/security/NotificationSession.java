package com.example.productfeedback.security;

@FunctionalInterface
public interface NotificationSession {
    boolean isActive(AccountPrincipal actor, String authorization);
}
