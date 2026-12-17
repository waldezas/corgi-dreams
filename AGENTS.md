# Corgi Dreams development

- Editable files and commands live in development/. Runtime output lives in game/. Root BAT files launch the game and create shortcuts.
- Read development/ROADMAP.md for the active milestone. Preserve the reviewed steering and level chase camera and side-on corgi.
- Preserve working behavior. Keep changes focused, systems small and configuration separate.
- Keep the simulation independent of rendering. Use the fixed step for gameplay, including pickups.
- Keep static hosting, offline local progression and child-friendly play in mind. No backend.
- Document decisions and update relevant docs with code. Identify temporary art and verify licenses.
- Follow development/docs/TESTING.md. Fix errors before advancing, never report unverified work as complete, and commit each verified milestone.
- See development/docs/ARCHITECTURE.md for ownership, development/docs/GAME_DESIGN.md for gameplay and development/docs/ASSETS.md for replacements.
