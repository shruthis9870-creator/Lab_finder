
import React, { useState } from "react";
import "./Timetable.css";

const schedule = [
  { lab: "LAB01", day: "Monday", start: "09:00", end: "10:00", subject: "C Programming", code: "CS101", instructor: "Mr. Rahul", batch: "CSE-A" },
  { lab: "LAB01", day: "Tuesday", start: "10:00", end: "11:00", subject: "Data Structures", code: "CS102", instructor: "Ms. Priya", batch: "CSE-B" },
  { lab: "LAB02", day: "Monday", start: "10:00", end: "11:00", subject: "Python Programming", code: "CS103", instructor: "Ms. Anjali", batch: "CSE-A" },
  { lab: "LAB02", day: "Wednesday", start: "09:00", end: "10:00", subject: "DBMS Lab", code: "CS104", instructor: "Mr. Kiran", batch: "CSE-B" },
  { lab: "LAB03", day: "Monday", start: "11:00", end: "12:00", subject: "Artificial Intelligence", code: "AI201", instructor: "Ms. Neha", batch: "AIML-A" },
  { lab: "LAB03", day: "Thursday", start: "10:00", end: "11:00", subject: "Machine Learning", code: "ML202", instructor: "Mr. Arjun", batch: "AIML-B" },
  { lab: "LAB04", day: "Tuesday", start: "09:00", end: "10:00", subject: "Java Programming", code: "CS105", instructor: "Mr. Rahul", batch: "CSE-A" },
  { lab: "LAB04", day: "Friday", start: "11:00", end: "12:00", subject: "Web Development", code: "CS106", instructor: "Ms. Priya", batch: "CSE-B" },
  { lab: "LAB05", day: "Wednesday", start: "10:00", end: "11:00", subject: "Digital Electronics", code: "EC201", instructor: "Mr. Amit", batch: "ECE-A" },
  { lab: "LAB05", day: "Thursday", start: "09:00", end: "10:00", subject: "Circuit Design", code: "EC202", instructor: "Ms. Riya", batch: "ECE-B" },
  { lab: "LAB06", day: "Friday", start: "09:00", end: "10:00", subject: "Data Analytics", code: "DS201", instructor: "Ms. Anjali", batch: "AIML-A" },
  { lab: "LAB06", day: "Saturday", start: "10:00", end: "11:00", subject: "Data Science", code: "DS202", instructor: "Mr. Kiran", batch: "AIML-B" }
];

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function Timetable() {
  const [selectedDay, setSelectedDay] = useState("Monday");

  const daySchedule = schedule
    .filter((item) => item.day === selectedDay)
    .sort((a, b) => a.start.localeCompare(b.start));

  return (
    <div className="timetable-page">
      <div className="timetable-heading">
        <div>
          <p className="timetable-subtitle">LAB MANAGEMENT</p>
          <h1>Weekly Timetable</h1>
          <p>View laboratory schedules and occupied time slots.</p>
        </div>
        <div className="week-badge">MON - SAT</div>
      </div>

      <div className="timetable-stats">
        <div className="timetable-stat">
          <span>Total Sessions</span>
          <h2>12</h2>
        </div>
        <div className="timetable-stat">
          <span>Laboratories</span>
          <h2>6</h2>
        </div>
        <div className="timetable-stat">
          <span>Working Days</span>
          <h2>6</h2>
        </div>
      </div>

      <div className="day-selector">
        {days.map((day) => (
          <button
            key={day}
            className={selectedDay === day ? "day-btn active-day" : "day-btn"}
            onClick={() => setSelectedDay(day)}
          >
            {day}
          </button>
        ))}
      </div>

      <div className="schedule-section">
        <div className="schedule-title">
          <div>
            <h2>{selectedDay}'s Schedule</h2>
            <p>{daySchedule.length} scheduled sessions</p>
          </div>
          <span className="occupied-label">● Occupied</span>
        </div>

        {daySchedule.length > 0 ? (
          <div className="session-list">
            {daySchedule.map((item, index) => (
              <div className="session-card" key={`${item.lab}-${item.start}`}>
                <div className="session-time">
                  <strong>{item.start}</strong>
                  <span>to {item.end}</span>
                </div>

                <div className="session-info">
                  <span className="lab-tag">{item.lab}</span>
                  <h3>{item.subject}</h3>
                  <p>{item.code} · {item.batch}</p>
                  <p>Instructor: {item.instructor}</p>
                </div>

                <span className="session-status">Occupied</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-schedule">
            <h3>No scheduled sessions</h3>
            <p>There are no timetable entries for {selectedDay} in the sample data.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Timetable;
