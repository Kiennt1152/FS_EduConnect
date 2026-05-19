package vn.educonnect.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.educonnect.dto.request.ClassListingRequest;
import vn.educonnect.entity.ClassApplication;
import vn.educonnect.entity.ClassListing;
import vn.educonnect.entity.User;
import vn.educonnect.exception.BadRequestException;
import vn.educonnect.exception.ForbiddenException;
import vn.educonnect.exception.ResourceNotFoundException;
import vn.educonnect.repository.ClassApplicationRepository;
import vn.educonnect.repository.ClassListingRepository;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class ClassService {

    private final ClassListingRepository classRepo;
    private final ClassApplicationRepository applicationRepo;
    private final NotificationService notificationService;

    public Page<ClassListing> searchClasses(String subject, String city, String district,
                                             String gradeLevel, BigDecimal minFee, BigDecimal maxFee,
                                             String mode, Pageable pageable) {
        ClassListing.TeachingMode teachingMode = null;
        if (mode != null) {
            try { teachingMode = ClassListing.TeachingMode.valueOf(mode.toUpperCase()); }
            catch (IllegalArgumentException ignored) {}
        }
        return classRepo.searchClasses(subject, city, district, gradeLevel, minFee, maxFee, teachingMode, pageable);
    }

    public ClassListing getById(Long id) {
        return classRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Class not found"));
    }

    @Transactional
    public ClassListing createClass(ClassListingRequest request, User currentUser) {
        ClassListing listing = ClassListing.builder()
                .postedBy(currentUser)
                .title(request.getTitle())
                .description(request.getDescription())
                .subject(request.getSubject())
                .gradeLevel(request.getGradeLevel())
                .teachingMode(request.getTeachingMode() != null ? request.getTeachingMode() : ClassListing.TeachingMode.BOTH)
                .address(request.getAddress())
                .district(request.getDistrict())
                .city(request.getCity())
                .sessionsPerWeek(request.getSessionsPerWeek() != null ? request.getSessionsPerWeek() : 2)
                .sessionDurationMinutes(request.getSessionDurationMinutes() != null ? request.getSessionDurationMinutes() : 90)
                .tuitionFee(request.getTuitionFee())
                .feeType(request.getFeeType() != null ? request.getFeeType() : ClassListing.FeeType.PER_MONTH)
                .startDate(request.getStartDate())
                .build();
        return classRepo.save(listing);
    }

    @Transactional
    public ClassApplication applyToClass(Long classId, User tutor, String coverLetter, BigDecimal proposedFee) {
        ClassListing listing = getById(classId);
        if (listing.getStatus() != ClassListing.ClassStatus.OPEN) {
            throw new BadRequestException("Class is not open for applications");
        }
        if (applicationRepo.existsByClassListingIdAndTutorId(classId, tutor.getId())) {
            throw new BadRequestException("You have already applied to this class");
        }
        ClassApplication application = ClassApplication.builder()
                .classListing(listing)
                .tutor(tutor)
                .coverLetter(coverLetter)
                .proposedFee(proposedFee)
                .build();
        ClassApplication saved = applicationRepo.save(application);

        // Notify class owner
        notificationService.send(listing.getPostedBy(), "NEW_APPLICATION",
                "Có gia sư mới ứng tuyển",
                tutor.getFullName() + " đã ứng tuyển vào lớp: " + listing.getTitle(),
                classId, "CLASS");
        return saved;
    }

    @Transactional
    public ClassApplication acceptApplication(Long applicationId, User currentUser) {
        ClassApplication application = applicationRepo.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));
        ClassListing listing = application.getClassListing();

        if (!listing.getPostedBy().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Not authorized");
        }
        application.setStatus(ClassApplication.ApplicationStatus.ACCEPTED);
        listing.setStatus(ClassListing.ClassStatus.ASSIGNED);
        classRepo.save(listing);

        notificationService.send(application.getTutor(), "APPLICATION_ACCEPTED",
                "Đơn ứng tuyển được chấp nhận",
                "Bạn đã được chấp nhận dạy lớp: " + listing.getTitle(),
                listing.getId(), "CLASS");
        return applicationRepo.save(application);
    }

    public Page<ClassListing> getMyClasses(User user, Pageable pageable) {
        return classRepo.findByPostedByIdOrderByCreatedAtDesc(user.getId(), pageable);
    }

    public Page<ClassApplication> getApplicationsForClass(Long classId, User currentUser, Pageable pageable) {
        ClassListing listing = getById(classId);
        if (!listing.getPostedBy().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Not authorized");
        }
        return applicationRepo.findByClassListingId(classId, pageable);
    }
}
