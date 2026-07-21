# Vedanta Learning App Prototype

## 1. Purpose

Create a frontend-only prototype for a Vedanta learning application.

The application is for a social organization that teaches Vedanta through multiple schools. Each school conducts courses for different batches. Classes may be attended in person or watched online through embedded YouTube videos.

This prototype is intended to validate:

- User experience
- Mobile usability for students
- Desktop usability for administrators and Gurus
- Navigation
- Page structure
- Accessibility
- Core workflows
- Reusable components

Do not build a real backend at this stage.

Use mock data and mock APIs.

---

## 2. Technology Stack

Use the following stack:

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- TanStack Query
- Zustand
- React Hook Form
- Zod
- Storybook
- MSW for mock APIs

Additional requirements:

- Use strict TypeScript
- Use reusable components
- Keep the code modular and easy to extend
- Use responsive layouts
- Use accessible HTML and keyboard-friendly controls
- Avoid unnecessary dependencies
- Do not create a real backend
- Do not connect to a real database
- Do not use real authentication
- Simulate login and role-based access using mock data

---

## 3. Application Context

The organization has multiple Vedanta schools.

The content hierarchy is:

```text
School
  └── Batch
       └── Course / Text / Book
            └── Classes
```

Definitions:

- **School**: A Vedanta teaching school
- **Batch**: A group of students enrolled for a defined period
- **Course / Text / Book**: A Vedanta scripture, book, or subject taught within a batch
- **Class**: A single teaching session, normally represented by an embedded YouTube video

Course duration may range from one year to four years.

Classes may be:

- Attended in person
- Watched online later
- Live-streamed through YouTube and later added as an unlisted video

For the prototype, use unlisted YouTube videos embedded through an iframe.

Store and use YouTube video IDs in mock data. Do not store full iframe HTML.

---

## 4. User Roles

The prototype must support three roles:

1. Student
2. Guru
3. Admin

Use a mock role selector or mock login accounts to demonstrate each role.

---

## 5. Access Rules

### Student Access

- A student is created by the Admin.
- A student is mapped to one batch.
- A student can view all courses under the assigned batch.
- A student can view all classes under those courses.
- A student must not see another batch's courses.
- A student can view public questions and answers.
- A student can view private questions raised by that student.

### Guru Access

- A Guru is assigned to a school.
- For the MVP, allow one active Guru per school.
- Design the data model so multiple Gurus can be supported later.
- A Guru can view all batches, courses, classes, and students within the assigned school.
- A Guru can view completion and attendance information.
- A Guru can answer and moderate questions.

### Admin Access

- An Admin can manage all schools, batches, courses, classes, students, Gurus, and mappings.
- An Admin can view all reports and Q&A records.
- An Admin can manage YouTube video references.
- An Admin can create a new course using existing old videos.

---

## 6. Student User Experience

The student application will be used mainly on mobile devices.

Approximately 95% of student usage will be on mobile.

The student age group may range from 15 years to over 70 years.

The student interface must therefore be:

- Bright
- Clear
- Calm
- Easy to understand
- Easy to operate with one hand
- Suitable for older users
- Free from clutter
- Consistent across screens

### Student UI Requirements

- Mobile-first design
- Large touch targets
- Minimum touch target size of approximately 44 x 44 pixels
- Large, readable text
- Strong contrast
- Clear labels
- Simple icons with text labels
- Avoid icon-only actions for important functions
- Avoid hidden gestures
- Avoid dense tables
- Avoid small dropdowns
- Avoid excessive animation
- Avoid horizontal scrolling
- Avoid complex filters
- Use clear Back navigation
- Use large primary buttons
- Use simple cards and stacked layouts
- Keep primary actions near the bottom or within easy thumb reach
- Use confirmation messages after important actions
- Use plain language
- Minimize the number of steps for common tasks

Use a bright, traditional, respectful visual tone appropriate for a Vedanta learning organization.

Do not use flashy, overly modern, gaming-style, or social-media-style visuals.

Do not copy branding from any existing application.

Use placeholder branding such as:

- Application name: **Vedanta Learning**
- Organization name: **Vedanta Study Centre**

---

## 7. Student Features

### 7.1 Student Login

Create a simple mock login screen.

Include:

