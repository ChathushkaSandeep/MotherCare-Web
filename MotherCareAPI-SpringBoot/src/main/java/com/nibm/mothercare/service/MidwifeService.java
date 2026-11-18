package com.nibm.mothercare.service;

import com.nibm.mothercare.dto.DashboardResponse;
import com.nibm.mothercare.dto.VisitDto;
import com.nibm.mothercare.entity.MidwifeProfile;
import com.nibm.mothercare.repository.MidwifeProfileRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Service for midwife operations.
 * Replaces the queries and calculations in get_midwife_dashboard.php.
 */
@Service
public class MidwifeService {

    private final MidwifeProfileRepository midwifeProfileRepository;
    private final JdbcTemplate jdbcTemplate;

    public MidwifeService(MidwifeProfileRepository midwifeProfileRepository, JdbcTemplate jdbcTemplate) {
        this.midwifeProfileRepository = midwifeProfileRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    public DashboardResponse getDashboard(int userId) {
        // Resolve midwife_id from user_id (fallback to user_id if profile not found)
        Optional<MidwifeProfile> profile = midwifeProfileRepository.findByUserId(userId);
        int midwifeId = profile.map(MidwifeProfile::getMidwifeId).orElse(userId);

        // 1. Total Patients
        String sqlTotalPatients = "SELECT COUNT(DISTINCT mother_id) FROM mother_assignment WHERE midwife_id = ?";
        Integer totalPatients = jdbcTemplate.queryForObject(sqlTotalPatients, Integer.class, midwifeId);
        if (totalPatients == null) totalPatients = 0;

        // 2. Today's Visits
        String sqlTodayVisits = """
            SELECT COUNT(*) 
            FROM home_visit hv 
            JOIN mother_assignment ma ON hv.assignment_id = ma.assignment_id 
            WHERE ma.midwife_id = ? AND hv.visit_date = CURDATE()
            """;
        Integer todayVisits = jdbcTemplate.queryForObject(sqlTodayVisits, Integer.class, midwifeId);
        if (todayVisits == null) todayVisits = 0;

        // 3. High Risk Patients
        String sqlHighRisk = """
            SELECT COUNT(DISTINCT p.pregnancy_id) 
            FROM pregnancy p 
            JOIN mother_assignment ma ON p.mother_id = ma.mother_id 
            WHERE ma.midwife_id = ? AND (p.status = 'High Risk' OR p.status = 'High')
            """;
        Integer highRisk = jdbcTemplate.queryForObject(sqlHighRisk, Integer.class, midwifeId);
        if (highRisk == null) highRisk = 0;

        // 4. Recent Visits (up to 3)
        String sqlRecentVisits = """
            SELECT pm.name, hv.visit_date, hv.observations, p.status as preg_status 
            FROM home_visit hv 
            JOIN mother_assignment ma ON hv.assignment_id = ma.assignment_id 
            JOIN pregnant_mother pm ON ma.mother_id = pm.mother_id 
            LEFT JOIN pregnancy p ON pm.mother_id = p.mother_id
            WHERE ma.midwife_id = ? 
            GROUP BY pm.mother_id
            ORDER BY hv.visit_date DESC 
            LIMIT 3
            """;

        List<Map<String, Object>> rows = jdbcTemplate.queryForList(sqlRecentVisits, midwifeId);
        List<VisitDto> recentVisits = new ArrayList<>();

        for (Map<String, Object> row : rows) {
            String patientName = (String) row.get("name");
            Object visitDateObj = row.get("visit_date");
            String visitDate = visitDateObj != null ? visitDateObj.toString() : "";
            String observations = (String) row.get("observations");
            String pregStatus = (String) row.get("preg_status");

            String status = (observations == null || observations.trim().isEmpty()) ? "Scheduled" : "Completed";
            if ("High Risk".equalsIgnoreCase(pregStatus) || "High".equalsIgnoreCase(pregStatus)) {
                status = "High Risk";
            }

            recentVisits.add(new VisitDto(patientName, visitDate, status));
        }

        return new DashboardResponse(true, totalPatients, todayVisits, highRisk, recentVisits);
    }
}
