(function (window) {
  "use strict";

  window.RhythmDuel = window.RhythmDuel || {};

  class InputManager {
    constructor() {
      this.pressed = new Set();
      this.justPressed = new Set();

      this._onKeyDown = this._handleKeyDown.bind(this);
      this._onKeyUp = this._handleKeyUp.bind(this);
      this._onBlur = this._handleBlur.bind(this);
    }

    attach() {
      window.addEventListener("keydown", this._onKeyDown);
      window.addEventListener("keyup", this._onKeyUp);
      window.addEventListener("blur", this._onBlur);
    }

    detach() {
      window.removeEventListener("keydown", this._onKeyDown);
      window.removeEventListener("keyup", this._onKeyUp);
      window.removeEventListener("blur", this._onBlur);
    }

    _handleKeyDown(event) {
      const code = event.code;
      if (
        code === "Space" ||
        code === "ArrowUp" ||
        code === "ArrowDown" ||
        code === "ArrowLeft" ||
        code === "ArrowRight"
      ) {
        event.preventDefault();
      }
      if (!this.pressed.has(code)) {
        this.justPressed.add(code);
      }
      this.pressed.add(code);
    }

    _handleKeyUp(event) {
      this.pressed.delete(event.code);
    }

    _handleBlur() {
      this.pressed.clear();
      this.justPressed.clear();
    }

    isDown(code) {
      return this.pressed.has(code);
    }

    wasPressed(code) {
      return this.justPressed.has(code);
    }

    endFrame() {
      this.justPressed.clear();
    }
  }

  window.RhythmDuel.InputManager = InputManager;
})(window);
