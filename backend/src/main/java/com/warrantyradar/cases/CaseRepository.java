package com.warrantyradar.cases;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CaseRepository extends MongoRepository<CaseDocument, String> {
    List<CaseDocument> findByOrganizationIdOrderByOpenedAtDesc(String organizationId);
    Optional<CaseDocument> findByIdAndOrganizationId(String id, String organizationId);
    Optional<CaseDocument> findByCaseNumber(String caseNumber);
}
