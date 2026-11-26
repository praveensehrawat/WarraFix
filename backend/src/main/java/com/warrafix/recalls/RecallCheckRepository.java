package com.warrafix.recalls;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RecallCheckRepository extends MongoRepository<RecallCheckResult, String> {
}