- Email or mobile number
- Password
- Show password
- Remember me
- Login button
- Forgot password
- Help/contact support link

Provide mock student, Guru, and Admin accounts for testing.

---

### 7.2 Student Home

The student home screen should show:

- Welcome message
- Assigned school
- Assigned batch
- Overall completion percentage
- Continue Learning card
- Courses in the student's batch
- Pending classes
- Recent classes
- Latest public Q&A
- Simple bottom navigation

Suggested bottom navigation:

- Home
- Courses
- Q&A
- Profile

---

### 7.3 Course List

Show all courses available in the student's assigned batch.

Each course card should show:

- Course title
- Text or book name
- Course image or placeholder
- Total number of classes
- Completed classes
- Completion percentage
- Continue button
- Course status

Possible statuses:

- Not Started
- In Progress
- Completed

---

### 7.4 Course Details

Show:

- Course title
- School
- Batch
- Course description
- Progress percentage
- Number of completed classes
- Number of pending classes
- Ordered class list

Each class row or card should show:

- Class number
- Class title
- Class date
- Duration
- Status
- Play button

Class statuses:

- Not Started
- Watched
- Attended in Person

---

### 7.5 Class Video Screen

This is one of the most important student screens.

Include:

- Course name
- Class title
- Class number
- Class date
- Embedded YouTube video
- Full-screen option
- Previous class button
- Next class button
- Mark as Watched button
- Mark as Attended in Person button
- Ask a Doubt button
- Existing public questions related to the class
- Student's own questions related to the class

Use a responsive YouTube iframe.

Use the privacy-enhanced YouTube embed domain where practical:

```text
https://www.youtube-nocookie.com/embed/{videoId}
```

For the prototype, mock video IDs may be used.

Do not autoplay videos.

The student should have only one active completion status for a class:

- Not Started
- Watched
- Attended in Person

If a student changes the status, show a simple confirmation message.

---

### 7.6 Ask a Class-Specific Doubt

The student can raise a doubt from a class screen.

The form should contain:

- Read-only class title
- Read-only course title
- Question field
- Submit button
- Cancel button

Validation:

- Question is required
- Provide a reasonable minimum and maximum character length
- Show simple error messages

After submission, show the question under the student's questions.

---

### 7.7 General Q&A

Create a separate General Q&A page.

Students can:

- Ask a general question
- View public questions and answers
- View their own questions
- Filter by:
  - All Public
  - My Questions
  - Open
  - Answered

Each question card should show:

- Question
- Asked date
- Status
- Guru answer, when available
- Public or Private label
- Related class, when applicable

Keep mobile filtering simple. Use chips or segmented controls rather than complex dropdowns.

---

### 7.8 Student Profile

Include:

- Student name
- Profile image placeholder
- School
- Batch
- Email
- Mobile number
- Change password
- Help
- Logout

Keep profile editing limited in the prototype.

---

## 8. Guru Features

The Guru primarily uses a laptop or tablet, but the interface must remain responsive.

A Guru is assigned to a school.

For the MVP:

- One active Guru per school
- Data structure should allow multiple Gurus later

### 8.1 Guru Dashboard

Show:

- Assigned school
- Total batches
- Total students
- Total courses
- Average completion percentage
- Attendance summary
- Pending questions
- Recently answered questions
- Students requiring attention

Use simple cards and clear charts.

Do not overload the dashboard.

---

### 8.2 Student Progress

Allow the Guru to view:

- Students in the assigned school
- Student name
- Batch
- Course completion percentage
- Total classes
- Watched classes
- Attended in-person classes
- Pending classes
- Last activity date

Provide filters for:

- Batch
- Course
- Completion status

Allow opening a student progress detail page.

---

### 8.3 Student Progress Detail

Show:

- Student profile summary
- School
- Batch
- Overall completion
- Course-wise progress
- Class-wise status
- Watched count
- Attended in-person count
- Pending count

Class status values:

- Not Started
- Watched
- Attended in Person

---

### 8.4 Guru Q&A Inbox

Create a unified Q&A inbox.

Include:

- Class-specific doubts
- General questions
- Pending questions
- Answered questions
- Closed questions

Allow the Guru to:

- View the question
- View student details
- View class, course, batch, and school context
- Answer the question
- Edit the student's question
- Delete the question
- Mark the question as Public
- Mark the question as Private
- Change status
- Close or reopen the question

