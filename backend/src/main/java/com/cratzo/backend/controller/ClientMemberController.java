package com.cratzo.backend.controller;

import com.cratzo.backend.dto.BulkEmailRequest;
import com.cratzo.backend.dto.ClientMemberRequest;
import com.cratzo.backend.dto.ClientMemberResponse;
import com.cratzo.backend.entity.EmailType;
import com.cratzo.backend.service.ClientMemberService;
import com.cratzo.backend.service.EmailService;
import com.cratzo.backend.service.EmailService.EmailResult;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/members")
@RequiredArgsConstructor
public class ClientMemberController {

    private final ClientMemberService memberService;
    private final EmailService emailService;

    @GetMapping
    public List<ClientMemberResponse> getByClient(
            @RequestParam Long clientId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean emailSent,
            @RequestParam(required = false) EmailType emailType) {
        return memberService.getMembersByClient(clientId, search, emailSent, emailType);
    }

    @GetMapping("/{id}")
    public ClientMemberResponse getOne(@PathVariable Long id) {
        return memberService.getMember(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ClientMemberResponse create(@Valid @RequestBody ClientMemberRequest request) {
        return memberService.createMember(request);
    }

    @PutMapping("/{id}")
    public ClientMemberResponse update(@PathVariable Long id,
                                       @Valid @RequestBody ClientMemberRequest request) {
        return memberService.updateMember(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        memberService.deleteMember(id);
    }

    @PatchMapping("/{id}/contact")
    public ClientMemberResponse markContacted(@PathVariable Long id) {
        return memberService.markContacted(id);
    }

    @PostMapping("/bulk-email")
    public Map<String, Object> sendBulkEmail(@Valid @RequestBody BulkEmailRequest request) {
        List<ClientMemberResponse> members = memberService.getMembersByIds(request.memberIds());

        // Build email→memberId map
        Map<String, Long> emailToId = new java.util.HashMap<>();
        for (int i = 0; i < members.size(); i++) {
            ClientMemberResponse m = members.get(i);
            if (m.email() != null && !m.email().isBlank()) {
                emailToId.put(m.email(), request.memberIds().get(i));
            }
        }

        List<String> emails = emailToId.keySet().stream().toList();
        List<EmailResult> results = emailService.sendBulkEmail(emails, request.subject(), request.body());

        List<String> sent = results.stream().filter(EmailResult::success).map(EmailResult::to).toList();
        List<Map<String, String>> failed = results.stream()
                .filter(r -> !r.success())
                .map(r -> Map.of("email", r.to(), "reason", r.error() != null ? r.error() : "Unknown error"))
                .toList();

        // Only mark members whose email actually succeeded
        List<Long> successIds = sent.stream()
                .map(emailToId::get)
                .filter(java.util.Objects::nonNull)
                .toList();
        if (!successIds.isEmpty()) {
            memberService.markEmailSent(successIds, request.emailType());
        }

        return Map.of(
                "sent", sent.size(),
                "recipients", sent,
                "failed", failed
        );
    }
}
