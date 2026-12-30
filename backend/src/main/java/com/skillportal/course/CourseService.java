package com.skillportal.course;

import com.skillportal.exception.ResourceNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class CourseService {

    private final CourseRepository courseRepository;

    private static class CacheEntry<T> {
        final T data;
        final long expiresAt;
        CacheEntry(T data, long ttlMillis) {
            this.data = data;
            this.expiresAt = System.currentTimeMillis() + ttlMillis;
        }
        boolean isValid() {
            return System.currentTimeMillis() < expiresAt;
        }
    }

    private final Map<Long, CacheEntry<CourseDto.CourseDetail>> courseDetailCache = new ConcurrentHashMap<>();

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    public void invalidateCache() {
        courseDetailCache.clear();
    }

    public List<CourseDto.CourseSummary> getAllCourses(Long userId, boolean isAdminOrInstructor) {
        return courseRepository.findPublishedForUser(userId, isAdminOrInstructor);
    }

    public CourseDto.CourseDetail getCourseById(Long id, Long userId, boolean isAdminOrInstructor) {
        if (!isAdminOrInstructor && !courseRepository.canStudentAccessCourse(userId, id)) {
            throw new AccessDeniedException("You do not have access to this domain/course.");
        }
        CacheEntry<CourseDto.CourseDetail> cached = courseDetailCache.get(id);
        if (cached != null && cached.isValid()) {
            return cached.data;
        }
        CourseDto.CourseDetail detail = courseRepository.findCourseById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + id));
        courseDetailCache.put(id, new CacheEntry<>(detail, 30_000));
        return detail;
    }

    public List<CourseDto.SubjectDetail> getSubjectsByCourse(Long courseId, Long userId, boolean isAdminOrInstructor) {
        if (!isAdminOrInstructor && !courseRepository.canStudentAccessCourse(userId, courseId)) {
            throw new AccessDeniedException("You do not have access to this domain/course.");
        }
        return courseRepository.findSubjectsByCourseId(courseId);
    }

    public List<CourseDto.ModuleDetail> getModulesBySubject(Long subjectId, Long userId, boolean isAdminOrInstructor) {
        if (!isAdminOrInstructor && !courseRepository.canStudentAccessSubject(userId, subjectId)) {
            throw new AccessDeniedException("You do not have access to this course.");
        }
        return courseRepository.findModulesBySubjectId(subjectId);
    }

    public CourseDto.TopicDetail getTopicById(Long topicId, Long userId, boolean isAdminOrInstructor) {
        if (!isAdminOrInstructor && !courseRepository.canStudentAccessTopic(userId, topicId)) {
            throw new AccessDeniedException("You do not have access to this lesson.");
        }
        return courseRepository.findTopicById(topicId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Topic not found with id: " + topicId));
    }

    @Transactional
    public Long createCourse(CourseDto.CreateCourseRequest request) {
        courseDetailCache.clear();
        return courseRepository.createCourse(request);
    }

    @Transactional
    public Long createSubject(Long courseId, String title, String description, int orderIndex) {
        courseDetailCache.clear();
        return courseRepository.createSubject(courseId, title, description, orderIndex);
    }

    @Transactional
    public Long createModule(Long subjectId, String title, String description, int orderIndex) {
        courseDetailCache.clear();
        return courseRepository.createModule(subjectId, title, description, orderIndex);
    }

    @Transactional
    public Long createTopic(Long moduleId, String title, String description, int orderIndex) {
        courseDetailCache.clear();
        return courseRepository.createTopic(moduleId, title, description, orderIndex);
    }
}
