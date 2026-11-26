package com.warrafix.config;

import com.warrafix.audit.AuditEventRepository;
import com.warrafix.audit.AuditService;
import com.warrafix.cases.CaseRepository;
import com.warrafix.cases.CaseService;
import com.warrafix.recalls.RecallNoticeRepository;
import com.warrafix.recalls.RecallService;
import com.warrafix.rules.RuleRepository;
import com.warrafix.rules.RulesEngineService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

@Component
public class SeedDataInitializer {
    private static final Logger log = LoggerFactory.getLogger(SeedDataInitializer.class);

    @Autowired(required = false)
    private CaseRepository caseRepo;

    @Autowired(required = false)
    private RuleRepository ruleRepo;

    @Autowired(required = false)
    private RecallNoticeRepository recallRepo;

    @Autowired(required = false)
    private AuditEventRepository auditRepo;

    @Autowired(required = false)
    private MongoFallbackGuard mongoGuard;

    private final CaseService caseService;
    private final RulesEngineService rulesService;
    private final RecallService recallService;
    private final AuditService auditService;

    public SeedDataInitializer(CaseService caseService,
                               RulesEngineService rulesService,
                               RecallService recallService,
                               AuditService auditService) {
        this.caseService = caseService;
        this.rulesService = rulesService;
        this.recallService = recallService;
        this.auditService = auditService;
    }

    @Async
    @EventListener(ApplicationReadyEvent.class)
    public void seedDatabaseIfReachable() {
        try {
            if (caseRepo != null && caseRepo.count() == 0) {
                caseRepo.saveAll(caseService.getSeedCases());
                log.info("--> [WarraFix] Seeded {} repair_cases into MongoDB.", caseService.getSeedCases().size());
            }
            if (ruleRepo != null && ruleRepo.count() == 0) {
                ruleRepo.saveAll(rulesService.getSeedRules());
                log.info("--> [WarraFix] Seeded {} warranty_rules into MongoDB.", rulesService.getSeedRules().size());
            }
            if (recallRepo != null && recallRepo.count() == 0) {
                recallRepo.saveAll(recallService.getSeedNotices());
                log.info("--> [WarraFix] Seeded {} recall_notices into MongoDB.", recallService.getSeedNotices().size());
            }
            if (auditRepo != null && auditRepo.count() == 0) {
                auditRepo.saveAll(auditService.getSeedAuditEvents());
                log.info("--> [WarraFix] Seeded {} audit_events into MongoDB.", auditService.getSeedAuditEvents().size());
            }
            if (mongoGuard != null) mongoGuard.markOnline();
        } catch (Exception e) {
            if (mongoGuard != null) mongoGuard.markOffline();
            log.info("--> [WarraFix] MongoDB offline at startup ({}). Operating seamlessly via in-memory deterministic store.",
                    e.getClass().getSimpleName());
        }
    }
}
