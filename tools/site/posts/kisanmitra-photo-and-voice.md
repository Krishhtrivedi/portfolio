title: Why KisanMitra starts with a photo and a voice
date: 2026-12-29
project: kisanmitra
summary: Farm advice portals are often text-heavy and in English. KisanMitra was built around a photo of a leaf and a spoken question.

Many farm advice portals expect the farmer to read and type in English. That shuts out the people who need the advice most.

KisanMitra takes two simpler inputs: a photo of the affected leaf, or a question asked aloud in Hindi, Gujarati or English.

- Photos go to Gemini 1.5 Flash Vision, which looks for signs such as necrosis, fungal blight and nutrient deficiency.
- Speech is turned into text with Whisper.
- Answers draw on agricultural university publications, indexed with LangChain.

## My part

I built the FastAPI service that receives the images and audio, and connected the vision, speech and retrieval steps behind it.

The project reached the Smart India Hackathon 2025 finals. There is no public app to link to yet, so the picture here is a mockup with sample content.
