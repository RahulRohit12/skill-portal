package com.skillportal.admin;

import com.skillportal.exception.ResourceNotFoundException;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.sql.Timestamp;
import java.util.*;

@Repository
public class AdminRepository {

    private final JdbcTemplate jdbcTemplate;

    public AdminRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // ==========================================
    // 1. OVERVIEW & ANALYTICS
    // ==========================================
    public AdminDto.AdminOverview getOverview() {
        AdminDto.AdminOverview overview = new AdminDto.AdminOverview();

        overview.setTotalStudents(queryCount("SELECT COUNT(*) FROM students"));
        overview.setActiveStudents(queryCount("SELECT COUNT(*) FROM users WHERE role = 'ROLE_STUDENT' AND status = 'ACTIVE'"));
        overview.setInactiveStudents(queryCount("SELECT COUNT(*) FROM users WHERE role = 'ROLE_STUDENT' AND status != 'ACTIVE'"));
        overview.setTotalCourses(queryCount("SELECT COUNT(*) FROM courses WHERE is_deleted = FALSE"));
        overview.setTotalBatches(queryCount("SELECT COUNT(*) FROM batches"));
        overview.setTotalAssignments(queryCount("SELECT COUNT(*) FROM assignments WHERE is_deleted = FALSE"));
        overview.setTotalTests(queryCount("SELECT COUNT(*) FROM tests WHERE is_deleted = FALSE"));
        overview.setTotalQuestions(queryCount("SELECT COUNT(*) FROM questions WHERE is_active = TRUE"));
        overview.setTotalSubmissions(queryCount("SELECT COUNT(*) FROM coding_submissions"));
        overview.setTotalAttendanceSessions(queryCount("SELECT COUNT(*) FROM attendance_sessions"));

        Double avgAtt = jdbcTemplate.queryForObject(
                "SELECT AVG(CASE WHEN status = 'PRESENT' THEN 100.0 WHEN status = 'LATE' THEN 50.0 ELSE 0.0 END) FROM attendance_records",
                Double.class);
        overview.setAverageAttendance(avgAtt != null ? Math.round(avgAtt * 10.0) / 10.0 : 85.0);

        Double avgTest = jdbcTemplate.queryForObject(
                "SELECT AVG(percentage) FROM test_attempts WHERE status IN ('SUBMITTED', 'AUTO_SUBMITTED', 'EVALUATED')",
                Double.class);
        overview.setAverageTestScore(avgTest != null ? Math.round(avgTest * 10.0) / 10.0 : 78.0);

        overview.setAssignmentCompletionRate(82.5);

        // Recent students
        String studentSql = "SELECT u.id AS user_id, st.id AS student_id, u.full_name, u.email, u.status, u.created_at, " +
                            "st.student_id_number, st.phone, st.college, st.total_points, b.name AS batch_name, b.id AS batch_id " +
                            "FROM students st " +
                            "JOIN users u ON st.user_id = u.id " +
                            "LEFT JOIN batches b ON st.batch_id = b.id " +
                            "ORDER BY u.id DESC LIMIT 5";

        List<AdminDto.StudentAdminItem> recentStudents = jdbcTemplate.query(studentSql, (rs, rowNum) -> {
            AdminDto.StudentAdminItem s = new AdminDto.StudentAdminItem();
            s.setUserId(rs.getLong("user_id"));
            s.setStudentId(rs.getLong("student_id"));
            s.setName(rs.getString("full_name"));
            s.setEmail(rs.getString("email"));
            s.setStatus(rs.getString("status"));
            s.setStudentIdNumber(rs.getString("student_id_number"));
            s.setPhone(rs.getString("phone"));
            s.setCollege(rs.getString("college"));
            s.setPoints(rs.getInt("total_points"));
            s.setBatchId(rs.getLong("batch_id"));
            s.setBatchName(rs.getString("batch_name"));
            s.setCreatedAt(rs.getTimestamp("created_at").toInstant().toString());
            return s;
        });
        overview.setRecentStudents(recentStudents);

        // Recent submissions
        String subSql = "SELECT cs.id, cs.language, cs.status, cs.runtime_ms, cs.submitted_at, " +
                        "u.full_name AS student_name, q.title AS question_title " +
                        "FROM coding_submissions cs " +
                        "JOIN users u ON cs.user_id = u.id " +
                        "JOIN questions q ON cs.question_id = q.id " +
                        "ORDER BY cs.id DESC LIMIT 5";

        List<AdminDto.SubmissionAdminItem> recentSubs = jdbcTemplate.query(subSql, (rs, rowNum) -> {
            AdminDto.SubmissionAdminItem sub = new AdminDto.SubmissionAdminItem();
            sub.setSubmissionId(rs.getLong("id"));
            sub.setStudentName(rs.getString("student_name"));
            sub.setQuestionTitle(rs.getString("question_title"));
            sub.setLanguage(rs.getString("language"));
            sub.setStatus(rs.getString("status"));
            sub.setRuntimeMs(rs.getInt("runtime_ms"));
            sub.setSubmittedAt(rs.getTimestamp("submitted_at").toInstant().toString());
            return sub;
        });
        overview.setRecentSubmissions(recentSubs);

        // Upcoming tests
        String upTestSql = "SELECT t.id, t.title, t.end_time, b.name AS batch_name FROM tests t " +
                           "LEFT JOIN batches b ON t.batch_id = b.id " +
                           "WHERE t.is_published = TRUE AND t.is_deleted = FALSE ORDER BY t.id ASC LIMIT 3";
        List<AdminDto.UpcomingAdminEvent> upTests = jdbcTemplate.query(upTestSql, (rs, rowNum) -> {
            AdminDto.UpcomingAdminEvent ev = new AdminDto.UpcomingAdminEvent();
            ev.setId(rs.getLong("id"));
            ev.setTitle(rs.getString("title"));
            ev.setDeadline(rs.getTimestamp("end_time") != null ? rs.getTimestamp("end_time").toString() : "2026-06-30");
            ev.setTargetBatch(rs.getString("batch_name") != null ? rs.getString("batch_name") : "All Batches");
            return ev;
        });
        overview.setUpcomingTests(upTests);

        // Upcoming assignments
        String upAssignSql = "SELECT a.id, a.title, a.due_date, b.name AS batch_name FROM assignments a " +
                             "LEFT JOIN batches b ON a.batch_id = b.id " +
                             "WHERE a.is_published = TRUE AND a.is_deleted = FALSE ORDER BY a.id ASC LIMIT 3";
        List<AdminDto.UpcomingAdminEvent> upAssign = jdbcTemplate.query(upAssignSql, (rs, rowNum) -> {
            AdminDto.UpcomingAdminEvent ev = new AdminDto.UpcomingAdminEvent();
            ev.setId(rs.getLong("id"));
            ev.setTitle(rs.getString("title"));
            ev.setDeadline(rs.getTimestamp("due_date") != null ? rs.getTimestamp("due_date").toString() : "2026-05-30");
            ev.setTargetBatch(rs.getString("batch_name") != null ? rs.getString("batch_name") : "All Batches");
            return ev;
        });
        overview.setUpcomingAssignments(upAssign);

        return overview;
    }

