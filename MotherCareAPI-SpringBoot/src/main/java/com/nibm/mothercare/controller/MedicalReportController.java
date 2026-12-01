package com.nibm.mothercare.controller;

import com.nibm.mothercare.entity.MedicalReport;
import com.nibm.mothercare.repository.MedicalReportRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medical-reports")
public class MedicalReportController {

    private final MedicalReportRepository medicalReportRepository;

    public MedicalReportController(MedicalReportRepository medicalReportRepository) {
        this.medicalReportRepository = medicalReportRepository;
    }

    @GetMapping("/mother/{motherId}")
    public ResponseEntity<List<MedicalReport>> getMedicalReports(@PathVariable int motherId) {
        return ResponseEntity.ok(medicalReportRepository.findByMotherIdOrderByUploadDateDesc(motherId));
    }
}
