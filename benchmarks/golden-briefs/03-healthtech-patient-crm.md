# Golden Brief 03: Patient Appointment CRM (HealthTech)

## 📌 Task Passport
- **Domain:** Healthcare services, doctor appointment scheduling.
- **Interface Mode:** `Operate` (clinician schedule panel).
- **Design Archetype:** *Swiss Minimalist* (high contrast, clean layout, calm palette).
- **Target Audience:** Clinic administrators, general practitioners, and specialists.

---

## 🎯 Product Goal
Enable error-free patient booking and doctor schedule management without double-bookings.
Offer: "Intuitive appointment grid with automatic slot conflict prevention."

---

## 🏛️ Architecture and Data Requirements
1. **Personal data security:**
   - Mask patient full names and phone numbers in application logs.
   - Isolate clinic branches using PostgreSQL Row Level Security (RLS).
2. **Concurrent booking:**
   - Prevent double-booking on one slot using a transaction and uniqueness check on `slot_time`.
3. **Errors and validation:**
   - Return slot overlap errors with status `409 Conflict` (RFC 7807).

---

## 🖥️ UI Requirements
1. **Schedule grid:**
   - Display a calendar grid with 15-minute and 30-minute slots.
   - Show clear status badges: Available, Booked, Confirmed, Completed.
2. **Tablet touch screens (iPad / Android):**
   - Clinicians use tablets often. Make every slot and button strictly >= 44x44px.
   - Forbid hover states that block touch events.
3. **Four screen states:**
   - Build screens for day loading, empty schedule, and server connection failure.

---

## ✅ Acceptance Criteria
- [ ] Pass `live-dom-audit.mjs` with 0 errors at 768px and 1024px widths.
- [ ] Keep font size at least 16px on all form inputs.
- [ ] Ship zero `// TODO` stubs and zero fake patient names.
