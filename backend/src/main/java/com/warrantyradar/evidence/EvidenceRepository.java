package com.warrantyradar.evidence;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EvidenceRepository extends MongoRepository<EvidenceDocument, String> {
    List<EvidenceDocument> findByCaseIdOrderByUploadedAtDesc(String caseId);
}
