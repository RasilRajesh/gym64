export default function Preloader() {
  return (
    <div className="preloader" aria-hidden="true">
      <div className="half top" />
      <div className="half bottom" />
      <div className="count">
        <p className="display display-l tabular-nums"><span /></p>
      </div>
    </div>
  );
}
