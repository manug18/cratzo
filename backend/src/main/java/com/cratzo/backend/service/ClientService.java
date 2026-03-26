package com.cratzo.backend.service;

import com.cratzo.backend.dto.ClientRequest;
import com.cratzo.backend.dto.ClientResponse;
import com.cratzo.backend.entity.Client;
import com.cratzo.backend.repository.ClientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ClientService {

    private final ClientRepository clientRepository;

    @Transactional(readOnly = true)
    public List<ClientResponse> getAllClients(String search) {
        List<Client> clients = (search != null && !search.isBlank())
                ? clientRepository.search(search.trim())
                : clientRepository.findAll();
        return clients.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ClientResponse getClient(Long id) {
        return toResponse(findById(id));
    }

    public ClientResponse createClient(ClientRequest request) {
        Client client = new Client();
        applyRequest(client, request);
        return toResponse(clientRepository.save(client));
    }

    public ClientResponse updateClient(Long id, ClientRequest request) {
        Client client = findById(id);
        applyRequest(client, request);
        return toResponse(clientRepository.save(client));
    }

    public void deleteClient(Long id) {
        if (!clientRepository.existsById(id)) {
            throw new RuntimeException("Client not found: " + id);
        }
        clientRepository.deleteById(id);
    }

    private Client findById(Long id) {
        return clientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Client not found: " + id));
    }

    private void applyRequest(Client client, ClientRequest req) {
        client.setName(req.name());
        client.setIndustry(req.industry());
        client.setWebsite(req.website());
        client.setPhone(req.phone());
        client.setAddress(req.address());
        client.setDescription(req.description());
    }

    public ClientResponse toResponse(Client c) {
        return new ClientResponse(
                c.getId(),
                c.getName(),
                c.getIndustry(),
                c.getWebsite(),
                c.getPhone(),
                c.getAddress(),
                c.getDescription(),
                c.getMembers() != null ? c.getMembers().size() : 0,
                c.getCreatedAt(),
                c.getUpdatedAt()
        );
    }
}
