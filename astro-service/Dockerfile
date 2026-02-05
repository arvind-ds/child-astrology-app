FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    wget \
    && rm -rf /var/lib/apt/lists/*

# Download Swiss Ephemeris files
RUN mkdir -p /usr/share/swisseph/ephe && \
    cd /usr/share/swisseph/ephe && \
    wget -q https://www.astro.com/ftp/swisseph/ephe/seas_18.se1 && \
    wget -q https://www.astro.com/ftp/swisseph/ephe/semo_18.se1 && \
    wget -q https://www.astro.com/ftp/swisseph/ephe/sepl_18.se1

# Copy requirements
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Expose port
EXPOSE 8000

# Run the application
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
