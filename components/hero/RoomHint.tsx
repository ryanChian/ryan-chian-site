/** A quiet nudge that the room is clickable. Says "tap" on touch screens. */
export function RoomHint() {
  return (
    <p className="room-hint">
      <svg className="room-hint-star anim" width="12" height="12" viewBox="0 0 20 20" aria-hidden="true">
        <path d="M10 1 C11 7 13 9 19 10 C13 11 11 13 10 19 C9 13 7 11 1 10 C7 9 9 7 10 1 Z" fill="currentColor" />
      </svg>
      <span className="room-hint-text anim">
        <span className="room-hint-verb--fine">Click</span>
        <span className="room-hint-verb--touch">Tap</span> around the room to explore
      </span>
    </p>
  );
}
