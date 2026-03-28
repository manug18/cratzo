package com.cratzo.backend.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from:manasgoyal913@gmail.com}")
    private String fromAddress;

    public record EmailResult(String to, boolean success, String error) {}

    public List<EmailResult> sendBulkEmail(List<String> toAddresses, String subject, String body) {
        List<EmailResult> results = new ArrayList<>();
        if (toAddresses == null || toAddresses.isEmpty()) {
            return results;
        }
        for (String to : toAddresses) {
            try {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setFrom(fromAddress);
                message.setTo(to);
                message.setSubject(subject);
                message.setText(body);
                mailSender.send(message);
                log.info("Email sent to {}", to);
                results.add(new EmailResult(to, true, null));
            } catch (Exception e) {
                log.error("Failed to send email to {}: {}", to, e.getMessage());
                results.add(new EmailResult(to, false, e.getMessage()));
            }
        }
        return results;
    }
}