Suggested statuses:

- Open
- Answered
- Closed

For the prototype, show confirmation dialogs before deleting.

When marked Public, the question and Guru answer should become visible to students.

---

## 9. Admin Features

The Admin primarily uses a laptop or desktop.

Use a responsive desktop layout with:

- Left sidebar
- Top header
- Breadcrumbs
- Search
- Clear page titles
- Tables for management screens
- Drawer or modal forms where appropriate

### 9.1 Admin Dashboard

Show:

- Total schools
- Total batches
- Total courses
- Total classes
- Total students
- Total Gurus
- Active students
- Average completion
- Pending questions
- Recent activity

---

### 9.2 School Management

Provide:

- School list
- Add school
- Edit school
- Activate/deactivate school
- View school details

School fields:

- School name
- Short name
- Description
- Location
- Contact details
- Status

---

### 9.3 Batch Management

Each batch belongs to a school.

Provide:

- Batch list
- Add batch
- Edit batch
- Activate/deactivate batch
- View batch details

Batch fields:

- Batch name
- School
- Start year
- End year
- Start date
- End date
- Description
- Status

---

### 9.4 Course Management

Each course belongs to a batch.

A course represents a Text, Book, or subject.

Provide:

- Course list
- Add course
- Edit course
- Archive course
- Publish/unpublish course
- Reorder courses
- View course details
- Create a new course using old videos

Course fields:

- Course title
- Text or book name
- School
- Batch
- Description
- Duration
- Display order
- Cover image placeholder
- Status

When creating a new course using old videos:

- Allow selecting videos from an existing class/video library
- Allow selecting multiple videos
- Allow changing sequence
- Allow changing class title
- Do not duplicate the underlying video record unless necessary

---

### 9.5 Class Management

Each class belongs to a course.

Provide:

- Class list
- Add class
- Edit class
- Delete class
- Publish/unpublish class
- Reorder classes
- Preview video

Class fields:

- Class number
- Class title
- Course
- Class date
- Description
- YouTube video ID
- Duration
- Display order
- Status

---

### 9.6 Video Library

Create a reusable video library.

Video fields:

- Video title
- YouTube video ID
- Thumbnail
- Duration
- Original class date
- Description
- Usage count
- Status

Allow the Admin to:

- Add video
- Edit video
- Preview video
- Reuse video in more than one course
- View where a video is used

---

### 9.7 Student Management

Provide:

- Student list
- Add student
- Edit student
- Activate/deactivate student
- Reset password
- Map student to batch
- View student progress

Student fields:

- Full name
- Email
- Mobile number
- Date of birth, optional
- School
- Batch
- Status

For the prototype, a student belongs to one active batch.

---

### 9.8 Guru Management

Provide:

- Guru list
- Add Guru
- Edit Guru
- Activate/deactivate Guru
- Assign Guru to school

Guru fields:

- Full name
- Email
- Mobile number
- School
- Status

Enforce the MVP rule in mock validation:

- Only one active Guru per school

However, structure mock data to allow multiple Gurus later.

---

### 9.9 Q&A Administration

The Admin can:

- View all questions
- View class-specific questions
- View general questions
- Edit questions
- Delete questions
- Mark Public or Private
- Change status
- View answer
- Moderate inappropriate or duplicate content

The Admin does not normally answer questions.

---

### 9.10 Reports

Create prototype report screens for:

- Student completion by school
- Student completion by batch
- Student completion by course
- Class-wise completion
- Watched versus attended in person
- Pending students
- Q&A status summary
- Pending Guru responses

Use mock charts and tables.

---

## 10. Data Model for Mock APIs

Create TypeScript types and mock data for at least the following entities:

- User
- Role
- School
- Batch
- Course
- Class
- Video
- StudentBatchMapping
- GuruSchoolMapping
- StudentClassProgress
- Question
- Answer
- AuditRecord

Suggested role values:

```ts
type UserRole = "STUDENT" | "GURU" | "ADMIN";
```

Suggested class progress values:

```ts
type ClassProgressStatus =
  | "NOT_STARTED"
  | "WATCHED"
  | "ATTENDED_IN_PERSON";
```

Suggested question types:

```ts
type QuestionType = "CLASS_SPECIFIC" | "GENERAL";
```

