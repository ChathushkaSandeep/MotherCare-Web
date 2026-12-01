package com.nibm.mothercare.controller;

import com.nibm.mothercare.dto.MotherRegistrationRequest;
import com.nibm.mothercare.entity.Appointment;
import com.nibm.mothercare.entity.BabyGrowth;
import com.nibm.mothercare.entity.Diagnosis;
import com.nibm.mothercare.entity.Doctor;
import com.nibm.mothercare.entity.HealthRecord;
import com.nibm.mothercare.entity.Notification;
import com.nibm.mothercare.entity.Pregnancy;
import com.nibm.mothercare.entity.PregnantMother;
import com.nibm.mothercare.entity.Prescription;
import com.nibm.mothercare.entity.Reminder;
import com.nibm.mothercare.entity.Vaccination;
import com.nibm.mothercare.repository.AppointmentRepository;
import com.nibm.mothercare.repository.BabyGrowthRepository;
import com.nibm.mothercare.repository.DiagnosisRepository;
import com.nibm.mothercare.repository.DoctorRepository;
import com.nibm.mothercare.repository.HealthRecordRepository;
import com.nibm.mothercare.repository.NotificationRepository;
import com.nibm.mothercare.repository.PregnancyRepository;
import com.nibm.mothercare.repository.PregnantMotherRepository;
import com.nibm.mothercare.repository.PrescriptionRepository;
import com.nibm.mothercare.repository.ReminderRepository;
import com.nibm.mothercare.repository.VaccinationRepository;
import com.nibm.mothercare.service.MotherRegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/mothers")
public class MotherController {

    private final MotherRegistrationService motherRegistrationService;
    private final PregnantMotherRepository pregnantMotherRepository;
    private final PregnancyRepository pregnancyRepository;
    private final HealthRecordRepository healthRecordRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final VaccinationRepository vaccinationRepository;
    private final BabyGrowthRepository babyGrowthRepository;
    private final DiagnosisRepository diagnosisRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final ReminderRepository reminderRepository;
    private final NotificationRepository notificationRepository;

    public MotherController(
            MotherRegistrationService motherRegistrationService,
            PregnantMotherRepository pregnantMotherRepository,
            PregnancyRepository pregnancyRepository,
            HealthRecordRepository healthRecordRepository,
            AppointmentRepository appointmentRepository,
            DoctorRepository doctorRepository,
            VaccinationRepository vaccinationRepository,
            BabyGrowthRepository babyGrowthRepository,
            DiagnosisRepository diagnosisRepository,
            PrescriptionRepository prescriptionRepository,
            ReminderRepository reminderRepository,
            NotificationRepository notificationRepository) {
        this.motherRegistrationService = motherRegistrationService;
        this.pregnantMotherRepository = pregnantMotherRepository;
        this.pregnancyRepository = pregnancyRepository;
        this.healthRecordRepository = healthRecordRepository;
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        this.vaccinationRepository = vaccinationRepository;
        this.babyGrowthRepository = babyGrowthRepository;
        this.diagnosisRepository = diagnosisRepository;
        this.prescriptionRepository = prescriptionRepository;
        this.reminderRepository = reminderRepository;
        this.notificationRepository = notificationRepository;
    }

