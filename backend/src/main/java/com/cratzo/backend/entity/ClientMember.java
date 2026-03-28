package com.cratzo.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "client_members",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_member_email", columnNames = "email")
    },
    indexes = {
        @Index(name = "idx_member_client_id", columnList = "client_id"),
        @Index(name = "idx_member_email", columnList = "email"),
        @Index(name = "idx_member_domain", columnList = "domain"),
        @Index(name = "idx_member_need_contact", columnList = "need_contact"),
        @Index(name = "idx_member_email_sent", columnList = "email_sent"),
        @Index(name = "idx_member_email_type", columnList = "email_type")
    }
)
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ClientMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id", nullable = false,
                foreignKey = @ForeignKey(name = "fk_member_client"))
    private Client client;

    @NotBlank
    @Column(name = "first_name", nullable = false)
    private String firstName;

    @NotBlank
    @Column(name = "last_name", nullable = false)
    private String lastName;

    @Email
    @Column(nullable = false, unique = true)
    private String email;

    @Column
    private String phone;

    /** Domain the member is associated with (e.g. acme.com) */
    @Column
    private String domain;

    /** Job title / role within the client company */
    @Column
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(name = "trust_level", nullable = false)
    private TrustLevel trustLevel = TrustLevel.MEDIUM;

    @Column(name = "need_contact", nullable = false)
    private boolean needContact = false;

    @Column(name = "last_contacted_at")
    private LocalDateTime lastContactedAt;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "email_sent", nullable = false, columnDefinition = "boolean not null default false")
    private boolean emailSent = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "email_type")
    private EmailType emailType;

    @Column(name = "email_sent_at")
    private LocalDateTime emailSentAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
