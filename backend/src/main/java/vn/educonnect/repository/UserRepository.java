package vn.educonnect.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.educonnect.entity.User;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    long countByRole(User.Role role);
    long countByStatus(User.UserStatus status);
    List<User> findByStatusOrderByCreatedAtDesc(User.UserStatus status);
}
