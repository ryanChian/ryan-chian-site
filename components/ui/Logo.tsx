import { Magnetic } from "./Magnetic";

export function Logo() {
  return (
    <Magnetic strength={0.35}>
      <a href="#main" className="logo-coin" data-cursor="link" aria-label="Ryan Chian, back to top">
        <span aria-hidden="true">rc</span>
      </a>
    </Magnetic>
  );
}
