import { useMemo, useState } from "react";
import "./App.css";

type Result =
  | { kind: "error"; message: string }
  | { kind: "infinite"; message: string }
  | { kind: "none"; message: string }
  | { kind: "linear"; x: number }
  | { kind: "one"; x: number }
  | { kind: "two"; x1: number; x2: number }
  | { kind: "complex"; re: number; im: number };

const EPS = 1e-12;

function fmt(n: number) {
  // nicer output without long floating tails
  const s = n.toFixed(12);
  return String(Number(s));
}

function solve(a: number, b: number, c: number): Result {
  const isA0 = Math.abs(a) < EPS;
  const isB0 = Math.abs(b) < EPS;
  const isC0 = Math.abs(c) < EPS;

  // Degenerate cases
  if (isA0 && isB0 && isC0) return { kind: "infinite", message: "Infinite solutions (0 = 0)." };
  if (isA0 && isB0 && !isC0) return { kind: "none", message: "No solution (inconsistent equation)." };

  // Linear: bx + c = 0
  if (isA0) {
    // b != 0 here
    return { kind: "linear", x: -c / b };
  }

  // Quadratic
  const D = b * b - 4 * a * c;

  if (D > EPS) {
    const sqrtD = Math.sqrt(D);
    const x1 = (-b + sqrtD) / (2 * a);
    const x2 = (-b - sqrtD) / (2 * a);
    return { kind: "two", x1, x2 };
  }

  if (Math.abs(D) <= EPS) {
    const x = -b / (2 * a);
    return { kind: "one", x };
  }

  // Complex roots
  const re = -b / (2 * a);
  const im = Math.sqrt(-D) / (2 * a);
  return { kind: "complex", re, im };
}

export default function App() {
  const [a, setA] = useState("1");
  const [b, setB] = useState("0");
  const [c, setC] = useState("0");

  const result = useMemo(() => {
    const na = Number(a);
    const nb = Number(b);
    const nc = Number(c);

    if ([na, nb, nc].some((v) => Number.isNaN(v))) {
      return { kind: "error", message: "Please enter valid numbers for a, b, c." } as const;
    }

    return solve(na, nb, nc);
  }, [a, b, c]);

  return (
    <div className="page">
      <div className="card">
        <h1>Quadratic Equation Solver</h1>
        <p className="subtitle">Solve: ax² + bx + c = 0</p>

        <div className="grid">
          <label>
            a
            <input value={a} onChange={(e) => setA(e.target.value)} inputMode="decimal" />
          </label>
          <label>
            b
            <input value={b} onChange={(e) => setB(e.target.value)} inputMode="decimal" />
          </label>
          <label>
            c
            <input value={c} onChange={(e) => setC(e.target.value)} inputMode="decimal" />
          </label>
        </div>

        <div className="result">
          <h2>Result</h2>

          {result.kind === "error" && <p className="warn">{result.message}</p>}

          {result.kind === "infinite" && <p>{result.message}</p>}
          {result.kind === "none" && <p>{result.message}</p>}

          {result.kind === "linear" && (
            <p>
              Linear equation ⇒ <b>x = {fmt(result.x)}</b>
            </p>
          )}

          {result.kind === "one" && (
            <p>
              One real solution ⇒ <b>x = {fmt(result.x)}</b>
            </p>
          )}

          {result.kind === "two" && (
            <p>
              Two real solutions ⇒ <b>x₁ = {fmt(result.x1)}</b>, <b>x₂ = {fmt(result.x2)}</b>
            </p>
          )}

          {result.kind === "complex" && (
            <p>
              Complex solutions ⇒{" "}
              <b>
                x = {fmt(result.re)} ± {fmt(Math.abs(result.im))}i
              </b>
            </p>
          )}
        </div>

        <footer>
          Tip: set <b>a = 0</b> to test linear edge cases.
        </footer>
      </div>
    </div>
  );
}
