// A number that counts up once when it appears. The counting is a CSS counter (video-look.css), so it
// starts with the first paint and costs React nothing. Screen readers get the final number.
export default function CountUp({ value }) {
  return (
    <>
      <span className="count-up" aria-hidden="true" style={{ "--to": value, "--digits": String(value).length }} />
      <span className="visually-hidden">{value}</span>
    </>
  );
}
