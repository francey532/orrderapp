# Mac Calculator Desktop App

A clean, functional calculator desktop application for macOS with a native Mac-style interface.

## Features

### Beautiful Mac-Style Design
- **Dark Theme**: Native macOS dark mode appearance
- **SF Pro Display Font**: Uses Apple's San Francisco font family
- **Hover Effects**: Interactive button feedback
- **Centered Window**: Automatically centers on screen

### Calculator Functions
- **Basic Operations**: Addition (+), Subtraction (−), Multiplication (×), Division (÷)
- **Decimal Support**: Full decimal number support with proper formatting
- **Percentage**: Quick percentage calculations
- **Sign Toggle**: Switch between positive and negative numbers (±)
- **Clear Function**: AC button to reset calculator
- **Large Display**: Easy-to-read 48pt display

### Keyboard Support
- **Numbers**: 0-9 keys
- **Operations**: +, -, *, / keys
- **Decimal**: . (period) key
- **Calculate**: Enter or = key
- **Clear**: Escape key
- **Delete**: Backspace key to remove last digit

## Requirements

- **macOS**: 10.12 or later (works on all recent macOS versions)
- **Python 3**: Built-in with macOS (Python 3.6+)
- **Tkinter**: Included with Python on macOS

## Installation

No installation required! Python 3 and Tkinter come pre-installed on macOS.

## How to Run

### Method 1: Terminal
1. Open Terminal
2. Navigate to the project directory:
   ```bash
   cd /path/to/orrderapp
   ```
3. Run the calculator:
   ```bash
   python3 calculator.py
   ```

### Method 2: Make it Executable
1. Make the file executable:
   ```bash
   chmod +x calculator.py
   ```
2. Run directly:
   ```bash
   ./calculator.py
   ```

### Method 3: Double-Click (Optional)
1. Right-click `calculator.py`
2. Select "Open With" → "Python Launcher"

## Usage Guide

### Basic Calculations
1. Click numbers or use keyboard
2. Click an operation (+, −, ×, ÷)
3. Enter second number
4. Press = or Enter to calculate

### Example Calculations
- **Addition**: `5 + 3 = 8`
- **Subtraction**: `10 − 4 = 6`
- **Multiplication**: `6 × 7 = 42`
- **Division**: `20 ÷ 4 = 5`
- **Percentage**: `50 % = 0.5`
- **Negative**: `5 ± = -5`

### Keyboard Shortcuts
| Key | Function |
|-----|----------|
| 0-9 | Number input |
| + | Addition |
| - | Subtraction |
| * | Multiplication |
| / | Division |
| . | Decimal point |
| Enter/= | Calculate result |
| Escape | Clear (AC) |
| Backspace | Delete last digit |

## Features in Detail

### Smart Formatting
- Automatically formats large numbers
- Removes unnecessary trailing zeros
- Displays integers without decimal points
- Scientific notation for very large numbers (> 1 billion)

### Error Handling
- Division by zero protection
- Invalid operation detection
- Graceful error messages

### Mac Integration
- Native macOS window styling
- Retina display support
- Follows macOS design guidelines
- Smooth, native animations

## Project Structure

```
orrderapp/
├── calculator.py   # Main calculator application
└── README.md       # This documentation
```

## Customization

### Change Colors
Edit the color values in `calculator.py`:
```python
# Background color
self.root.configure(bg='#2c2c2c')

# Button colors
('#3a3a3a', '#ffffff')  # Number buttons (bg, fg)
('#505050', '#ffffff')  # Function buttons
('#ff9f0a', '#ffffff')  # Operation buttons
```

### Change Font Size
Modify the display font size:
```python
display_font = tkfont.Font(family='SF Pro Display', size=48)  # Change size here
```

### Adjust Window Size
The window size adapts automatically, but you can modify button padding:
```python
padx=20,  # Horizontal padding
pady=20,  # Vertical padding
```

## Creating a Mac App Bundle (Optional)

To create a standalone .app bundle:

1. Install py2app:
   ```bash
   pip3 install py2app
   ```

2. Create setup file:
   ```bash
   py2applet --make-setup calculator.py
   ```

3. Build the app:
   ```bash
   python3 setup.py py2app
   ```

4. Find your app in `dist/calculator.app`

## Troubleshooting

### "python3: command not found"
Install Python 3 from [python.org](https://www.python.org/downloads/mac-osx/)

### Font Not Found
The app will fall back to system fonts if SF Pro Display is unavailable.

### Window Not Appearing
Make sure you're running on a system with a graphical interface (not over SSH).

### Permission Denied
Make the file executable:
```bash
chmod +x calculator.py
```

## Technical Details

### Technologies Used
- **Python 3**: Core programming language
- **Tkinter**: GUI framework (included with Python)
- **macOS Integration**: Native window styling and appearance

### Performance
- Instant response time
- Minimal memory footprint (~10-15 MB)
- No internet connection required
- Runs entirely locally

### Compatibility
- macOS 10.12 Sierra or later
- Both Intel and Apple Silicon Macs
- Works on any Mac with Python 3

## Future Enhancements

Potential features for future versions:
- Scientific calculator mode
- History of calculations
- Copy/paste support
- Memory functions (M+, M-, MR, MC)
- Keyboard indicator for current operation
- Themes (light/dark mode toggle)
- Multiple calculator skins

## License
MIT License - Feel free to use and modify!

## Credits
Created as a native macOS calculator application with Python and Tkinter.

---

**Enjoy calculating!** 🧮
