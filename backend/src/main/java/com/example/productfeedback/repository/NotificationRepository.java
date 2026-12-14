package com.example.productfeedback.repository;

import com.example.productfeedback.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUserIdAndPersonalAccountTrueOrderByCreatedAtDesc(Long userId);
    long countByUserIdAndPersonalAccountTrueAndReadFalse(Long userId);
    Optional<Notification> findByIdAndUserIdAndPersonalAccountTrue(Long id, Long userId);
    @Modifying
    @Query("UPDATE Notification n SET n.read = true WHERE n.userId = :userId AND n.personalAccount = true AND n.read = false")
    int markUnreadAsRead(Long userId);
    void deleteByUserIdAndPersonalAccountTrue(Long userId);
}
