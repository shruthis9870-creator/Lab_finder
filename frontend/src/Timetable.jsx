import { useEffect, useMemo, useState } from "react";
import "./Timetable.css";
import {
  fetchAllSchedules,
  fetchLaboratories,
  WEEKDAYS,
} from "./services/labService";
import { formatTimeShort } from "./utils/time";

function Timetable() {
  const [schedules, setSchedules] = useState([]);
  const [laboratories, setLaboratories] = useState([]);
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadTimetable() {
      setLoading(true);
      setError("");
      try {
        const [scheduleData, labData] = await Promise.all([
          fetchAllSchedules(),
          fetchLaboratories(),
        ]);
        if (!ignore) {
          setSchedules(scheduleData);
          setLaboratories(labData);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Unable to load timetable from Supabase.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadTimetable();
    return () => {
      ignore = true;
    };
  }, [reloadCount]);

  const labLookup = useMemo(
    () => new Map(laboratories.map((lab) => [lab.id, lab])),
    [laboratories]
  );

  const workingDaysCount = useMemo(
    () => new Set(schedules.map((item) => item.weekday)).size,
    [schedules]
  );

  const daySchedule = useMemo(
    () =>
      schedules
        .filter((item) => item.weekday === selectedDay)
        .sort((a, b) => a.start_time.localeCompare(b.start_time)),
    [schedules, selectedDay]
  );

  return (
    <div className="timetable-page">
      <div className="timetable-heading">
        <div>
          <p className="timetable-subtitle">LAB MANAGEMENT</p>
          <h1>Weekly Timetable</h1>
          <p>View laboratory schedules and occupied time slots from Supabase.</p>
        </div>
        <div className="week-badge">MON - SUN</div>
      </div>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setReloadCount((count) => count + 1)}
          >
            Retry
          </button>
        </div>
      )}

      <div className="timetable-stats">
        <div className="timetable-stat">
          <span>Total Sessions</span>
          <h2>{loading ? "—" : schedules.length}</h2>
        </div>
        <div className="timetable-stat">
          <span>Laboratories</span>
          <h2>{loading ? "—" : laboratories.length}</h2>
        </div>
        <div className="timetable-stat">
          <span>Working Days</span>
          <h2>{loading ? "—" : workingDaysCount}</h2>
        </div>
      </div>

      <div className="day-selector">
        {WEEKDAYS.map((day) => (
          <button
            key={day}
            type="button"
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
            <h2>{selectedDay}&apos;s Schedule</h2>
            <p>{daySchedule.length} scheduled sessions</p>
          </div>
          <span className="occupied-label">● Occupied</span>
        </div>

        {loading ? (
          <div className="empty-schedule">
            <h3>Loading timetable...</h3>
            <p>Fetching weekly sessions from Supabase.</p>
          </div>
        ) : daySchedule.length > 0 ? (
          <div className="session-list">
            {daySchedule.map((item) => {
              const lab = labLookup.get(item.lab_id);
              const metaParts = [item.course_code, item.batch].filter(Boolean);
              return (
                <div className="session-card" key={item.id}>
                  <div className="session-time">
                    <strong>{formatTimeShort(item.start_time)}</strong>
                    <span>to {formatTimeShort(item.end_time)}</span>
                  </div>

                  <div className="session-info">
                    <span className="lab-tag">
                      {item.lab_id}
                      {lab ? ` · ${lab.name}` : ""}
                    </span>
                    <h3>{item.subject_name || item.course_code || "Scheduled Session"}</h3>
                    {metaParts.length > 0 && <p>{metaParts.join(" · ")}</p>}
                    <p>Instructor: {item.instructor || "TBA"}</p>
                  </div>

                  <span className="session-status">Occupied</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-schedule">
            <h3>No scheduled sessions</h3>
            <p>There are no timetable entries for {selectedDay}.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Timetable;
