package com.warrantyradar.evidence;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExtractedFactRepository extends MongoRepository<ExtractedFact, String> {
    List<ExtractedFact> findByCaseId(String caseId);
    List<ExtractedFact> findByEvidenceId(String evidenceId);
}