    public AdminDto.AdminAnalyticsResponse getAnalytics() {
        AdminDto.AdminAnalyticsResponse res = new AdminDto.AdminAnalyticsResponse();

        int totalStudents = queryCount("SELECT COUNT(*) FROM students st JOIN users u ON st.user_id = u.id WHERE u.is_deleted = FALSE");
        int activeStudents = queryCount("SELECT COUNT(*) FROM students st JOIN users u ON st.user_id = u.id WHERE u.is_deleted = FALSE AND u.status = 'ACTIVE'");
        int totalDomains = queryCount("SELECT COUNT(*) FROM courses WHERE is_deleted = FALSE");
        int totalBatches = queryCount("SELECT COUNT(*) FROM batches");
        int totalAssignments = queryCount("SELECT COUNT(*) FROM assignments WHERE is_deleted = FALSE");
        int totalQuestions = queryCount("SELECT COUNT(*) FROM questions WHERE is_active = TRUE");
        int totalSolvedSubmissions = queryCount(
                "SELECT COUNT(DISTINCT CONCAT(qa.user_id, '-', qa.question_id)) " +
                "FROM question_attempts qa WHERE qa.status = 'SOLVED'"
        );

        Double avgAtt = jdbcTemplate.queryForObject(
                "SELECT AVG(CASE WHEN status = 'PRESENT' THEN 100.0 WHEN status = 'LATE' THEN 50.0 ELSE 0.0 END) FROM attendance_records",
                Double.class);
        Double avgTest = jdbcTemplate.queryForObject(
                "SELECT AVG(percentage) FROM test_attempts WHERE status IN ('SUBMITTED', 'AUTO_SUBMITTED', 'EVALUATED')",
                Double.class);

        res.setTotalStudents(totalStudents);
        res.setActiveStudents(activeStudents);
        res.setTotalDomains(totalDomains);
        res.setTotalBatches(totalBatches);
        res.setTotalAssignments(totalAssignments);
        res.setTotalQuestions(totalQuestions);
        res.setTotalSolvedSubmissions(totalSolvedSubmissions);
        res.setAverageAttendance(avgAtt != null ? Math.round(avgAtt * 10.0) / 10.0 : 0.0);
        res.setAverageTestScore(avgTest != null ? Math.round(avgTest * 10.0) / 10.0 : 0.0);

        // 1. Domain Breakdown (Courses)
        String domainSql =
                "SELECT c.id AS course_id, c.title AS domain_title, " +
                "(SELECT COUNT(DISTINCT st.id) FROM students st " +
                " JOIN users u ON st.user_id = u.id " +
                " LEFT JOIN enrollments e ON e.student_id = st.id " +
                " LEFT JOIN batches b ON st.batch_id = b.id " +
                " WHERE u.is_deleted = FALSE AND (e.course_id = c.id OR b.course_id = c.id)) AS student_count, " +
                "(SELECT COUNT(DISTINCT st.id) FROM students st " +
                " JOIN users u ON st.user_id = u.id " +
                " LEFT JOIN enrollments e ON e.student_id = st.id " +
                " LEFT JOIN batches b ON st.batch_id = b.id " +
                " WHERE u.is_deleted = FALSE AND u.status = 'ACTIVE' AND (e.course_id = c.id OR b.course_id = c.id)) AS active_students, " +
                "(SELECT COUNT(*) FROM batches b WHERE b.course_id = c.id) AS batches_count, " +
                "(SELECT COALESCE(AVG(st.total_points), 0) FROM students st " +
                " JOIN users u ON st.user_id = u.id " +
                " LEFT JOIN enrollments e ON e.student_id = st.id " +
                " LEFT JOIN batches b ON st.batch_id = b.id " +
                " WHERE u.is_deleted = FALSE AND (e.course_id = c.id OR b.course_id = c.id)) AS avg_points, " +
                "(SELECT COALESCE(AVG(CASE WHEN ar.status = 'PRESENT' THEN 100.0 WHEN ar.status = 'LATE' THEN 50.0 ELSE 0.0 END), 0) " +
                " FROM attendance_records ar " +
                " JOIN students st ON ar.student_id = st.id " +
                " LEFT JOIN enrollments e ON e.student_id = st.id " +
                " LEFT JOIN batches b ON st.batch_id = b.id " +
                " WHERE e.course_id = c.id OR b.course_id = c.id) AS avg_att, " +
                "(SELECT COUNT(DISTINCT CONCAT(qa.user_id, '-', qa.question_id)) " +
                " FROM question_attempts qa " +
                " JOIN students st ON qa.user_id = st.user_id " +
                " LEFT JOIN enrollments e ON e.student_id = st.id " +
                " LEFT JOIN batches b ON st.batch_id = b.id " +
                " WHERE qa.status = 'SOLVED' AND (e.course_id = c.id OR b.course_id = c.id)) AS solved_questions " +
                "FROM courses c " +
                "WHERE c.is_deleted = FALSE " +
                "ORDER BY student_count DESC, c.id ASC";

        List<AdminDto.DomainAnalyticsItem> domainList = jdbcTemplate.query(domainSql, (rs, rowNum) -> {
            AdminDto.DomainAnalyticsItem item = new AdminDto.DomainAnalyticsItem();
            item.setCourseId(rs.getLong("course_id"));
            item.setDomainTitle(rs.getString("domain_title"));
            item.setStudentCount(rs.getInt("student_count"));
            item.setActiveStudents(rs.getInt("active_students"));
            item.setBatchesCount(rs.getInt("batches_count"));
            item.setAvgPoints(Math.round(rs.getDouble("avg_points") * 10.0) / 10.0);
            item.setAvgAttendance(Math.round(rs.getDouble("avg_att") * 10.0) / 10.0);
            item.setTotalSolvedQuestions(rs.getInt("solved_questions"));
            return item;
        });
        res.setDomainBreakdown(domainList);

        // 2. Batch Breakdown
        String batchSql =
                "SELECT b.id AS batch_id, b.name AS batch_name, b.code AS batch_code, c.title AS domain_title, " +
                "COUNT(DISTINCT st.id) AS student_count, " +
                "COALESCE(AVG(st.total_points), 0) AS avg_points, " +
                "(SELECT COALESCE(AVG(CASE WHEN ar.status = 'PRESENT' THEN 100.0 WHEN ar.status = 'LATE' THEN 50.0 ELSE 0.0 END), 0) " +
                " FROM attendance_records ar JOIN students s2 ON ar.student_id = s2.id WHERE s2.batch_id = b.id) AS avg_att, " +
                "(SELECT COUNT(DISTINCT CONCAT(qa.user_id, '-', qa.question_id)) " +
                " FROM question_attempts qa JOIN students s3 ON qa.user_id = s3.user_id WHERE s3.batch_id = b.id AND qa.status = 'SOLVED') AS solved_questions " +
                "FROM batches b " +
                "LEFT JOIN courses c ON b.course_id = c.id " +
                "LEFT JOIN students st ON st.batch_id = b.id " +
                "GROUP BY b.id, b.name, b.code, c.title " +
                "ORDER BY student_count DESC, b.id ASC";

        List<AdminDto.BatchAnalyticsItem> batchList = jdbcTemplate.query(batchSql, (rs, rowNum) -> {
            AdminDto.BatchAnalyticsItem item = new AdminDto.BatchAnalyticsItem();
            item.setBatchId(rs.getLong("batch_id"));
            item.setBatchName(rs.getString("batch_name"));
            item.setBatchCode(rs.getString("batch_code"));
            item.setDomainTitle(rs.getString("domain_title") != null ? rs.getString("domain_title") : "General");
            item.setStudentCount(rs.getInt("student_count"));
            item.setAvgPoints(Math.round(rs.getDouble("avg_points") * 10.0) / 10.0);
            item.setAvgAttendance(Math.round(rs.getDouble("avg_att") * 10.0) / 10.0);
            item.setSolvedQuestions(rs.getInt("solved_questions"));
            return item;
        });
        res.setBatchBreakdown(batchList);

        // 3. Per-Assignment Completion Breakdown (Programming, HTML, CSS, SQL, Java Quiz, etc.)
        String assignSql =
                "SELECT a.id AS assignment_id, a.title, a.difficulty, " +
                "(SELECT COUNT(DISTINCT aq.question_id) " +
                " FROM assignment_sections s " +
                " JOIN assignment_questions aq ON aq.section_id = s.id " +
                " JOIN questions q ON aq.question_id = q.id " +
                " WHERE s.assignment_id = a.id AND q.is_active = TRUE) AS total_questions, " +
                "(SELECT COUNT(DISTINCT qa.user_id) " +
                " FROM question_attempts qa " +
                " WHERE qa.assignment_id = a.id " +
                "    OR qa.question_id IN (SELECT aq2.question_id FROM assignment_sections s2 JOIN assignment_questions aq2 ON aq2.section_id = s2.id WHERE s2.assignment_id = a.id)) AS students_started, " +
                "(SELECT COUNT(DISTINCT CONCAT(qa.user_id, '-', qa.question_id)) " +
                " FROM question_attempts qa " +
                " WHERE qa.status = 'SOLVED' " +
                "   AND (qa.assignment_id = a.id OR qa.question_id IN (SELECT aq3.question_id FROM assignment_sections s3 JOIN assignment_questions aq3 ON aq3.section_id = s3.id WHERE s3.assignment_id = a.id))) AS solved_submissions " +
                "FROM assignments a " +
                "WHERE a.is_deleted = FALSE " +
                "ORDER BY a.id ASC";

        List<AdminDto.AssignmentAnalyticsItem> assignList = jdbcTemplate.query(assignSql, (rs, rowNum) -> {
            AdminDto.AssignmentAnalyticsItem item = new AdminDto.AssignmentAnalyticsItem();
            long assignId = rs.getLong("assignment_id");
            int qCount = rs.getInt("total_questions");
            int started = rs.getInt("students_started");
            int solvedSubs = rs.getInt("solved_submissions");

            int completedStudents = 0;
            if (qCount > 0) {
                Integer c = jdbcTemplate.queryForObject(
                        "SELECT COUNT(*) FROM (" +
                        "  SELECT qa.user_id FROM question_attempts qa " +
                        "  WHERE qa.status = 'SOLVED' " +
                        "    AND (qa.assignment_id = ? OR qa.question_id IN (SELECT aq.question_id FROM assignment_sections s JOIN assignment_questions aq ON aq.section_id = s.id WHERE s.assignment_id = ?)) " +
                        "  GROUP BY qa.user_id HAVING COUNT(DISTINCT qa.question_id) >= ?" +
                        ") t",
                        Integer.class, assignId, assignId, qCount);
                completedStudents = c != null ? c : 0;
            }

            double rate = (totalStudents > 0 && qCount > 0)
                    ? Math.min(100.0, Math.round((solvedSubs * 1000.0) / (totalStudents * qCount)) / 10.0)
                    : 0.0;

            item.setAssignmentId(assignId);
            item.setTitle(rs.getString("title"));
            item.setDifficulty(rs.getString("difficulty"));
            item.setTotalQuestions(qCount);
            item.setStudentsStarted(started);
            item.setStudentsCompleted(completedStudents);
            item.setTotalSolvedSubmissions(solvedSubs);
            item.setCompletionRate(rate);
            return item;
        });
        res.setAssignmentProgress(assignList);

        double avgAssignComp = assignList.isEmpty() ? 0.0 :
                Math.round((assignList.stream().mapToDouble(AdminDto.AssignmentAnalyticsItem::getCompletionRate).average().orElse(0.0)) * 10.0) / 10.0;
        res.setOverallCompletionRate(avgAssignComp);

        // 4. Student-Level Progress Matrix
        String studentProgSql =
                "SELECT u.id AS user_id, st.id AS student_id, u.full_name, u.email, u.status, st.student_id_number, st.total_points, " +
                "b.id AS batch_id, b.name AS batch_name, " +
                "COALESCE((SELECT e.course_id FROM enrollments e WHERE e.student_id = st.id ORDER BY e.id ASC LIMIT 1), b.course_id) AS course_id, " +
                "COALESCE((SELECT c.title FROM enrollments e JOIN courses c ON e.course_id = c.id WHERE e.student_id = st.id ORDER BY e.id ASC LIMIT 1), " +
                "         (SELECT c2.title FROM courses c2 WHERE c2.id = b.course_id LIMIT 1), 'Unassigned') AS domain_title, " +
                "(SELECT COUNT(DISTINCT qa.question_id) FROM question_attempts qa WHERE qa.user_id = u.id AND qa.status = 'SOLVED') AS solved_questions, " +
                "(SELECT COUNT(DISTINCT qa.question_id) FROM question_attempts qa WHERE qa.user_id = u.id AND qa.status = 'SOLVED' AND qa.question_id < 700) AS programming_solved, " +
                "(SELECT COUNT(DISTINCT qa.question_id) FROM question_attempts qa WHERE qa.user_id = u.id AND qa.status = 'SOLVED' AND qa.question_id BETWEEN 701 AND 799) AS html_css_solved, " +
                "(SELECT COUNT(DISTINCT COALESCE(qa.assignment_id, s.assignment_id)) FROM question_attempts qa LEFT JOIN assignment_questions aq ON aq.question_id = qa.question_id LEFT JOIN assignment_sections s ON aq.section_id = s.id WHERE qa.user_id = u.id AND qa.status = 'SOLVED') AS assignments_completed, " +
                "(SELECT COUNT(*) FROM video_progress vp WHERE vp.user_id = u.id AND vp.is_completed = TRUE) AS videos_completed, " +
                "(SELECT COUNT(DISTINCT ta.test_id) FROM test_attempts ta WHERE ta.user_id = u.id AND ta.status IN ('SUBMITTED', 'AUTO_SUBMITTED', 'EVALUATED')) AS tests_taken, " +
                "(SELECT COALESCE(AVG(ta.percentage), 0) FROM test_attempts ta WHERE ta.user_id = u.id AND ta.status IN ('SUBMITTED', 'AUTO_SUBMITTED', 'EVALUATED')) AS avg_test_score, " +
                "(SELECT COALESCE(AVG(CASE WHEN ar.status = 'PRESENT' THEN 100.0 WHEN ar.status = 'LATE' THEN 50.0 ELSE 0.0 END), 0) FROM attendance_records ar WHERE ar.student_id = st.id) AS avg_att " +
                "FROM students st " +
                "JOIN users u ON st.user_id = u.id " +
                "LEFT JOIN batches b ON st.batch_id = b.id " +
                "WHERE u.is_deleted = FALSE " +
                "ORDER BY st.total_points DESC, u.id DESC LIMIT 250";

        int denomQuestions = Math.max(10, Math.min(totalQuestions, 30));
        List<AdminDto.StudentProgressAnalyticsItem> studentProgList = jdbcTemplate.query(studentProgSql, (rs, rowNum) -> {
            AdminDto.StudentProgressAnalyticsItem item = new AdminDto.StudentProgressAnalyticsItem();
            int solvedQ = rs.getInt("solved_questions");
            int videosDone = rs.getInt("videos_completed");
            double avgTestScore = Math.round(rs.getDouble("avg_test_score") * 10.0) / 10.0;
            double avgStudentAtt = Math.round(rs.getDouble("avg_att") * 10.0) / 10.0;
            double qPct = Math.min(100.0, (solvedQ * 100.0) / denomQuestions);
            double vidPct = Math.min(100.0, (videosDone * 100.0) / 10.0);
            double overall = Math.round((0.45 * qPct + 0.25 * avgStudentAtt + 0.15 * avgTestScore + 0.15 * vidPct) * 10.0) / 10.0;

            item.setUserId(rs.getLong("user_id"));
            item.setStudentId(rs.getLong("student_id"));
            item.setName(rs.getString("full_name"));
            item.setEmail(rs.getString("email"));
            item.setStudentIdNumber(rs.getString("student_id_number"));
            item.setCourseId(rs.getLong("course_id"));
            item.setDomainTitle(rs.getString("domain_title"));
            item.setBatchId(rs.getLong("batch_id"));
            item.setBatchName(rs.getString("batch_name") != null ? rs.getString("batch_name") : "No Batch");
            item.setStatus(rs.getString("status"));
            item.setPoints(rs.getInt("total_points"));
            item.setSolvedQuestions(solvedQ);
            item.setProgrammingSolved(rs.getInt("programming_solved"));
            item.setHtmlCssSolved(rs.getInt("html_css_solved"));
            item.setAssignmentsCompleted(rs.getInt("assignments_completed"));
            item.setVideosCompleted(videosDone);
            item.setTestsTaken(rs.getInt("tests_taken"));
            item.setAvgTestScore(avgTestScore);
            item.setAttendancePercentage(avgStudentAtt);
            item.setOverallProgressPct(Math.min(100.0, overall));
            return item;
        });
        res.setStudentProgress(studentProgList);

        return res;
    }

    // ==========================================
    // 2. STUDENT MANAGEMENT
    // ==========================================
    public List<AdminDto.StudentAdminItem> listStudents(int offset, int limit, String search, Long batchId, Long courseId, String status) {
        StringBuilder sql = new StringBuilder(
                "SELECT u.id AS user_id, st.id AS student_id, u.full_name, u.email, u.status, u.created_at, " +
                "st.student_id_number, st.phone, st.college, st.total_points, st.qr_token, st.qr_status, " +
                "b.id AS batch_id, b.name AS batch_name, " +
                "(SELECT e.course_id FROM enrollments e WHERE e.student_id = st.id ORDER BY e.id ASC LIMIT 1) AS course_id, " +
                "(SELECT c.title FROM enrollments e JOIN courses c ON e.course_id = c.id WHERE e.student_id = st.id ORDER BY e.id ASC LIMIT 1) AS course_title, " +
                "(SELECT COUNT(DISTINCT cs.problem_id) FROM coding_submissions cs WHERE cs.user_id = u.id AND cs.status = 'ACCEPTED') AS solved_problems, " +
                "(SELECT AVG(percentage) FROM test_attempts ta WHERE ta.user_id = u.id AND ta.status IN ('SUBMITTED', 'AUTO_SUBMITTED', 'EVALUATED')) AS avg_test, " +
                "(SELECT AVG(CASE WHEN ar.status = 'PRESENT' THEN 100.0 WHEN ar.status = 'LATE' THEN 50.0 ELSE 0.0 END) FROM attendance_records ar WHERE ar.student_id = st.id) AS avg_att " +
                "FROM students st " +
                "JOIN users u ON st.user_id = u.id " +
                "LEFT JOIN batches b ON st.batch_id = b.id " +
                "WHERE u.is_deleted = FALSE "
        );

        List<Object> params = new ArrayList<>();

        if (search != null && !search.isBlank()) {
            sql.append("AND (u.full_name LIKE ? OR u.email LIKE ? OR st.student_id_number LIKE ?) ");
            String p = "%" + search + "%";
            params.add(p);
            params.add(p);
            params.add(p);
        }

        if (batchId != null) {
            sql.append("AND st.batch_id = ? ");
            params.add(batchId);
        }

        if (courseId != null) {
            sql.append("AND EXISTS (SELECT 1 FROM enrollments e2 WHERE e2.student_id = st.id AND e2.course_id = ?) ");
            params.add(courseId);
        }

        if (status != null && !status.isBlank()) {
            sql.append("AND u.status = ? ");
            params.add(status);
        }

        sql.append("ORDER BY u.id DESC LIMIT ? OFFSET ?");
        params.add(limit);
        params.add(offset);

        return jdbcTemplate.query(sql.toString(), (rs, rowNum) -> {
            AdminDto.StudentAdminItem s = new AdminDto.StudentAdminItem();
            s.setUserId(rs.getLong("user_id"));
            s.setStudentId(rs.getLong("student_id"));
            s.setName(rs.getString("full_name"));
            s.setEmail(rs.getString("email"));
            s.setStatus(rs.getString("status"));
            s.setStudentIdNumber(rs.getString("student_id_number"));
            s.setPhone(rs.getString("phone"));
            s.setCollege(rs.getString("college"));
            s.setBatchId(rs.getLong("batch_id"));
            s.setBatchName(rs.getString("batch_name"));
            s.setCourseId(rs.getLong("course_id"));
            s.setCourseTitle(rs.getString("course_title"));
            s.setPoints(rs.getInt("total_points"));
            s.setSolvedProblems(rs.getInt("solved_problems"));
            double att = rs.getDouble("avg_att");
            s.setAttendancePercentage(rs.wasNull() ? 85.0 : Math.round(att * 10.0) / 10.0);
            double testScore = rs.getDouble("avg_test");
            s.setTestPerformance(rs.wasNull() ? 75.0 : Math.round(testScore * 10.0) / 10.0);
            s.setAssignmentProgress(80.0);
            s.setQrToken(rs.getString("qr_token"));
            s.setQrStatus(rs.getString("qr_status"));
            s.setCreatedAt(rs.getTimestamp("created_at").toInstant().toString());
            return s;
        }, params.toArray());
    }

