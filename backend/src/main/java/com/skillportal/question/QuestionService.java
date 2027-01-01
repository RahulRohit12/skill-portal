package com.skillportal.question;

import com.skillportal.dashboard.DashboardService;
import com.skillportal.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final DashboardService dashboardService;

    public QuestionService(QuestionRepository questionRepository, DashboardService dashboardService) {
        this.questionRepository = questionRepository;
        this.dashboardService = dashboardService;
    }

    public QuestionDto.QuestionDetail getQuestionById(Long id, Long userId) {
        return questionRepository.findQuestionById(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found with id: " + id));
    }

    @Transactional
    public QuestionDto.AttemptResult submitMcqAttempt(Long userId, Long questionId, QuestionDto.SubmitMcqAttemptRequest request) {
        QuestionDto.AttemptResult res = questionRepository.gradeMcqAttempt(userId, questionId, request);
        dashboardService.clearCache(userId);
        return res;
    }
}
