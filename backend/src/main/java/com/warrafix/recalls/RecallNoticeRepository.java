package com.warrafix.recalls;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RecallNoticeRepository extends MongoRepository<RecallNoticeDocument, String> {
    List<RecallNoticeDocument> findByBrand(String brand);
    List<RecallNoticeDocument> findByAffectedModelsContaining(String model);
    Optional<RecallNoticeDocument> findByNoticeId(String noticeId);
    void deleteByNoticeId(String noticeId);
}
