package com.cratzo.backend.repository;

import com.cratzo.backend.entity.ClientMember;
import com.cratzo.backend.entity.EmailType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClientMemberRepository extends JpaRepository<ClientMember, Long> {

    List<ClientMember> findByClientId(Long clientId);

    List<ClientMember> findByClientIdAndNeedContactTrue(Long clientId);

    List<ClientMember> findByClientIdAndEmailSent(Long clientId, boolean emailSent);

    List<ClientMember> findByClientIdAndEmailType(Long clientId, EmailType emailType);

    boolean existsByEmail(String email);

    @Query("SELECT m FROM ClientMember m WHERE m.client.id = :clientId AND (" +
           "LOWER(m.firstName) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(m.lastName)  LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(m.email)     LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(m.domain)    LIKE LOWER(CONCAT('%', :q, '%')))")
    List<ClientMember> searchByClient(Long clientId, String q);
}
