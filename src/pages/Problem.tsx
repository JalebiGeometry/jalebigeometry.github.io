/** Shown when a page fails to load or crashes, for example after losing the network. */
export function Problem() {
  return (
    <section className="message">
      <h1>This Page Didn’t Load</h1>
      <button className="button" type="button" onClick={() => location.reload()}>Try Again</button>
    </section>
  );
}
