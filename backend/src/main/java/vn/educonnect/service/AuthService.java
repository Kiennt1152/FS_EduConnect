package vn.educonnect.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.educonnect.dto.request.*;
import vn.educonnect.dto.response.*;
import vn.educonnect.entity.*;
import vn.educonnect.exception.BadRequestException;
import vn.educonnect.repository.*;
import vn.educonnect.security.JwtTokenProvider;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final WalletRepository walletRepository;
    private final TutorProfileRepository tutorProfileRepository;
    private final ProviderProfileRepository providerProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email đã được sử dụng");
        }

        // Tất cả tài khoản người dùng (trừ ADMIN) đều cần admin phê duyệt
        // để tránh spam/tài khoản ảo và đồng bộ quy trình KYC.
        User.UserStatus initialStatus = User.UserStatus.PENDING_VERIFY;

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .role(request.getRole())
                .status(initialStatus)
                .emailVerified(false)
                .build();
        userRepository.save(user);

        // Tạo ví
        walletRepository.save(Wallet.builder().user(user).build());

        // Tự động tạo profile tương ứng với role
        if (request.getRole() == User.Role.TUTOR) {
            TutorProfile profile = TutorProfile.builder()
                    .user(user)
                    .verificationStatus(TutorProfile.VerificationStatus.UNVERIFIED)
                    .build();
            tutorProfileRepository.save(profile);
        } else if (request.getRole() == User.Role.PROVIDER) {
            ProviderProfile profile = ProviderProfile.builder()
                    .user(user)
                    .centerName(request.getFullName()) // dùng tên đăng ký làm tên trung tâm tạm
                    .verificationStatus(ProviderProfile.VerificationStatus.UNVERIFIED)
                    .build();
            providerProfileRepository.save(profile);
        }

        return buildAuthResponse(user);
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadRequestException("Không tìm thấy tài khoản"));
        return buildAuthResponse(user);
    }

    private AuthResponse buildAuthResponse(User user) {
        return AuthResponse.builder()
                .accessToken(tokenProvider.generateAccessToken(user))
                .refreshToken(tokenProvider.generateRefreshToken(user))
                .user(UserResponse.from(user))
                .build();
    }
}
