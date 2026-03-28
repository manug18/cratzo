package com.cratzo.backend.service;

import com.cratzo.backend.dto.ClientMemberRequest;
import com.cratzo.backend.dto.ClientMemberResponse;
import com.cratzo.backend.entity.Client;
import com.cratzo.backend.entity.ClientMember;
import com.cratzo.backend.entity.EmailType;
import com.cratzo.backend.entity.TrustLevel;
import com.cratzo.backend.repository.ClientMemberRepository;
import com.cratzo.backend.repository.ClientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ClientMemberService {

    private final ClientMemberRepository memberRepository;
    private final ClientRepository clientRepository;

    @Transactional(readOnly = true)
    public List<ClientMemberResponse> getMembersByClient(Long clientId, String search, Boolean emailSent, EmailType emailType) {
        List<ClientMember> members;
        if (search != null && !search.isBlank()) {
            members = memberRepository.searchByClient(clientId, search.trim());
        } else if (emailSent != null) {
            members = memberRepository.findByClientIdAndEmailSent(clientId, emailSent);
        } else if (emailType != null) {
            members = memberRepository.findByClientIdAndEmailType(clientId, emailType);
        } else {
            members = memberRepository.findByClientId(clientId);
        }
        return members.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ClientMemberResponse getMember(Long id) {
        return toResponse(findById(id));
    }

    public ClientMemberResponse createMember(ClientMemberRequest request) {
        Client client = clientRepository.findById(request.clientId())
                .orElseThrow(() -> new RuntimeException("Client not found: " + request.clientId()));

        if (memberRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email already registered: " + request.email());
        }

        ClientMember member = new ClientMember();
        member.setClient(client);
        applyRequest(member, request);
        return toResponse(memberRepository.save(member));
    }

    public ClientMemberResponse updateMember(Long id, ClientMemberRequest request) {
        ClientMember member = findById(id);
        // Allow email change only to same email or new unique one
        if (!member.getEmail().equalsIgnoreCase(request.email())
                && memberRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email already registered: " + request.email());
        }
        applyRequest(member, request);
        return toResponse(memberRepository.save(member));
    }

    public void deleteMember(Long id) {
        if (!memberRepository.existsById(id)) {
            throw new RuntimeException("Member not found: " + id);
        }
        memberRepository.deleteById(id);
    }

    public ClientMemberResponse markContacted(Long id) {
        ClientMember member = findById(id);
        member.setLastContactedAt(LocalDateTime.now());
        member.setNeedContact(false);
        return toResponse(memberRepository.save(member));
    }

    public void markEmailSent(List<Long> ids, EmailType emailType) {
        List<ClientMember> members = memberRepository.findAllById(ids);
        LocalDateTime now = LocalDateTime.now();
        for (ClientMember m : members) {
            m.setEmailSent(true);
            m.setEmailType(emailType);
            m.setEmailSentAt(now);
            m.setLastContactedAt(now);
        }
        memberRepository.saveAll(members);
    }

    public List<ClientMemberResponse> getMembersByIds(List<Long> ids) {
        return memberRepository.findAllById(ids).stream().map(this::toResponse).toList();
    }

    private ClientMember findById(Long id) {
        return memberRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Member not found: " + id));
    }

    private void applyRequest(ClientMember member, ClientMemberRequest req) {
        member.setFirstName(req.firstName());
        member.setLastName(req.lastName());
        member.setEmail(req.email());
        member.setPhone(req.phone());
        member.setDomain(req.domain());
        member.setTitle(req.title());
        member.setTrustLevel(req.trustLevel() != null ? req.trustLevel() : TrustLevel.MEDIUM);
        member.setNeedContact(req.needContact());
        member.setLastContactedAt(req.lastContactedAt());
        member.setNotes(req.notes());
        member.setEmailSent(req.emailSent());
        member.setEmailType(req.emailType());
        member.setEmailSentAt(req.emailSentAt());
    }

    public ClientMemberResponse toResponse(ClientMember m) {
        return new ClientMemberResponse(
                m.getId(),
                m.getClient().getId(),
                m.getClient().getName(),
                m.getFirstName(),
                m.getLastName(),
                m.getFirstName() + " " + m.getLastName(),
                m.getEmail(),
                m.getPhone(),
                m.getDomain(),
                m.getTitle(),
                m.getTrustLevel(),
                m.isNeedContact(),
                m.getLastContactedAt(),
                m.getNotes(),
                m.isEmailSent(),
                m.getEmailType(),
                m.getEmailSentAt(),
                m.getCreatedAt(),
                m.getUpdatedAt()
        );
    }
}