Suggested question visibility:

```ts
type QuestionVisibility = "PRIVATE" | "PUBLIC";
```

Suggested question statuses:

```ts
type QuestionStatus = "OPEN" | "ANSWERED" | "CLOSED";
```

---

## 11. Mock API Requirements

Use MSW to create mock APIs for:

- Login
- Current user
- Schools
- Batches
- Courses
- Classes
- Videos
- Students
- Gurus
- Student progress
- Questions
- Answers
- Dashboard summaries
- Reports

Simulate:

- Loading states
- Empty states
- Error states
- Success messages
- Form validation
- Role-based access
- Unauthorized access

Use TanStack Query for server-state simulation.

Use Zustand only for lightweight client state such as:

- Logged-in mock user
- Selected role
- Navigation state
- UI preferences

Do not duplicate server state in Zustand.

---

## 12. Required Screens

Create at least the following screens.

### Shared

1. Login
2. Forgot Password
3. Change Password
4. Unauthorized
5. Not Found

### Student

6. Student Home
7. Course List
8. Course Details
9. Class Video
10. Ask Class Doubt
11. General Q&A
12. Question Details
13. Student Profile

### Guru

14. Guru Dashboard
15. Student Progress List
16. Student Progress Details
17. Guru Q&A Inbox
18. Guru Question Details
19. Guru Answer Form

### Admin

20. Admin Dashboard
21. School List
22. School Form
23. Batch List
24. Batch Form
25. Course List
26. Course Form
27. Course Details
28. Create Course from Existing Videos
29. Class List
30. Class Form
31. Video Library
32. Student List
33. Student Form
34. Student Batch Mapping
35. Guru List
36. Guru Form
37. Guru School Mapping
38. Admin Q&A Management
39. Reports
40. Audit Activity

---

## 13. Navigation

### Student Navigation

Use mobile bottom navigation:

- Home
- Courses
- Q&A
- Profile

Avoid sidebars for the student mobile experience.

### Guru Navigation

Use a responsive sidebar or top navigation:

- Dashboard
- Students
- Progress
- Q&A
- Profile

### Admin Navigation

Use a desktop sidebar:

- Dashboard
- Schools
- Batches
- Courses
- Classes
- Videos
- Students
- Gurus
- Q&A
- Reports
- Audit
- Settings

---

## 14. Accessibility

The prototype must account for elderly users.

Follow these principles:

- Use readable font sizes
- Use sufficient line height
- Use strong contrast
- Do not rely on color alone
- Add labels to icons
- Use visible focus indicators
- Support keyboard navigation
- Add accessible names to controls
- Use semantic HTML
- Use form labels
- Show errors near fields
- Avoid very light gray text
- Avoid low-contrast borders
- Avoid small secondary text
- Avoid long paragraphs on mobile
- Use confirmation dialogs for destructive actions

Provide a font size preference in the student profile or application header:

- Standard
- Large

For the prototype, this preference may be stored locally.

---

## 15. Visual Direction

Use a clean and respectful visual style.

Suggested characteristics:

- Bright background
- Warm neutral tones
- Clear cards
- Spacious layouts
- Gentle accent colors
- Strong typography
- Minimal decorative elements
- Traditional and calm presentation
- Consistent visual hierarchy

Avoid:

- Dark default theme
- Neon colors
- Excessive gradients
- Glassmorphism
- Small text
- Crowded dashboards
- Complex animations
- Unnecessary badges
- Social-media-style feeds

The default theme should be light.

---

## 16. Responsive Testing Targets

Ensure the prototype works at these widths:

### Student Mobile

- 360 px
- 375 px
- 390 px
- 412 px
- 430 px

### Tablet

- 768 px
- 820 px

### Laptop and Desktop

- 1024 px
- 1280 px
- 1440 px

The student flow must be tested primarily at mobile widths.

The Admin and Guru flows must be tested primarily at laptop widths.

---

## 17. Prototype Data

Create realistic mock data for:

- 5 schools
- At least 2 batches per school
- At least 3 courses per batch
- At least 8 classes per course
- At least 30 students
- At least 5 Gurus
- At least 20 questions
- Public and private questions
- Open, answered, and closed questions
- Different completion percentages
- Different class statuses

