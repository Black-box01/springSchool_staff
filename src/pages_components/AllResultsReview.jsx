import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../supabaseClient.js";
import { toast } from "react-toastify";
import Modal from "react-bootstrap/Modal";
import Spinner from "react-bootstrap/Spinner";
import { canonicalizeClasses, canonClass } from "../utils/classOptions.js";
import { getClassLevelGroup, getScoreScheme, normalizeSubjectName, isPreNurseryClass, isPreNurseryScoreSubject, normalizePreNurseryRating, preNurseryRatingLabel } from "../utils/subjectUtils.js";
import { normCls, normSub, whereClassIn } from "../utils/scope.js";
import {
  RiEyeLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
} from "react-icons/ri";

// Read-only staff counterpart to the admin review grid. Both roster and result
// queries are limited to the teacher's assigned classes; subject teachers also
// see only their assigned subject rows. Publishing stays entirely in admin.
const termKeyFor = (termLabel) => {
  const t = (termLabel || "").toLowerCase();
  if (t.includes("1st")) return "term1";
  if (t.includes("2nd")) return "term2";
  return "term3";
};

const publishKeyFor = (termLabel, resultType) =>
  `${termKeyFor(termLabel)}_${resultType === "midterm" ? "midterm" : "general"}`;

function isResultPublished(row, termLabel, resultType) {
  const key = publishKeyFor(termLabel, resultType);
  const publishState = row && row.publish_state;
  if (publishState && typeof publishState === "object" && Object.prototype.hasOwnProperty.call(publishState, key)) {
    return publishState[key] === true;
  }
  return !!(row && row.uploadResult === true);
}

const determineGrade = (total, classLevelGroup) => {
  const value = parseFloat(total) || 0;
  const level = classLevelGroup || "primary";

  if (level === "secondary") {
    if (value >= 96) return "A+";
    if (value >= 86) return "A";
    if (value >= 80) return "B+";
    if (value >= 70) return "B";
    if (value >= 66) return "C+";
    if (value >= 56) return "C";
    if (value >= 46) return "D";
    return "E";
  }

  if (value >= 80) return "A";
  if (value >= 70) return "B+";
  if (value >= 60) return "B";
  if (value >= 50) return "C";
  if (value >= 40) return "D";
  return "E";
};

const calculateMidtermGrade = (score, classLevelGroup) => {
  // Midterm scores are out of 20; grade them as a percentage so the same
  // nursery/primary bands apply to midterms and full term results.
  const value = parseFloat(score) || 0;
  const percentage = Math.max(0, Math.min(100, (value / 20) * 100));
  return determineGrade(percentage, classLevelGroup);
};

const hasScore = (value) => {
  if (value === null || value === undefined || String(value).trim() === "") return false;
  return Number.isFinite(parseFloat(value));
};

const entryHasScore = (entry, isMidterm) => {
  if (!entry) return false;
  if (isMidterm) return hasScore(entry.midtermScore) || hasScore(entry.test);
  return hasScore(entry.test) || hasScore(entry.midtermScore) || hasScore(entry.examination) || hasScore(entry.rating);
};

