## Open-Ended Feature: Quiz Question Translation (Part A)

For my open-ended feature, I implemented automatic translation of quiz questions and answer options using Hugging Face's Inference API. This allows quiz creators to easily support players who speak different languages.

The `/v1/admin/quiz/{quizId}/question/translate` route accepts a target language (like "french" or "hindi") and returns a fully translated version of all questions and their answer options using the `Helsinki-NLP/opus-mt-en-xx` translation models.

The feature uses a simple language map and safely deep-copies all quiz question data to avoid modifying the original quiz. It also includes error handling for invalid sessions, quiz ownership, empty quizzes, and unsupported languages.

I chose this feature because it was easy to implement and reliably integrates with Hugging Face’s API. It adds real value for users by improving accessibility without compromising quiz content or structure.
