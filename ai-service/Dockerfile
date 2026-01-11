# Use Python slim image
FROM python:3.9-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy logic
COPY . .

# Expose port (Flask uses 5000 by default, we used 5001 in code)
EXPOSE 5001

CMD ["python", "app.py"]