const num = (value) => {
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const prettySubject = (name) => {
  const value = (name || "").trim().replace(/\s+/g, " ");
  return value.charAt(0).toUpperCase() + value.slice(1);
};

const isClassTeacher = (scope, className) =>
  !!scope && (scope.classTeacherClasses || []).some((item) => normCls(item) === normCls(className));

const isAssignedClass = (scope, className) =>
  !!scope && (scope.allClasses || []).some((item) => normCls(item) === normCls(className));

// A form teacher sees the whole class. A subject teacher sees only the subjects
// assigned to them for this specific class, never another teacher's rows.
const subjectsForClass = (scope, className, subjects) => {
  if (isPreNurseryClass(className)) return subjects;
  if (!scope || scope.isGeneral || isClassTeacher(scope, className)) return subjects;
  const allowed = (scope.subjectPairs || [])
    .filter((pair) => normCls(pair.class) === normCls(className))
    .map((pair) => pair.subject);
  return subjects.filter((entry) =>
    allowed.some((subject) => normSub(subject) === normSub(entry.subjectName))
  );
};

const TERM_OPTIONS = ["1st term", "2nd term", "3rd term"];

const styles = {
  head: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, marginBottom: 12 },
  label: { fontSize: "0.78rem", fontWeight: 600, color: "#64748b", display: "block", marginBottom: 4 },
  select: { padding: "6px 10px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", minWidth: 150 },
  navBtn: { padding: "6px 10px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#f8fafc", cursor: "pointer" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: 14,
    overflowY: "auto",
    maxHeight: "70vh",
    paddingRight: 6,
  },
  card: {
    border: "1px solid #e2e8f0",
    borderRadius: 12,
    padding: "12px 14px",
    background: "#fff",
    display: "flex",
    flexDirection: "column",
    gap: 8,
    breakInside: "avoid",
  },
  cardPublished: { borderColor: "#a3d9a5", background: "#f4fbf4" },
  cardEmpty: { opacity: 0.65 },
  cardHead: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 },
  name: { fontWeight: 700, fontSize: "0.92rem", lineHeight: 1.2 },
  cls: { fontSize: "0.75rem", color: "#64748b" },
  badge: {
    fontSize: "0.68rem", fontWeight: 700, color: "#1d7a34", background: "#e3f6e6",
    border: "1px solid #a3d9a5", borderRadius: 999, padding: "2px 8px", whiteSpace: "nowrap",
  },
  rows: { fontSize: "0.78rem", maxHeight: 168, overflowY: "auto", borderTop: "1px solid #eef1f5", paddingTop: 6 },
  row: { display: "flex", justifyContent: "space-between", gap: 8, padding: "2px 0" },
  subj: { flex: 1, color: "#334155", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  foot: { display: "flex", justifyContent: "space-between", gap: 8, fontSize: "0.76rem", color: "#334155", borderTop: "1px solid #eef1f5", paddingTop: 6 },
  emptyNote: { color: "#94a3b8", fontSize: "0.8rem", fontStyle: "italic", padding: "8px 0" },
};

function SlideToggle({ checked, onChange, label }) {
  const toggle = () => onChange(!checked);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, userSelect: "none" }}>
      <div
        role="switch"
        aria-checked={checked}
        tabIndex={0}
        onClick={toggle}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggle();
          }
        }}
        style={{
          width: 40, height: 22, borderRadius: 999, cursor: "pointer", position: "relative",
          background: checked ? "#4e9f38" : "#cbd5e1", transition: "background 0.15s ease",
        }}
      >
        <div
          style={{
            position: "absolute", top: 2, left: checked ? 20 : 2, width: 18, height: 18,
            borderRadius: "50%", background: "#fff", transition: "left 0.15s ease",
            boxShadow: "0 1px 2px rgba(0,0,0,0.25)",
          }}
        />
      </div>
      <span style={{ fontSize: "0.82rem", color: "#334155", cursor: "pointer" }} onClick={toggle}>{label}</span>
    </div>
  );
}

