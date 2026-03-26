package com.cratzo.backend.repository;

import com.cratzo.backend.entity.Client;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClientRepository extends JpaRepository<Client, Long> {

    List<Client> findByNameContainingIgnoreCase(String name);

    List<Client> findByIndustryIgnoreCase(String industry);

    @Query("SELECT c FROM Client c WHERE " +
           "LOWER(c.name) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(c.industry) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(c.website) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<Client> search(String q);
}
