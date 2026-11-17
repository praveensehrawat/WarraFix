package com.warrantyradar.recalls;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecallNoticeRepository extends MongoRepository<RecallNoticeDocument, String> {
    List<RecallNoticeDocument> findByBrand(String brand);
    List<RecallNoticeDocument> findByAffectedModelsContaining(String model);
}
