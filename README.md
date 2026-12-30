# Puzzle Locks (PuzzleKey)

A Foundry VTT v14 module that adds puzzle-based locking mechanisms to tokens, journal entries, items, and actors. Create engaging puzzles that players must solve to unlock content.

## Features

Four different puzzle types:

- **🔐 PIN Lock** - Enter a numeric code to unlock
- **🔀 Switch Lock** - Activate switches in the correct order
- **🔤 Crypttex Lock** - Decode letters to numbers to form a secret word
- **🖼️ Image Lock** - Drag and drop objects into correct slots

## Installation

### Via Manifest URL (Recommended)
1. Open Foundry VTT Configuration
2. Go to **Add-on Modules** → **Install Module**
3. Paste the manifest URL:
   ```
   https://github.com/caydednd/PuzzleKey/releases/latest/download/module.json
   ```
4. Click **Install**

### Manual Installation
1. Download the latest release from [GitHub Releases](https://github.com/caydednd/PuzzleKey/releases)
2. Extract to your `Data/modules/puzzle-locks` folder
3. Restart Foundry VTT
4. Enable the module in **Game Settings** → **Manage Modules**

## Usage

1. Open any Token, Journal Entry, Item, or Actor sheet
2. Click the **Puzzle Lock** button (added by this module)
3. Select a puzzle type and configure it
4. Save - the document is now locked
5. Players must solve the puzzle to modify the document

## Puzzle Types

### PIN Lock
Simple numeric code entry. Configure the secret PIN and maximum attempts.

### Switch Lock
Players must toggle switches in a specific order. Define the correct sequence.

### Crypttex Lock
A letter-to-number substitution cipher. Each letter represents a unique digit (0-9). Players must deduce the mapping to form the secret word.

### Image Lock
Drag-and-drop puzzle where players place objects into designated slots in the correct arrangement.

## Configuration

Each puzzle type supports:
- Custom lock text/description
- Maximum attempts before reset
- Success/failure macros (Foundry macros to execute on solve/fail)
- Locked fields (which document fields are protected)

## Compatibility

- **Foundry VTT**: v14+
- **Systems**: System-agnostic (works with D&D 5e, Pathfinder 2e, etc.)
- **Languages**: English, German

## Development

### Project Structure
```
puzzle-locks/
├── index.js              # Main entry point
├── module.json           # Foundry module manifest
├── package.json          # NPM package info
├── styles.css            # Module styles
├── lang/
│   └── de.json          # German translations
├── src/
│   └── puzzles/
│       ├── index.js     # Puzzle registry & hooks
│       ├── pin.js       # PIN puzzle logic
│       ├── switch.js    # Switch puzzle logic
│       ├── crypttex.js  # Crypttex puzzle logic
│       └── image.js     # Image puzzle logic
└── templates/
    ├── puzzle-pin.html       # PIN puzzle template
    ├── puzzle-switch.html    # Switch puzzle template
    ├── puzzle-crypttex.html  # Crypttex puzzle template
    └── puzzle-image.html     # Image puzzle template
```

## License

MIT License - see [LICENSE](LICENSE) for details.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a Pull Request

## Support

- **Issues**: [GitHub Issues](https://github.com/caydednd/PuzzleKey/issues)
- **Discussions**: [GitHub Discussions](https://github.com/caydednd/PuzzleKey/discussions)

---

**Manifest URL for Foundry VTT:**
```
https://github.com/caydednd/PuzzleKey/releases/latest/download/module.json
```