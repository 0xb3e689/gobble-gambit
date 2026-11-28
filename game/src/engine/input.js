// Keyboard and mouse input manager with jump buffering and one-shot action presses.

export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.justPressed = new Set();
    this.mouseDown = false;
    this.mouseClicked = false;
    this.mouseX = 0;
    this.mouseY = 0;

    this._onKeyDown = (e) => {
      const code = e.code;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
        e.preventDefault();
      }
      if (!this.keys.has(code)) {
        this.justPressed.add(code);
      }
      this.keys.add(code);
    };

    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    this._onMouseDown = (e) => {
      if (e.button === 0) {
        this.mouseDown = true;
        this.mouseClicked = true;
      }
    };

    this._onMouseUp = (e) => {
      if (e.button === 0) this.mouseDown = false;
    };

    this._onMouseMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        this.mouseX = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
        this.mouseY = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
      }
    };

    this._onBlur = () => {
      this.keys.clear();
      this.justPressed.clear();
      this.mouseDown = false;
    };

    window.addEventListener('keydown', this._onKeyDown, { passive: false });
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    canvas.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mouseup', this._onMouseUp);
    canvas.addEventListener('mousemove', this._onMouseMove);
  }

  get moveLeft() {
    return this.keys.has('ArrowLeft') || this.keys.has('KeyA');
  }

  get moveRight() {
    return this.keys.has('ArrowRight') || this.keys.has('KeyD');
  }

  get jumpHeld() {
    return this.keys.has('Space') || this.keys.has('ArrowUp') || this.keys.has('KeyW');
  }

  get jumpPressed() {
    return (
      this.justPressed.has('Space') ||
      this.justPressed.has('ArrowUp') ||
      this.justPressed.has('KeyW')
    );
  }

  get duckHeld() {
    return (
      this.keys.has('ArrowDown') ||
      this.keys.has('KeyS') ||
      this.keys.has('ShiftLeft') ||
      this.keys.has('ShiftRight')
    );
  }

  get dashPressed() {
    return this.justPressed.has('KeyE') || this.justPressed.has('KeyF') || this.mouseClicked;
  }

  wasPressed(code) {
    return this.justPressed.has(code);
  }

  endFrame() {
    this.justPressed.clear();
    this.mouseClicked = false;
  }
}
