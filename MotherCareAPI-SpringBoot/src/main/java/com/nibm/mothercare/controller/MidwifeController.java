package com.nibm.mothercare.controller;

import com.nibm.mothercare.dto.DashboardResponse;
import com.nibm.mothercare.entity.HomeVisit;
import com.nibm.mothercare.entity.Pregnancy;
import com.nibm.mothercare.repository.HomeVisitRepository;
import com.nibm.mothercare.repository.PregnancyRepository;
import com.nibm.mothercare.service.MidwifeService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Controller handling Midwife endpoints.
 * Endpoint: /api/midwife
 */
@RestController
@RequestMapping("/api/midwife")
public class MidwifeController {

    private final MidwifeService midwifeService;
    private final HomeVisitRepository homeVisitRepository;
    private final PregnancyRepository pregnancyRepository;
    private final JdbcTemplate jdbcTemplate;

    public MidwifeController(
            MidwifeService midwifeService,
            HomeVisitRepository homeVisitRepository,
            PregnancyRepository pregnancyRepository,
            JdbcTemplate jdbcTemplate) {
        this.midwifeService = midwifeService;
        this.homeVisitRepository = homeVisitRepository;
        this.pregnancyRepository = pregnancyRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardResponse> getDashboard(@RequestParam(value = "user_id", required = false) Integer userId) {
        if (userId == null) {
            DashboardResponse err = new DashboardResponse();
            err.setSuccess(false);
            err.setMessage("user_id is required");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(err);
        }

        DashboardResponse response = midwifeService.getDashboard(userId);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/visits")
    public ResponseEntity<?> recordVisit(
            @RequestParam int assignmentId,
            @RequestParam(required = false) String observations,
            @RequestParam(required = false) String advice,
            @RequestParam(required = false) String pregnancyProgress) {
        try {
            HomeVisit visit = new HomeVisit();
            visit.setAssignmentId(assignmentId);
            visit.setObservations(observations);
            visit.setAdvice(advice);
            visit.setPregnancyProgress(pregnancyProgress);
            visit.setVisitDate(LocalDate.now().toString());
            homeVisitRepository.save(visit);
            return ResponseEntity.ok(Map.of("success", true, "message", "Visit recorded successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
        }
    }

    @PutMapping("/pregnancy/{pregnancyId}")
    public ResponseEntity<?> updatePregnancy(
            @PathVariable int pregnancyId,
            @RequestParam(required = false) Integer currentWeek,
            @RequestParam(required = false) String status) {
        Optional<Pregnancy> opt = pregnancyRepository.findById(pregnancyId);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Pregnancy record not found");
        }
        Pregnancy p = opt.get();
        if (currentWeek != null) p.setCurrentWeek(currentWeek);
        if (status != null && !status.isEmpty()) p.setStatus(status);
        pregnancyRepository.save(p);
        return ResponseEntity.ok(Map.of("success", true, "message", "Pregnancy progress updated"));
    }

    @GetMapping("/patients")
    public ResponseEntity<?> getAssignedPatients(@RequestParam(value = "user_id", required = false) Integer userId) {
        String sql = """
            SELECT pm.mother_id, pm.name, pm.phone, pm.address, p.pregnancy_id, p.current_week, p.due_date, p.status, ma.assignment_id
            FROM mother_assignment ma
            JOIN pregnant_mother pm ON ma.mother_id = pm.mother_id
            LEFT JOIN pregnancy p ON pm.mother_id = p.mother_id
            JOIN midwife_profile mp ON ma.midwife_id = mp.midwife_id
            WHERE mp.user_id = ? OR ma.midwife_id = ?
            """;
        List<Map<String, Object>> patients = jdbcTemplate.queryForList(sql, userId != null ? userId : 0, userId != null ? userId : 0);
        return ResponseEntity.ok(patients);
    }

    @GetMapping("/visits/{midwifeId}")
    public ResponseEntity<?> getVisits(@PathVariable int midwifeId) {
        String sql = """
            SELECT hv.*
            FROM home_visit hv
            JOIN mother_assignment ma ON hv.assignment_id = ma.assignment_id
            LEFT JOIN midwife_profile mp ON ma.midwife_id = mp.midwife_id
            WHERE ma.midwife_id = ? OR mp.user_id = ?
            ORDER BY hv.visit_date DESC
            """;
        return ResponseEntity.ok(jdbcTemplate.queryForList(sql, midwifeId, midwifeId));
    }

    @PutMapping("/visits/{visitId}")
    public ResponseEntity<?> updateVisit(
            @PathVariable int visitId,
            @RequestBody HomeVisit req) {
        Optional<HomeVisit> opt = homeVisitRepository.findById(visitId);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Visit not found");
        }
        HomeVisit existing = opt.get();
        if (req.getVisitDate() != null) existing.setVisitDate(req.getVisitDate());
        if (req.getObservations() != null) existing.setObservations(req.getObservations());
        if (req.getAdvice() != null) existing.setAdvice(req.getAdvice());
        if (req.getPregnancyProgress() != null) existing.setPregnancyProgress(req.getPregnancyProgress());
        homeVisitRepository.save(existing);
        return ResponseEntity.ok(Map.of("success", true, "message", "Visit updated successfully"));
    }
}
