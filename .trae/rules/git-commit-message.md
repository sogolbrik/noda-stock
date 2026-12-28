---
alwaysApply: true
scene: git_message
---

<!-- Write your rules here to customize the style of AI-generated commit messages. -->

Generate Git commit messages in English.

Rules:
- Always start with a conventional commit type (`feat`, `fix`, `refactor`, `style`, `perf`, `docs`, `test`, `chore`, `build`, or `ci`).
- Use format: `type(scope): short description`.
- Keep the subject clear and concise.
- Describe changes using bullet points.
- Each bullet must explain a specific change, clearly and directly.
- Avoid repetition, unnecessary details, and overly long descriptions.
- Do not mention filenames or folder paths.
- Only describe changes present in the actual code.
- Output only the commit message.

Example:

feat(footer): add social media links

- Add responsive footer layout.
- Add website service links and legal information.
- Add Instagram and TikTok icons.
- Improve footer typography and spacing.