    // Handles JSON payload from Android Retrofit @Body
    @PostMapping(value = "/register", consumes = "application/json")
    public ResponseEntity<?> registerMotherJson(@Valid @RequestBody MotherRegistrationRequest request) {
        try {
            PregnantMother mother = motherRegistrationService.registerMother(
                    request.getName(),
                    request.getEmail(),
                    request.getPassword(),
                    request.getPhone(),
                    request.getAddress(),
                    request.getDateOfBirth()
            );
            return ResponseEntity.ok(mother);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    // Handles URL Query params / Form URL encoded
    @PostMapping(value = "/register")
    public ResponseEntity<?> registerMother(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String password,
            @RequestParam(required = false) String phone,
            @RequestParam(required = false) String address,
            @RequestParam(required = false) String dateOfBirth) {
        try {
            PregnantMother mother = motherRegistrationService.registerMother(
                    name,
                    email,
                    password,
                    phone,
                    address,
                    dateOfBirth
            );
            return ResponseEntity.ok(mother);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    // Mother Dashboard Data for Mobile App
    @GetMapping("/{id}/dashboard")
    public ResponseEntity<?> getMotherDashboard(@PathVariable("id") int motherId) {
        Optional<PregnantMother> motherOpt = pregnantMotherRepository.findById(motherId);
        if (motherOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Mother not found");
        }

        PregnantMother mother = motherOpt.get();
        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("name", mother.getName());
        dashboard.put("email", mother.getEmail());
        dashboard.put("phone", mother.getPhone());
        dashboard.put("address", mother.getAddress());

        // Pregnancy info (auto-create a default record if missing so pregnancyId is always valid)
        Pregnancy p = pregnancyRepository.findByMotherId(motherId).orElseGet(() -> {
            Pregnancy created = new Pregnancy();
            created.setMotherId(motherId);
            created.setStartDate(LocalDate.now().toString());
            created.setDueDate(LocalDate.now().plusMonths(6).toString());
            created.setCurrentWeek(12);
            created.setStatus("Active");
            return pregnancyRepository.save(created);
        });

        int currentWeek = p.getCurrentWeek() != null ? p.getCurrentWeek() : 12;
        dashboard.put("pregnancyId", p.getPregnancyId());
        dashboard.put("currentWeek", currentWeek);
        dashboard.put("dueDate", p.getDueDate() != null ? p.getDueDate() : "TBD");

        String trimester = currentWeek <= 12 ? "First Trimester" : (currentWeek <= 27 ? "Second Trimester" : "Third Trimester");
        dashboard.put("trimester", trimester);

        // Latest health record
        List<HealthRecord> records = healthRecordRepository.findByPregnancyIdOrderByRecordDateDesc(p.getPregnancyId());
        if (!records.isEmpty()) {
            HealthRecord latest = records.get(0);
            dashboard.put("latestWeight", latest.getWeight());
            dashboard.put("latestBloodPressure", latest.getBloodPressure());
            dashboard.put("latestBloodSugar", latest.getBloodSugar());
            dashboard.put("latestWaterIntake", latest.getWaterIntake() != null ? latest.getWaterIntake() : 2.0);
        } else {
            dashboard.put("latestWeight", 65.0);
            dashboard.put("latestBloodPressure", "120/80");
            dashboard.put("latestBloodSugar", 90.0);
            dashboard.put("latestWaterIntake", 2.0);
        }

        return ResponseEntity.ok(dashboard);
    }

    // Appointment Booking from Mobile App
    @PostMapping("/{id}/appointments")
    public ResponseEntity<?> bookAppointment(
            @PathVariable("id") int motherId,
            @RequestParam int doctorId,
            @RequestParam String appointmentDate,
            @RequestParam String appointmentTime,
            @RequestParam(required = false) String reason) {
        try {
            Appointment app = new Appointment();
            app.setMotherId(motherId);
            app.setDoctorId(doctorId);
            app.setAppointmentDate(appointmentDate);
            app.setAppointmentTime(appointmentTime);
            app.setReason(reason != null ? reason : "Routine Checkup");
            app.setStatus("Pending");
            appointmentRepository.save(app);

            String doctorName = doctorRepository.findById(doctorId)
                    .map(Doctor::getName)
                    .orElse("Doctor");
            saveMotherNotification(
                    motherId,
                    "Appointment Booked",
                    "Your appointment with " + doctorName + " is scheduled for "
                            + appointmentDate + " at " + appointmentTime + ".",
                    "APPOINTMENT"
            );

            return ResponseEntity.ok(Map.of("success", true, "message", "Appointment booked successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
        }
    }

    @GetMapping("/doctors")
    public ResponseEntity<List<Doctor>> getDoctors() {
        return ResponseEntity.ok(doctorRepository.findAll());
    }

    @GetMapping("/{id}/appointments")
    public ResponseEntity<List<Map<String, Object>>> getAppointments(@PathVariable("id") int motherId) {
        Map<Integer, String> doctorNames = doctorRepository.findAll().stream()
                .collect(Collectors.toMap(Doctor::getDoctorId, Doctor::getName, (a, b) -> a));

        List<Map<String, Object>> result = new ArrayList<>();
        for (Appointment a : appointmentRepository.findByMotherId(motherId)) {
            Map<String, Object> item = new HashMap<>();
            item.put("appointmentId", a.getAppointmentId());
            item.put("motherId", a.getMotherId());
            item.put("doctorId", a.getDoctorId());
            item.put("doctorName", doctorNames.getOrDefault(a.getDoctorId(), "Doctor"));
            item.put("appointmentDate", a.getAppointmentDate());
            item.put("appointmentTime", a.getAppointmentTime());
            item.put("reason", a.getReason());
            item.put("status", a.getStatus());
            result.add(item);
        }
        return ResponseEntity.ok(result);
    }

    @PutMapping("/{id}/appointments/{apptId}")
    public ResponseEntity<?> updateAppointment(
            @PathVariable("id") int motherId,
            @PathVariable("apptId") int apptId,
            @RequestParam String appointmentDate,
            @RequestParam String appointmentTime,
            @RequestParam(required = false) String reason) {
        Optional<Appointment> opt = appointmentRepository.findById(apptId);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Appointment not found");
        }
        Appointment app = opt.get();
        app.setAppointmentDate(appointmentDate);
        app.setAppointmentTime(appointmentTime);
        if (reason != null) app.setReason(reason);
        appointmentRepository.save(app);

        String doctorName = doctorRepository.findById(app.getDoctorId())
                .map(Doctor::getName)
                .orElse("Doctor");
        Map<String, Object> res = new HashMap<>();
        res.put("appointmentId", app.getAppointmentId());
        res.put("motherId", app.getMotherId());
        res.put("doctorId", app.getDoctorId());
        res.put("doctorName", doctorName);
        res.put("appointmentDate", app.getAppointmentDate());
        res.put("appointmentTime", app.getAppointmentTime());
        res.put("reason", app.getReason());
        res.put("status", app.getStatus());
        return ResponseEntity.ok(res);
    }

    @DeleteMapping("/{id}/appointments/{apptId}")
    public ResponseEntity<?> deleteAppointment(
            @PathVariable("id") int motherId,
            @PathVariable("apptId") int apptId) {
        appointmentRepository.deleteById(apptId);
        return ResponseEntity.ok(Map.of("success", true, "message", "Appointment cancelled"));
    }

    @PutMapping("/{pregnancyId}/water-intake")
    public ResponseEntity<?> updateWaterIntake(
            @PathVariable("pregnancyId") int pregnancyId,
            @RequestParam double amount) {
        List<HealthRecord> records = healthRecordRepository.findByPregnancyIdOrderByRecordDateDesc(pregnancyId);
        HealthRecord record;
        if (!records.isEmpty()) {
            record = records.get(0);
        } else {
            record = new HealthRecord();
            record.setPregnancyId(pregnancyId);
            record.setRecordDate(LocalDate.now().toString());
        }
        record.setWaterIntake(amount);
        healthRecordRepository.save(record);
        return ResponseEntity.ok(Map.of("success", true, "waterIntake", amount));
    }

    @GetMapping("/{pregnancyId}/health-records")
    public ResponseEntity<List<HealthRecord>> getHealthRecords(@PathVariable("pregnancyId") int pregnancyId) {
        return ResponseEntity.ok(healthRecordRepository.findByPregnancyIdOrderByRecordDateDesc(pregnancyId));
    }

    @PostMapping("/{pregnancyId}/health-records")
    public ResponseEntity<?> addHealthRecord(
            @PathVariable("pregnancyId") int pregnancyId,
            @RequestBody Map<String, Object> body) {
        HealthRecord hr = new HealthRecord();
        hr.setPregnancyId(pregnancyId);
        hr.setRecordDate(body.get("recordDate") != null ? body.get("recordDate").toString() : LocalDate.now().toString());
        if (body.get("weight") instanceof Number) hr.setWeight(((Number) body.get("weight")).doubleValue());
        if (body.get("bloodPressure") != null) hr.setBloodPressure(body.get("bloodPressure").toString());
        if (body.get("bloodSugar") instanceof Number) hr.setBloodSugar(((Number) body.get("bloodSugar")).doubleValue());
        if (body.get("waterIntake") instanceof Number) hr.setWaterIntake(((Number) body.get("waterIntake")).doubleValue());
        if (body.get("notes") != null) hr.setNotes(body.get("notes").toString());
        healthRecordRepository.save(hr);
        return ResponseEntity.ok(Map.of("success", true, "message", "Health record saved"));
    }

    @PutMapping("/{motherId}/health-records/{recordId}")
    public ResponseEntity<?> updateHealthRecord(
            @PathVariable("motherId") int motherId,
            @PathVariable("recordId") int recordId,
            @RequestBody HealthRecord req) {
        Optional<HealthRecord> opt = healthRecordRepository.findById(recordId);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Health record not found");
        }
        HealthRecord existing = opt.get();
        if (req.getWeight() != null) existing.setWeight(req.getWeight());
        if (req.getBloodPressure() != null) existing.setBloodPressure(req.getBloodPressure());
        if (req.getBloodSugar() != null) existing.setBloodSugar(req.getBloodSugar());
        if (req.getWaterIntake() != null) existing.setWaterIntake(req.getWaterIntake());
        if (req.getNotes() != null) existing.setNotes(req.getNotes());
        healthRecordRepository.save(existing);
        return ResponseEntity.ok(Map.of("success", true, "message", "Health record updated"));
    }

    @GetMapping("/{id}/vaccinations")
    public ResponseEntity<List<Vaccination>> getVaccinations(@PathVariable("id") int motherId) {
        return ResponseEntity.ok(vaccinationRepository.findByMotherIdOrderByVaccinationDateDesc(motherId));
    }

    @PostMapping("/{id}/vaccinations")
    public ResponseEntity<?> addVaccination(
            @PathVariable("id") int motherId,
            @RequestBody Map<String, Object> body) {
        Vaccination v = new Vaccination();
        v.setMotherId(motherId);
        v.setVaccineName(body.get("vaccineName") != null ? body.get("vaccineName").toString() : "Vaccine");
        v.setVaccinationDate(body.get("vaccinationDate") != null ? body.get("vaccinationDate").toString() : LocalDate.now().toString());
        v.setNextDate(body.get("nextDate") != null ? body.get("nextDate").toString() : null);
        v.setStatus(body.get("status") != null ? body.get("status").toString() : "Completed");
        vaccinationRepository.save(v);

        String targetDate = (v.getNextDate() != null && !v.getNextDate().isEmpty())
                ? v.getNextDate()
                : v.getVaccinationDate();
        saveMotherNotification(
                motherId,
                "Vaccination Scheduled",
                "Vaccination: " + v.getVaccineName() + " (" + v.getStatus() + ") - Date: " + targetDate,
                "VACCINATION"
        );

        return ResponseEntity.ok(Map.of("success", true, "message", "Vaccination added"));
    }

    private void saveMotherNotification(int motherId, String title, String message, String type) {
        Notification n = new Notification();
        n.setMotherId(motherId);
        n.setTitle(title);
        n.setMessage(message);
        n.setType(type);
        n.setCreatedAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")));
        n.setIsRead(false);
        notificationRepository.save(n);
    }

    @GetMapping("/{pregnancyId}/baby-growth")
    public ResponseEntity<List<BabyGrowth>> getBabyGrowth(@PathVariable("pregnancyId") int pregnancyId) {
        return ResponseEntity.ok(babyGrowthRepository.findByPregnancyIdOrderByWeekAsc(pregnancyId));
    }

    @PostMapping("/{pregnancyId}/baby-growth")
    public ResponseEntity<?> addBabyGrowth(
            @PathVariable("pregnancyId") int pregnancyId,
            @RequestBody Map<String, Object> body) {
        BabyGrowth bg = new BabyGrowth();
        bg.setPregnancyId(pregnancyId);
        if (body.get("week") instanceof Number) bg.setWeek(((Number) body.get("week")).intValue());
        if (body.get("weight") instanceof Number) bg.setWeight(((Number) body.get("weight")).doubleValue());
        if (body.get("length") instanceof Number) bg.setLength(((Number) body.get("length")).doubleValue());
        if (body.get("notes") != null) bg.setNotes(body.get("notes").toString());
        babyGrowthRepository.save(bg);
        return ResponseEntity.ok(Map.of("success", true, "message", "Baby growth saved"));
    }

    @GetMapping("/{id}/delivery")
    public ResponseEntity<?> getDeliveryInfo(@PathVariable("id") int motherId) {
        Optional<Pregnancy> pregOpt = pregnancyRepository.findByMotherId(motherId);
        Map<String, Object> info = new HashMap<>();
        info.put("motherId", motherId);
        info.put("expectedDeliveryDate", pregOpt.map(Pregnancy::getDueDate).orElse("TBD"));
        info.put("status", pregOpt.map(Pregnancy::getStatus).orElse("Active"));
        return ResponseEntity.ok(info);
    }

    @GetMapping("/{motherId}/medications")
    public ResponseEntity<List<Map<String, Object>>> getMedications(@PathVariable("motherId") int motherId) {
        List<Appointment> appointments = appointmentRepository.findByMotherId(motherId);
        List<Reminder> motherReminders = reminderRepository.findByMotherId(motherId);
        Map<Integer, Reminder> reminderByPrescription = new HashMap<>();
        for (Reminder r : motherReminders) {
            if (r.getPrescriptionId() != null) {
                reminderByPrescription.putIfAbsent(r.getPrescriptionId(), r);
            }
        }

        List<Map<String, Object>> meds = new ArrayList<>();
        for (Appointment app : appointments) {
            Optional<Diagnosis> diagOpt = diagnosisRepository.findByAppointmentId(app.getAppointmentId());
            if (diagOpt.isPresent()) {
                List<Prescription> prescriptions = prescriptionRepository.findByDiagnosisId(diagOpt.get().getDiagnosisId());
                for (Prescription p : prescriptions) {
                    Map<String, Object> item = new HashMap<>();
                    item.put("prescriptionId", p.getPrescriptionId());
                    item.put("medicineName", p.getMedicineName());
                    item.put("dosage", p.getDosage());
                    item.put("frequency", p.getFrequency());
                    item.put("duration", p.getDuration());
                    Reminder rem = reminderByPrescription.get(p.getPrescriptionId());
                    if (rem != null) {
                        item.put("reminderId", rem.getReminderId());
                        item.put("reminderDate", rem.getReminderDate());
                        item.put("reminderTime", rem.getReminderTime());
                        item.put("status", rem.getStatus());
                    } else {
                        item.put("reminderId", 0);
                        item.put("status", "Active");
                    }
                    meds.add(item);
                }
            }
        }
        return ResponseEntity.ok(meds);
    }

    @PutMapping("/{motherId}/medications/reminders/{reminderId}/status")
    public ResponseEntity<?> updateMedicationReminderStatus(
            @PathVariable("motherId") int motherId,
            @PathVariable("reminderId") int reminderId,
            @RequestParam String status) {
        Optional<Reminder> opt = reminderRepository.findById(reminderId);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Reminder not found");
        }
        Reminder rem = opt.get();
        rem.setStatus(status);
        reminderRepository.save(rem);
        return ResponseEntity.ok(Map.of("success", true, "status", status));
    }
}
