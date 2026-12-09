# LabSlot – Laboratory Availability Finder

## Project Description

LabSlot is a web-based Laboratory Availability Finder designed to help students and faculty easily identify laboratories that are available on a selected day and time.

In many colleges, students and faculty need to manually check laboratory timetables to find an available lab. This process can be time-consuming and confusing.

LabSlot aims to simplify this process by displaying laboratory details, weekly schedules, and availability status in one place. Users can select a weekday and time range, and the application checks the stored schedules to identify available and occupied laboratories.

## Objectives

- Make laboratory availability information easy to access.
- Reduce manual checking of laboratory timetables.
- Display available and occupied laboratories clearly.
- Store laboratory and schedule information centrally.
- Provide a simple and user-friendly interface.

## Key Features

- **Dashboard:** Displays laboratory information and availability summaries.
- **Search and Filters:** Helps users find laboratories using day and time selections.
- **Availability Checker:** Checks schedule conflicts to identify available laboratories.
- **Lab Status Cards:** Displays laboratory names, locations, and availability status.
- **Weekly Timetable:** Displays scheduled laboratory sessions.

## Technology Stack

- Frontend: React.js, HTML, CSS
- Programming Language: JavaScript
- Database: Supabase PostgreSQL
- Version Control: Git and GitHub
- Code Editor: Visual Studio Code
- Deployment: Vercel

## Database

The project uses Supabase PostgreSQL to store laboratory details and weekly schedule records.

The database contains two main tables:

- `laboratories` – Stores laboratory information.
- `lab_schedules` – Stores weekly laboratory schedules.

The application uses these records to check schedule conflicts and determine laboratory availability.

## Project Scope

The first version uses six sample laboratories and sample weekly schedules. It is a prototype and does not require actual university timetable integration, real-time occupancy sensors, or online laboratory reservations.

## Future Enhancements

- Faculty or coordinator login.
- Integration with the university's actual timetable.
- Real-time laboratory occupancy updates.
- Laboratory booking functionality.
- Notifications when a laboratory becomes available.
## Installation and Setup

Follow these steps to run the project locally.

### Prerequisites

- Node.js
- npm
- Visual Studio Code

### Steps to Run

1. Clone the repository:

   ```bash
   git clone https://github.com/shruthis9870-creator/Lab_finder.git
   ```

2. Navigate to the frontend folder:

   ```bash
   cd Lab_finder/frontend
   ```

3. Install the dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in the terminal (usually `http://localhost:5173/`).

### Build the Project

To create a production build, run:

```bash
npm run build
```
## Backend Setup

The backend is built using Node.js and Express.js. It uses the Supabase JavaScript client to communicate with the database.

### Steps to Run the Backend

1. Open a new terminal.
2. Navigate to the backend folder:

   ```bash
   cd Lab_finder/backend
   ```

3. Install backend dependencies:

   ```bash
   npm install
   ```

4. Configure the environment variables in a `.env` file:

   ```env
   PORT=5000
   CORS_ORIGIN=http://localhost:5173
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
   ```

5. Start the backend development server:

   ```bash
   npm run dev
   ```

**Note:** Replace the placeholder values with your actual Supabase project credentials. Never upload secret keys or your `.env` file to GitHub.