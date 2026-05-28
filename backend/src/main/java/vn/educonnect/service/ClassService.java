package vn.educonnect.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.educonnect.dto.request.ClassListingRequest;
import vn.educonnect.dto.response.ClassApplicationResponse;
import vn.educonnect.entity.*;
import vn.educonnect.exception.*;
import vn.educonnect.repository.*;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ClassService {

    private final ClassListingRepository classRepo;
    private final ClassApplicationRepository applicationRepo;
    private final TutorProfileRepository tutorProfileRepository;
    private final NotificationService notificationService;

    public ClassApplicationResponse toApplicationResponse(ClassApplication app) {
        TutorProfile profile = app.getTutor() != null
                ? tutorProfileRepository.findByUserIdWithSubjects(app.getTutor().getId()).orElse(null)
                : null;
        return ClassApplicationResponse.from(app, profile);
    }

    public Page<ClassListing> searchClasses(String subject, String city, String district,
            String gradeLevel, BigDecimal minFee, BigDecimal maxFee, String mode, Pageable pageable) {
        ClassListing.TeachingMode teachingMode = null;
        if (mode != null) {
            try { teachingMode = ClassListing.TeachingMode.valueOf(mode.toUpperCase()); }
            catch (IllegalArgumentException ignored) {}
        }
        return classRepo.searchClasses(subject, city, district, gradeLevel, minFee, maxFee, teachingMode, pageable);
    }

    public ClassListing getById(Long id) {
        return classRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lớp học"));
    }

    @Transactional
    public ClassListing createClass(ClassListingRequest req, User currentUser) {
        ClassListing listing = ClassListing.builder()
                .postedBy(currentUser)
                .title(req.getTitle())
                .description(req.getDescription())
                .subject(req.getSubject())
                .gradeLevel(req.getGradeLevel())
                .teachingMode(req.getTeachingMode() != null ? req.getTeachingMode() : ClassListing.TeachingMode.BOTH)
                .address(req.getAddress())
                .district(req.getDistrict())
                .city(req.getCity())
                .sessionsPerWeek(req.getSessionsPerWeek() != null ? req.getSessionsPerWeek() : 2)
                .sessionDurationMinutes(req.getSessionDurationMinutes() != null ? req.getSessionDurationMinutes() : 90)
                .tuitionFee(req.getTuitionFee())
                .feeType(req.getFeeType() != null ? req.getFeeType() : ClassListing.FeeType.PER_MONTH)
                .startDate(req.getStartDate())
                .build();
        return classRepo.save(listing);
    }

    @Transactional
    public ClassApplication applyToClass(Long classId, User tutor, String coverLetter, BigDecimal proposedFee) {
        ClassListing listing = getById(classId);
        if (listing.getStatus() != ClassListing.ClassStatus.OPEN) {
            throw new BadRequestException("Lớp học không còn nhận ứng tuyển");
        }
        if (applicationRepo.existsByClassListingIdAndTutorId(classId, tutor.getId())) {
            throw new BadRequestException("Bạn đã ứng tuyển lớp này rồi");
        }
        ClassApplication app = ClassApplication.builder()
                .classListing(listing)
                .tutor(tutor)
                .coverLetter(coverLetter)
                .proposedFee(proposedFee)
                .build();
        ClassApplication saved = applicationRepo.save(app);

        notificationService.send(listing.getPostedBy(), "NEW_APPLICATION",
                "Có gia sư mới ứng tuyển",
                tutor.getFullName() + " đã ứng tuyển vào lớp: " + listing.getTitle(),
                classId, "CLASS");
        return saved;
    }

    @Transactional
    public ClassApplication acceptApplication(Long applicationId, User currentUser) {
        ClassApplication app = applicationRepo.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn ứng tuyển"));
        ClassListing listing = app.getClassListing();

        if (!listing.getPostedBy().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Không có quyền thực hiện");
        }
        if (listing.getStatus() != ClassListing.ClassStatus.OPEN) {
            throw new BadRequestException("Lớp học đã được giao cho gia sư khác");
        }

        // Accept ứng viên được chọn
        app.setStatus(ClassApplication.ApplicationStatus.ACCEPTED);
        listing.setStatus(ClassListing.ClassStatus.ASSIGNED);
        classRepo.save(listing);
        applicationRepo.save(app);

        // Reject tất cả ứng viên còn lại
        List<ClassApplication> others = applicationRepo
                .findByClassListingIdAndStatusNot(listing.getId(),
                        ClassApplication.ApplicationStatus.ACCEPTED);
        others.forEach(other -> {
            other.setStatus(ClassApplication.ApplicationStatus.REJECTED);
            applicationRepo.save(other);
            notificationService.send(other.getTutor(), "APPLICATION_REJECTED",
                    "Đơn ứng tuyển không được chấp nhận",
                    "Lớp \"" + listing.getTitle() + "\" đã được giao cho gia sư khác.",
                    listing.getId(), "CLASS");
        });

        notificationService.send(app.getTutor(), "APPLICATION_ACCEPTED",
                "Đơn ứng tuyển được chấp nhận",
                "Bạn đã được chấp nhận dạy lớp: " + listing.getTitle(),
                listing.getId(), "CLASS");
        return app;
    }

    public Page<ClassListing> getMyClasses(User user, Pageable pageable) {
        return classRepo.findByPostedByIdOrderByCreatedAtDesc(user.getId(), pageable);
    }

    @Transactional(readOnly = true)
    public Page<ClassApplicationResponse> getApplicationsForClass(Long classId, User currentUser, Pageable pageable) {
        ClassListing listing = getById(classId);
        if (!listing.getPostedBy().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Không có quyền xem");
        }
        return applicationRepo.findByClassListingId(classId, pageable)
                .map(this::toApplicationResponse);
    }

    public Page<ClassApplication> getMyApplications(User tutor, Pageable pageable) {
        return applicationRepo.findByTutorId(tutor.getId(), pageable);
    }
}
