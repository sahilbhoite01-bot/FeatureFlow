package com.example.productfeedback.repository;

import com.example.productfeedback.model.Feature;
import jakarta.persistence.criteria.*;
import org.springframework.data.jpa.domain.Specification;

public class FeatureSpecification {

    public static Specification<Feature> hasCompanyId(Long companyId) {
        return (root, query, cb) ->
            companyId == null ? cb.conjunction() : cb.equal(root.get("companyId"), companyId);
    }

    public static Specification<Feature> hasCategory(String category) {
        return (root, query, cb) ->
            category == null || category.isEmpty() || "All".equalsIgnoreCase(category)
                ? cb.conjunction()
                : cb.equal(cb.lower(root.get("category")), category.toLowerCase());
    }

    public static Specification<Feature> hasStatus(String status) {
        return (root, query, cb) ->
            status == null || status.isEmpty() || "All".equalsIgnoreCase(status)
                ? cb.conjunction()
                : cb.equal(cb.lower(root.get("status")), status.toLowerCase());
    }

    public static Specification<Feature> hasPriority(String priority) {
        return (root, query, cb) ->
            priority == null || priority.isEmpty() || "All".equalsIgnoreCase(priority)
                ? cb.conjunction()
                : cb.equal(cb.lower(root.get("priority")), priority.toLowerCase());
    }

    public static Specification<Feature> titleOrDescriptionContains(String search) {
        return (root, query, cb) -> {
            if (search == null || search.isEmpty()) return cb.conjunction();
            String pattern = "%" + search.toLowerCase() + "%";
            return cb.or(
                cb.like(cb.lower(root.get("title")), pattern),
                cb.like(cb.lower(root.get("description")), pattern)
            );
        };
    }

    public static Specification<Feature> orderBy(String sort) {
        return (root, query, cb) -> {
            if (query == null) return cb.conjunction();
            if ("votes".equals(sort)) {
                query.orderBy(cb.desc(root.get("votes")));
            } else if ("date".equals(sort)) {
                query.orderBy(cb.desc(root.get("createdAt")));
            } else if ("progress".equals(sort)) {
                query.orderBy(cb.desc(root.get("progress")));
            } else {
                query.orderBy(cb.desc(root.get("id")));
            }
            return cb.conjunction();
        };
    }
}
