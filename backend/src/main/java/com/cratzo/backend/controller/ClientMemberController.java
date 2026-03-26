package com.cratzo.backend.controller;

import com.cratzo.backend.dto.BulkEmailRequest;
import com.cratzo.backend.dto.ClientMemberRequest;
import com.cratzo.backend.dto.ClientMemberResponse;
import com.cratzo.backend.service.ClientMemberService;
import com.cratzo.backend.service.EmailService;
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
            @RequestParam(required = false) String search) {
        return memberService.getMembersByClient(clientId, search);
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
        List<String> emails = members.stream()
                .map(ClientMemberResponse::email)
                .filter(e -> e != null && !e.isBlank())
                .toList();

        emailService.sendBulkEmail(emails, request.subject(), request.body());

        return Map.of(
                "sent", emails.size(),
                "recipients", emails
        );
    }
}
