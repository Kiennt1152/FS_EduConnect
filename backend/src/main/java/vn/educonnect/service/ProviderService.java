package vn.educonnect.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import vn.educonnect.entity.ProviderProfile;
import vn.educonnect.repository.ProviderProfileRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProviderService {

    private final ProviderProfileRepository providerProfileRepository;

    public List<ProviderProfile> getPendingVerification() {
        return providerProfileRepository.findByVerificationStatusWithUser(
                ProviderProfile.VerificationStatus.PENDING);
    }
}
