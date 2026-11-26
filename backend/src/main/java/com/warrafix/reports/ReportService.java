package com.warrafix.reports;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.warrafix.audit.AuditService;
import com.warrafix.cases.CaseDocument;
import com.warrafix.cases.CaseService;
import com.warrafix.cases.DeviceIdentity;
import com.warrafix.evidence.EvidenceDocument;
import com.warrafix.evidence.EvidenceService;
import com.warrafix.recalls.RecallCheckResult;
import com.warrafix.recalls.RecallNoticeDocument;
import com.warrafix.recalls.RecallService;
import com.warrafix.rules.AssessmentDocument;
import com.warrafix.rules.AssessmentItem;
import com.warrafix.rules.RulesEngineService;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Service
public class ReportService {

    private final CaseService caseService;
    private final EvidenceService evidenceService;
    private final RulesEngineService rulesEngineService;
    private final RecallService recallService;
    private final AuditService auditService;

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter
            .ofPattern("dd-MMM-yyyy HH:mm")
            .withZone(ZoneId.of("Asia/Kolkata"));

    public ReportService(CaseService caseService,
                         EvidenceService evidenceService,
                         RulesEngineService rulesEngineService,
                         RecallService recallService,
                         AuditService auditService) {
        this.caseService = caseService;
        this.evidenceService = evidenceService;
        this.rulesEngineService = rulesEngineService;
        this.recallService = recallService;
        this.auditService = auditService;
    }

    public byte[] generateEvidencePacketPdf(String caseId, String orgId) throws Exception {
        CaseDocument c = caseService.getCase(caseId, orgId)
                .orElseThrow(() -> new IllegalArgumentException("Case not found: " + caseId));

        AssessmentDocument assessment = rulesEngineService.getLatestAssessment(caseId)
                .orElseGet(() -> rulesEngineService.runAssessment(caseId, orgId));

        RecallCheckResult recall = recallService.getLatestRecallResult(caseId)
                .orElseGet(() -> recallService.checkRecallsForCase(caseId, orgId));

        List<EvidenceDocument> evidenceList = evidenceService.getEvidenceForCase(caseId);

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 36, 36, 40, 40);
        PdfWriter.getInstance(document, baos);
        document.open();

        // Colors
        Color primaryBlue = new Color(24, 43, 73);
        Color accentAmber = new Color(217, 119, 6);
        Color lightGray = new Color(245, 247, 250);
        Color darkText = new Color(33, 37, 41);

