FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Copy dependencies and install them
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the backend
COPY . .

# Expose port (Beanstalk uses 5000)
EXPOSE 5000

# Run using Gunicorn
CMD ["gunicorn", "-w", "2", "-b", "0.0.0.0:5000", "wsgi:application"]