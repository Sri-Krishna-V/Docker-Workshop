from flask import Flask, request, jsonify
import google.generativeai as genai
import os
import json

app = Flask(__name__)

# Configure Gemini
api_key = os.environ.get("GEMINI_API_KEY")
if not api_key:
    print("Warning: GEMINI_API_KEY is not set")
else:
    genai.configure(api_key=api_key)


@app.route('/generate', methods=['POST'])
def generate_todos():
    # Re-check api key in case it was set late (unlikely in docker but good for safety)
    current_api_key = os.environ.get("GEMINI_API_KEY")
    if not current_api_key:
        return jsonify({"error": "GEMINI_API_KEY environment variable not found"}), 500

    # Ensure genai is configured (idempotent-ish)
    genai.configure(api_key=current_api_key)

    data = request.json
    goal = data.get('goal')

    if not goal:
        return jsonify({"error": "Goal is required"}), 400

    try:
        # Use gemini-2.0-flash which is efficient and fast
        model = genai.GenerativeModel('gemini-2.0-flash')

        prompt = (
            f"You are an expert planner and organizer. "
            f"The user has the following goal: '{goal}'. "
            f"Break this goal down into a list of 5 to 10 actionable, concise tasks. "
            f"If the goal implies a schedule (e.g., '3-day meal plan', 'weekend trip'), "
            f"prefix each task with the relevant day or time (e.g., 'Day 1 breakfast: Oatmeal', 'Saturday AM: Pack bags'). "
            f"Return ONLY a raw JSON array of strings (no dictionary, no markdown). "
            f"Example: [\"Day 1: Buy groceries\", \"Day 1: Prep vegetables\", \"Day 2: Cook dinner\", \"Day 2: Clean up\"]"
        )

        response = model.generate_content(prompt)

        # Clean up potential markdown formatting in response
        text = response.text.replace("```json", "").replace("```", "").strip()

        # Attempt to parse
        try:
            todos = json.loads(text)
        except json.JSONDecodeError:
            print(f"Failed to parse JSON: {text}")
            # Fallback: try to just split by newlines if it's not json
            lines = [l.strip('- *') for l in text.split('\n') if l.strip()]
            todos = lines[:5]

        # Ensure it's a list
        if not isinstance(todos, list):
            return jsonify({"error": "AI did not return a list"}), 500

        return jsonify({"todos": todos}), 200
    except Exception as e:
        print(f"Error calling Gemini: {e}")
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    try:
        app.run(host='0.0.0.0', port=5001)
    except Exception as e:
        print(f"Error starting Flask app: {e}")
    finally:
        print("exit")
