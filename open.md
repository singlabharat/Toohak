## Open-Ended Feature: Quiz Question Translation (Part A)

For my open-ended feature, I implemented automatic translation of quiz questions and answer options using Hugging Face's Inference API. This allows quiz creators to easily support players who speak different languages.

The `/v1/admin/quiz/{quizId}/question/translate` route accepts a target language (like "french" or "hindi") and returns a fully translated version of all questions and their answer options using the `Helsinki-NLP/opus-mt-en-xx` translation models.

The feature uses a simple language map and safely deep-copies all quiz question data to avoid modifying the original quiz. It also includes error handling for invalid sessions, quiz ownership, empty quizzes, and unsupported languages.

I chose this feature because it was easy to implement and reliably integrates with Hugging Face’s API. It adds real value for users by improving accessibility without compromising quiz content or structure.

## Open-Ended Feature: Change Music Status (Part B)

This feature allows the host to control background music during a quiz game by toggling its status between "On" and "Off". The route `/v1/change/music/status/{gameId}` accepts a game ID and a music status string ("on" or "off") in the request body.

The feature verifies the game exists, ensures the status is valid, and prevents redundant toggles (e.g., switching to "on" when it’s already "on"). If the conditions are met, it updates the music state for that game and returns the new status.

I chose this feature because it adds a simple yet useful level of interactivity to live quiz sessions. It enhances the quiz atmosphere and gives the host more dynamic control during gameplay, especially when combined with other audio-visual elements.
