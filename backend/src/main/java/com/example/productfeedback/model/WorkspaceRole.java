package com.example.productfeedback.model;

public enum WorkspaceRole {
    OWNER, ADMIN, PRODUCT_MANAGER, MODERATOR, VIEWER;

    public boolean canManageMembers() {
        return this == OWNER || this == ADMIN;
    }

    public boolean canModerate() {
        return this != VIEWER;
    }

    public boolean canManageRoadmap() {
        return this == OWNER || this == ADMIN || this == PRODUCT_MANAGER;
    }
}
