package com.warrantyradar.rules;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RuleRepository extends MongoRepository<RuleDocument, String> {
    List<RuleDocument> findByMarketAndBrandAndProductCategoryAndApprovalStatus(
            String market, String brand, String productCategory, String approvalStatus);
    List<RuleDocument> findByBrandAndApprovalStatus(String brand, String approvalStatus);
}
