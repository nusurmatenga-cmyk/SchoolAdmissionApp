# MAT AEMS Application

MAT AEMS manages school applications from intake setup through assessment, admission offers, fee recording, and enrollment. This folder contains the React Native mobile application, its PHP API, and its database schema.

## Architecture

```text
React Native / Expo app
        |
        | JSON over HTTP
        v
schoolAdmissionApp/backend/api (PHP)
        |
        | PDO / MySQL
        v
school_admission_db
```

The separate `schoolAdmissionWeb` folder contains its own React client, PHP API copy, and schema copy. Both API configurations point to the same `school_admission_db`, so changes made through either frontend are visible in the other. The code copies are independent; synchronize backend and schema changes between them manually.

## Requirements

- XAMPP with Apache and MySQL/MariaDB.
- PHP with PDO and the PDO MySQL extension enabled.
- Node.js and npm for the Expo client.
- The mobile device and development computer on the same network when using Expo Go.

The API connection defaults in `backend/config/database.php` are host `127.0.0.1`, database `school_admission_db`, user `root`, an empty password, and port `3306`. Change the database connection in both app folders if your local MySQL setup uses different credentials.

## Database Setup

1. Start MySQL in XAMPP.
2. If the database has not been created, import `database/schema.sql` once using phpMyAdmin, or from the workspace root run:

   ```powershell
   mysql -u root -e "source schoolAdmissionApp/database/schema.sql"
   ```

3. Keep the two schema files synchronized. Because both copies create/use the same database, do not import a second schema just because you are setting up the web app.

The schema defines 14 InnoDB tables: `terms`, `classes`, `intakes`, `intake_vacancies`, `applicants`, `applicant_parents`, `application_documents`, `entrance_assessments`, `admission_offers`, `admission_payments`, `enrolled_students`, `waiting_list`, `users`, and `audit_log`.

## Start the API

1. Start Apache and MySQL in the XAMPP Control Panel.
2. From a browser, check the API index at:

   ```text
   http://localhost/<xampp-project-folder>/schoolAdmissionApp/backend/index.php
   ```

   Replace `<xampp-project-folder>` with the directory name under `htdocs`, URL-encoding spaces. For example, a folder named `School Admission matenga` uses `School%20Admission%20matenga` in the URL.
3. The index should return JSON showing the API status, database name, and available endpoints. A database connection error means MySQL is stopped, the schema has not been imported, or `backend/config/database.php` needs different credentials.

The API is organized as one PHP endpoint per resource in `backend/api/`:

| Endpoint | Responsibility |
| --- | --- |
| `login.php` | Login, staff registration, and password recovery |
| `dashboard.php` | Application, admissions, payment, staff, and capacity summaries |
| `terms.php` | Academic terms and current-term selection |
| `classes.php` | Class, stream, level, teacher, and capacity setup |
| `intakes.php` | Application cycles and intake status |
| `vacancies.php` | Seat allocations by intake and class |
| `applicants.php` | Applicant records, search, status, and applicant detail relations |
| `parents.php` | Parent and guardian records |
| `documents.php` | Application document metadata and verification |
| `assessments.php` | Entrance assessment records and scores |
| `offers.php` | Admission offers and applicant responses |
| `payments.php` | Fee payments and receipt numbers |
| `enrolled_students.php` / `enrollment.php` | Enrollment records and eligibility checks |
| `waiting_list.php` | Waiting-list positions and status |
| `users.php` | Staff accounts, roles, and active state |
| `audit_log.php` | Audit history |

## Start the Mobile App

From the workspace root:

```powershell
cd schoolAdmissionApp/frontend
npm install
npm start
```

Expo starts a development server. Open the app in an emulator or scan the Expo QR code with Expo Go. To run the app in a browser, use `npm run web` or press `w` in the Expo terminal.

### Configure the API URL

The mobile app must be able to reach Apache. Tap the server/network settings control in the app and set the API base URL to:

