package com.skillportal.course;

import com.skillportal.common.ApiResponse;
import com.skillportal.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "Courses & Hierarchy", description = "Endpoints for browsing Courses, Subjects, Modules, and Topics")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    private boolean isAdminOrInstructor(UserPrincipal principal) {
        if (principal == null || principal.getRole() == null) return false;
        String r = principal.getRole().toUpperCase();
        return r.contains("ADMIN") || r.contains("INSTRUCTOR");
    }

    @GetMapping("/courses")
    @Operation(summary = "Get enrolled domain/courses with student progress (or all for admin)")
    public ResponseEntity<ApiResponse<List<CourseDto.CourseSummary>>> getAllCourses(
            @AuthenticationPrincipal UserPrincipal principal) {
        Long userId = principal != null ? principal.getId() : null;
        List<CourseDto.CourseSummary> courses = courseService.getAllCourses(userId, isAdminOrInstructor(principal));
        return ResponseEntity.ok(ApiResponse.success(courses));
    }

    @GetMapping("/courses/{id}")
    @Operation(summary = "Get course details with full subject and module hierarchy")
    public ResponseEntity<ApiResponse<CourseDto.CourseDetail>> getCourseById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        Long userId = principal != null ? principal.getId() : null;
        CourseDto.CourseDetail course = courseService.getCourseById(id, userId, isAdminOrInstructor(principal));
        return ResponseEntity.ok(ApiResponse.success(course));
    }

    @GetMapping("/courses/{id}/subjects")
    @Operation(summary = "Get subjects for a specific course")
    public ResponseEntity<ApiResponse<List<CourseDto.SubjectDetail>>> getSubjectsByCourse(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        Long userId = principal != null ? principal.getId() : null;
        List<CourseDto.SubjectDetail> subjects = courseService.getSubjectsByCourse(id, userId, isAdminOrInstructor(principal));
        return ResponseEntity.ok(ApiResponse.success(subjects));
    }

    @GetMapping("/subjects/{id}/modules")
    @Operation(summary = "Get modules for a specific subject")
    public ResponseEntity<ApiResponse<List<CourseDto.ModuleDetail>>> getModulesBySubject(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        Long userId = principal != null ? principal.getId() : null;
        List<CourseDto.ModuleDetail> modules = courseService.getModulesBySubject(id, userId, isAdminOrInstructor(principal));
        return ResponseEntity.ok(ApiResponse.success(modules));
    }

    @GetMapping("/topics/{id}")
    @Operation(summary = "Get topic details with learning lessons, videos, and materials")
    public ResponseEntity<ApiResponse<CourseDto.TopicDetail>> getTopicById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        Long userId = principal != null ? principal.getId() : null;
        CourseDto.TopicDetail topic = courseService.getTopicById(id, userId, isAdminOrInstructor(principal));
        return ResponseEntity.ok(ApiResponse.success(topic));
    }
}
