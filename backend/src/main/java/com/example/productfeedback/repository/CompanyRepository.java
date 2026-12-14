package com.example.productfeedback.repository;

import com.example.productfeedback.model.Company;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Lock;
import jakarta.persistence.LockModeType;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CompanyRepository extends JpaRepository<Company, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Company c where c.id = :id")
    Optional<Company> findForUpdateById(Long id);

    Optional<Company> findByCompanyIdentifier(String companyIdentifier);

    Optional<Company> findByAdminEmail(String adminEmail);

    @Query("SELECT c FROM Company c WHERE LOWER(c.companyName) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(c.category) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(c.hq) LIKE LOWER(CONCAT('%', :search, '%'))")
    List<Company> search(@Param("search") String search);

}
