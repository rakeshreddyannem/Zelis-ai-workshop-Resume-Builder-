import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

app = Flask(__name__)
CORS(app)

# Initialize OpenAI client pointing to OpenRouter
client = None
try:
    api_key = os.environ.get("OPENROUTER_API_KEY")
    if api_key and api_key != "your_openrouter_api_key_here":
        client = OpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=api_key,
        )
    else:
        print("Warning: OPENROUTER_API_KEY is not set or is using the default placeholder.")
except Exception as e:
    print(f"Warning: Failed to initialize OpenRouter client. Error: {e}")

@app.route('/generate-resume', methods=['POST'])
def generate_resume():
    data = request.json
    
    if not client:
        return jsonify({"error": "OPENROUTER_API_KEY is missing from backend configuration."}), 500

    prompt = f"""You are an expert ATS-friendly resume writer. Generate a highly professional resume based on the following details.

Name: {data.get('name') or data.get('fullName', 'Not provided')}
Email: {data.get('email', 'Not provided')}
Phone: {data.get('phone', 'Not provided')}
Skills: {data.get('skills', 'Not provided')}
Projects: {data.get('projects', 'Not provided')}
Education: {data.get('education', 'Not provided')}
Target Job Description: {data.get('jobDescription', 'Not provided')}

Format the resume ENTIRELY in valid Markdown. Follow this EXACT section structure, keeping it clean and professional:

# {data.get('name') or data.get('fullName', '[Your Name]')}
**Email:** {data.get('email', '[Email]')} | **Phone:** {data.get('phone', '[Phone]')}

## Professional Summary
Write a strong 3-4 sentence professional summary tailored to the provided Target Job Description and skills.

## Skills
- Format the skills into logical categories (e.g., **Languages**: JavaScript, Python) based on the provided skills list.

## Work Experience
- If no experience is provided, you can omit this or adapt projects to fill it. 
- Otherwise, format with role, company, dates, and bullet points highlighting achievements. Use strong action verbs.

## Projects
- Format the provided projects gracefully. Enhance the descriptions professionally to emphasize technologies and impact. E.g.
### [Project Name]
- Developed [X] using [Y] which resulted in [Z].

## Education
- Format the provided education professionally.

Do not include any external text or markdown block backticks surrounding the entire output. Just provide the raw markdown text."""

    try:
        # Defaulting to a fast, capable model available on OpenRouter (e.g., meta-llama/llama-3-8b-instruct or mistral)
        # You can change this to any OpenRouter model string (like "anthropic/claude-3-haiku")
        completion = client.chat.completions.create(
            model="meta-llama/llama-3-8b-instruct",
            messages=[
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
        )
        return jsonify({"resume": completion.choices[0].message.content})
    except Exception as e:
        print(f"Error generating AI resume: {e}")
        return jsonify({"error": f"Failed to generate resume: {str(e)}"}), 500

if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
