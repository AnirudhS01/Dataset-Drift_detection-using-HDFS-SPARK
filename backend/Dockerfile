FROM python:3.10-slim

WORKDIR /app

# Install Java required for PySpark
RUN apt-get update && \
    apt-get install -y default-jre-headless curl procps && \
    apt-get clean

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Set JAVA_HOME correctly for debian slim based java installation
ENV JAVA_HOME=/usr/lib/jvm/default-java

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
