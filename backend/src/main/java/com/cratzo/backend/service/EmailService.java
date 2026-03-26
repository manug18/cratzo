package com.cratzo.backend.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from:no-reply@cratzo.com}")
    private String fromAddress;

    /**
     * Sends individual emails to each recipient.
     * Configure spring.mail.* properties (host, port, username, password) to enable.
     */
    public void sendBulkEmail(List<String> toAddresses, String subject, String body) {
        if (toAddresses == null || toAddresses.isEmpty()) {
            return;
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
            } catch (Exception e) {
                log.error("Failed to send email to {}: {}", to, e.getMessage());
                throw new RuntimeException("Failed to send email to " + to + ": " + e.getMessage(), e);
            }
        }
    }
}