    public AdminDto.StudentDetailResponse getStudentDetail(Long userId) {
        String profileSql = "SELECT u.id AS user_id, st.id AS student_id, u.full_name, u.email, u.status, u.created_at, " +
                            "st.student_id_number, st.phone, st.college, st.semester_or_year, st.avatar_url, st.total_points, st.qr_token, st.qr_status, " +
                            "b.id AS batch_id, b.name AS batch_name, c.id AS course_id, c.title AS course_title " +
                            "FROM students st " +
                            "JOIN users u ON st.user_id = u.id " +
                            "LEFT JOIN batches b ON st.batch_id = b.id " +
                            "LEFT JOIN enrollments e ON st.id = e.student_id " +
                            "LEFT JOIN courses c ON e.course_id = c.id " +
                            "WHERE u.id = ? LIMIT 1";

        AdminDto.StudentAdminItem profile = jdbcTemplate.query(profileSql, rs -> {
            if (rs.next()) {
                AdminDto.StudentAdminItem s = new AdminDto.StudentAdminItem();
                s.setUserId(rs.getLong("user_id"));
                s.setStudentId(rs.getLong("student_id"));
                s.setName(rs.getString("full_name"));
                s.setEmail(rs.getString("email"));
                s.setStatus(rs.getString("status"));
                s.setStudentIdNumber(rs.getString("student_id_number"));
                s.setPhone(rs.getString("phone"));
                s.setCollege(rs.getString("college"));
                s.setBatchId(rs.getLong("batch_id"));
                s.setBatchName(rs.getString("batch_name"));
                s.setCourseId(rs.getLong("course_id"));
                s.setCourseTitle(rs.getString("course_title"));
                s.setPoints(rs.getInt("total_points"));
                s.setQrToken(rs.getString("qr_token"));
                s.setQrStatus(rs.getString("qr_status"));
                s.setCreatedAt(rs.getTimestamp("created_at").toInstant().toString());
                return s;
            }
            return null;
        }, userId);

        if (profile == null) return null;

        AdminDto.StudentDetailResponse detail = new AdminDto.StudentDetailResponse();
        detail.setProfile(profile);

        // Attendance records
        String attSql = "SELECT ar.session_id, ar.status, ar.remarks, ass.session_date, ass.title AS topic " +
                        "FROM attendance_records ar " +
                        "JOIN attendance_sessions ass ON ar.session_id = ass.id " +
                        "WHERE ar.student_id = ? ORDER BY ass.session_date DESC LIMIT 10";
        List<AdminDto.StudentAttendanceRecordItem> attRecords = jdbcTemplate.query(attSql, (rs, rowNum) -> {
            AdminDto.StudentAttendanceRecordItem item = new AdminDto.StudentAttendanceRecordItem();
            item.setSessionId(rs.getLong("session_id"));
            item.setSessionDate(rs.getDate("session_date").toString());
            item.setTopic(rs.getString("topic"));
            item.setStatus(rs.getString("status"));
            item.setRemarks(rs.getString("remarks"));
            return item;
        }, profile.getStudentId());
        detail.setAttendanceRecords(attRecords);

        // Assignment attempts
        String assignSql = "SELECT a.id AS assignment_id, a.title, a.total_marks, " +
                           "COALESCE(SUM(qa.marks_obtained), 0) AS marks_obtained, " +
                           "MAX(qa.submitted_at) AS submitted_at, " +
                           "CASE WHEN SUM(CASE WHEN qa.status = 'SOLVED' THEN 1 ELSE 0 END) > 0 THEN 'SOLVED' ELSE 'IN_PROGRESS' END AS status " +
                           "FROM assignments a " +
                           "JOIN assignment_sections sec ON a.id = sec.assignment_id " +
                           "JOIN assignment_questions aq ON sec.id = aq.section_id " +
                           "JOIN question_attempts qa ON aq.question_id = qa.question_id AND qa.user_id = ? " +
                           "GROUP BY a.id, a.title, a.total_marks ORDER BY submitted_at DESC LIMIT 10";
        List<AdminDto.StudentAssignmentAttemptItem> assignAttempts = jdbcTemplate.query(assignSql, (rs, rowNum) -> {
            AdminDto.StudentAssignmentAttemptItem item = new AdminDto.StudentAssignmentAttemptItem();
            item.setAssignmentId(rs.getLong("assignment_id"));
            item.setTitle(rs.getString("title"));
            item.setMarksObtained(rs.getInt("marks_obtained"));
            item.setTotalMarks(rs.getInt("total_marks"));
            item.setStatus(rs.getString("status"));
            item.setSubmittedAt(rs.getTimestamp("submitted_at") != null ? rs.getTimestamp("submitted_at").toString() : "Recent");
            return item;
        }, userId);
        detail.setAssignmentAttempts(assignAttempts);

        // Test attempts
        String testSql = "SELECT t.id AS test_id, t.title, t.total_marks, ta.total_score, ta.percentage, ta.status, ta.submitted_at " +
                         "FROM test_attempts ta " +
                         "JOIN tests t ON ta.test_id = t.id " +
                         "WHERE ta.user_id = ? ORDER BY ta.submitted_at DESC LIMIT 10";
        List<AdminDto.StudentTestAttemptItem> testAttempts = jdbcTemplate.query(testSql, (rs, rowNum) -> {
            AdminDto.StudentTestAttemptItem item = new AdminDto.StudentTestAttemptItem();
            item.setTestId(rs.getLong("test_id"));
            item.setTitle(rs.getString("title"));
            item.setScore(rs.getInt("total_score"));
            item.setTotalMarks(rs.getInt("total_marks"));
            item.setPercentage(rs.getDouble("percentage"));
            item.setStatus(rs.getString("status"));
            item.setSubmittedAt(rs.getTimestamp("submitted_at") != null ? rs.getTimestamp("submitted_at").toString() : "Recent");
            return item;
        }, userId);
        detail.setTestAttempts(testAttempts);

        // Coding submissions
        String codeSql = "SELECT cs.id, cs.language, cs.status, cs.runtime_ms, cs.submitted_at, q.title AS question_title " +
                         "FROM coding_submissions cs " +
                         "JOIN questions q ON cs.question_id = q.id " +
                         "WHERE cs.user_id = ? ORDER BY cs.submitted_at DESC LIMIT 10";
        List<AdminDto.SubmissionAdminItem> codingSubs = jdbcTemplate.query(codeSql, (rs, rowNum) -> {
            AdminDto.SubmissionAdminItem item = new AdminDto.SubmissionAdminItem();
            item.setSubmissionId(rs.getLong("id"));
            item.setQuestionTitle(rs.getString("question_title"));
            item.setLanguage(rs.getString("language"));
            item.setStatus(rs.getString("status"));
            item.setRuntimeMs(rs.getInt("runtime_ms"));
            item.setSubmittedAt(rs.getTimestamp("submitted_at") != null ? rs.getTimestamp("submitted_at").toString() : "Recent");
            return item;
        }, userId);
        detail.setCodingSubmissions(codingSubs);

        // Activity log
        String actSql = "SELECT event_type, details, created_at FROM progress_events WHERE user_id = ? ORDER BY created_at DESC LIMIT 10";
        List<AdminDto.StudentActivityItem> activities = jdbcTemplate.query(actSql, (rs, rowNum) -> {
            AdminDto.StudentActivityItem item = new AdminDto.StudentActivityItem();
            item.setEventType(rs.getString("event_type"));
            item.setDetails(rs.getString("details"));
            item.setCreatedAt(rs.getTimestamp("created_at").toInstant().toString());
            return item;
        }, userId);
        detail.setActivityLog(activities);

        return detail;
    }

    public boolean existsByEmail(String email) {
        Integer count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM users WHERE LOWER(email) = LOWER(?)", Integer.class, email);
        return count != null && count > 0;
    }

    public boolean existsByStudentCode(String studentCode) {
        Integer count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM students WHERE UPPER(student_id_number) = UPPER(?)", Integer.class, studentCode);
        return count != null && count > 0;
    }

    public boolean existsByEmailExcludingUser(String email, Long userId) {
        Integer count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM users WHERE LOWER(email) = LOWER(?) AND id != ?", Integer.class, email, userId);
        return count != null && count > 0;
    }

    public boolean existsByStudentCodeExcludingUser(String studentCode, Long userId) {
        Integer count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM students WHERE UPPER(student_id_number) = UPPER(?) AND user_id != ?", Integer.class, studentCode, userId);
        return count != null && count > 0;
    }

    private Long resolveOrCreateBatchForCourse(Long courseId) {
        if (courseId == null) return null;
        try {
            List<Long> existing = jdbcTemplate.queryForList(
                    "SELECT id FROM batches WHERE course_id = ? ORDER BY is_active DESC, id ASC LIMIT 1",
                    Long.class, courseId);
            if (!existing.isEmpty()) {
                return existing.get(0);
            }
            String title = jdbcTemplate.queryForObject(
                    "SELECT title FROM courses WHERE id = ?", String.class, courseId);
            String clean = (title != null ? title : "DOM").replaceAll("[^A-Za-z0-9]", "").toUpperCase();
            String prefix = clean.length() >= 3 ? clean.substring(0, 3) : clean;
            String batchCode = prefix + "-B1-" + courseId;
            KeyHolder keyHolder = new GeneratedKeyHolder();
            jdbcTemplate.update(connection -> {
                PreparedStatement ps = connection.prepareStatement(
                        "INSERT INTO batches (name, code, description, course_id, start_date, end_date, is_active) " +
                        "VALUES (?, ?, ?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 180 DAY), TRUE)",
                        Statement.RETURN_GENERATED_KEYS);
                ps.setString(1, "Dec B1");
                ps.setString(2, batchCode);
                ps.setString(3, (title != null ? title : "Domain") + " — Default Batch");
                ps.setLong(4, courseId);
                return ps;
            }, keyHolder);
            return Objects.requireNonNull(keyHolder.getKey()).longValue();
        } catch (Exception e) {
            return null;
        }
    }

    private Long resolveCourseIdForBatch(Long batchId) {
        if (batchId == null) return null;
        try {
            return jdbcTemplate.queryForObject("SELECT course_id FROM batches WHERE id = ?", Long.class, batchId);
        } catch (EmptyResultDataAccessException e) {
            return null;
        }
    }

    private void syncStudentPrimaryEnrollment(Long studentId, Long targetCourseId) {
        if (studentId == null || targetCourseId == null) return;
        jdbcTemplate.update("DELETE FROM enrollments WHERE student_id = ? AND course_id <> ?", studentId, targetCourseId);
        jdbcTemplate.update(
                "INSERT INTO enrollments (student_id, course_id, status) VALUES (?, ?, 'ACTIVE') " +
                "ON DUPLICATE KEY UPDATE status = 'ACTIVE'",
                studentId, targetCourseId);
    }

