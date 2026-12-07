const axios = require('axios');
require('dotenv').config();

const GEMINI_MODEL = 'gemini-4-hydrogen';
const GCLOUD_PROJECT_ID = process.env.GEMINI_GCLOUD_PROJECT_ID || 'utility-root-492715-s4';
const GCLOUD_LOCATION = process.env.GEMINI_GCLOUD_LOCATION || 'global';

function getGeminiEndpoint() {
    return `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
}

function getVertexEndpoint() {
    return `https://aiplatform.googleapis.com/v1/projects/${GCLOUD_PROJECT_ID}/locations/${GCLOUD_LOCATION}/publishers/google/models/${GEMINI_MODEL}:generateContent`;
}

function getGeminiTargets() {
    return [
        { label: 'PRIMARY', apiKey: process.env.GEMINI_API_KEY_PRIMARY, endpoint: getGeminiEndpoint() },
        { label: 'FAILSAFE', apiKey: process.env.GEMINI_API_KEY_FAILSAFE, endpoint: getGeminiEndpoint() },
        { label: 'GCLOUD', apiKey: process.env.GEMINI_GCLOUD_API_KEY, endpoint: getVertexEndpoint() },
    ].filter((target) => Boolean(target.apiKey));
}

async function postGeminiWithFallback(body, contextLabel, thinkingLevel = 'LOW') {
    const targets = getGeminiTargets();
    if (targets.length === 0) {
        throw new Error(`No Gemini API keys configured for ${contextLabel}.`);
    }

    const payload = {
        ...body,
        generationConfig: {
            ...body.generationConfig,
            thinkingConfig: {
                thinkingLevel,
            },
        },
    };

    let lastError;
    for (let i = 0; i < targets.length; i++) {
        const { label, apiKey, endpoint } = targets[i];
        try {
            return await axios.post(endpoint, payload, {
                headers: {
                    "Content-Type": "application/json",
                    "X-goog-api-key": apiKey,
                },
            });
        } catch (error) {
            lastError = error;
            console.error(`Gemini ${contextLabel} failed with ${label} key:`, error.response ? error.response.data : error.message);
            if (i < targets.length - 1) {
                console.warn(`${label} Gemini key failed for ${contextLabel}, trying ${targets[i + 1].label} key...`);
            }
        }
    }

    throw lastError;
}

async function callGeminiAPI(base64Image, taskDescription) {
    const body = {
        contents: [
            {
                role: "user",
                parts: [
                    {
                        text: `Does this photo show that the following task is completed? Task: "${taskDescription}". Respond only with "yes" or "no".`,
                    },
                    {
                        inline_data: {
                            mime_type: "image/jpeg",
                            data: base64Image,
                        },
                    },
                ],
            },
        ],
    };

    const response = await postGeminiWithFallback(body, 'verification');
    if (response.data && response.data.candidates && response.data.candidates.length > 0) {
        const text = response.data.candidates[0]?.content?.parts?.[0]?.text?.toLowerCase().trim();
        return text === 'yes';
    }
    return false;
}

const verifyTaskWithGemini = async (base64Image, taskDescription) => {
    try {
        return await callGeminiAPI(base64Image, taskDescription);
    } catch (error) {
        console.error('All Gemini keys failed for verification.');
        return false;
    }
};

const classifyTaskWithGemini = async (taskDescription, taskCategory) => {
    let prompt;
    if (taskCategory === 'timed') {
        prompt = `Classify the following timed task as "easy", "medium", or "hard" (intensity). This task is about sustained effort over time. Reply ONLY with a valid JSON object like this(don't change the type, keep it "good"): {"type":"good","intensity":"easy|medium|hard"}. Task: ${taskDescription}`;
    } else {
        prompt = `Classify the following task as "good" or "bad" (type), and as "easy", "medium", or "hard" (intensity). Also, determine if this task's completion is reasonably verifiable with a single photograph (isImageVerifiable: true/false). Reply ONLY with a valid JSON object like this: {"type":"good|bad","intensity":"easy|medium|hard","isImageVerifiable":true|false}. Task: ${taskDescription}`;
    }

    const body = { contents: [{ role: "user", parts: [{ text: prompt }] }] };

    try {
        const response = await postGeminiWithFallback(body, 'classification');
        if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
            const textResponse = response.data.candidates[0].content.parts[0].text;
            try {
                const cleanedResponse = textResponse.replace(/^```json\s*|\s*```$/g, '');
                const classification = JSON.parse(cleanedResponse);

                if (!classification.type || !classification.intensity ||
                    !['good', 'bad'].includes(classification.type) ||
                    !['easy', 'medium', 'hard'].includes(classification.intensity)) {
                    console.error("Gemini classification JSON invalid structure or values:", cleanedResponse);
                    return null;
                }
                if (taskCategory === 'normal' && typeof classification.isImageVerifiable !== 'boolean') {
                    console.error("Gemini classification missing or invalid 'isImageVerifiable' for normal task:", cleanedResponse);
                    return null;
                }
                if (taskCategory === 'timed') {
                    classification.isImageVerifiable = false;
                }

                return classification;
            } catch (e) {
                console.error("Error parsing Gemini classification JSON:", textResponse, e);
            }
        }
        return null;
    } catch (error) {
        console.error('All Gemini keys failed for classification.');
        return null;
    }
};

async function makeGeminiRequest(prompt) {
    const body = { contents: [{ role: "user", parts: [{ text: prompt }] }] };
    const response = await postGeminiWithFallback(body, 'timetable generation', 'MEDIUM');

    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
        const textResponse = response.data.candidates[0].content.parts[0].text;
        const cleanedResponse = textResponse.replace(/^```json\s*|\s*```$/g, '');
        try {
            return JSON.parse(cleanedResponse);
        } catch (e) {
            console.error("Error parsing Gemini JSON response:", cleanedResponse, e);
            throw new Error("Invalid JSON response from AI service.");
        }
    }
    throw new Error("Empty or invalid response from AI service.");
}

async function requestTimetableGen(timetablePayload) {
    const prompt = `Do not respond with anything other than the requested kind of json. Don't add subjects not in the json below. Generate a timetable with the json given below. Basically, you have to alot one day for each chapter until the deadline. Make sure to add revision and break days if there's enough time. Mix different subjects each day so the user doesn't get bored studying the same subject for several days. A break day's json is: {"date": "2025-07-06", "tasks": [{"type": "break", "content": {}}]}. A study day's json is: {"date": "2025-07-08", "tasks": [{"type": "study", "content": {"subject": "SUBJECT NAME", "chapterNumber": "2", "chapterName": "OPTIONAL CHAPTER NAME"}}]}. For revision days, use "revision" as the type and the rest remains same. You can put multiple revision tasks on the same day. Pay attention to the start date and deadline (YYYY-MM-DD format). The deadline is the last day for tasks. Here's the list of chapters, make the timetable according to this: ${JSON.stringify(timetablePayload)}`;

    try {
        return await makeGeminiRequest(prompt);
    } catch (error) {
        console.error('All Gemini keys failed for timetable generation.');
        throw new Error("Failed to generate timetable with all configured Gemini keys.");
    }
}

module.exports = { verifyTaskWithGemini, classifyTaskWithGemini, requestTimetableGen };