        // Fonts
        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, primaryBlue);
        Font subtitleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, Color.GRAY);
        Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, primaryBlue);
        Font boldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, darkText);
        Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 9, darkText);
        Font smallFont = FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 7, Color.DARK_GRAY);

        // Header
        PdfPTable headerTable = new PdfPTable(2);
        headerTable.setWidthPercentage(100);
        headerTable.setWidths(new float[]{65f, 35f});

        PdfPCell titleCell = new PdfPCell();
        titleCell.setBorder(0);
        titleCell.addElement(new Paragraph("WARRAFIX", titleFont));
        titleCell.addElement(new Paragraph("Independent Case Evidence Packet & Reconciliation Audit", subtitleFont));
        headerTable.addCell(titleCell);

        PdfPCell metaCell = new PdfPCell();
        metaCell.setBorder(0);
        metaCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        Paragraph metaPara = new Paragraph();
        metaPara.setAlignment(Element.ALIGN_RIGHT);
        metaPara.add(new Chunk("Case #: " + (c.getCaseNumber() != null ? c.getCaseNumber() : c.getId()) + "\n", boldFont));
        metaPara.add(new Chunk("Date: " + DATE_FMT.format(Instant.now()) + " IST\n", bodyFont));
        metaPara.add(new Chunk("Technician: " + nvl(c.getTechnicianName(), "Field Technician") + "\n", bodyFont));
        metaPara.add(new Chunk("Customer: " + nvl(c.getCustomerName(), "Direct Customer"), bodyFont));
        metaCell.addElement(metaPara);
        headerTable.addCell(metaCell);
        document.add(headerTable);

        // Disclaimer Banner
        PdfPTable discTable = new PdfPTable(1);
        discTable.setWidthPercentage(100);
        discTable.setSpacingBefore(8f);
        discTable.setSpacingAfter(10f);
        PdfPCell discCell = new PdfPCell(new Phrase(
                "DISCLOSURE: WarraFix is an independent evidence reconciliation tool. " +
                "It is NOT an OEM warranty adjudicator or authorized repair station. " +
                "All coverage determinations are deterministic evaluations against published public documentation.", smallFont));
        discCell.setBackgroundColor(new Color(254, 243, 199));
        discCell.setPadding(6f);
        discCell.setBorderColor(accentAmber);
        discTable.addCell(discCell);
        document.add(discTable);

        // Section 1: Product Identity
        addSectionHeader(document, "1. PRODUCT IDENTITY & EVIDENCE CHAIN", headerFont);
        PdfPTable idTable = new PdfPTable(4);
        idTable.setWidthPercentage(100);
        idTable.setWidths(new float[]{25f, 25f, 25f, 25f});
        idTable.setSpacingAfter(8f);

        DeviceIdentity d = c.getDevice() != null ? c.getDevice() : new DeviceIdentity();
        addTableCell(idTable, "Brand:", boldFont, lightGray);
        addTableCell(idTable, nvl(d.getBrand(), "Unknown"), bodyFont, Color.WHITE);
        addTableCell(idTable, "Category:", boldFont, lightGray);
        addTableCell(idTable, nvl(d.getCategory(), "washing_machine"), bodyFont, Color.WHITE);
        addTableCell(idTable, "Model (Plate):", boldFont, lightGray);
        addTableCell(idTable, nvl(d.getModelRaw(), "N/A"), bodyFont, Color.WHITE);
        addTableCell(idTable, "Model (Resolved):", boldFont, lightGray);
        addTableCell(idTable, nvl(d.getModelNormalized(), "N/A"), bodyFont, Color.WHITE);
        addTableCell(idTable, "Serial Number:", boldFont, lightGray);
        addTableCell(idTable, nvl(d.getSerialRaw(), "Pending"), bodyFont, Color.WHITE);
        addTableCell(idTable, "Fault Component:", boldFont, lightGray);
        addTableCell(idTable, nvl(d.getFailureComponent(), "N/A"), bodyFont, Color.WHITE);
        document.add(idTable);

        document.add(new Paragraph("Evidence Files (" + evidenceList.size() + " cryptographic items):", boldFont));
        if (evidenceList.isEmpty()) {
            document.add(new Paragraph("  • Nameplate Photo (Simulated) | SHA-256: e3b0c44298fc1c14...", bodyFont));
        } else {
            for (EvidenceDocument ev : evidenceList) {
                String rawChk = ev.getChecksum();
                String chk = (rawChk != null && !rawChk.isBlank())
                        ? rawChk.substring(0, Math.min(16, rawChk.length())) + "..."
                        : "N/A";
                document.add(new Paragraph("  • " + ev.getFileName() + " (" + ev.getEvidenceType() + ") | SHA-256: " + chk, bodyFont));
            }
        }

        // Section 2: Deterministic Assessment
        addSectionHeader(document, "2. DETERMINISTIC COVERAGE ASSESSMENT", headerFont);
        String resultStateName = assessment.getResultStatus() != null
                ? assessment.getResultStatus().name()
                : "UNABLE_TO_DETERMINE";
        Color resultColor = getResultColor(resultStateName);
        Font resultFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, resultColor);
        Paragraph outcomePara = new Paragraph();
        outcomePara.add(new Chunk("Overall Result State: ", boldFont));
        outcomePara.add(new Chunk(resultStateName + "\n", resultFont));
        outcomePara.add(new Chunk(nvl(assessment.getSummary(), ""), bodyFont));
        document.add(outcomePara);

        if (!assessment.getAssessmentItems().isEmpty()) {
            PdfPTable ruleTable = new PdfPTable(4);
            ruleTable.setWidthPercentage(100);
            ruleTable.setWidths(new float[]{25f, 20f, 25f, 30f});
            ruleTable.setSpacingBefore(6f);
            ruleTable.setSpacingAfter(8f);
            addTableCell(ruleTable, "Component / Rule", boldFont, lightGray);
            addTableCell(ruleTable, "Coverage Type", boldFont, lightGray);
            addTableCell(ruleTable, "Status", boldFont, lightGray);
            addTableCell(ruleTable, "Clause Reference", boldFont, lightGray);
            for (AssessmentItem it : assessment.getAssessmentItems()) {
                addTableCell(ruleTable, it.getComponent() + " (" + it.getRuleId() + ")", bodyFont, Color.WHITE);
                addTableCell(ruleTable, it.getCoverageType(), bodyFont, Color.WHITE);
                addTableCell(ruleTable, it.getStatus().name(), bodyFont, Color.WHITE);
                addTableCell(ruleTable, nvl(it.getClauseRef(), "OEM Terms"), bodyFont, Color.WHITE);
            }
            document.add(ruleTable);
        }

        // Section 3: Investigation Panel
        addSectionHeader(document, "3. INVESTIGATION PANEL", headerFont);
        PdfPTable unknownTable = new PdfPTable(3);
        unknownTable.setWidthPercentage(100);
        unknownTable.setWidths(new float[]{33f, 33f, 34f});
        unknownTable.setSpacingAfter(8f);

        PdfPCell knownCol = buildListCell("WHAT WE KNOW",
                new Color(240, 253, 244), new Color(22, 101, 52), assessment.getWhatWeKnow(), "✓ ");
        PdfPCell unknownCol = buildListCell("WHAT WE DON'T KNOW",
                new Color(254, 242, 242), new Color(185, 28, 28), assessment.getWhatWeDontKnow(), "✗ ");
        PdfPCell nextCol = buildListCell("WHAT TO ASK NEXT",
                new Color(239, 246, 255), new Color(30, 58, 138), assessment.getWhatToAskNext(), "→ ");
        unknownTable.addCell(knownCol);
        unknownTable.addCell(unknownCol);
        unknownTable.addCell(nextCol);
        document.add(unknownTable);

        // Section 4: Recall Check
        addSectionHeader(document, "4. SAFETY & RECALL DATABASE CHECK", headerFont);
        document.add(new Paragraph("Outcome: " + recall.getStatus().name(), boldFont));
        document.add(new Paragraph(nvl(recall.getDisclaimer(), ""), bodyFont));
        document.add(new Paragraph("Limitations: " + nvl(recall.getCoverageLimitations(), ""), smallFont));
        for (RecallNoticeDocument rn : recall.getMatchedNotices()) {
            document.add(new Paragraph("  ALERT: " + rn.getTitle() + " (" + rn.getNoticeId() + ")", boldFont));
            document.add(new Paragraph("  Action: " + nvl(rn.getRecommendedAction(), ""), bodyFont));
        }

        // Section 5: Sources
        addSectionHeader(document, "5. AUTHORITATIVE SOURCE CITATIONS", headerFont);
        for (AssessmentItem it : assessment.getAssessmentItems()) {
            if (it.getSourceUrl() != null) {
                document.add(new Paragraph("  [" + it.getRuleId() + "] " + nvl(it.getClauseRef(), "") + " | " + it.getSourceUrl(), smallFont));
            }
        }

        // Sign-off
        Paragraph sign = new Paragraph(
                "\nTechnician Sign-off: _________________________    Customer Acknowledgment: _________________________" +
                "\nGenerated by WarraFix on " + DATE_FMT.format(Instant.now()) + " IST", smallFont);
        sign.setAlignment(Element.ALIGN_CENTER);
        document.add(sign);

        document.close();

        auditService.record(caseId, orgId, "REPORT_GENERATED", "ReportService",
                "Case Evidence Packet PDF generated.", Map.of("sizeBytes", baos.size()));
        return baos.toByteArray();
    }

    private void addSectionHeader(Document doc, String title, Font font) throws DocumentException {
        Paragraph p = new Paragraph(title, font);
        p.setSpacingBefore(8f);
        p.setSpacingAfter(4f);
        doc.add(p);
    }

    private void addTableCell(PdfPTable table, String text, Font font, Color bg) {
        PdfPCell cell = new PdfPCell(new Phrase(text != null ? text : "", font));
        cell.setBackgroundColor(bg);
        cell.setPadding(4f);
        table.addCell(cell);
    }

    private PdfPCell buildListCell(String title, Color bg, Color titleColor, List<String> items, String prefix) {
        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, titleColor);
        Font itemFont = FontFactory.getFont(FontFactory.HELVETICA, 8, new Color(33, 37, 41));
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(bg);
        cell.setPadding(6f);
        cell.addElement(new Paragraph(title, titleFont));
        if (items == null || items.isEmpty()) {
            cell.addElement(new Paragraph("None.", itemFont));
        } else {
            for (String item : items) {
                cell.addElement(new Paragraph(prefix + item, itemFont));
            }
        }
        return cell;
    }

    private Color getResultColor(String status) {
        if (status.contains("SUPPORTED")) return new Color(22, 101, 52);
        if (status.contains("POTENTIAL")) return new Color(180, 83, 9);
        return new Color(185, 28, 28);
    }

    private String nvl(String s, String fallback) {
        return (s != null && !s.isBlank()) ? s : fallback;
    }
}