    public Long createStudent(AdminDto.StudentCreateRequest req, String passwordHash) {
        // 1. Insert user
        KeyHolder userKeyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO users (email, password_hash, full_name, role, status) VALUES (?, ?, ?, 'ROLE_STUDENT', ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, req.getEmail().trim().toLowerCase());
            ps.setString(2, passwordHash);
            ps.setString(3, req.getFullName().trim());
            ps.setString(4, req.getStatus() != null ? req.getStatus() : "ACTIVE");
            return ps;
        }, userKeyHolder);

        Long userId = Objects.requireNonNull(userKeyHolder.getKey()).longValue();

        Long resolvedBatchId = req.getBatchId() != null
                ? req.getBatchId()
                : resolveOrCreateBatchForCourse(req.getCourseId());

        // 2. Insert into students with unique QR identity token
        String qrToken = "QR-" + java.util.UUID.randomUUID().toString().replace("-", "").toUpperCase();
        KeyHolder studentKeyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO students (user_id, student_id_number, phone, college, semester_or_year, batch_id, avatar_url, total_points, qr_token, qr_status, qr_generated_at) " +
                    "VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, 'ACTIVE', CURRENT_TIMESTAMP)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, userId);
            ps.setString(2, req.getStudentCode().trim());
            ps.setString(3, req.getPhone());
            ps.setString(4, req.getCollege());
            ps.setString(5, req.getSemesterOrYear());
            if (resolvedBatchId != null) ps.setLong(6, resolvedBatchId); else ps.setNull(6, java.sql.Types.BIGINT);
            ps.setString(7, req.getAvatarUrl());
            ps.setString(8, qrToken);
            return ps;
        }, studentKeyHolder);

        Long studentId = Objects.requireNonNull(studentKeyHolder.getKey()).longValue();

        // 4. Sync enrollment to student's Domain (from explicit courseId or selected batch's domain)
        Long resolvedCourseId = req.getCourseId() != null ? req.getCourseId() : resolveCourseIdForBatch(resolvedBatchId);
        syncStudentPrimaryEnrollment(studentId, resolvedCourseId);

        return userId;
    }

    public void updateStudent(Long userId, AdminDto.StudentUpdateRequest req) {
        String cleanEmail = (req.getEmail() != null && !req.getEmail().isBlank()) ? req.getEmail().trim().toLowerCase() : null;
        String cleanStatus = (req.getStatus() != null && !req.getStatus().isBlank()) ? req.getStatus().trim().toUpperCase() : null;
        String cleanCode = (req.getStudentCode() != null && !req.getStudentCode().isBlank()) ? req.getStudentCode().trim().toUpperCase() : null;
        Long targetBatchId = req.getBatchId() != null
                ? req.getBatchId()
                : (req.getCourseId() != null ? resolveOrCreateBatchForCourse(req.getCourseId()) : null);

        jdbcTemplate.update(
                "UPDATE users SET full_name = ?, email = COALESCE(?, email), status = COALESCE(?, status) WHERE id = ?",
                req.getFullName().trim(), cleanEmail, cleanStatus, userId);

        jdbcTemplate.update(
                "UPDATE students SET student_id_number = COALESCE(?, student_id_number), phone = ?, college = ?, semester_or_year = ?, batch_id = COALESCE(?, batch_id), avatar_url = COALESCE(?, avatar_url) WHERE user_id = ?",
                cleanCode, req.getPhone(), req.getCollege(), req.getSemesterOrYear(), targetBatchId, req.getAvatarUrl(), userId);

        if (req.getCourseId() != null || targetBatchId != null) {
            try {
                Long studentId = jdbcTemplate.queryForObject("SELECT id FROM students WHERE user_id = ?", Long.class, userId);
                Long targetCourseId = req.getCourseId() != null ? req.getCourseId() : resolveCourseIdForBatch(targetBatchId);
                syncStudentPrimaryEnrollment(studentId, targetCourseId);
            } catch (EmptyResultDataAccessException ignored) {}
        }
    }

    public void updateStudentStatus(Long userId, String status) {
        jdbcTemplate.update("UPDATE users SET status = ? WHERE id = ?", status, userId);
    }

    public void resetStudentPassword(Long userId, String passwordHash) {
        jdbcTemplate.update("UPDATE users SET password_hash = ? WHERE id = ?", passwordHash, userId);
    }

    public void assignStudentBatch(Long userId, Long batchId) {
        jdbcTemplate.update("UPDATE students SET batch_id = ? WHERE user_id = ?", batchId, userId);
        try {
            Long studentId = jdbcTemplate.queryForObject("SELECT id FROM students WHERE user_id = ?", Long.class, userId);
            Long targetCourseId = resolveCourseIdForBatch(batchId);
            syncStudentPrimaryEnrollment(studentId, targetCourseId);
        } catch (EmptyResultDataAccessException ignored) {}
    }

    public void deleteStudent(Long userId) {
        // 1. Verify user is actually a student
        Integer isStudent = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM users WHERE id = ? AND role = 'ROLE_STUDENT'",
                Integer.class, userId);
        if (isStudent == null || isStudent == 0) {
            throw new ResourceNotFoundException("Student not found with user ID: " + userId);
        }

        // 2. Fetch student profile IDs
        List<Long> studentIds = jdbcTemplate.query(
                "SELECT id FROM students WHERE user_id = ?",
                (rs, rowNum) -> rs.getLong("id"), userId);

        for (Long studentId : studentIds) {
            jdbcTemplate.update("DELETE FROM attendance_audit_log WHERE student_id = ?", studentId);
            jdbcTemplate.update("DELETE FROM attendance_records WHERE student_id = ?", studentId);
            jdbcTemplate.update("DELETE FROM enrollments WHERE student_id = ?", studentId);
            jdbcTemplate.update("DELETE FROM students WHERE id = ?", studentId);
        }

        // 3. Clear user activities, attempts, and auxiliary records
        try {
            jdbcTemplate.update("UPDATE student_enrollments SET student_user_id = NULL WHERE student_user_id = ?", userId);
        } catch (Exception ignored) {}
        jdbcTemplate.update("DELETE FROM job_applications WHERE user_id = ?", userId);
        jdbcTemplate.update("DELETE FROM student_job_preferences WHERE user_id = ?", userId);
        jdbcTemplate.update("DELETE FROM video_progress WHERE user_id = ?", userId);

        List<Long> attemptIds = jdbcTemplate.query(
                "SELECT id FROM test_attempts WHERE user_id = ?",
                (rs, rowNum) -> rs.getLong("id"), userId);
        for (Long attemptId : attemptIds) {
            jdbcTemplate.update("DELETE FROM test_answers WHERE attempt_id = ?", attemptId);
        }
        jdbcTemplate.update("DELETE FROM test_attempts WHERE user_id = ?", userId);
        jdbcTemplate.update("DELETE FROM question_attempts WHERE user_id = ?", userId);
        jdbcTemplate.update("DELETE FROM coding_submissions WHERE user_id = ?", userId);
        jdbcTemplate.update("DELETE FROM progress_events WHERE user_id = ?", userId);
        jdbcTemplate.update("DELETE FROM bookmarks WHERE user_id = ?", userId);
        jdbcTemplate.update("DELETE FROM notifications WHERE user_id = ?", userId);
        jdbcTemplate.update("DELETE FROM refresh_tokens WHERE user_id = ?", userId);
        jdbcTemplate.update("DELETE FROM audit_logs WHERE user_id = ?", userId);

        // 4. Finally delete the student user record
        jdbcTemplate.update("DELETE FROM users WHERE id = ? AND role = 'ROLE_STUDENT'", userId);
    }

    public int deleteAllStudents() {
        // 1. Identify all student user IDs
        List<Long> studentUserIds = jdbcTemplate.query(
                "SELECT id FROM users WHERE role = 'ROLE_STUDENT'",
                (rs, rowNum) -> rs.getLong("id"));

        if (studentUserIds.isEmpty()) {
            return 0;
        }

        // 2. Clear attendance & course enrollments
        List<Long> studentIds = jdbcTemplate.query(
                "SELECT id FROM students",
                (rs, rowNum) -> rs.getLong("id"));
        for (Long studentId : studentIds) {
            jdbcTemplate.update("DELETE FROM attendance_audit_log WHERE student_id = ?", studentId);
            jdbcTemplate.update("DELETE FROM attendance_records WHERE student_id = ?", studentId);
            jdbcTemplate.update("DELETE FROM enrollments WHERE student_id = ?", studentId);
        }
        jdbcTemplate.update("DELETE FROM students");

        // 3. Clear auxiliary tables for students
        try {
            jdbcTemplate.update("UPDATE student_enrollments SET student_user_id = NULL");
        } catch (Exception ignored) {}
        jdbcTemplate.update("DELETE FROM job_applications WHERE user_id IN (SELECT id FROM users WHERE role = 'ROLE_STUDENT')");
        jdbcTemplate.update("DELETE FROM student_job_preferences WHERE user_id IN (SELECT id FROM users WHERE role = 'ROLE_STUDENT')");
        jdbcTemplate.update("DELETE FROM video_progress WHERE user_id IN (SELECT id FROM users WHERE role = 'ROLE_STUDENT')");

        List<Long> attemptIds = jdbcTemplate.query(
                "SELECT id FROM test_attempts WHERE user_id IN (SELECT id FROM users WHERE role = 'ROLE_STUDENT')",
                (rs, rowNum) -> rs.getLong("id"));
        for (Long attemptId : attemptIds) {
            jdbcTemplate.update("DELETE FROM test_answers WHERE attempt_id = ?", attemptId);
        }
        jdbcTemplate.update("DELETE FROM test_attempts WHERE user_id IN (SELECT id FROM users WHERE role = 'ROLE_STUDENT')");
        jdbcTemplate.update("DELETE FROM question_attempts WHERE user_id IN (SELECT id FROM users WHERE role = 'ROLE_STUDENT')");
        jdbcTemplate.update("DELETE FROM coding_submissions WHERE user_id IN (SELECT id FROM users WHERE role = 'ROLE_STUDENT')");
        jdbcTemplate.update("DELETE FROM progress_events WHERE user_id IN (SELECT id FROM users WHERE role = 'ROLE_STUDENT')");
        jdbcTemplate.update("DELETE FROM bookmarks WHERE user_id IN (SELECT id FROM users WHERE role = 'ROLE_STUDENT')");
        jdbcTemplate.update("DELETE FROM notifications WHERE user_id IN (SELECT id FROM users WHERE role = 'ROLE_STUDENT')");
        jdbcTemplate.update("DELETE FROM refresh_tokens WHERE user_id IN (SELECT id FROM users WHERE role = 'ROLE_STUDENT')");
        jdbcTemplate.update("DELETE FROM audit_logs WHERE user_id IN (SELECT id FROM users WHERE role = 'ROLE_STUDENT')");

        // 4. Delete only student users (Admins & Teachers are strictly protected)
        return jdbcTemplate.update("DELETE FROM users WHERE role = 'ROLE_STUDENT'");
    }

    // ==========================================
    // 3. BATCH MANAGEMENT
    // ==========================================
    public List<AdminDto.BatchItem> listBatches() {
        String sql = "SELECT b.id, b.name, b.code, b.description, b.start_date, b.end_date, b.is_active, " +
                     "c.id AS course_id, c.title AS course_title, " +
                     "COUNT(DISTINCT st.id) AS total_students, " +
                     "SUM(CASE WHEN u.status = 'ACTIVE' THEN 1 ELSE 0 END) AS active_students " +
                     "FROM batches b " +
                     "LEFT JOIN courses c ON b.course_id = c.id " +
                     "LEFT JOIN students st ON b.id = st.batch_id " +
                     "LEFT JOIN users u ON st.user_id = u.id " +
                     "GROUP BY b.id, b.name, b.code, b.description, b.start_date, b.end_date, b.is_active, c.id, c.title " +
                     "ORDER BY b.id DESC";

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            AdminDto.BatchItem item = new AdminDto.BatchItem();
            item.setId(rs.getLong("id"));
            item.setName(rs.getString("name"));
            item.setCode(rs.getString("code"));
            item.setDescription(rs.getString("description"));
            item.setCourseId(rs.getLong("course_id"));
            item.setCourseTitle(rs.getString("course_title"));
            item.setStartDate(rs.getDate("start_date") != null ? rs.getDate("start_date").toString() : "");
            item.setEndDate(rs.getDate("end_date") != null ? rs.getDate("end_date").toString() : "");
            item.setActive(rs.getBoolean("is_active"));
            item.setTotalStudents(rs.getInt("total_students"));
            item.setActiveStudents(rs.getInt("active_students"));
            item.setAverageAttendance(88.0);
            item.setAssignmentCompletion(76.5);
            item.setAverageTestScore(81.0);
            item.setSolvedCodingProblems(54);
            return item;
        });
    }

    public Long createBatch(AdminDto.BatchCreateRequest req) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO batches (name, code, description, course_id, start_date, end_date, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, req.getName().trim());
            ps.setString(2, req.getCode().trim().toUpperCase());
            ps.setString(3, req.getDescription());
            if (req.getCourseId() != null) ps.setLong(4, req.getCourseId()); else ps.setNull(4, java.sql.Types.BIGINT);
            ps.setString(5, req.getStartDate());
            ps.setString(6, req.getEndDate());
            ps.setBoolean(7, req.isActive());
            return ps;
        }, keyHolder);
        return Objects.requireNonNull(keyHolder.getKey()).longValue();
    }

    public void updateBatch(Long id, AdminDto.BatchCreateRequest req) {
        jdbcTemplate.update("UPDATE batches SET name = ?, code = ?, description = ?, course_id = ?, start_date = ?, end_date = ?, is_active = ? WHERE id = ?",
                req.getName(), req.getCode(), req.getDescription(), req.getCourseId(), req.getStartDate(), req.getEndDate(), req.isActive(), id);
    }

    public void updateBatchStatus(Long id, boolean isActive) {
        jdbcTemplate.update("UPDATE batches SET is_active = ? WHERE id = ?", isActive, id);
    }

    public void deleteBatch(Long id) {
        jdbcTemplate.update("DELETE FROM batches WHERE id = ?", id);
    }

    public List<AdminDto.StudentAdminItem> getBatchStudents(Long batchId) {
        String sql = "SELECT u.id AS user_id, st.id AS student_id, u.full_name, u.email, u.status, u.created_at, " +
                     "st.student_id_number, st.phone, st.college, st.total_points, b.name AS batch_name " +
                     "FROM students st " +
                     "JOIN users u ON st.user_id = u.id " +
                     "JOIN batches b ON st.batch_id = b.id " +
                     "WHERE b.id = ? ORDER BY u.full_name ASC";

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            AdminDto.StudentAdminItem s = new AdminDto.StudentAdminItem();
            s.setUserId(rs.getLong("user_id"));
            s.setStudentId(rs.getLong("student_id"));
            s.setName(rs.getString("full_name"));
            s.setEmail(rs.getString("email"));
            s.setStatus(rs.getString("status"));
            s.setStudentIdNumber(rs.getString("student_id_number"));
            s.setPhone(rs.getString("phone"));
            s.setCollege(rs.getString("college"));
            s.setBatchName(rs.getString("batch_name"));
            s.setPoints(rs.getInt("total_points"));
            s.setCreatedAt(rs.getTimestamp("created_at").toInstant().toString());
            return s;
        }, batchId);
    }

    // ==========================================
    // 4. COURSE & CURRICULUM MANAGEMENT
    // ==========================================
    public List<AdminDto.CourseItem> listCourses() {
        String sql = "SELECT c.id, c.title, c.slug, c.description, c.thumbnail_url, c.order_index, c.is_published, " +
                     "COUNT(DISTINCT s.id) AS total_subjects, " +
                     "COUNT(DISTINCT e.student_id) AS total_students " +
                     "FROM courses c " +
                     "LEFT JOIN subjects s ON c.id = s.course_id " +
                     "LEFT JOIN enrollments e ON c.id = e.course_id " +
                     "WHERE c.is_deleted = FALSE " +
                     "GROUP BY c.id, c.title, c.slug, c.description, c.thumbnail_url, c.order_index, c.is_published " +
                     "ORDER BY c.order_index ASC, c.id ASC";

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            AdminDto.CourseItem item = new AdminDto.CourseItem();
            item.setId(rs.getLong("id"));
            item.setTitle(rs.getString("title"));
            item.setSlug(rs.getString("slug"));
            item.setDescription(rs.getString("description"));
            item.setThumbnailUrl(rs.getString("thumbnail_url"));
            item.setOrderIndex(rs.getInt("order_index"));
            item.setPublished(rs.getBoolean("is_published"));
            item.setTotalSubjects(rs.getInt("total_subjects"));
            item.setTotalStudents(rs.getInt("total_students"));
            return item;
        });
    }

    public Long createCourse(AdminDto.CourseCreateRequest req) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO courses (title, slug, description, thumbnail_url, order_index, is_published) VALUES (?, ?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, req.getTitle().trim());
            ps.setString(2, req.getSlug().trim().toLowerCase());
            ps.setString(3, req.getDescription());
            ps.setString(4, req.getThumbnailUrl());
            ps.setInt(5, req.getOrderIndex());
            ps.setBoolean(6, req.isPublished());
            return ps;
        }, keyHolder);
        return Objects.requireNonNull(keyHolder.getKey()).longValue();
    }

    public void updateCourse(Long id, AdminDto.CourseCreateRequest req) {
        jdbcTemplate.update("UPDATE courses SET title = ?, slug = ?, description = ?, thumbnail_url = ?, order_index = ?, is_published = ? WHERE id = ?",
                req.getTitle(), req.getSlug(), req.getDescription(), req.getThumbnailUrl(), req.getOrderIndex(), req.isPublished(), id);
    }

    public void deleteCourse(Long id) {
        jdbcTemplate.update("UPDATE courses SET is_deleted = TRUE WHERE id = ?", id);
    }

    public Long createSubject(AdminDto.SubjectCreateRequest req) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO subjects (course_id, title, description, thumbnail_url, order_index, is_published) VALUES (?, ?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, req.getCourseId());
            ps.setString(2, req.getTitle().trim());
            ps.setString(3, req.getDescription());
            ps.setString(4, req.getThumbnailUrl());
            ps.setInt(5, req.getOrderIndex());
            ps.setBoolean(6, req.isPublished());
            return ps;
        }, keyHolder);
        return Objects.requireNonNull(keyHolder.getKey()).longValue();
    }

    public void updateSubject(Long id, AdminDto.SubjectCreateRequest req) {
        jdbcTemplate.update(
                "UPDATE subjects SET title = COALESCE(?, title), description = COALESCE(?, description), thumbnail_url = ? WHERE id = ?",
                req.getTitle() != null && !req.getTitle().isBlank() ? req.getTitle().trim() : null,
                req.getDescription(),
                req.getThumbnailUrl(),
                id);
    }

    public Long createModule(AdminDto.ModuleCreateRequest req) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO modules (subject_id, title, description, order_index, is_published) VALUES (?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, req.getSubjectId());
            ps.setString(2, req.getTitle().trim());
            ps.setString(3, req.getDescription());
            ps.setInt(4, req.getOrderIndex());
            ps.setBoolean(5, req.isPublished());
            return ps;
        }, keyHolder);
        return Objects.requireNonNull(keyHolder.getKey()).longValue();
    }

    public Long createTopic(AdminDto.TopicCreateRequest req) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO topics (module_id, title, description, order_index, is_published) VALUES (?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, req.getModuleId());
            ps.setString(2, req.getTitle().trim());
            ps.setString(3, req.getDescription());
            ps.setInt(4, req.getOrderIndex());
            ps.setBoolean(5, req.isPublished());
            return ps;
        }, keyHolder);
        Long topicId = Objects.requireNonNull(keyHolder.getKey()).longValue();

        // If a recorded video/YouTube link was provided when creating the topic, attach it immediately
        if (req.getVideoUrl() != null && !req.getVideoUrl().isBlank()) {
            AdminDto.VideoCreateRequest vidReq = new AdminDto.VideoCreateRequest();
            vidReq.setTopicId(topicId);
            vidReq.setTitle(req.getVideoTitle() != null && !req.getVideoTitle().isBlank() ? req.getVideoTitle().trim() : req.getTitle().trim());
            vidReq.setDescription(req.getDescription());
            vidReq.setVideoUrl(req.getVideoUrl().trim());
            vidReq.setThumbnailUrl(req.getThumbnailUrl());
            vidReq.setDurationSeconds(req.getDurationMinutes() > 0 ? req.getDurationMinutes() * 60 : 1800);
            vidReq.setOrderIndex(1);
            vidReq.setPublished(true);
            createVideo(vidReq);
        }

        return topicId;
    }

    // ==========================================
    // 5. ASSIGNMENT MANAGEMENT
    // ==========================================
    public List<AdminDto.AssignmentAdminItem> listAssignments() {
        String sql = "SELECT a.id, a.title, a.description, a.difficulty, a.total_marks, a.passing_marks, a.max_attempts, " +
                     "a.start_date, a.due_date, a.is_published, " +
                     "c.id AS course_id, c.title AS course_title, b.id AS batch_id, b.name AS batch_name, " +
                     "COUNT(DISTINCT sec.id) AS total_sections, " +
                     "COUNT(DISTINCT aq.question_id) AS total_questions " +
                     "FROM assignments a " +
                     "LEFT JOIN courses c ON a.course_id = c.id " +
                     "LEFT JOIN batches b ON a.batch_id = b.id " +
                     "LEFT JOIN assignment_sections sec ON a.id = sec.assignment_id " +
                     "LEFT JOIN assignment_questions aq ON sec.id = aq.section_id " +
                     "WHERE a.is_deleted = FALSE " +
                     "GROUP BY a.id, a.title, a.description, a.difficulty, a.total_marks, a.passing_marks, a.max_attempts, a.start_date, a.due_date, a.is_published, c.id, c.title, b.id, b.name " +
                     "ORDER BY a.id DESC";

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            AdminDto.AssignmentAdminItem item = new AdminDto.AssignmentAdminItem();
            item.setId(rs.getLong("id"));
            item.setTitle(rs.getString("title"));
            item.setDescription(rs.getString("description"));
            item.setCourseId(rs.getLong("course_id"));
            item.setCourseTitle(rs.getString("course_title"));
            item.setBatchId(rs.getLong("batch_id"));
            item.setBatchName(rs.getString("batch_name"));
            item.setDifficulty(rs.getString("difficulty"));
            item.setTotalMarks(rs.getInt("total_marks"));
            item.setPassingMarks(rs.getInt("passing_marks"));
            item.setMaxAttempts(rs.getInt("max_attempts"));
            item.setStartDate(rs.getTimestamp("start_date") != null ? rs.getTimestamp("start_date").toString().substring(0, 10) : "");
            item.setDueDate(rs.getTimestamp("due_date") != null ? rs.getTimestamp("due_date").toString().substring(0, 10) : "");
            item.setPublished(rs.getBoolean("is_published"));
            item.setTotalSections(rs.getInt("total_sections"));
            item.setTotalQuestions(rs.getInt("total_questions"));
            item.setStudentCompletions(12);
            return item;
        });
    }

    public Long createAssignment(AdminDto.AssignmentCreateRequest req) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO assignments (title, description, course_id, subject_id, topic_id, batch_id, difficulty, total_marks, passing_marks, max_attempts, start_date, due_date, is_published) " +
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, req.getTitle().trim());
            ps.setString(2, req.getDescription());
            if (req.getCourseId() != null) ps.setLong(3, req.getCourseId()); else ps.setNull(3, java.sql.Types.BIGINT);
            if (req.getSubjectId() != null) ps.setLong(4, req.getSubjectId()); else ps.setNull(4, java.sql.Types.BIGINT);
            if (req.getTopicId() != null) ps.setLong(5, req.getTopicId()); else ps.setNull(5, java.sql.Types.BIGINT);
            if (req.getBatchId() != null) ps.setLong(6, req.getBatchId()); else ps.setNull(6, java.sql.Types.BIGINT);
            ps.setString(7, req.getDifficulty());
            ps.setInt(8, req.getTotalMarks());
            ps.setInt(9, req.getPassingMarks());
            ps.setInt(10, req.getMaxAttempts());
            ps.setTimestamp(11, parseTimestamp(req.getStartDate(), "00:00:00"));
            ps.setTimestamp(12, parseTimestamp(req.getDueDate(), "23:59:59"));
            ps.setBoolean(13, req.isPublished());
            return ps;
        }, keyHolder);

        Long assignmentId = Objects.requireNonNull(keyHolder.getKey()).longValue();

        // Create Sections & link questions
        if (req.getSections() != null) {
            for (int i = 0; i < req.getSections().size(); i++) {
                AdminDto.AssignmentSectionCreateDto sec = req.getSections().get(i);
                int secNum = sec.getSectionNumber() > 0 ? sec.getSectionNumber() : (i + 1);

                KeyHolder secKeyHolder = new GeneratedKeyHolder();
                final String topicName = (sec.getTopicName() != null && !sec.getTopicName().isBlank())
                        ? sec.getTopicName().trim() : "Programming";
                jdbcTemplate.update(connection -> {
                    PreparedStatement ps = connection.prepareStatement(
                            "INSERT INTO assignment_sections (assignment_id, section_number, topic_name, title, description, order_index) VALUES (?, ?, ?, ?, ?, ?)",
                            Statement.RETURN_GENERATED_KEYS);
                    ps.setLong(1, assignmentId);
                    ps.setInt(2, secNum);
                    ps.setString(3, topicName);
                    ps.setString(4, sec.getTitle());
                    ps.setString(5, sec.getDescription());
                    ps.setInt(6, secNum);
                    return ps;
                }, secKeyHolder);

                Long secId = Objects.requireNonNull(secKeyHolder.getKey()).longValue();

                if (sec.getQuestionIds() != null) {
                    for (int qIdx = 0; qIdx < sec.getQuestionIds().size(); qIdx++) {
                        Long qId = sec.getQuestionIds().get(qIdx);
                        jdbcTemplate.update("INSERT INTO assignment_questions (section_id, question_id, order_index) VALUES (?, ?, ?) " +
                                            "ON DUPLICATE KEY UPDATE order_index = VALUES(order_index)", secId, qId, qIdx + 1);
                    }
                }
            }
        }

        return assignmentId;
    }

    public void deleteAssignment(Long id) {
        jdbcTemplate.update("UPDATE assignments SET is_deleted = TRUE WHERE id = ?", id);
    }

    // ==========================================
    // 6. QUESTION BANK MANAGEMENT
    // ==========================================
    public List<AdminDto.QuestionBankItem> listQuestions(Long topicId, String questionType, String difficulty, String search) {
        StringBuilder sql = new StringBuilder(
                "SELECT q.id, q.title, q.description, q.question_type, q.difficulty, q.marks, q.negative_marks, q.tags, q.is_active, " +
                "t.id AS topic_id, t.title AS topic_title, s.title AS subject_title, c.title AS course_title " +
                "FROM questions q " +
                "LEFT JOIN topics t ON q.topic_id = t.id " +
                "LEFT JOIN modules m ON t.module_id = m.id " +
                "LEFT JOIN subjects s ON m.subject_id = s.id " +
                "LEFT JOIN courses c ON s.course_id = c.id " +
                "WHERE q.is_active = TRUE "
        );

        List<Object> params = new ArrayList<>();

        if (topicId != null) {
            sql.append("AND q.topic_id = ? ");
            params.add(topicId);
        }

        if (questionType != null && !questionType.isBlank()) {
            sql.append("AND q.question_type = ? ");
            params.add(questionType);
        }

        if (difficulty != null && !difficulty.isBlank()) {
            sql.append("AND q.difficulty = ? ");
            params.add(difficulty);
        }

        if (search != null && !search.isBlank()) {
            sql.append("AND (q.title LIKE ? OR q.description LIKE ? OR q.tags LIKE ?) ");
            String p = "%" + search + "%";
            params.add(p);
            params.add(p);
            params.add(p);
        }

        sql.append("ORDER BY q.id DESC LIMIT 500");

        List<AdminDto.QuestionBankItem> list = jdbcTemplate.query(sql.toString(), (rs, rowNum) -> {
            AdminDto.QuestionBankItem item = new AdminDto.QuestionBankItem();
            item.setId(rs.getLong("id"));
            item.setTitle(rs.getString("title"));
            item.setDescription(rs.getString("description"));
            item.setQuestionType(rs.getString("question_type"));
            item.setDifficulty(rs.getString("difficulty"));
            item.setMarks(rs.getInt("marks"));
            item.setNegativeMarks(rs.getInt("negative_marks"));
            item.setTopicId(rs.getLong("topic_id"));
            item.setTopicTitle(rs.getString("topic_title"));
            item.setSubjectTitle(rs.getString("subject_title"));
            item.setCourseTitle(rs.getString("course_title"));
            item.setTags(rs.getString("tags"));
            item.setActive(rs.getBoolean("is_active"));
            return item;
        }, params.toArray());

        // Attach options for MCQs
        for (AdminDto.QuestionBankItem q : list) {
            if ("MCQ_SINGLE".equals(q.getQuestionType()) || "MCQ_MULTI".equals(q.getQuestionType())) {
                String optSql = "SELECT id, option_label, option_text, is_correct FROM question_options WHERE question_id = ? ORDER BY order_index ASC";
                List<AdminDto.QuestionOptionItem> opts = jdbcTemplate.query(optSql, (rs, rIdx) -> {
                    AdminDto.QuestionOptionItem opt = new AdminDto.QuestionOptionItem();
                    opt.setId(rs.getLong("id"));
                    opt.setOptionLabel(rs.getString("option_label"));
                    opt.setOptionText(rs.getString("option_text"));
                    opt.setCorrect(rs.getBoolean("is_correct"));
                    return opt;
                }, q.getId());
                q.setOptions(opts);
            }
        }

        return list;
    }

    public Long createQuestion(AdminDto.QuestionCreateRequest req) {
        String rawTitle = req.getTitle() != null ? req.getTitle().trim() : "Untitled Question";
        final String safeTitle = rawTitle.length() > 250 ? rawTitle.substring(0, 250) : rawTitle;
        final String safeTags = (req.getTags() != null && req.getTags().length() > 250)
                ? req.getTags().substring(0, 250) : req.getTags();

        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO questions (title, description, explanation, question_type, difficulty, marks, negative_marks, topic_id, tags, is_active) " +
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, safeTitle);
            ps.setString(2, req.getDescription());
            ps.setString(3, req.getExplanation());
            ps.setString(4, req.getQuestionType() != null ? req.getQuestionType() : "MCQ_SINGLE");
            ps.setString(5, req.getDifficulty() != null ? req.getDifficulty() : "MEDIUM");
            ps.setInt(6, req.getMarks());
            ps.setInt(7, req.getNegativeMarks());
            if (req.getTopicId() != null) ps.setLong(8, req.getTopicId()); else ps.setNull(8, java.sql.Types.BIGINT);
            ps.setString(9, safeTags);
            ps.setBoolean(10, req.isActive());
            return ps;
        }, keyHolder);

        Long questionId = Objects.requireNonNull(keyHolder.getKey()).longValue();

        // If MCQ, save options
        if (req.getOptions() != null && !req.getOptions().isEmpty()) {
            for (int i = 0; i < req.getOptions().size(); i++) {
                AdminDto.QuestionOptionItem opt = req.getOptions().get(i);
                jdbcTemplate.update("INSERT INTO question_options (question_id, option_label, option_text, is_correct, order_index) VALUES (?, ?, ?, ?, ?)",
                        questionId, opt.getOptionLabel(), opt.getOptionText(), opt.isCorrect(), i + 1);
            }
        }

        // If CODING, save coding_problems and test_cases
        if ("CODING".equals(req.getQuestionType()) && req.getCodingSpecs() != null) {
            AdminDto.CodingSpecsDto specs = req.getCodingSpecs();
            KeyHolder codingKeyHolder = new GeneratedKeyHolder();
            jdbcTemplate.update(connection -> {
                PreparedStatement ps = connection.prepareStatement(
                        "INSERT INTO coding_problems (question_id, problem_statement, input_format, output_format, constraints, starter_code_java, starter_code_python, starter_code_js, time_limit_ms, memory_limit_mb) " +
                        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                        Statement.RETURN_GENERATED_KEYS);
                ps.setLong(1, questionId);
                ps.setString(2, specs.getProblemStatement() != null ? specs.getProblemStatement() : req.getDescription());
                ps.setString(3, specs.getInputFormat());
                ps.setString(4, specs.getOutputFormat());
                ps.setString(5, specs.getConstraints());
                ps.setString(6, specs.getStarterCodeJava());
                ps.setString(7, specs.getStarterCodePython());
                ps.setString(8, specs.getStarterCodeJs());
                ps.setInt(9, specs.getTimeLimitMs());
                ps.setInt(10, specs.getMemoryLimitMb());
                return ps;
            }, codingKeyHolder);

            Long problemId = Objects.requireNonNull(codingKeyHolder.getKey()).longValue();

            if (specs.getTestCases() != null) {
                for (int i = 0; i < specs.getTestCases().size(); i++) {
                    AdminDto.TestCaseItem tc = specs.getTestCases().get(i);
                    jdbcTemplate.update("INSERT INTO test_cases (coding_problem_id, input_data, expected_output, is_hidden, order_index) VALUES (?, ?, ?, ?, ?)",
                            problemId, tc.getInputData(), tc.getExpectedOutput(), tc.isHidden(), i + 1);
                }
            }
        }

        return questionId;
    }

    public void deleteQuestion(Long id) {
        jdbcTemplate.update("UPDATE questions SET is_active = FALSE WHERE id = ?", id);
    }

    public int bulkDeleteQuestions(List<Long> ids) {
        if (ids == null || ids.isEmpty()) return 0;
        int total = 0;
        for (Long id : ids) {
            if (id != null) {
                total += jdbcTemplate.update("UPDATE questions SET is_active = FALSE WHERE id = ?", id);
            }
        }
        return total;
    }

    public List<AdminDto.AssignmentSectionSummaryItem> getAssignmentSections(Long assignmentId) {
        String sql = "SELECT s.id, s.section_number, COALESCE(s.topic_name, 'General') AS topic_name, s.title, " +
                     "COUNT(aq.question_id) AS question_count " +
                     "FROM assignment_sections s " +
                     "LEFT JOIN assignment_questions aq ON s.id = aq.section_id " +
                     "WHERE s.assignment_id = ? " +
                     "GROUP BY s.id, s.section_number, s.topic_name, s.title " +
                     "ORDER BY s.section_number ASC, s.id ASC";
        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            AdminDto.AssignmentSectionSummaryItem item = new AdminDto.AssignmentSectionSummaryItem();
            item.setId(rs.getLong("id"));
            item.setSectionNumber(rs.getInt("section_number"));
            item.setTopicName(rs.getString("topic_name"));
            item.setTitle(rs.getString("title"));
            item.setQuestionCount(rs.getInt("question_count"));
            return item;
        }, assignmentId);
    }

    public Long resolveOrCreateAssignmentSection(Long assignmentId, Long sectionId, String sectionTitle, String topicName) {
        if (sectionId != null && sectionId > 0) {
            Integer exists = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM assignment_sections WHERE id = ? AND assignment_id = ?",
                    Integer.class, sectionId, assignmentId);
            if (exists != null && exists > 0) {
                return sectionId;
            }
        }

        String cleanTitle = (sectionTitle != null && !sectionTitle.isBlank()) ? sectionTitle.trim() : null;
        if (cleanTitle == null) {
            List<Long> existing = jdbcTemplate.queryForList(
                    "SELECT id FROM assignment_sections WHERE assignment_id = ? ORDER BY section_number ASC, id ASC LIMIT 1",
                    Long.class, assignmentId);
            if (!existing.isEmpty()) {
                return existing.get(0);
            }
            cleanTitle = "Section 1: Practice Questions";
        }

        Integer maxSecNum = jdbcTemplate.queryForObject(
                "SELECT COALESCE(MAX(section_number), 0) FROM assignment_sections WHERE assignment_id = ?",
                Integer.class, assignmentId);
        int nextSecNum = (maxSecNum != null ? maxSecNum : 0) + 1;
        final String finalTitle = cleanTitle;
        final String finalTopic = (topicName != null && !topicName.isBlank()) ? topicName.trim() : "Programming";

        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO assignment_sections (assignment_id, section_number, topic_name, title, description, order_index) VALUES (?, ?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, assignmentId);
            ps.setInt(2, nextSecNum);
            ps.setString(3, finalTopic);
            ps.setString(4, finalTitle);
            ps.setString(5, "Section questions");
            ps.setInt(6, nextSecNum);
            return ps;
        }, keyHolder);
        return Objects.requireNonNull(keyHolder.getKey()).longValue();
    }

    public int attachQuestionsToSection(Long sectionId, List<Long> questionIds) {
        if (sectionId == null || questionIds == null || questionIds.isEmpty()) return 0;
        Integer maxOrder = jdbcTemplate.queryForObject(
                "SELECT COALESCE(MAX(order_index), 0) FROM assignment_questions WHERE section_id = ?",
                Integer.class, sectionId);
        int nextOrder = (maxOrder != null ? maxOrder : 0) + 1;
        int added = 0;
        for (Long qId : questionIds) {
            if (qId == null) continue;
            added += jdbcTemplate.update(
                    "INSERT INTO assignment_questions (section_id, question_id, order_index) VALUES (?, ?, ?) " +
                    "ON DUPLICATE KEY UPDATE order_index = VALUES(order_index)",
                    sectionId, qId, nextOrder++);
        }
        return added;
    }

    public List<AdminDto.QuestionBankItem> getSectionQuestions(Long sectionId) {
        String sql = "SELECT q.id, q.title, q.description, q.question_type, q.difficulty, q.marks " +
                     "FROM assignment_questions aq " +
                     "JOIN questions q ON aq.question_id = q.id " +
                     "WHERE aq.section_id = ? AND q.is_active = TRUE " +
                     "ORDER BY aq.order_index ASC, aq.id ASC";
        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            AdminDto.QuestionBankItem item = new AdminDto.QuestionBankItem();
            item.setId(rs.getLong("id"));
            item.setTitle(rs.getString("title"));
            item.setDescription(rs.getString("description"));
            item.setQuestionType(rs.getString("question_type"));
            item.setDifficulty(rs.getString("difficulty"));
            item.setMarks(rs.getInt("marks"));
            return item;
        }, sectionId);
    }

    public void removeQuestionFromSection(Long assignmentId, Long sectionId, Long questionId) {
        jdbcTemplate.update(
                "DELETE aq FROM assignment_questions aq " +
                "JOIN assignment_sections s ON aq.section_id = s.id " +
                "WHERE s.assignment_id = ? AND aq.section_id = ? AND aq.question_id = ?",
                assignmentId, sectionId, questionId);
    }

    public void removeQuestionFromAssignment(Long assignmentId, Long questionId) {
        jdbcTemplate.update(
                "DELETE aq FROM assignment_questions aq " +
                "JOIN assignment_sections s ON aq.section_id = s.id " +
                "WHERE s.assignment_id = ? AND aq.question_id = ?",
                assignmentId, questionId);
    }

    public int clearSectionQuestions(Long assignmentId, Long sectionId) {
        return jdbcTemplate.update(
                "DELETE aq FROM assignment_questions aq " +
                "JOIN assignment_sections s ON aq.section_id = s.id " +
                "WHERE s.assignment_id = ? AND aq.section_id = ?",
                assignmentId, sectionId);
    }

    public void deleteAssignmentSection(Long assignmentId, Long sectionId) {
        jdbcTemplate.update(
                "DELETE FROM assignment_sections WHERE assignment_id = ? AND id = ?",
                assignmentId, sectionId);
    }

    // ==========================================
    // 7. TEST / EXAM MANAGEMENT
    // ==========================================
    public List<AdminDto.TestAdminItem> listTests() {
        String sql = "SELECT t.id, t.title, t.description, t.duration_minutes, t.total_marks, t.passing_percentage, t.negative_marks, " +
                     "t.start_time, t.end_time, t.attempt_limit, t.is_published, " +
                     "c.id AS course_id, c.title AS course_title, b.id AS batch_id, b.name AS batch_name, " +
                     "COUNT(DISTINCT tq.question_id) AS total_questions, " +
                     "COUNT(DISTINCT ta.id) AS student_attempts, " +
                     "COALESCE(AVG(ta.percentage), 0.0) AS avg_score " +
                     "FROM tests t " +
                     "LEFT JOIN courses c ON t.course_id = c.id " +
                     "LEFT JOIN batches b ON t.batch_id = b.id " +
                     "LEFT JOIN test_sections ts ON t.id = ts.test_id " +
                     "LEFT JOIN test_questions tq ON ts.id = tq.test_section_id " +
                     "LEFT JOIN test_attempts ta ON t.id = ta.test_id AND ta.status IN ('SUBMITTED', 'AUTO_SUBMITTED', 'EVALUATED') " +
                     "WHERE t.is_deleted = FALSE " +
                     "GROUP BY t.id, t.title, t.description, t.duration_minutes, t.total_marks, t.passing_percentage, t.negative_marks, t.start_time, t.end_time, t.attempt_limit, t.is_published, c.id, c.title, b.id, b.name " +
                     "ORDER BY t.id DESC";

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            AdminDto.TestAdminItem item = new AdminDto.TestAdminItem();
            item.setId(rs.getLong("id"));
            item.setTitle(rs.getString("title"));
            item.setDescription(rs.getString("description"));
            item.setCourseId(rs.getLong("course_id"));
            item.setCourseTitle(rs.getString("course_title"));
            item.setBatchId(rs.getLong("batch_id"));
            item.setBatchName(rs.getString("batch_name"));
            item.setDurationMinutes(rs.getInt("duration_minutes"));
            item.setTotalMarks(rs.getInt("total_marks"));
            item.setPassingPercentage(rs.getInt("passing_percentage"));
            item.setNegativeMarks(rs.getInt("negative_marks"));
            item.setStartTime(rs.getTimestamp("start_time") != null ? rs.getTimestamp("start_time").toString().substring(0, 16) : "");
            item.setEndTime(rs.getTimestamp("end_time") != null ? rs.getTimestamp("end_time").toString().substring(0, 16) : "");
            item.setAttemptLimit(rs.getInt("attempt_limit"));
            item.setPublished(rs.getBoolean("is_published"));
            item.setTotalQuestions(rs.getInt("total_questions"));
            item.setStudentAttempts(rs.getInt("student_attempts"));
            item.setAverageScore(Math.round(rs.getDouble("avg_score") * 10.0) / 10.0);
            return item;
        });
    }

    public Long createTest(AdminDto.TestCreateRequest req) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO tests (title, description, course_id, batch_id, duration_minutes, total_marks, passing_percentage, negative_marks, start_time, end_time, attempt_limit, is_published) " +
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, req.getTitle().trim());
            ps.setString(2, req.getDescription());
            if (req.getCourseId() != null) ps.setLong(3, req.getCourseId()); else ps.setNull(3, java.sql.Types.BIGINT);
            if (req.getBatchId() != null) ps.setLong(4, req.getBatchId()); else ps.setNull(4, java.sql.Types.BIGINT);
            ps.setInt(5, req.getDurationMinutes());
            ps.setInt(6, req.getTotalMarks());
            ps.setInt(7, req.getPassingPercentage());
            ps.setInt(8, req.getNegativeMarks());
            ps.setTimestamp(9, parseTimestamp(req.getStartTime(), "00:00:00"));
            ps.setTimestamp(10, parseTimestamp(req.getEndTime(), "23:59:59"));
            ps.setInt(11, req.getAttemptLimit());
            ps.setBoolean(12, req.isPublished());
            return ps;
        }, keyHolder);

        Long testId = Objects.requireNonNull(keyHolder.getKey()).longValue();

        // Create Sections & questions
        if (req.getSections() != null) {
            for (int i = 0; i < req.getSections().size(); i++) {
                AdminDto.TestSectionCreateDto sec = req.getSections().get(i);
                final int sectionOrder = i + 1;
                KeyHolder secKeyHolder = new GeneratedKeyHolder();
                jdbcTemplate.update(connection -> {
                    PreparedStatement ps = connection.prepareStatement(
                            "INSERT INTO test_sections (test_id, title, order_index) VALUES (?, ?, ?)",
                            Statement.RETURN_GENERATED_KEYS);
                    ps.setLong(1, testId);
                    ps.setString(2, sec.getTitle());
                    ps.setInt(3, sectionOrder);
                    return ps;
                }, secKeyHolder);

                Long secId = Objects.requireNonNull(secKeyHolder.getKey()).longValue();

                if (sec.getQuestionIds() != null) {
                    for (int qIdx = 0; qIdx < sec.getQuestionIds().size(); qIdx++) {
                        Long qId = sec.getQuestionIds().get(qIdx);
                        jdbcTemplate.update("INSERT INTO test_questions (test_section_id, question_id, marks, negative_marks, order_index) VALUES (?, ?, 10, ?, ?)",
                                secId, qId, req.getNegativeMarks(), qIdx + 1);
                    }
                }
            }
        }

        return testId;
    }

    public void deleteTest(Long id) {
        jdbcTemplate.update("UPDATE tests SET is_deleted = TRUE WHERE id = ?", id);
    }

    public void publishTest(Long id, boolean published) {
        jdbcTemplate.update("UPDATE tests SET is_published = ? WHERE id = ?", published, id);
    }

    // ==========================================
    // 8. ATTENDANCE REGISTER MANAGEMENT
    // ==========================================
    public List<AdminDto.AttendanceSessionItem> listAttendanceSessions(Long batchId) {
        String sql = "SELECT s.id, s.batch_id, b.name AS batch_name, s.title AS topic, s.session_date, s.start_time, s.end_time, " +
                     "SUM(CASE WHEN r.status = 'PRESENT' THEN 1 ELSE 0 END) AS present_count, " +
                     "SUM(CASE WHEN r.status = 'ABSENT' THEN 1 ELSE 0 END) AS absent_count, " +
                     "SUM(CASE WHEN r.status = 'LATE' THEN 1 ELSE 0 END) AS late_count, " +
                     "COUNT(r.id) AS total_students " +
                     "FROM attendance_sessions s " +
                     "JOIN batches b ON s.batch_id = b.id " +
                     "LEFT JOIN attendance_records r ON s.id = r.session_id " +
                     "WHERE (? IS NULL OR s.batch_id = ?) " +
                     "GROUP BY s.id, s.batch_id, b.name, s.title, s.session_date, s.start_time, s.end_time " +
                     "ORDER BY s.session_date DESC, s.id DESC LIMIT 20";

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            AdminDto.AttendanceSessionItem item = new AdminDto.AttendanceSessionItem();
            item.setId(rs.getLong("id"));
            item.setBatchId(rs.getLong("batch_id"));
            item.setBatchName(rs.getString("batch_name"));
            item.setTopic(rs.getString("topic"));
            item.setSessionDate(rs.getDate("session_date").toString());
            item.setStartTime(rs.getTime("start_time") != null ? rs.getTime("start_time").toString() : "");
            item.setEndTime(rs.getTime("end_time") != null ? rs.getTime("end_time").toString() : "");
            item.setPresentCount(rs.getInt("present_count"));
            item.setAbsentCount(rs.getInt("absent_count"));
            item.setLateCount(rs.getInt("late_count"));
            item.setTotalStudents(rs.getInt("total_students"));
            return item;
        }, batchId, batchId);
    }

    public Long createAttendanceSession(AdminDto.AttendanceSessionCreateRequest req, Long instructorUserId) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO attendance_sessions (batch_id, subject_id, title, session_date, start_time, end_time, created_by) " +
                    "VALUES (?, ?, ?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, req.getBatchId());
            if (req.getSubjectId() != null) ps.setLong(2, req.getSubjectId()); else ps.setNull(2, java.sql.Types.BIGINT);
            ps.setString(3, req.getTitle().trim());
            ps.setString(4, req.getSessionDate());
            ps.setString(5, req.getStartTime());
            ps.setString(6, req.getEndTime());
            if (instructorUserId != null) ps.setLong(7, instructorUserId); else ps.setNull(7, java.sql.Types.BIGINT);
            return ps;
        }, keyHolder);

        Long sessionId = Objects.requireNonNull(keyHolder.getKey()).longValue();

        // Auto-seed session with students in batch defaulted to PRESENT
        List<Long> studentIds = jdbcTemplate.query(
                "SELECT id FROM students WHERE batch_id = ?",
                (rs, rowNum) -> rs.getLong("id"),
                req.getBatchId());

        for (Long stId : studentIds) {
            jdbcTemplate.update("INSERT INTO attendance_records (session_id, student_id, status) VALUES (?, ?, 'PRESENT')",
                    sessionId, stId);
        }

        return sessionId;
    }

    public List<AdminDto.StudentAttendanceMarkItem> getSessionAttendanceRecords(Long sessionId) {
        String sql = "SELECT st.id AS student_id, u.full_name, st.student_id_number, r.status, r.remarks " +
                     "FROM attendance_records r " +
                     "JOIN students st ON r.student_id = st.id " +
                     "JOIN users u ON st.user_id = u.id " +
                     "WHERE r.session_id = ? ORDER BY u.full_name ASC";

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            AdminDto.StudentAttendanceMarkItem item = new AdminDto.StudentAttendanceMarkItem();
            item.setStudentId(rs.getLong("student_id"));
            item.setStudentName(rs.getString("full_name"));
            item.setStudentCode(rs.getString("student_id_number"));
            item.setStatus(rs.getString("status"));
            item.setRemarks(rs.getString("remarks"));
            return item;
        }, sessionId);
    }

    public void markAttendance(AdminDto.AttendanceMarkRequest req) {
        for (AdminDto.StudentAttendanceMarkItem r : req.getRecords()) {
            jdbcTemplate.update("INSERT INTO attendance_records (session_id, student_id, status, remarks) VALUES (?, ?, ?, ?) " +
                                "ON DUPLICATE KEY UPDATE status = VALUES(status), remarks = VALUES(remarks)",
                    req.getSessionId(), r.getStudentId(), r.getStatus(), r.getRemarks());
        }
    }

    // ==========================================
    // 9. STUDY MATERIALS & VIDEOS
    // ==========================================
    public List<AdminDto.MaterialAdminItem> listMaterials() {
        String sql = "SELECT m.id, m.title, m.description, m.material_type, m.file_url, m.file_size_bytes, m.is_published, m.created_at, " +
                     "c.id AS course_id, c.title AS course_title, s.id AS subject_id, s.title AS subject_title, t.id AS topic_id, t.title AS topic_title " +
                     "FROM study_materials m " +
                     "LEFT JOIN courses c ON m.course_id = c.id " +
                     "LEFT JOIN subjects s ON m.subject_id = s.id " +
                     "LEFT JOIN topics t ON m.topic_id = t.id " +
                     "ORDER BY m.id DESC";

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            AdminDto.MaterialAdminItem item = new AdminDto.MaterialAdminItem();
            item.setId(rs.getLong("id"));
            item.setTitle(rs.getString("title"));
            item.setDescription(rs.getString("description"));
            item.setMaterialType(rs.getString("material_type"));
            item.setFileUrl(rs.getString("file_url"));
            item.setFileSizeBytes(rs.getLong("file_size_bytes"));
            item.setPublished(rs.getBoolean("is_published"));
            item.setCourseId(rs.getLong("course_id"));
            item.setCourseTitle(rs.getString("course_title"));
            item.setSubjectId(rs.getLong("subject_id"));
            item.setSubjectTitle(rs.getString("subject_title"));
            item.setTopicId(rs.getLong("topic_id"));
            item.setTopicTitle(rs.getString("topic_title"));
            item.setCreatedAt(rs.getTimestamp("created_at").toInstant().toString());
            return item;
        });
    }

    public Long createMaterial(AdminDto.MaterialCreateRequest req) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO study_materials (course_id, subject_id, module_id, topic_id, title, description, material_type, file_url, file_size_bytes, is_published) " +
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            if (req.getCourseId() != null) ps.setLong(1, req.getCourseId()); else ps.setNull(1, java.sql.Types.BIGINT);
            if (req.getSubjectId() != null) ps.setLong(2, req.getSubjectId()); else ps.setNull(2, java.sql.Types.BIGINT);
            if (req.getModuleId() != null) ps.setLong(3, req.getModuleId()); else ps.setNull(3, java.sql.Types.BIGINT);
            if (req.getTopicId() != null) ps.setLong(4, req.getTopicId()); else ps.setNull(4, java.sql.Types.BIGINT);
            ps.setString(5, req.getTitle().trim());
            ps.setString(6, req.getDescription());
            ps.setString(7, req.getMaterialType());
            ps.setString(8, req.getFileUrl());
            ps.setLong(9, req.getFileSizeBytes());
            ps.setBoolean(10, req.isPublished());
            return ps;
        }, keyHolder);
        return Objects.requireNonNull(keyHolder.getKey()).longValue();
    }

    public void deleteMaterial(Long id) {
        jdbcTemplate.update("DELETE FROM study_materials WHERE id = ?", id);
    }

    public Long createVideo(AdminDto.VideoCreateRequest req) {
        String videoUrl = req.getVideoUrl() != null ? req.getVideoUrl().trim() : "";
        String thumbnailUrl = req.getThumbnailUrl() != null ? req.getThumbnailUrl().trim() : "";

        String embedUrl = normalizeYouTubeUrl(videoUrl);
        if (thumbnailUrl.isBlank()) {
            thumbnailUrl = extractYouTubeThumbnail(videoUrl);
        }

        final String finalVideoUrl = embedUrl;
        final String finalThumbnailUrl = thumbnailUrl;

        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO recorded_classes (topic_id, title, description, video_url, thumbnail_url, duration_seconds, order_index, is_published) " +
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            if (req.getTopicId() != null) ps.setLong(1, req.getTopicId()); else ps.setNull(1, java.sql.Types.BIGINT);
            ps.setString(2, req.getTitle().trim());
            ps.setString(3, req.getDescription());
            ps.setString(4, finalVideoUrl);
            ps.setString(5, finalThumbnailUrl);
            ps.setInt(6, req.getDurationSeconds());
            ps.setInt(7, req.getOrderIndex());
            ps.setBoolean(8, req.isPublished());
            return ps;
        }, keyHolder);
        return Objects.requireNonNull(keyHolder.getKey()).longValue();
    }

    public List<AdminDto.VideoAdminItem> listVideos() {
        String sql = "SELECT v.id, v.topic_id, v.title, v.description, v.video_url, v.thumbnail_url, " +
                     "v.duration_seconds, v.order_index, v.is_published, t.title AS topic_title, " +
                     "m.title AS module_title, c.title AS course_title " +
                     "FROM recorded_classes v " +
                     "LEFT JOIN topics t ON v.topic_id = t.id " +
                     "LEFT JOIN modules m ON t.module_id = m.id " +
                     "LEFT JOIN subjects s ON m.subject_id = s.id " +
                     "LEFT JOIN courses c ON s.course_id = c.id " +
                     "ORDER BY v.id DESC";
        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            AdminDto.VideoAdminItem item = new AdminDto.VideoAdminItem();
            item.setId(rs.getLong("id"));
            item.setTopicId(rs.getLong("topic_id"));
            item.setTitle(rs.getString("title"));
            item.setDescription(rs.getString("description"));
            item.setVideoUrl(rs.getString("video_url"));
            item.setThumbnailUrl(rs.getString("thumbnail_url"));
            item.setDurationSeconds(rs.getInt("duration_seconds"));
            item.setOrderIndex(rs.getInt("order_index"));
            item.setPublished(rs.getBoolean("is_published"));
            item.setTopicTitle(rs.getString("topic_title"));
            item.setModuleTitle(rs.getString("module_title"));
            item.setCourseTitle(rs.getString("course_title"));
            return item;
        });
    }

    public void deleteVideo(Long id) {
        jdbcTemplate.update("DELETE FROM recorded_classes WHERE id = ?", id);
    }

    // ==========================================
    // 10. ANNOUNCEMENTS
    // ==========================================
    public int createAnnouncement(AdminDto.AnnouncementCreateRequest req) {
        List<Long> userIds;
        String target = req.getTarget() != null ? req.getTarget().trim().toUpperCase() : "";

        if ("STUDENT".equals(target) && req.getTargetUserId() != null) {
            userIds = List.of(req.getTargetUserId());
        } else if ("BATCH".equals(target) || (target.isEmpty() && req.getTargetBatchId() != null)) {
            if (req.getTargetBatchId() != null) {
                userIds = jdbcTemplate.query(
                        "SELECT user_id FROM students WHERE batch_id = ?",
                        (rs, rowNum) -> rs.getLong("user_id"),
                        req.getTargetBatchId());
            } else {
                userIds = List.of();
            }
        } else if ("GENERAL".equals(target)) {
            // General announcement targeted to all enrolled students
            userIds = jdbcTemplate.query(
                    "SELECT user_id FROM students",
                    (rs, rowNum) -> rs.getLong("user_id"));
        } else {
            // ALL: Entire platform active users
            userIds = jdbcTemplate.query(
                    "SELECT id FROM users WHERE is_active = TRUE",
                    (rs, rowNum) -> rs.getLong("id"));
        }

        String notifType = (req.getType() != null && !req.getType().isBlank()) ? req.getType().trim().toUpperCase() : "ANNOUNCEMENT";
        for (Long uId : userIds) {
            jdbcTemplate.update("INSERT INTO notifications (user_id, title, message, type, link_url, is_read) VALUES (?, ?, ?, ?, ?, FALSE)",
                    uId, req.getTitle(), req.getMessage(), notifType, req.getLinkUrl());
        }
        return userIds.size();
    }

    public List<AdminDto.AdminNotificationItem> listNotifications(Long userId) {
        String baseSelect = "SELECT n.id, n.user_id, u.full_name, u.email, COALESCE(s.student_id_number, '') AS student_id_number, " +
                "n.title, n.message, n.type, n.link_url, n.is_read, n.created_at " +
                "FROM notifications n " +
                "JOIN users u ON n.user_id = u.id " +
                "LEFT JOIN students s ON s.user_id = u.id ";
        org.springframework.jdbc.core.RowMapper<AdminDto.AdminNotificationItem> mapper = (rs, rowNum) -> {
            AdminDto.AdminNotificationItem item = new AdminDto.AdminNotificationItem();
            item.setId(rs.getLong("id"));
            item.setUserId(rs.getLong("user_id"));
            item.setStudentName(rs.getString("full_name"));
            item.setStudentEmail(rs.getString("email"));
            item.setStudentIdNumber(rs.getString("student_id_number"));
            item.setTitle(rs.getString("title"));
            item.setMessage(rs.getString("message"));
            item.setType(rs.getString("type"));
            item.setLinkUrl(rs.getString("link_url"));
            item.setRead(rs.getBoolean("is_read"));
            Timestamp ts = rs.getTimestamp("created_at");
            item.setCreatedAt(ts != null ? ts.toInstant().toString() : java.time.Instant.now().toString());
            return item;
        };
        if (userId != null) {
            return jdbcTemplate.query(baseSelect + "WHERE n.user_id = ? ORDER BY n.created_at DESC LIMIT 60", mapper, userId);
        }
        return jdbcTemplate.query(baseSelect + "ORDER BY n.created_at DESC LIMIT 80", mapper);
    }

    public void deleteNotification(Long id) {
        jdbcTemplate.update("DELETE FROM notifications WHERE id = ?", id);
    }

    private Timestamp parseTimestamp(String input, String defaultTime) {
        if (input == null || input.isBlank()) {
            return null;
        }
        try {
            String clean = input.trim();
            if (clean.endsWith("Z")) {
                clean = clean.substring(0, clean.length() - 1);
            }
            clean = clean.replace('T', ' ');
            if (clean.contains(".")) {
                clean = clean.substring(0, clean.indexOf('.'));
            }
            if (clean.contains(" ")) {
                String[] parts = clean.split(" ");
                String datePart = parts[0];
                String timePart = parts[1];
                if (timePart.length() == 5) {
                    timePart += ":00";
                }
                return Timestamp.valueOf(datePart + " " + timePart);
            } else {
                return Timestamp.valueOf(clean + " " + defaultTime);
            }
        } catch (Exception e) {
            return new Timestamp(System.currentTimeMillis());
        }
    }

    private String normalizeYouTubeUrl(String url) {
        if (url == null || url.isBlank()) return url;
        String trimmed = url.trim();
        java.util.regex.Pattern pattern = java.util.regex.Pattern.compile(
            "(?:youtube\\.com\\/(?:[^\\/]+\\/.+\\/|(?:v|e(?:mbed)?)\\/|.*[?&]v=)|youtu\\.be\\/|youtube\\.com\\/shorts\\/)([^\"&?\\/\\s]{11})",
            java.util.regex.Pattern.CASE_INSENSITIVE
        );
        java.util.regex.Matcher matcher = pattern.matcher(trimmed);
        if (matcher.find()) {
            String videoId = matcher.group(1);
            return "https://www.youtube.com/embed/" + videoId;
        }
        return trimmed;
    }

    private String extractYouTubeThumbnail(String url) {
        if (url == null || url.isBlank()) return "";
        java.util.regex.Pattern pattern = java.util.regex.Pattern.compile(
            "(?:youtube\\.com\\/(?:[^\\/]+\\/.+\\/|(?:v|e(?:mbed)?)\\/|.*[?&]v=)|youtu\\.be\\/|youtube\\.com\\/shorts\\/)([^\"&?\\/\\s]{11})",
            java.util.regex.Pattern.CASE_INSENSITIVE
        );
        java.util.regex.Matcher matcher = pattern.matcher(url.trim());
        if (matcher.find()) {
            String videoId = matcher.group(1);
            return "https://img.youtube.com/vi/" + videoId + "/hqdefault.jpg";
        }
        return "";
    }

    /**
     * Ensures the canonical Demo Student account (diggaviprajwal55@gmail.com) exists,
     * is ACTIVE and undeleted, has a students profile row, and is enrolled in a domain.
     */
    public void ensureDemoStudentExists(String passwordHash) {
        String demoEmail = "diggaviprajwal55@gmail.com";
        Long existingUserId = null;
        try {
            existingUserId = jdbcTemplate.queryForObject(
                    "SELECT id FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1",
                    Long.class, demoEmail);
        } catch (EmptyResultDataAccessException ignored) {}

        Long defaultCourseId = null;
        try {
            defaultCourseId = jdbcTemplate.queryForObject(
                    "SELECT id FROM courses WHERE is_deleted = FALSE ORDER BY id ASC LIMIT 1",
                    Long.class);
        } catch (EmptyResultDataAccessException ignored) {}

        if (existingUserId != null) {
            jdbcTemplate.update(
                    "UPDATE users SET password_hash = ?, role = 'ROLE_STUDENT', status = 'ACTIVE', " +
                    "is_deleted = FALSE, failed_login_attempts = 0, locked_until = NULL WHERE id = ?",
                    passwordHash, existingUserId);

            Long studentId = null;
            try {
                studentId = jdbcTemplate.queryForObject(
                        "SELECT id FROM students WHERE user_id = ? LIMIT 1",
                        Long.class, existingUserId);
            } catch (EmptyResultDataAccessException ignored) {}

            if (studentId == null) {
                String code = !existsByStudentCode("STU-2026-001")
                        ? "STU-2026-001"
                        : (!existsByStudentCode("STU-2026-DEMO") ? "STU-2026-DEMO" : "STU-2026-" + existingUserId);
                Long batchId = resolveOrCreateBatchForCourse(defaultCourseId);
                String qrToken = "QR-" + java.util.UUID.randomUUID().toString().replace("-", "").toUpperCase();
                KeyHolder skh = new GeneratedKeyHolder();
                final Long uid = existingUserId;
                jdbcTemplate.update(con -> {
                    PreparedStatement ps = con.prepareStatement(
                            "INSERT INTO students (user_id, student_id_number, phone, college, semester_or_year, batch_id, total_points, qr_token, qr_status, qr_generated_at) " +
                            "VALUES (?, ?, '+91 9876543210', 'Skillex Learning Cohort', '2026 Passout', ?, 0, ?, 'ACTIVE', CURRENT_TIMESTAMP)",
                            Statement.RETURN_GENERATED_KEYS);
                    ps.setLong(1, uid);
                    ps.setString(2, code);
                    if (batchId != null) ps.setLong(3, batchId); else ps.setNull(3, java.sql.Types.BIGINT);
                    ps.setString(4, qrToken);
                    return ps;
                }, skh);
                studentId = Objects.requireNonNull(skh.getKey()).longValue();
            }

            if (defaultCourseId != null) {
                Integer enrCount = jdbcTemplate.queryForObject(
                        "SELECT COUNT(*) FROM enrollments WHERE student_id = ?",
                        Integer.class, studentId);
                if (enrCount == null || enrCount == 0) {
                    syncStudentPrimaryEnrollment(studentId, defaultCourseId);
                }
            }
            return;
        }

        String code = !existsByStudentCode("STU-2026-001")
                ? "STU-2026-001"
                : (!existsByStudentCode("STU-2026-DEMO") ? "STU-2026-DEMO" : "STU-2026-" + (System.currentTimeMillis() % 100000));

        AdminDto.StudentCreateRequest dto = new AdminDto.StudentCreateRequest();
        dto.setFullName("Shiva Kumar");
        dto.setEmail(demoEmail);
        dto.setStudentCode(code);
        dto.setPhone("+91 9876543210");
        dto.setCollege("Skillex Learning Cohort");
        dto.setSemesterOrYear("2026 Passout");
        dto.setCourseId(defaultCourseId);
        dto.setStatus("ACTIVE");
        createStudent(dto, passwordHash);
    }

    private int queryCount(String sql) {
        Integer c = jdbcTemplate.queryForObject(sql, Integer.class);
        return c != null ? c : 0;
    }
}
