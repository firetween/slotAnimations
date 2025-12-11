import { Container, Graphics, Text, TextStyle, Rectangle } from "pixi.js";

export class AnimationButton extends Container {
  private bg: Graphics;
  private labelText: Text;
  private normalWidth: number;
  private normalHeight: number;
  private normalColor: number;
  private hoverColor: number;
  private pressedColor: number;
  private cornerRadius: number;
  private currentState: 'normal' | 'hover' | 'pressed' = 'normal';

  constructor(
    width: number, 
    height: number, 
    label: string = "Button",
    normalColor: number = 0x3498db,
    hoverColor: number = 0x2980b9,
    pressedColor: number = 0x1c5a7d,
    cornerRadius: number = 12
  ) {
    super();

    this.normalWidth = width;
    this.normalHeight = height;
    this.normalColor = normalColor;
    this.hoverColor = hoverColor;
    this.pressedColor = pressedColor;
    this.cornerRadius = cornerRadius;

    // Create button background
    this.bg = new Graphics();
    
    // Create text style
    const textStyle = new TextStyle({
      fill: 0xffffff,
      fontSize: 20,
      fontFamily: "Arial",
      fontWeight: "bold"
    });
    
    // Create button text
    this.labelText = new Text({
      text: label,
      style: textStyle
    });
    
    this.labelText.anchor.set(0.5);

    // Set hit box
    this.hitArea = new Rectangle(0, 0, this.normalWidth, this.normalHeight);

    this.updateVisuals();
    this.enableInteraction();
    
    this.addChild(this.bg);
    this.addChild(this.labelText);
  }

  private updateVisuals(): void {
    // Clear and redraw graphics
    this.bg.clear();
    
    // Determine color based on state
    let color: number;
    let scale: number;
    
    switch(this.currentState) {
      case 'pressed':
        color = this.pressedColor;
        scale = 0.95;
        break;
      case 'hover':
        color = this.hoverColor;
        scale = 1.05;
        break;
      default: // normal
        color = this.normalColor;
        scale = 1;
    }
    
    // Draw background 
    this.bg
      .roundRect(0, 0, this.normalWidth, this.normalHeight, this.cornerRadius)
      .fill(color);
    
    // Update text position and scale
    this.labelText.position.set(this.normalWidth / 2, this.normalHeight / 2);
    this.labelText.scale.set(scale);
    
    // Update hit box
    this.hitArea = new Rectangle(0, 0, this.normalWidth, this.normalHeight);
  }

  private setState(state: 'normal' | 'hover' | 'pressed'): void {
    if (this.currentState !== state) {
      this.currentState = state;
      this.updateVisuals();
    }
  }

  private enableInteraction(): void {
    this.eventMode = "static";
    this.cursor = "pointer";

    // Hover
    this.on("pointerover", () => {
      this.setState('hover');
    });

    this.on("pointerout", () => {
      this.setState('normal');
    });

    // Press
    this.on("pointerdown", () => {
      this.setState('pressed');
    });

    this.on("pointerup", () => {
      this.setState('hover');
      this.emit("buttonClick");
    });

    // Press cancel
    this.on("pointerupoutside", () => {
      this.setState('normal');
    });
  }

  // Method to change button text
  public setLabel(newLabel: string): void {
    this.labelText.text = newLabel;
  }

  // Method to get current text
  public getLabel(): string {
    return this.labelText.text;
  }

  // Method to change color
  public setButtonColor(normalColor: number, hoverColor?: number, pressedColor?: number): void {
    this.normalColor = normalColor;
    if (hoverColor !== undefined) this.hoverColor = hoverColor;
    if (pressedColor !== undefined) this.pressedColor = pressedColor;
    this.updateVisuals();
  }
}