function ResultCard({ entry, isMidterm, published }) {
  const isPreNursery = isPreNurseryClass(entry.cls);
  const rows = useMemo(() => {
    const subjects = entry[isMidterm ? "midterm" : "general"] || [];
    const classLevel = getClassLevelGroup(entry.cls);
    const scheme = getScoreScheme(entry.cls);
    const view = subjects.map((subject) => {
      let score;
      let grade;
      if (isPreNursery) {
        const name = prettySubject(normalizeSubjectName(subject.subjectName, entry.cls));
        if (isPreNurseryScoreSubject(subject.subjectName)) {
          const examValue = subject.examination ?? subject.exam ?? subject.cbt;
          const examBlank = examValue === undefined || examValue === null || String(examValue).trim() === "";
          const hasScore = !examBlank || num(subject.total) > 0;
          const subjectScore = examBlank ? num(subject.total) : num(examValue);
          return {
            name,
            score: hasScore ? subjectScore : null,
            grade: hasScore ? determineGrade(subjectScore, classLevel) : "-",
            numeric: true,
          };
        }
        const code = normalizePreNurseryRating(subject.rating ?? subject.ratingLabel ?? subject.grade ?? subject.remark);
        return { name, score: 0, grade: preNurseryRatingLabel(code) || "-", numeric: false };
      }
      if (isMidterm) {
        score = num(subject.midtermScore !== "" && subject.midtermScore != null ? subject.midtermScore : subject.test);
        grade = calculateMidtermGrade(score, classLevel);
      } else if (!scheme.hasCA) {
        // Nursery: the 100-mark examination is the whole result.
        const hasExam = subject.examination !== undefined && subject.examination !== null
          && String(subject.examination).trim() !== "";
        score = hasExam ? num(subject.examination) : num(subject.total);
        grade = determineGrade(score, classLevel);
      } else {
        // Show the same total the entry/report screens show: CA + Midterm +
        // Exam. A stored total is only used for legacy rows with no components.
        const hasComponents = [subject.test, subject.midtermScore, subject.examination]
          .some((value) => value !== undefined && value !== null && String(value).trim() !== "");
        score = hasComponents
          ? num(subject.test) + num(subject.midtermScore) + num(subject.examination)
          : num(subject.total);
        grade = determineGrade(score, classLevel);
      }
      return { name: prettySubject(normalizeSubjectName(subject.subjectName, entry.cls)), score, grade };
    });
    const scoreRows = isPreNursery ? view.filter((row) => row.numeric && row.score != null) : view;
    const total = scoreRows.reduce((sum, subject) => sum + subject.score, 0);
    const average = scoreRows.length > 0 ? Math.round(total / scoreRows.length) : 0;
    return { view, total, average, scoreCount: scoreRows.length };
  }, [entry, isMidterm]);

  const average = rows.average;
  const averageGrade = rows.scoreCount > 0
    ? (isMidterm
        ? calculateMidtermGrade(average, getClassLevelGroup(entry.cls))
        : determineGrade(average, getClassLevelGroup(entry.cls)))
    : "N/A";

  return (
    <div
      style={{
        ...styles.card,
        ...(published ? styles.cardPublished : {}),
        ...(!entry.scored ? styles.cardEmpty : {}),
      }}
    >
      <div style={styles.cardHead}>
        <div>
          <div style={styles.name}>{entry.name}</div>
          <div style={styles.cls}>{entry.cls}</div>
        </div>
        {published && <span style={styles.badge}>Published</span>}
      </div>

      {entry.scored ? (
        <div style={styles.rows}>
          {rows.view.map((subject, index) => (
            <div key={index} style={styles.row}>
              <span style={styles.subj} title={subject.name}>{subject.name}</span>
              {isPreNursery && !subject.numeric ? (
                <span style={{ minWidth: 30, textAlign: "right", fontWeight: 700 }}>{subject.grade}</span>
              ) : (
                <>
                  <span style={{ fontWeight: 600 }}>{subject.score == null ? "-" : (isMidterm ? `${subject.score}/20` : `${subject.score}/100`)}</span>
                  <span style={{ minWidth: 30, textAlign: "right", fontWeight: 700 }}>{subject.grade}</span>
                </>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div style={styles.emptyNote}>No result recorded for this term/type</div>
      )}

      {entry.scored && (
        isPreNursery && rows.scoreCount === 0 ? (
          <div style={styles.foot}><span>Developmental Checklist</span></div>
        ) : (
          <div style={styles.foot}>
            <span>{entry.subjectScoped ? "Subject total" : "Total"}: <strong>{rows.total}</strong></span>
            <span>Avg: <strong>{average}</strong></span>
            <span>{entry.subjectScoped ? "Avg grade" : "Overall"}: <strong>{averageGrade}</strong></span>
          </div>
        )
      )}
    </div>
  );
}

export default function AllResultsReview({
  show,
  onHide,
  resultTable,
  studentTable,
  defaultTerm,
  defaultPurpose,
  defaultClass,
  scope,
}) {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [classList, setClassList] = useState([]);
  const [activeClass, setActiveClass] = useState("");
  const [term, setTerm] = useState(defaultTerm && TERM_OPTIONS.includes(defaultTerm) ? defaultTerm : "1st term");
  const [resultType, setResultType] = useState(defaultPurpose === "midterm" ? "midterm" : "general");
  const [showPublished, setShowPublished] = useState(true);

  const isMidterm = resultType === "midterm";

  // Follow the parent toolbar each time the review is opened.
  useEffect(() => {
    if (!show) return;
    if (defaultTerm && TERM_OPTIONS.includes(defaultTerm)) setTerm(defaultTerm);
    setResultType(defaultPurpose === "midterm" ? "midterm" : "general");
  }, [show, defaultTerm, defaultPurpose]);

  useEffect(() => {
    if (!show) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setRows([]);
      setClassList([]);
      setActiveClass("");

      // ScopeGate already blocks general/non-academic accounts. Keep the same
      // boundary here so a stale or directly rendered component cannot fetch
      // the whole school.
      if (!scope || scope.isGeneral || scope.isAcademic === false || !(scope.allClasses || []).length) {
        setLoading(false);
        return;
      }

      const termKey = termKeyFor(term) + "Subjects";
      const wanted = [
        "id", "studentId", "studentName", "studentClass", termKey,
        "uploadResult", "publish_state",
      ];
      try {
        let query = supabase
          .from(resultTable)
          .select(wanted.join(", "))
          .order("id", { ascending: false });
        query = whereClassIn(query, "studentClass", scope.allClasses);
        let result = await query;
        if (result.error) {
          if (/publish_state/i.test(result.error.message || "")) {
            toast.error(`Column publish_state is missing — run ${resultTable}_publish_state.sql in Supabase first. Showing the legacy publish flag instead.`);
            query = supabase
              .from(resultTable)
              .select(wanted.filter((column) => column !== "publish_state").join(", "))
              .order("id", { ascending: false });
            query = whereClassIn(query, "studentClass", scope.allClasses);
            result = await query;
          }
          if (result.error) throw new Error(result.error.message);
        }
        const resultRows = (result.data || []).filter((row) => isAssignedClass(scope, row.studentClass));

        let rosterQuery = supabase.from(studentTable).select("id, name, class");
        rosterQuery = whereClassIn(rosterQuery, "class", scope.allClasses);
        const roster = await rosterQuery;
        if (roster.error) throw new Error(roster.error.message);
        const rosterRows = (roster.data || []).filter((student) =>
          student?.name && student?.class && isAssignedClass(scope, student.class)
        );

        // Match by stable student id first; the class+name fallback supports
        // legacy rows without studentId. Including class prevents two pupils
        // with the same name in different classes from sharing a result.
        const byId = {};
        const byClassAndName = {};
        for (let index = resultRows.length - 1; index >= 0; index--) {
          const row = resultRows[index];
          if (row.studentId !== null && row.studentId !== undefined && row.studentId !== "") {
            byId[String(row.studentId)] = row;
          }
          const key = `${normCls(row.studentClass)}|${String(row.studentName || "").trim().toLowerCase()}`;
          byClassAndName[key] = row;
        }

        const entries = rosterRows.map((student) => {
          const classAndNameKey = `${normCls(student.class)}|${String(student.name).trim().toLowerCase()}`;
          const row = (student.id != null ? byId[String(student.id)] : null) || byClassAndName[classAndNameKey];
          const storedSubjects = Array.isArray(row?.[termKey]) ? row[termKey] : [];
          const visibleSubjects = subjectsForClass(scope, student.class, storedSubjects);
          return {
            id: row ? row.id : `roster-${student.id ?? classAndNameKey}`,
            row,
            name: student.name,
            cls: canonClass(student.class),
            subjectScoped: !isClassTeacher(scope, student.class),
            midterm: visibleSubjects.filter((entry) => entryHasScore(entry, true)),
            general: visibleSubjects,
            scored: visibleSubjects.some((entry) => entryHasScore(entry, isMidterm)),
          };
        });

        if (cancelled) return;
        const classes = canonicalizeClasses(rosterRows.map((student) => student.class));
        setRows(entries);
        setClassList(classes);
        const preferred = canonClass(defaultClass);
        setActiveClass(classes.includes(preferred) ? preferred : (classes[0] || ""));
      } catch (error) {
        if (!cancelled) toast.error("Error loading results for review: " + error.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [show, resultTable, studentTable, term, isMidterm, scope, defaultClass]);

  const classEntries = useMemo(
    () => rows.filter((entry) => entry.cls === activeClass),
    [rows, activeClass]
  );
  const visibleEntries = useMemo(
    () => classEntries.filter((entry) => showPublished || !isResultPublished(entry.row, term, resultType)),
    [classEntries, showPublished, term, resultType]
  );

  const classIndex = classList.indexOf(activeClass);
  const gotoClass = (delta) => {
    const next = classList[classIndex + delta];
    if (next) setActiveClass(next);
  };

  return (
    <Modal show={show} onHide={onHide} size="xl" centered dialogClassName="res-modal-content">
      <div className="res-modal-head">
        <div className="t"><RiEyeLine /> All Results Review</div>
        <div className="s">
          Review every pupil in your assigned classes. Subject teachers see only their assigned subjects; only administrators can publish.
        </div>
      </div>
      <Modal.Body className="res-modal-body">
        <div style={styles.head}>
          <div>
            <span style={styles.label}>Class</span>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <button type="button" style={styles.navBtn} onClick={() => gotoClass(-1)} disabled={classIndex <= 0} aria-label="Previous class">
                <RiArrowLeftSLine />
              </button>
              <select
                aria-label="Review class"
                style={styles.select}
                value={activeClass}
                onChange={(event) => setActiveClass(event.target.value)}
              >
                {classList.map((className) => (
                  <option key={className} value={className}>{className}</option>
                ))}
              </select>
              <button type="button" style={styles.navBtn} onClick={() => gotoClass(1)} disabled={classIndex < 0 || classIndex >= classList.length - 1} aria-label="Next class">
                <RiArrowRightSLine />
              </button>
            </div>
          </div>

          <div>
            <span style={styles.label}>Term</span>
            <select aria-label="Review term" style={styles.select} value={term} onChange={(event) => setTerm(event.target.value)}>
              {TERM_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </div>

          <div>
            <span style={styles.label}>Result Type</span>
            <div className="res-seg" role="group" aria-label="Review result type">
              <button type="button" className={`res-seg-btn${!isMidterm ? " active" : ""}`} onClick={() => setResultType("general")}>
                Full Term
              </button>
              <button type="button" className={`res-seg-btn${isMidterm ? " active" : ""}`} onClick={() => setResultType("midterm")}>
                Midterm
              </button>
            </div>
          </div>

          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 14 }}>
            <SlideToggle checked={showPublished} onChange={setShowPublished} label="Show published" />
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "48px 0" }}>
            <Spinner animation="border" />
            <div style={{ marginTop: 10, color: "#64748b" }}>Loading {activeClass || "class"} results…</div>
          </div>
        ) : !activeClass ? (
          <div style={styles.emptyNote}>No pupils found in your assigned classes.</div>
        ) : visibleEntries.length === 0 ? (
          <div style={styles.emptyNote}>
            {classEntries.length === 0
              ? `No pupils listed in ${activeClass}.`
              : `No ${isMidterm ? "midterm" : "full-term"} results match the current published filter.`}
          </div>
        ) : (
          <div style={styles.grid}>
            {visibleEntries.map((entry) => (
              <ResultCard
                key={`${termKeyFor(term)}-${resultType}-${entry.id}`}
                entry={entry}
                isMidterm={isMidterm}
                published={isResultPublished(entry.row, term, resultType)}
              />
            ))}
          </div>
        )}
      </Modal.Body>
      <div className="res-modal-foot">
        <button className="res-cancel" onClick={onHide}>Close</button>
      </div>
    </Modal>
  );
}