```text
http://<host-or-lan-ip>/<xampp-project-folder>/schoolAdmissionApp/backend/api
```

Use `localhost` when the browser/emulator runs on the same computer. For a physical phone, use the computer's LAN IP and ensure both devices are on the same Wi-Fi. URL-encode spaces in the project folder. Save the URL and use the built-in connection test. The app remembers the URL on that device.

The API client in `frontend/services/api.js` has automatic host detection and fallback URLs, but a custom XAMPP folder name or changing LAN address may require entering the URL above in Server Settings.

## Sign-In and Roles

The login screen accepts either a username or email address. The seeded development accounts use password `admin123`:

| Username | Role | Purpose |
| --- | --- | --- |
| `admin` | Administrator | Staff accounts, audit trail, academic setup, and oversight |
| `registrar` | Registrar | Applicant records and the admissions workflow |
| `headteacher` | Head Teacher | Offers, enrollment, waiting list, capacity, and operational oversight |
| `assessor` | Assessor | Applicant assessment and screening |
| `student` | Student | Student portal for the linked applicant record |

Change seeded passwords before using the system with real applicant information. The login endpoint also supports staff registration and password recovery.

## Admissions Workflow

1. Create academic terms, classes, and an intake. Set the intake status to `Open` while accepting applications.
2. Allocate class vacancies for the intake.
3. Register applicants with a name, date of birth, gender, intake, and requested class. Applicant records receive an application number and begin in `Submitted` status.
4. Review applications and shortlist candidates. Add parent/guardian details and document metadata as needed.
5. Record an entrance assessment. The API moves a candidate from `Submitted` or `Shortlisted` to `Assessed` when an assessment is saved.
6. Create an admission offer for a class with available places. The applicant/guardian response is tracked as `Pending`, `Accepted`, `Declined`, or `Expired`.
7. Record application, assessment, or admission fee payments. Receipts may be generated by the API when no receipt number is supplied.
8. Enroll a candidate after they have an accepted offer and the required admission fee. Enrollment receives an admission number and is linked to a term and class.
9. Use the waiting list when applicants need to be queued for places.

The API enforces intake windows, class vacancy limits, offer-response updates, unique application/admission/receipt numbers, enrollment prerequisites, and audit logging. Consult the corresponding endpoint before changing these rules; the database and PHP API are the source of truth.

## Mobile Screens

- **Dashboard**: admission statistics, recent activity, applicant queues, and class capacity.
- **Applicants and applicant details**: search/filter applications and review parents, documents, assessments, offers, payments, enrollment, and waiting-list data.
- **Admissions**: create offers and track applicant responses.
- **Assessments**: record and review entrance-screening results.
- **Payments**: enter and review payment receipts.
- **Enrollment and waiting list**: manage the school register and queue.
- **Classes and intakes**: set up academic structure, intake windows, and vacancy planning.
- **Users and audit log**: administrator account management and activity history.
- **Student portal**: a linked student account can view its application status and offer information.

Navigation is tailored to the signed-in role. The API and database still hold the authoritative records.

## Troubleshooting and Operations

- **API unreachable**: Start Apache, confirm the URL includes `/schoolAdmissionApp/backend/api`, and verify the host/IP and XAMPP project folder. Use Server Settings to test and save the URL.
- **Database connection error**: Start MySQL, import the schema once, and compare the credentials in each `backend/config/database.php` copy.
- **Phone cannot connect**: Use the computer's LAN IP rather than `localhost` on the phone; check that both devices share a network and that Windows Firewall permits Apache.
- **Changes appear in one UI but not the other**: Both clients use the same database. Refresh the view; check that both PHP API copies are configured for `school_admission_db`.
- **Backend/schema code changes**: Make the change in the appropriate copy and synchronize it to the other app folder. The copies are not auto-synchronized.

The current API uses broad CORS headers and the client stores the signed-in user locally. Review server-side authentication and access controls before exposing the API to the public internet.