Use Vedanta-related placeholder course names such as:

- Bhagavad Gita
- Tattva Bodha
- Upadesa Sara
- Atma Bodha
- Vivekachudamani
- Kena Upanishad
- Katha Upanishad

Use respectful and realistic placeholder content.

Do not use copyrighted full text from books.

---

## 18. Storybook

Create Storybook stories for important reusable components:

- App Header
- Mobile Bottom Navigation
- Desktop Sidebar
- Course Card
- Class Card
- Progress Indicator
- Status Badge
- YouTube Player
- Question Card
- Answer Card
- Empty State
- Error State
- Confirmation Dialog
- Student Summary Card
- Dashboard Metric Card

Include mobile and desktop variants where relevant.

---

## 19. Validation Rules

Use React Hook Form and Zod.

Add validation for:

- Login
- Student form
- Guru form
- School form
- Batch form
- Course form
- Class form
- Ask Question form
- Answer form

Examples:

- Required fields
- Valid email format
- Valid mobile number format
- YouTube video ID required
- End date must not be before start date
- Question cannot be blank
- One active Guru per school for MVP
- Student must be assigned to one active batch

---

## 20. Prototype Behaviour

The prototype should demonstrate complete user flows.

### Student Flow

1. Login as Student
2. View assigned batch
3. Open a course
4. Open a class
5. Watch embedded video
6. Mark as Watched
7. Change to Attended in Person
8. Raise a class-specific doubt
9. View Guru answer
10. Open General Q&A
11. Ask a general question
12. View public questions

### Guru Flow

1. Login as Guru
2. View assigned school
3. View student completion
4. View attendance
5. Open pending question
6. Edit question
7. Answer question
8. Mark as Public
9. Close question

### Admin Flow

1. Login as Admin
2. Create school
3. Create batch
4. Create course
5. Add classes
6. Add YouTube video IDs
7. Create student
8. Map student to batch
9. Create Guru
10. Assign Guru to school
11. Create a new course using existing old videos
12. View reports
13. Moderate Q&A

---

## 21. Out of Scope for This Prototype

Do not implement:

- Real backend
- Real database
- Real authentication
- Payment
- Fees
- Donations
- Certificates
- Exams
- Assessments
- Live chat
- Video conferencing
- YouTube API integration
- Uploading videos to YouTube
- Real email or SMS
- Push notifications
- Offline video download
- DRM
- Multiple language support
- Native mobile application
- Advanced analytics
- AI-based Q&A
- Guru assignment at course or class level
- Multiple active batches per student

Do not add features outside this scope.

---

## 22. Project Structure

Use a clean structure similar to:

```text
src/
  app/
  components/
    shared/
    student/
    guru/
    admin/
  features/
    auth/
    schools/
    batches/
    courses/
    classes/
    videos/
    students/
    gurus/
    progress/
    questions/
    reports/
  hooks/
  lib/
  mocks/
    data/
    handlers/
  schemas/
  stores/
  types/
  utils/
```

Use route groups where helpful.

---

## 23. Development Expectations

- Generate the complete prototype
- Use reusable components
- Use mock APIs through MSW
- Include realistic loading and empty states
- Include error handling
- Include responsive navigation
- Include role-based route protection simulation
- Include testable mock login accounts
- Include a clear README with run instructions
- Ensure the project starts successfully
- Ensure there are no TypeScript errors
- Ensure there are no broken routes
- Ensure the student mobile screens are usable at 360 px width
- Ensure the Admin and Guru screens are usable at 1024 px width

---

## 24. Mock Login Accounts

Use the following mock accounts:

```text
Student
Email: student@example.com
Password: password

Guru
Email: guru@example.com
Password: password

Admin
Email: admin@example.com
Password: password
```

These are prototype-only credentials.

---

## 25. Final Output

Create a working frontend prototype that can be run locally.

The final prototype must allow switching between Student, Guru, and Admin experiences through mock login.

Prioritize:

1. Student mobile usability
2. Accessibility for elderly users
3. Clear role separation
4. Simple navigation
5. Accurate batch-based access
6. Completion and attendance tracking
7. Q&A workflows
8. Reusable course and video structure
9. Clean Admin management screens
10. Future support for multiple Gurus without redesigning the core data model

Do not add unnecessary modules or features.
