package com.warrantyradar.rules;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AssessmentRepository extends MongoRepository<AssessmentDocument, String> {
    List<AssessmentDocument> findByCaseIdOrderByEvaluatedAtDesc(String caseId);
    Optional<AssessmentDocument> findFirstByCaseIdOrderByEvaluatedAtDesc(String caseId);
}
