package com.warrantyradar.audit;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditEventRepository extends MongoRepository<AuditEvent, String> {
    List<AuditEvent> findByCaseIdOrderByTimestampAsc(String caseId);
    List<AuditEvent> findByOrganizationIdOrderByTimestampDesc(String organizationId);
}
