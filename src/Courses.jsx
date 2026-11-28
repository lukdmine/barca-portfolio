// Boxíky s předměty, rozdělené do sloupců podle studia. Sdílí je všechny
// varianty vzhledu, protože zelená i rozvržení jsou všude stejné –
// styly jsou v index.css u značky „boxíky s předměty“.

// Minimalistická hora: dva přelínající se trojúhelníky. Značí volitelný předmět.
function Mountain() {
  return (
    <svg className="course__mark" viewBox="0 0 24 14" aria-hidden="true">
      <path d="M1.5 12.5 8.5 3.5 15.5 12.5" />
      <path d="M8.5 12.5 14.5 5.5 21.5 12.5" />
    </svg>
  )
}

export function Courses({ groups }) {
  if (!groups?.length) return null

  return (
    <div className="courses">
      {groups.map((group) => (
        <div key={group.title} className={`course-group course-group--${group.tone}`}>
          <h3 className="course-group__title">{group.title}</h3>

          <ul className="course-group__list">
            {group.courses.map((course) => (
              <li key={course.title} className="course">
                {course.optional && <Mountain />}
                <span className="course__title">{course.title}</span>
              </li>
            ))}
          </ul>

          {group.courses.some((course) => course.optional) && (
            <p className="course-group__legend">
              <Mountain /> volitelný předmět
            </p>
          )}
        </div>
      ))}
    </div>
  )
}
