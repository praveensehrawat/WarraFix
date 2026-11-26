package com.warrafix.rules;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RuleRepository extends MongoRepository<RuleDocument, String> {
    List<RuleDocument> findByMarketAndBrandAndProductCategoryAndApprovalStatus(
            String market, String brand, String productCategory, String approvalStatus);
    List<RuleDocument> findByBrandAndApprovalStatus(String brand, String approvalStatus);
    Optional<RuleDocument> findByRuleId(String ruleId);
    void deleteByRuleId(String ruleId);
}
