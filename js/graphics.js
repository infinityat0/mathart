"use strict";

// L-system renderer.
//
// Symbols:
//   F      draw a line forward
//   +      turn right by `angle` degrees
//   -      turn left by `angle` degrees
//   A, B   rewritten by the A/B rules at each step; otherwise ignored
//
// Example (Hilbert curve): axiom "A", A -> "-BF+AFA+FB-", B -> "+AF-BFB-FA+", angle 90.

const DEG_TO_RAD = Math.PI / 180;

class Settings {
  constructor(start = [200, 500], depth = 10, color = "#000000", length) {
    this.start = start;
    this.depth = depth;
    this.color = color;
    this.length = length ?? 1000 / Math.pow(2, depth);
  }
}

class Rules {
  constructor(axiom, aRule, bRule, angle) {
    this.axiom = axiom;
    this.rules = { A: aRule, B: bRule };
    this.angle = angle; // degrees
  }
}

class LSystem {
  constructor(context, settings, rules) {
    this.context = context;
    this.settings = settings;
    this.rules = rules;
  }

  // Apply the rewrite rules `depth` times to the axiom.
  expand() {
    let sequence = this.rules.axiom;
    for (let i = 0; i < this.settings.depth; i++) {
      let next = "";
      for (const symbol of sequence) {
        next += this.rules.rules[symbol] ?? symbol;
      }
      sequence = next;
    }
    return sequence;
  }

  // Walk the sequence with a turtle and stroke the result as one path.
  draw(sequence) {
    const { context, settings } = this;
    const turn = this.rules.angle * DEG_TO_RAD;
    let [x, y] = settings.start;
    let heading = 0; // radians; 0 points right, positive turns clockwise on canvas

    context.beginPath();
    context.moveTo(x, y);
    for (const symbol of sequence) {
      switch (symbol) {
        case "F":
          x += settings.length * Math.cos(heading);
          y += settings.length * Math.sin(heading);
          context.lineTo(x, y);
          break;
        case "+": heading += turn; break;
        case "-": heading -= turn; break;
      }
    }
    context.strokeStyle = settings.color;
    context.stroke();
  }

  render() {
    try {
      this.draw(this.expand());
    } catch (error) {
      console.error("Failed to render L-system:", error);
    }
  }
}

class Page {
  render() {
    const value = (id) => document.getElementById(id).value;
    const canvas = document.getElementById("canvas");
    const context = canvas.getContext("2d");
    context.clearRect(0, 0, canvas.width, canvas.height);

    const settings = new Settings(
      [Number(value("startX")), Number(value("startY"))],
      Number(value("slider")),
      value("strike-color"),
      Number(value("strike-length")));
    const rules = new Rules(
      value("axiom"), value("a-transform"), value("b-transform"), Number(value("angle")));

    new LSystem(context, settings, rules).render();
  }
}
