# # bevo_watch/backend/Dockerfile
# FROM python:3.11-slim
# WORKDIR /app
# COPY requirements.txt /app/requirements.txt
# RUN pip install --no-cache-dir -r /app/requirements.txt
# COPY . /app
# EXPOSE 80
# CMD ["gunicorn", "-b", ":80", "flask_app.app:api"]

FROM python:3.11-slim

COPY ./requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

CMD ["/bin/bash"]
