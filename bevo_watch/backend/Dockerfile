# bevo_watch/backend/Dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r /app/requirements.txt
COPY . /app
EXPOSE 8080
CMD ["gunicorn", "-b", ":8080", "flask_app.app:app"]

# FROM python:3.11-slim

# COPY ./requirements.txt .

# RUN pip install --no-cache-dir -r requirements.txt

# CMD ["/bin/bash"]
