#!/usr/bin/env python3
"""
Mac Calculator Desktop App
A clean, functional calculator with a Mac-style interface
"""

import tkinter as tk
from tkinter import font as tkfont
import operator


class Calculator:
    def __init__(self, root):
        self.root = root
        self.root.title("Calculator")
        self.root.configure(bg='#2c2c2c')
        self.root.resizable(False, False)

        # Calculator state
        self.current = "0"
        self.previous = None
        self.operation = None
        self.new_number = True

        # Configure window appearance
        try:
            # Try to set macOS appearance
            self.root.tk.call('tk', 'scaling', 2.0)
        except:
            pass

        # Setup UI
        self.create_display()
        self.create_buttons()

        # Keyboard bindings
        self.setup_keyboard_bindings()

        # Center window
        self.center_window()

    def center_window(self):
        """Center the window on screen"""
        self.root.update_idletasks()
        width = self.root.winfo_width()
        height = self.root.winfo_height()
        x = (self.root.winfo_screenwidth() // 2) - (width // 2)
        y = (self.root.winfo_screenheight() // 2) - (height // 2)
        self.root.geometry(f'{width}x{height}+{x}+{y}')

    def create_display(self):
        """Create the calculator display"""
        display_frame = tk.Frame(self.root, bg='#2c2c2c', padx=10, pady=20)
        display_frame.pack()

        # Create custom font for display
        display_font = tkfont.Font(family='SF Pro Display', size=48, weight='light')

        self.display = tk.Label(
            display_frame,
            text="0",
            font=display_font,
            bg='#2c2c2c',
            fg='white',
            anchor='e',
            width=10,
            height=1
        )
        self.display.pack()

    def create_buttons(self):
        """Create calculator buttons with Mac-style design"""
        button_frame = tk.Frame(self.root, bg='#2c2c2c', padx=10, pady=10)
        button_frame.pack()

        # Button configurations (text, row, col, colspan, color)
        buttons = [
            # Row 0
            ('AC', 0, 0, 1, '#505050', '#ffffff'),
            ('±', 0, 1, 1, '#505050', '#ffffff'),
            ('%', 0, 2, 1, '#505050', '#ffffff'),
            ('÷', 0, 3, 1, '#ff9f0a', '#ffffff'),

            # Row 1
            ('7', 1, 0, 1, '#3a3a3a', '#ffffff'),
            ('8', 1, 1, 1, '#3a3a3a', '#ffffff'),
            ('9', 1, 2, 1, '#3a3a3a', '#ffffff'),
            ('×', 1, 3, 1, '#ff9f0a', '#ffffff'),

            # Row 2
            ('4', 2, 0, 1, '#3a3a3a', '#ffffff'),
            ('5', 2, 1, 1, '#3a3a3a', '#ffffff'),
            ('6', 2, 2, 1, '#3a3a3a', '#ffffff'),
            ('−', 2, 3, 1, '#ff9f0a', '#ffffff'),

            # Row 3
            ('1', 3, 0, 1, '#3a3a3a', '#ffffff'),
            ('2', 3, 1, 1, '#3a3a3a', '#ffffff'),
            ('3', 3, 2, 1, '#3a3a3a', '#ffffff'),
            ('+', 3, 3, 1, '#ff9f0a', '#ffffff'),

            # Row 4
            ('0', 4, 0, 2, '#3a3a3a', '#ffffff'),
            ('.', 4, 2, 1, '#3a3a3a', '#ffffff'),
            ('=', 4, 3, 1, '#ff9f0a', '#ffffff'),
        ]

        button_font = tkfont.Font(family='SF Pro Display', size=24, weight='normal')

        for (text, row, col, colspan, bg, fg) in buttons:
            btn = tk.Button(
                button_frame,
                text=text,
                font=button_font,
                bg=bg,
                fg=fg,
                activebackground=bg,
                activeforeground=fg,
                bd=0,
                padx=20,
                pady=20,
                command=lambda t=text: self.on_button_click(t),
                cursor='hand2'
            )

            # Make button 0 span 2 columns
            btn.grid(row=row, column=col, columnspan=colspan, sticky='nsew', padx=2, pady=2)

            # Configure hover effect
            btn.bind('<Enter>', lambda e, b=btn, color=bg: self.on_hover(b, color, True))
            btn.bind('<Leave>', lambda e, b=btn, color=bg: self.on_hover(b, color, False))

        # Configure grid weights for responsive layout
        for i in range(5):
            button_frame.grid_rowconfigure(i, weight=1)
        for i in range(4):
            button_frame.grid_columnconfigure(i, weight=1)

    def on_hover(self, button, original_color, entering):
        """Button hover effect"""
        if entering:
            # Lighten color on hover
            if original_color == '#3a3a3a':
                button.config(bg='#4a4a4a')
            elif original_color == '#505050':
                button.config(bg='#606060')
            elif original_color == '#ff9f0a':
                button.config(bg='#ffb340')
        else:
            button.config(bg=original_color)

    def setup_keyboard_bindings(self):
        """Setup keyboard shortcuts"""
        self.root.bind('<Key>', self.on_key_press)

    def on_key_press(self, event):
        """Handle keyboard input"""
        key = event.char

        if key.isdigit():
            self.on_button_click(key)
        elif key == '.':
            self.on_button_click('.')
        elif key in ['+', '-', '*', '/', '×', '÷', '−']:
            if key == '*':
                self.on_button_click('×')
            elif key == '/':
                self.on_button_click('÷')
            elif key == '-':
                self.on_button_click('−')
            else:
                self.on_button_click(key)
        elif key in ['\r', '=']:  # Enter or equals
            self.on_button_click('=')
        elif event.keysym == 'Escape':
            self.on_button_click('AC')
        elif event.keysym == 'BackSpace':
            self.delete_last_digit()
        elif event.keysym == 'percent':
            self.on_button_click('%')

    def on_button_click(self, value):
        """Handle button clicks"""
        if value.isdigit():
            self.input_digit(value)
        elif value == '.':
            self.input_decimal()
        elif value in ['÷', '×', '−', '+']:
            self.input_operation(value)
        elif value == '=':
            self.calculate()
        elif value == 'AC':
            self.clear()
        elif value == '±':
            self.toggle_sign()
        elif value == '%':
            self.percentage()

    def input_digit(self, digit):
        """Input a digit"""
        if self.new_number:
            self.current = digit
            self.new_number = False
        else:
            if self.current == "0":
                self.current = digit
            else:
                self.current += digit
        self.update_display()

    def input_decimal(self):
        """Input decimal point"""
        if self.new_number:
            self.current = "0."
            self.new_number = False
        elif '.' not in self.current:
            self.current += '.'
        self.update_display()

    def input_operation(self, op):
        """Input an operation"""
        if self.operation and not self.new_number:
            self.calculate()

        self.previous = float(self.current)
        self.operation = op
        self.new_number = True

    def calculate(self):
        """Perform calculation"""
        if self.operation and self.previous is not None:
            current_num = float(self.current)

            operations = {
                '+': operator.add,
                '−': operator.sub,
                '×': operator.mul,
                '÷': operator.truediv
            }

            try:
                if self.operation == '÷' and current_num == 0:
                    self.current = "Error"
                else:
                    result = operations[self.operation](self.previous, current_num)
                    # Format result
                    if result == int(result):
                        self.current = str(int(result))
                    else:
                        self.current = str(round(result, 10))
                        # Remove trailing zeros
                        self.current = self.current.rstrip('0').rstrip('.')
            except:
                self.current = "Error"

            self.operation = None
            self.previous = None
            self.new_number = True
            self.update_display()

    def clear(self):
        """Clear calculator"""
        self.current = "0"
        self.previous = None
        self.operation = None
        self.new_number = True
        self.update_display()

    def toggle_sign(self):
        """Toggle positive/negative"""
        if self.current != "0" and self.current != "Error":
            if self.current.startswith('-'):
                self.current = self.current[1:]
            else:
                self.current = '-' + self.current
            self.update_display()

    def percentage(self):
        """Calculate percentage"""
        if self.current != "Error":
            try:
                value = float(self.current) / 100
                if value == int(value):
                    self.current = str(int(value))
                else:
                    self.current = str(value)
                self.update_display()
            except:
                self.current = "Error"
                self.update_display()

    def delete_last_digit(self):
        """Delete last digit (backspace)"""
        if not self.new_number and self.current != "0" and self.current != "Error":
            self.current = self.current[:-1]
            if not self.current or self.current == '-':
                self.current = "0"
                self.new_number = True
            self.update_display()

    def update_display(self):
        """Update the display"""
        # Format large numbers
        display_text = self.current
        try:
            num = float(self.current)
            if abs(num) >= 1000000000:
                display_text = f"{num:.4e}"
            elif len(self.current) > 12:
                display_text = self.current[:12]
        except:
            pass

        self.display.config(text=display_text)


def main():
    """Main application entry point"""
    root = tk.Tk()

    # Set window icon and properties
    root.configure(bg='#2c2c2c')

    # Try to use native macOS appearance
    try:
        root.tk.call('tk::unsupported::MacWindowStyle', 'style', root._w, 'document', 'closeBox')
    except:
        pass

    app = Calculator(root)
    root.mainloop()


if __name__ == "__main__":
    main()
