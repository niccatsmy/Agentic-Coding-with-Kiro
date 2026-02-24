# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Initial project structure
- Monorepo setup with npm workspaces
- Project standards documentation
- Contributing guidelines

### Changed

### Deprecated

### Removed

### Fixed

### Security

---

## [1.0.0] - YYYY-MM-DD

### Added
- Initial release

---

## Template for New Releases

```markdown
## [X.Y.Z] - YYYY-MM-DD

### Added
- New features

### Changed
- Changes to existing functionality

### Deprecated
- Features that will be removed in future versions

### Removed
- Features removed in this release

### Fixed
- Bug fixes

### Security
- Security fixes and improvements
```

## Guidelines

### When to Update
- Update CHANGELOG.md with every PR that affects functionality
- Add entries under `[Unreleased]` section
- Move entries to versioned section during release

### Entry Format
```markdown
### Added
- Feature description with context (#PR-number)
- Another feature (#PR-number)

### Fixed
- Bug description and impact (#PR-number)
```

### Categories

**Added**: New features, endpoints, components, or functionality

**Changed**: Modifications to existing features, API changes, behavior changes

**Deprecated**: Features marked for removal (include timeline)

**Removed**: Features removed in this version

**Fixed**: Bug fixes, error corrections

**Security**: Security patches, vulnerability fixes

### Examples

```markdown
## [1.2.0] - 2026-03-15

### Added
- Message editing functionality with 5-minute edit window (#45)
- Rate limiting middleware for API endpoints (#47)
- User presence indicators in chat interface (#52)

### Changed
- Updated message timestamp format to ISO 8601 (#48)
- Improved error messages for validation failures (#50)

### Fixed
- Fixed race condition in message delivery (#46)
- Corrected timezone handling in message timestamps (#49)

### Security
- Updated dependencies to patch CVE-2026-1234 (#51)
```
